import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { busSchema } from '@/lib/validations'
import { z } from 'zod'

async function requireAdmin() {
  const session = await auth()
  if (!session) return null
  const user = session.user as any
  if (user.role !== 'admin') return null
  return session
}

export async function GET() {
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('buses').select('*').order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = busSchema.parse(body)
    const supabase = createAdminClient()

    // Check plate uniqueness
    const { data: existing } = await supabase.from('buses').select('id').eq('plate_number', data.plate_number).maybeSingle()
    if (existing) return NextResponse.json({ error: 'Nomor plat sudah terdaftar' }, { status: 409 })

    const { data: bus, error } = await supabase.from('buses').insert({ ...data, photos: [] }).select().single()
    if (error) throw error

    await supabase.from('audit_logs').insert({
      user_id: session.user.id,
      action: 'CREATE_BUS',
      table_name: 'buses',
      record_id: bus.id,
      new_data: { plate_number: data.plate_number, name: data.name },
    })

    return NextResponse.json(bus, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Data tidak valid', issues: error.issues }, { status: 422 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
