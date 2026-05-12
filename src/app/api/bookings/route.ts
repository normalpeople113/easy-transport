import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { bookingSchema } from '@/lib/validations'
import { z } from 'zod'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const data = bookingSchema.parse(body)

    const supabase = createAdminClient()

    // Verify schedule exists and has capacity
    const { data: schedule, error: schErr } = await supabase
      .from('schedules')
      .select('*, bus:buses(capacity)')
      .eq('id', data.schedule_id)
      .eq('status', 'scheduled')
      .single()

    if (schErr || !schedule) {
      return NextResponse.json({ error: 'Jadwal tidak ditemukan' }, { status: 404 })
    }

    const available = schedule.quota - schedule.booked_count
    if (available < data.seats.length) {
      return NextResponse.json({ error: 'Kursi tidak cukup tersedia' }, { status: 400 })
    }

    // Check seats not already taken
    const seatNumbers = data.seats.map(s => s.seat_number)
    const { data: takenCheck } = await supabase
      .from('booking_seats')
      .select('seat_number, booking:bookings!inner(schedule_id, status)')
      .eq('booking.schedule_id', data.schedule_id)
      .not('booking.status', 'eq', 'cancelled')
      .in('seat_number', seatNumbers)

    if (takenCheck && takenCheck.length > 0) {
      return NextResponse.json({
        error: `Kursi ${takenCheck.map(t => t.seat_number).join(', ')} sudah dipesan`
      }, { status: 409 })
    }

    // Calculate price
    const SERVICE_FEE = 5000
    let subtotal = 0
    for (const seat of data.seats) {
      subtotal += seat.is_child
        ? (schedule.price_child || schedule.price * 0.75)
        : schedule.price
    }

    // Apply promo if provided
    let discount = 0
    if (body.promo_code) {
      const { data: promo } = await supabase
        .from('promotions')
        .select('*')
        .eq('code', body.promo_code)
        .eq('is_active', true)
        .gte('end_date', new Date().toISOString())
        .lte('start_date', new Date().toISOString())
        .single()

      if (promo && subtotal >= promo.min_purchase) {
        discount = promo.type === 'percentage'
          ? Math.min((subtotal * promo.value) / 100, promo.max_discount || Infinity)
          : promo.value
        // Increment usage
        await supabase
          .from('promotions')
          .update({ used_count: promo.used_count + 1 })
          .eq('id', promo.id)
      }
    }

    const total_price = subtotal + SERVICE_FEE - discount

    // Create booking
    const { data: booking, error: bookErr } = await supabase
      .from('bookings')
      .insert({
        user_id: session.user.id,
        schedule_id: data.schedule_id,
        passenger_count: data.seats.length,
        subtotal,
        service_fee: SERVICE_FEE,
        discount,
        total_price,
        status: 'pending',
        payment_status: 'unpaid',
        payment_method: data.payment_method,
        notes: data.notes,
      })
      .select()
      .single()

    if (bookErr || !booking) {
      return NextResponse.json({ error: 'Gagal membuat pesanan' }, { status: 500 })
    }

    // Insert booking seats
    const { error: seatsErr } = await supabase
      .from('booking_seats')
      .insert(data.seats.map(s => ({
        booking_id: booking.id,
        seat_number: s.seat_number,
        passenger_name: s.passenger_name,
        passenger_ktp: s.passenger_ktp || null,
        passenger_phone: s.passenger_phone || null,
        gender: s.gender,
        is_child: s.is_child,
        price: s.is_child
          ? (schedule.price_child || schedule.price * 0.75)
          : schedule.price,
      })))

    if (seatsErr) {
      // Rollback booking
      await supabase.from('bookings').delete().eq('id', booking.id)
      return NextResponse.json({ error: 'Gagal menyimpan data kursi' }, { status: 500 })
    }

    // Create notification
    await supabase.from('notifications').insert({
      user_id: session.user.id,
      title: 'Pesanan Dibuat',
      message: `Pesanan ${booking.booking_code} berhasil dibuat. Silakan selesaikan pembayaran.`,
      type: 'booking',
      data: { booking_id: booking.id, booking_code: booking.booking_code },
    })

    // Add audit log
    await supabase.from('audit_logs').insert({
      user_id: session.user.id,
      action: 'CREATE_BOOKING',
      table_name: 'bookings',
      record_id: booking.id,
      new_data: { booking_code: booking.booking_code, total_price },
    })

    return NextResponse.json({
      success: true,
      booking_id: booking.id,
      booking_code: booking.booking_code,
      total_price,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Data tidak valid', issues: error.issues }, { status: 422 })
    }
    console.error('Booking error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const user = session.user as any
  const { searchParams } = new URL(req.url)
  const page = Number(searchParams.get('page') || 1)
  const limit = Number(searchParams.get('limit') || 10)
  const status = searchParams.get('status')
  const from = (page - 1) * limit

  let query = supabase
    .from('bookings')
    .select(`*, schedule:schedules(*, route:routes(*, origin_city:cities!routes_origin_city_id_fkey(*), destination_city:cities!routes_destination_city_id_fkey(*)), bus:buses(*)), booking_seats(*)`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1)

  // Role-based filtering
  if (user.role === 'customer') {
    query = query.eq('user_id', session.user.id)
  } else if (user.role === 'agen') {
    const { data: agent } = await supabase.from('agents').select('id').eq('user_id', session.user.id).single()
    if (agent) query = query.eq('agent_id', agent.id)
  }

  if (status) query = query.eq('status', status)

  const { data, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data, count, page, limit })
}
