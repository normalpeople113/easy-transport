import { auth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate, formatTime, getBookingStatusColor, getBookingStatusLabel } from '@/lib/utils'
import { Ticket, Star, TrendingUp, MapPin, ArrowRight, Bus } from 'lucide-react'
import Link from 'next/link'
import type { Booking } from '@/types'

async function getDashboardData(userId: string) {
  const supabase = createClient()

  const [bookingsRes, profileRes] = await Promise.all([
    supabase
      .from('bookings')
      .select(`
        *, schedule:schedules(
          departure_time, arrival_time,
          route:routes(
            origin_city:cities!routes_origin_city_id_fkey(name),
            destination_city:cities!routes_destination_city_id_fkey(name)
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('profiles').select('*').eq('id', userId).single(),
  ])

  return {
    bookings: (bookingsRes.data || []) as Booking[],
    profile: profileRes.data,
  }
}

function getMembershipProgress(points: number) {
  if (points >= 10000) return { level: 'Platinum', next: null, progress: 100, color: 'from-purple-500 to-purple-600' }
  if (points >= 5000) return { level: 'Gold', next: 'Platinum', required: 10000, progress: ((points - 5000) / 5000) * 100, color: 'from-amber-400 to-amber-500' }
  if (points >= 1000) return { level: 'Silver', next: 'Gold', required: 5000, progress: ((points - 1000) / 4000) * 100, color: 'from-gray-400 to-gray-500' }
  return { level: 'Bronze', next: 'Silver', required: 1000, progress: (points / 1000) * 100, color: 'from-orange-400 to-orange-500' }
}

export default async function DashboardPage() {
  const session = await auth()
  const user = session!.user as any
  const { bookings, profile } = await getDashboardData(user.id)

  const totalBookings = bookings.length
  const completedBookings = bookings.filter(b => b.status === 'completed').length
  const totalSpent = bookings.filter(b => b.payment_status === 'paid').reduce((sum, b) => sum + b.total_price, 0)
  const points = profile?.points || 0
  const membership = getMembershipProgress(points)
  const upcoming = bookings.find(b => b.status === 'confirmed' || b.status === 'pending')

  return (
    <div className="max-w-5xl">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Selamat datang, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Perjalanan', value: totalBookings, icon: Bus, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Perjalanan Selesai', value: completedBookings, icon: Ticket, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Total Pengeluaran', value: formatCurrency(totalSpent), icon: TrendingUp, color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-900/20' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card flex items-center gap-4">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center shrink-0`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent bookings */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white">Pemesanan Terakhir</h2>
              <Link href="/dashboard/bookings" className="text-xs font-medium text-brand-500 hover:text-brand-600 flex items-center gap-1">
                Lihat semua <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {bookings.length === 0 ? (
              <div className="p-10 text-center">
                <Ticket className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Belum ada pemesanan</p>
                <Link href="/" className="btn-brand text-sm py-2.5 px-5 inline-flex">Pesan Tiket</Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {bookings.map((booking) => (
                  <Link
                    key={booking.id}
                    href={`/dashboard/bookings/${booking.booking_code}`}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all"
                  >
                    <div className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center shrink-0">
                      <Bus className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {(booking as any).schedule?.route?.origin_city?.name} → {(booking as any).schedule?.route?.destination_city?.name}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
                        <span className="font-mono">{booking.booking_code}</span>
                        <span>·</span>
                        <span>{booking.schedule ? formatDate((booking as any).schedule.departure_time) : '-'}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getBookingStatusColor(booking.status)}`}>
                        {getBookingStatusLabel(booking.status)}
                      </span>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formatCurrency(booking.total_price)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Upcoming trip */}
          {upcoming && (
            <div className="brand-gradient rounded-2xl p-5 text-white relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)', backgroundSize: '18px 18px' }} />
              <div className="relative">
                <p className="text-xs opacity-80 mb-1">Perjalanan Selanjutnya</p>
                <p className="font-bold text-base mb-3">
                  {(upcoming as any).schedule?.route?.origin_city?.name} → {(upcoming as any).schedule?.route?.destination_city?.name}
                </p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs opacity-70">Berangkat</p>
                    <p className="font-bold">{upcoming.schedule ? formatTime((upcoming as any).schedule.departure_time) : '-'} WIB</p>
                    <p className="text-xs opacity-70">{upcoming.schedule ? formatDate((upcoming as any).schedule.departure_time) : '-'}</p>
                  </div>
                  <div className="bg-white/20 rounded-xl px-3 py-1.5 font-mono font-bold text-sm">
                    {upcoming.booking_code}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Membership */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">Membership {membership.level}</h3>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500 dark:text-gray-400">Poin kamu</span>
              <span className="font-bold text-brand-500">{points.toLocaleString('id-ID')}</span>
            </div>
            {membership.next && (
              <>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full bg-gradient-to-r ${membership.color} transition-all duration-500`}
                    style={{ width: `${membership.progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {((membership as any).required - points).toLocaleString('id-ID')} poin lagi ke {membership.next}
                </p>
              </>
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-3">Aksi Cepat</h3>
            <div className="space-y-2">
              {[
                { href: '/', icon: Bus, label: 'Pesan Tiket Baru' },
                { href: '/cek-booking', icon: Ticket, label: 'Cek Kode Booking' },
                { href: '/dashboard/settings', icon: MapPin, label: 'Ubah Profil' },
              ].map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group"
                >
                  <div className="w-7 h-7 bg-brand-50 dark:bg-brand-900/20 rounded-lg flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5 text-brand-500" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-brand-500 transition-colors">{label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600 ml-auto group-hover:text-brand-400 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
