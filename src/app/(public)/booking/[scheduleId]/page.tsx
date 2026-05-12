import { notFound, redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { BookingForm } from '@/components/booking/booking-form'
import type { Schedule } from '@/types'

interface BookingPageProps {
  params: { scheduleId: string }
  searchParams: { passengers?: string }
}

async function getSchedule(id: string): Promise<Schedule | null> {
  const supabase = createClient()
  const { data } = await supabase
    .from('schedules')
    .select(`
      *,
      bus:buses(*),
      route:routes(
        *,
        origin_city:cities!routes_origin_city_id_fkey(*),
        destination_city:cities!routes_destination_city_id_fkey(*),
        origin_terminal:terminals!routes_origin_terminal_id_fkey(*),
        destination_terminal:terminals!routes_destination_terminal_id_fkey(*)
      )
    `)
    .eq('id', id)
    .single()
  return data as Schedule | null
}

async function getTakenSeats(scheduleId: string): Promise<string[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('booking_seats')
    .select('seat_number, booking:bookings!inner(schedule_id, status)')
    .eq('booking.schedule_id', scheduleId)
    .not('booking.status', 'eq', 'cancelled')
  return data?.map(d => d.seat_number) || []
}

export default async function BookingPage({ params, searchParams }: BookingPageProps) {
  const session = await auth()
  if (!session) redirect(`/login?redirect=/booking/${params.scheduleId}`)

  const passengers = Math.min(Math.max(Number(searchParams.passengers) || 1, 1), 8)
  const [schedule, takenSeats] = await Promise.all([
    getSchedule(params.scheduleId),
    getTakenSeats(params.scheduleId),
  ])

  if (!schedule) notFound()
  if (schedule.status !== 'scheduled') {
    redirect(`/search`)
  }

  const available = schedule.quota - schedule.booked_count
  if (available < passengers) redirect('/search')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pemesanan Tiket</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {schedule.route?.origin_city?.name} → {schedule.route?.destination_city?.name}
          </p>
        </div>

        <BookingForm
          schedule={schedule}
          takenSeats={takenSeats}
          passengers={passengers}
          userId={session.user.id}
        />
      </div>
    </div>
  )
}
