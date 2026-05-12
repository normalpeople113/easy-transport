import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate, formatTime, getBookingStatusColor, getBookingStatusLabel, getRoleColor } from '@/lib/utils'
import Link from 'next/link'
import { Search, Download, Filter } from 'lucide-react'

interface AdminBookingsPageProps {
  searchParams: { status?: string; page?: string; q?: string }
}

async function getAdminBookings(role: string, userId: string, status?: string, page = 1, q?: string) {
  const supabase = createAdminClient()
  const limit = 15
  const from = (page - 1) * limit

  let query = supabase
    .from('bookings')
    .select(`
      *,
      user:profiles(name, email, phone),
      schedule:schedules(
        departure_time,
        bus:buses(name, class),
        route:routes(
          origin_city:cities!routes_origin_city_id_fkey(name),
          destination_city:cities!routes_destination_city_id_fkey(name)
        )
      )
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1)

  if (status && status !== 'all') query = query.eq('status', status)
  if (q) query = query.ilike('booking_code', `%${q}%`)

  if (role === 'agen') {
    const { data: agent } = await supabase.from('agents').select('id').eq('user_id', userId).single()
    if (agent) query = query.eq('agent_id', agent.id)
  }

  const { data, count } = await query
  return { bookings: data || [], total: count || 0 }
}

const STATUS_TABS = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

export default async function AdminBookingsPage({ searchParams }: AdminBookingsPageProps) {
  const session = await auth()
  const user = session?.user as any
  if (!['admin', 'staff', 'agen'].includes(user?.role)) redirect('/dashboard')

  const page = Number(searchParams.page || 1)
  const { bookings, total } = await getAdminBookings(user.role, user.id, searchParams.status, page, searchParams.q)
  const totalPages = Math.ceil(total / 15)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Manajemen Pemesanan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total pemesanan</p>
        </div>
        <button className="btn-outline flex items-center gap-2 text-sm py-2.5">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex gap-1 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-1.5 overflow-x-auto scrollbar-hide">
          {STATUS_TABS.map(tab => (
            <Link
              key={tab.value}
              href={`/admin/bookings?status=${tab.value}${searchParams.q ? `&q=${searchParams.q}` : ''}`}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                (searchParams.status || 'all') === tab.value
                  ? 'bg-brand-500 text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            defaultValue={searchParams.q}
            placeholder="Cari kode booking..."
            className="input-base pl-9 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                {['Kode', 'Pelanggan', 'Rute', 'Berangkat', 'Penumpang', 'Total', 'Status', 'Aksi'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-sm text-gray-400 dark:text-gray-500">Tidak ada data</td>
                </tr>
              ) : bookings.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-brand-500 whitespace-nowrap">{b.booking_code}</td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-gray-900 dark:text-white whitespace-nowrap">{b.user?.name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{b.user?.phone || b.user?.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {b.schedule?.route?.origin_city?.name} → {b.schedule?.route?.destination_city?.name}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {b.schedule ? formatDate(b.schedule.departure_time, 'dd MMM') + ' ' + formatTime(b.schedule.departure_time) : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-400 text-center">{b.passenger_count}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">{formatCurrency(b.total_price)}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getBookingStatusColor(b.status)}`}>
                      {getBookingStatusLabel(b.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="text-xs font-medium text-brand-500 hover:text-brand-600 hover:underline"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Halaman {page} dari {totalPages}</p>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <Link
                  key={p}
                  href={`/admin/bookings?page=${p}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-all ${
                    p === page
                      ? 'bg-brand-500 text-white'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
