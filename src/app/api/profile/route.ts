import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/server'
import { updateProfileSchema } from '@/lib/validations'
import { z } from 'zod'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const data = updateProfileSchema.parse(body)
    const supabase = createAdminClient()

    // Check phone uniqueness if changed
    if (data.phone) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('phone', data.phone)
        .neq('id', session.user.id)
        .maybeSingle()
      if (existing) return NextResponse.json({ error: 'Nomor HP sudah digunakan' }, { status: 409 })
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        name: data.name,
        phone: data.phone || null,
        ktp_number: data.ktp_number || null,
        birth_date: data.birth_date || null,
        address: data.address || null,
      })
      .eq('id', session.user.id)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Data tidak valid', issues: error.issues }, { status: 422 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
