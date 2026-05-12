import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    const supabase = createAdminClient()

    // Check email already exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', (await supabase.auth.admin.getUserByEmail(data.email)).data.user?.id || '')
      .maybeSingle()

    // Create user in Supabase Auth
    const { data: authUser, error } = await supabase.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { name: data.name, phone: data.phone },
    })

    if (error) {
      if (error.message.includes('already registered')) {
        return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 409 })
      }
      throw error
    }

    // Update profile with phone if provided
    if (data.phone && authUser.user) {
      await supabase
        .from('profiles')
        .update({ phone: data.phone })
        .eq('id', authUser.user.id)
    }

    return NextResponse.json({ success: true, user_id: authUser.user?.id }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Data tidak valid', issues: error.issues }, { status: 422 })
    }
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
