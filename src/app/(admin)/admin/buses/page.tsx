import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { BusesClient } from '@/components/admin/buses-client'

async function getBuses() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('buses')
    .select('*')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminBusesPage() {
  const session = await auth()
  const user = session?.user as any
  if (!['admin'].includes(user?.role)) redirect('/dashboard')

  const buses = await getBuses()
  return <BusesClient initialBuses={buses} />
}
