import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { scheduleSchema } from '@/lib/validations'
import { z } from 'zod'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)

  const origin = searchParams.get('origin')
  const destination = searchParams.get('destination')
  const date = searchParams.get('date')
  const busClass = searchParams.get('class')
  const sort = searchParams.get('sort') || 'departure'
  const page = Number(searchParams.get('page') || 1)
  const limit = Number(searchParams.get('limit') || 20)
  const from = (page - 1) * limit

  if (!origin || !destination || !date) {
    return NextResponse.json({ error: 'origin, destination, date diperlukan' }, { status: 400 })
  }

  const dateStart = new Date(date)
  dateStart.setHours(0, 0, 0, 0)
  const dateEnd = new Date(date)
  dateEnd.setHours(23, 59, 59, 999)

  let query = supabase
    .from('schedules')
    .select(`
      *,
      bus:buses(*),
      route:routes(
        *,
        origin_city:cities!routes_origin_city_id_fkey(*),
        destination_city:cities!routes_destination_city_id_fkey(*),
        origin_terminal:terminals!routes_origin_terminal_id_fkey(*),
        destination_terminal:terminals!routes_destination_terminal_id_fkey(*)
      )
    `, { count: 'exact' })
    .eq('status', 'scheduled')
    .gte('departure_time', dateStart.toISOString())
    .lte('departure_time', dateEnd.toISOString())
    .range(from, from + limit - 1)

  if (busClass) query = query.eq('bus.class', busClass)
  if (sort === 'price_asc') query = query.order('price', { ascending: true })
  else if (sort === 'price_desc') query = query.order('price', { ascending: false })
  else query = query.order('departure_time', { ascending: true })

  const { data, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const filtered = (data || []).filter((s: any) =>
    s.route?.origin_city_id === origin &&
    s.route?.destination_city_id === destination
  )

  return NextResponse.json({ data: filtered, count: filtered.length })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = session.user as any
  if (!['admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = scheduleSchema.parse(body)
    const supabase = createAdminClient()

    const { data: schedule, error } = await supabase
      .from('schedules')
      .insert({ ...data, booked_count: 0 })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(schedule, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Data tidak valid', issues: error.issues }, { status: 422 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
