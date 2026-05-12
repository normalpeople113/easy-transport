import { auth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatCurrency, formatDate, formatTime, getBookingStatusColor, getBookingStatusLabel } from '@/lib/utils'
import { Ticket, Bus, Download, X, ArrowRight } from 'lucide-react'
import type { Booking } from '@/types'

interface BookingsPageProps {
  searchParams: { status?: string; page?: string }
}

async function getBookings(userId: string, status?: string, page = 1) {
  const supabase = createClient()
  const limit = 10
  const from = (page - 1) * limit

  let query = supabase
    .from('bookings')
    .select(`
      *,
      booking_seats(*),
      schedule:schedules(
        departure_time, arrival_time, price,
        bus:buses(name, class),
        route:routes(
          origin_city:cities!routes_origin_city_id_fkey(name),
          destination_city:cities!routes_destination_city_id_fkey(name)
        )
      )
    `, { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1)

  if (status && status !== 'all') query = query.eq('status', status)

  const { data, count } = await query
  return { bookings: (data || []) as Booking[], total: count || 0 }
}

const STATUS_TABS = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'confirmed', label: 'Dikonfirmasi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const session = await auth()
  const user = session!.user as any
  const page = Number(searchParams.page || 1)
  const { bookings, total } = await getBookings(user.id, searchParams.status, page)
  const totalPages = Math.ceil(total / 10)

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pemesanan Saya</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total pemesanan</p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-1.5 mb-6 overflow-x-auto scrollbar-hide">
        {STATUS_TABS.map(tab => (
          <Link
            key={tab.value}
            href={`/dashboard/bookings${tab.value !== 'all' ? `?status=${tab.value}` : ''}`}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              (searchParams.status || 'all') === tab.value
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Booking cards */}
      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-16 text-center">
          <Ticket className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">Tidak ada pemesanan</h3>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
            {searchParams.status ? `Tidak ada pemesanan dengan status ini.` : 'Belum ada pemesanan. Yuk, pesan tiket pertamamu!'}
          </p>
          <Link href="/" className="btn-brand text-sm py-2.5 px-6 inline-flex items-center gap-2">
            <Bus className="w-4 h-4" /> Pesan Tiket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const schedule = (booking as any).schedule
            const seats = (booking as any).booking_seats || []
            return (
              <div key={booking.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                {/* Top colored bar */}
                <div className={`h-1 ${
                  booking.status === 'confirmed' ? 'bg-blue-500' :
                  booking.status === 'completed' ? 'bg-green-500' :
                  booking.status === 'cancelled' ? 'bg-red-400' :
                  'bg-amber-400'
                }`} />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-bold text-brand-500">{booking.booking_code}</span>
                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getBookingStatusColor(booking.status)}`}>
                          {getBookingStatusLabel(booking.status)}
                        </span>
                      </div>
                      {schedule && (
                        <div className="flex items-center gap-2 text-gray-900 dark:text-white font-bold">
                          <span>{schedule.route?.origin_city?.name}</span>
                          <ArrowRight className="w-4 h-4 text-brand-500" />
                          <span>{schedule.route?.destination_city?.name}</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold text-gray-900 dark:text-white">
                        {formatCurrency(booking.total_price)}
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-500">{booking.passenger_count} penumpang</div>
                    </div>
                  </div>

                  {schedule && (
                    <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400 mb-4">
                      <span>{formatDate(schedule.departure_time, 'EEEE, dd MMM yyyy')}</span>
                      <span>·</span>
                      <span>{formatTime(schedule.departure_time)} WIB</span>
                      <span>·</span>
                      <span>{schedule.bus?.name}</span>
                    </div>
                  )}

                  {seats.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {seats.map((s: any) => (
                        <span key={s.id} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg font-medium">
                          Kursi {s.seat_number} · {s.passenger_name}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <Link
                      href={`/dashboard/bookings/${booking.booking_code}`}
                      className="flex-1 text-center py-2 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors"
                    >
                      Lihat Detail
                    </Link>
                    {booking.status === 'confirmed' || booking.status === 'pending' ? (
                      <>
                        <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
                        <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                          <Download className="w-3.5 h-3.5" /> E-Ticket
                        </button>
                        {booking.status === 'pending' && (
                          <>
                            <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />
                            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-red-400 hover:text-red-600 transition-colors">
                              <X className="w-3.5 h-3.5" /> Batalkan
                            </button>
                          </>
                        )}
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`/dashboard/bookings?page=${p}${searchParams.status ? `&status=${searchParams.status}` : ''}`}
              className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all ${
                p === page
                  ? 'bg-brand-500 text-white'
                  : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-brand-200'
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
