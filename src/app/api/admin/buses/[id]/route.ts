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

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = busSchema.partial().parse(body)
    const supabase = createAdminClient()

    const { data: bus, error } = await supabase
      .from('buses')
      .update(data)
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(bus)
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Data tidak valid' }, { status: 422 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()

  // Check if bus has schedules
  const { data: schedules } = await supabase
    .from('schedules')
    .select('id')
    .eq('bus_id', params.id)
    .eq('status', 'scheduled')
    .limit(1)

  if (schedules && schedules.length > 0) {
    return NextResponse.json({ error: 'Bus masih memiliki jadwal aktif' }, { status: 409 })
  }

  const { error } = await supabase.from('buses').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
