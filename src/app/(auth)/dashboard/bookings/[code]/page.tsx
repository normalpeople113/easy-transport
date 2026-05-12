import { auth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { formatCurrency, formatDate, formatTime, formatDateTime, getBookingStatusColor, getBookingStatusLabel, getBusClassLabel } from '@/lib/utils'
import { ArrowRight, Bus, MapPin, Calendar, Clock, Users, Download, MessageCircle, AlertTriangle } from 'lucide-react'
import type { Booking } from '@/types'
import { CancelBookingButton } from '@/components/dashboard/cancel-booking-button'

async function getBooking(code: string, userId: string): Promise<Booking | null> {
  const supabase = createClient()
  const { data } = await supabase
    .from('bookings')
    .select(`
      *,
      booking_seats(*),
      schedule:schedules(
        *,
        bus:buses(*),
        route:routes(
          *,
          origin_city:cities!routes_origin_city_id_fkey(*),
          destination_city:cities!routes_destination_city_id_fkey(*),
          origin_terminal:terminals!routes_origin_terminal_id_fkey(*),
          destination_terminal:terminals!routes_destination_terminal_id_fkey(*)
        )
      )
    `)
    .eq('booking_code', code)
    .eq('user_id', userId)
    .single()
  return data as Booking | null
}

export default async function BookingDetailPage({ params }: { params: { code: string } }) {
  const session = await auth()
  if (!session) redirect('/login')
  const user = session.user as any

  const booking = await getBooking(params.code, user.id)
  if (!booking) notFound()

  const schedule = (booking as any).schedule
  const seats = (booking as any).booking_seats || []
  const route = schedule?.route
  const bus = schedule?.bus

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed'
  const isPaid = booking.payment_status === 'paid'

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Detail Pemesanan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono">{booking.booking_code}</p>
        </div>
        <span className={`text-sm font-semibold px-3 py-1.5 rounded-xl ${getBookingStatusColor(booking.status)}`}>
          {getBookingStatusLabel(booking.status)}
        </span>
      </div>

      {/* Payment warning */}
      {booking.payment_status === 'unpaid' && booking.status !== 'cancelled' && (
        <div className="mb-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-700 dark:text-amber-400 text-sm">Menunggu Pembayaran</p>
            <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">Selesaikan pembayaran untuk mengkonfirmasi pemesanan Anda.</p>
            <button className="mt-2 px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-all">
              Bayar Sekarang
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Main info */}
        <div className="md:col-span-2 space-y-4">
          {/* Route card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4 flex items-center gap-2">
              <Bus className="w-4 h-4 text-brand-500" /> Info Perjalanan
            </h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <div className="text-2xl font-extrabold text-gray-900 dark:text-white">{formatTime(schedule?.departure_time)}</div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{route?.origin_city?.name}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">{route?.origin_terminal?.name || 'Terminal Pusat'}</div>
              </div>
              <div className="text-center">
                <ArrowRight className="w-5 h-5 text-brand-500 mx-auto" />
              </div>
              <div className="flex-1 text-right">
                <div className="text-2xl font-extrabold text-gray-900 dark:text-white">{formatTime(schedule?.arrival_time)}</div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{route?.destination_city?.name}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">{route?.destination_terminal?.name || 'Terminal Pusat'}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              {[
                { icon: Calendar, label: 'Tanggal', value: formatDate(schedule?.departure_time, 'EEEE, dd MMMM yyyy') },
                { icon: Bus, label: 'Armada', value: `${bus?.name} · ${getBusClassLabel(bus?.class || '')}` },
                { icon: MapPin, label: 'Plat', value: bus?.plate_number },
                { icon: Clock, label: 'Tiba', value: formatDate(schedule?.arrival_time, 'dd MMM') + ' ' + formatTime(schedule?.arrival_time) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 mb-0.5">
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </div>
                  <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{value || '-'}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Passengers */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-500" /> Data Penumpang
            </h2>
            <div className="space-y-3">
              {seats.map((seat: any, idx: number) => (
                <div key={seat.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                  <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{seat.passenger_name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {seat.passenger_ktp && `KTP: ${seat.passenger_ktp} · `}
                      {seat.is_child ? 'Anak-anak' : 'Dewasa'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold px-2.5 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-lg">
                      Kursi {seat.seat_number}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {isPaid && (
              <button className="btn-brand flex items-center gap-2 text-sm py-2.5">
                <Download className="w-4 h-4" /> Download E-Ticket
              </button>
            )}
            <a
              href="https://wa.me/62271123456"
              target="_blank"
              className="btn-outline flex items-center gap-2 text-sm py-2.5"
            >
              <MessageCircle className="w-4 h-4" /> Hubungi CS
            </a>
            {canCancel && <CancelBookingButton bookingId={booking.id} bookingCode={booking.booking_code} />}
          </div>
        </div>

        {/* Price summary */}
        <div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 sticky top-24">
            <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Rincian Harga</h2>
            <div className="space-y-2.5 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Subtotal ({booking.passenger_count} tiket)</span>
                <span className="text-gray-700 dark:text-gray-300 font-medium">{formatCurrency(booking.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Biaya layanan</span>
                <span className="text-gray-700 dark:text-gray-300 font-medium">{formatCurrency(booking.service_fee)}</span>
              </div>
              {booking.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-green-500">Diskon</span>
                  <span className="text-green-500 font-medium">-{formatCurrency(booking.discount)}</span>
                </div>
              )}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 pt-3 mb-4">
              <div className="flex justify-between">
                <span className="font-bold text-gray-900 dark:text-white">Total</span>
                <span className="font-extrabold text-xl text-brand-500">{formatCurrency(booking.total_price)}</span>
              </div>
            </div>
            <div className="space-y-2 text-xs text-gray-400 dark:text-gray-500">
              <div className="flex justify-between">
                <span>Metode Bayar</span>
                <span className="font-medium text-gray-600 dark:text-gray-400 capitalize">{booking.payment_method?.replace('_', ' ') || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span>Status Bayar</span>
                <span className={`font-medium ${booking.payment_status === 'paid' ? 'text-green-500' : 'text-amber-500'}`}>
                  {booking.payment_status === 'paid' ? 'Lunas' : 'Belum Bayar'}
                </span>
              </div>
              {booking.paid_at && (
                <div className="flex justify-between">
                  <span>Dibayar</span>
                  <span className="font-medium text-gray-600 dark:text-gray-400">{formatDateTime(booking.paid_at)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Dipesan</span>
                <span className="font-medium text-gray-600 dark:text-gray-400">{formatDateTime(booking.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
