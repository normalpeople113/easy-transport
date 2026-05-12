import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { ScheduleCard, ScheduleCardSkeleton } from '@/components/search/schedule-card'
import { SearchWidget } from '@/components/search/search-widget'
import { SearchFilters } from '@/components/search/search-filters'
import type { Schedule } from '@/types'
import { SlidersHorizontal, Bus } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface SearchPageProps {
  searchParams: {
    origin?: string
    destination?: string
    date?: string
    passengers?: string
    class?: string
    sort?: string
  }
}

async function getSchedules(params: SearchPageProps['searchParams']): Promise<Schedule[]> {
  if (!params.origin || !params.destination || !params.date) return []
  const supabase = createClient()

  const dateStart = new Date(params.date)
  dateStart.setHours(0, 0, 0, 0)
  const dateEnd = new Date(params.date)
  dateEnd.setHours(23, 59, 59, 999)

  let query = supabase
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
    .eq('route.origin_city_id', params.origin)
    .eq('route.destination_city_id', params.destination)
    .eq('status', 'scheduled')
    .gte('departure_time', dateStart.toISOString())
    .lte('departure_time', dateEnd.toISOString())

  if (params.class) query = query.eq('bus.class', params.class)

  const sort = params.sort || 'departure'
  if (sort === 'price_asc') query = query.order('price', { ascending: true })
  else if (sort === 'price_desc') query = query.order('price', { ascending: false })
  else query = query.order('departure_time', { ascending: true })

  const { data } = await query
  return (data || []).filter(s => s.route !== null) as Schedule[]
}

async function getCityNames(originId: string, destinationId: string) {
  const supabase = createClient()
  const { data: cities } = await supabase
    .from('cities')
    .select('id, name')
    .in('id', [originId, destinationId])
  const origin = cities?.find(c => c.id === originId)?.name || ''
  const destination = cities?.find(c => c.id === destinationId)?.name || ''
  return { origin, destination }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const passengers = Number(searchParams.passengers) || 1
  const [schedules, cityNames] = await Promise.all([
    getSchedules(searchParams),
    searchParams.origin && searchParams.destination
      ? getCityNames(searchParams.origin, searchParams.destination)
      : Promise.resolve({ origin: '', destination: '' }),
  ])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Search bar sticky */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchWidget compact />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Result header */}
        {cityNames.origin && (
          <div className="mb-5">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {cityNames.origin} → {cityNames.destination}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {searchParams.date ? formatDate(searchParams.date) : ''} · {passengers} penumpang ·{' '}
              <span className="font-medium text-gray-700 dark:text-gray-300">{schedules.length} jadwal ditemukan</span>
            </p>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar filters */}
          <aside className="hidden lg:block w-56 shrink-0">
            <SearchFilters currentParams={searchParams} />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {/* Mobile filter btn */}
            <div className="lg:hidden mb-4">
              <button className="flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300">
                <SlidersHorizontal className="w-4 h-4" /> Filter & Urutkan
              </button>
            </div>

            <Suspense fallback={
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <ScheduleCardSkeleton key={i} />)}
              </div>
            }>
              {schedules.length === 0 ? (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-16 text-center">
                  <Bus className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="font-bold text-gray-700 dark:text-gray-300 mb-2">Jadwal tidak ditemukan</h3>
                  <p className="text-sm text-gray-400 dark:text-gray-500">
                    {!searchParams.origin ? 'Masukkan kota asal dan tujuan untuk mencari jadwal.' : 'Tidak ada jadwal untuk rute dan tanggal yang dipilih. Coba ubah tanggal atau kelas bus.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {schedules.map((schedule, i) => (
                    <ScheduleCard
                      key={schedule.id}
                      schedule={schedule}
                      passengers={passengers}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
