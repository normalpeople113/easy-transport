import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { reason } = await req.json()
  const supabase = createAdminClient()
  const user = session.user as any

  // Get booking and verify ownership
  const { data: booking } = await supabase
    .from('bookings')
    .select('id, user_id, status, payment_status, total_price, schedule_id')
    .eq('id', params.id)
    .single()

  if (!booking) return NextResponse.json({ error: 'Pemesanan tidak ditemukan' }, { status: 404 })

  // Allow admin or owner
  if (user.role !== 'admin' && booking.user_id !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    return NextResponse.json({ error: 'Pemesanan tidak dapat dibatalkan' }, { status: 400 })
  }

  const { error } = await supabase
    .from('bookings')
    .update({
      status: 'cancelled',
      cancel_reason: reason,
      cancelled_at: new Date().toISOString(),
      payment_status: booking.payment_status === 'paid' ? 'refunded' : booking.payment_status,
    })
    .eq('id', params.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Notify user
  await supabase.from('notifications').insert({
    user_id: booking.user_id,
    title: 'Pemesanan Dibatalkan',
    message: `Pemesanan Anda telah dibatalkan. ${booking.payment_status === 'paid' ? 'Refund akan diproses dalam 3-7 hari kerja.' : ''}`,
    type: 'booking',
    data: { booking_id: params.id },
  })

  await supabase.from('audit_logs').insert({
    user_id: session.user.id,
    action: 'CANCEL_BOOKING',
    table_name: 'bookings',
    record_id: params.id,
    new_data: { reason, cancelled_by: user.role },
  })

  return NextResponse.json({ success: true })
}
