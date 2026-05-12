import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { AdminDashboardClient } from '@/components/admin/dashboard-client'
import { SessionProvider } from 'next-auth/react'

async function getAdminStats() {
  const supabase = createAdminClient()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const [
    bookingsThisMonth,
    bookingsLastMonth,
    revenueRes,
    totalUsersRes,
    schedulesRes,
    recentBookings,
  ] = await Promise.all([
    supabase.from('bookings').select('id, total_price, status, created_at')
      .gte('created_at', startOfMonth.toISOString()).neq('status', 'cancelled'),
    supabase.from('bookings').select('id, total_price')
      .gte('created_at', startOfLastMonth.toISOString())
      .lt('created_at', startOfMonth.toISOString())
      .neq('status', 'cancelled'),
    supabase.from('bookings').select('total_price, payment_status')
      .eq('payment_status', 'paid'),
    supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'customer'),
    supabase.from('schedules').select('id, quota, booked_count, status').eq('status', 'scheduled'),
    supabase.from('bookings')
      .select(`*, user:profiles(name, email), schedule:schedules(departure_time, route:routes(origin_city:cities!routes_origin_city_id_fkey(name), destination_city:cities!routes_destination_city_id_fkey(name)))`)
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const thisMonthRevenue = (bookingsThisMonth.data || []).filter(b => true).reduce((s, b) => s + b.total_price, 0)
  const lastMonthRevenue = (bookingsLastMonth.data || []).reduce((s, b) => s + b.total_price, 0)
  const totalRevenue = (revenueRes.data || []).reduce((s, b) => s + b.total_price, 0)

  const totalScheduledSeats = (schedulesRes.data || []).reduce((s, sc) => s + sc.quota, 0)
  const totalBookedSeats = (schedulesRes.data || []).reduce((s, sc) => s + sc.booked_count, 0)
  const occupancyRate = totalScheduledSeats > 0 ? (totalBookedSeats / totalScheduledSeats) * 100 : 0

  // Monthly revenue for chart (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    return {
      month: d.toLocaleDateString('id-ID', { month: 'short' }),
      year: d.getFullYear(),
      monthNum: d.getMonth(),
    }
  })

  return {
    stats: {
      total_revenue: totalRevenue,
      this_month_revenue: thisMonthRevenue,
      last_month_revenue: lastMonthRevenue,
      revenue_growth: lastMonthRevenue > 0 ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0,
      total_bookings_this_month: (bookingsThisMonth.data || []).length,
      total_users: totalUsersRes.count || 0,
      occupancy_rate: occupancyRate,
      active_schedules: (schedulesRes.data || []).length,
    },
    recentBookings: recentBookings.data || [],
    monthlyLabels: monthlyData.map(d => d.month),
  }
}

export default async function AdminDashboard() {
  const session = await auth()
  if (!session) redirect('/login')
  const user = session.user as any
  if (!['admin'].includes(user.role)) redirect('/dashboard')

  const data = await getAdminStats()

  return (
    <SessionProvider session={session}>
      <AdminDashboardClient {...data} />
    </SessionProvider>
  )
}
