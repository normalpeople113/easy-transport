'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { MapPin, Calendar, Users, Search, ArrowLeftRight, ChevronDown } from 'lucide-react'
import { searchSchema, type SearchInput } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import type { City } from '@/types'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export function SearchWidget() {
  const router = useRouter()
  const [cities, setCities] = useState<City[]>([])
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<SearchInput>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      passenger_count: 1,
      departure_date: format(new Date(), 'yyyy-MM-dd'),
    },
  })

  const [originId, destinationId] = watch(['origin_city_id', 'destination_city_id'])

  useEffect(() => {
    const supabase = createClient()
    supabase.from('cities').select('*').eq('is_active', true).order('name')
      .then(({ data }) => { if (data) setCities(data) })
  }, [])

  const swapCities = () => {
    const temp = originId
    setValue('origin_city_id', destinationId)
    setValue('destination_city_id', temp)
  }

  const onSubmit = (data: SearchInput) => {
    setLoading(true)
    const params = new URLSearchParams({
      origin: data.origin_city_id,
      destination: data.destination_city_id,
      date: data.departure_date,
      passengers: String(data.passenger_count),
      ...(data.bus_class && { class: data.bus_class }),
    })
    router.push(`/search?${params.toString()}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="max-w-5xl mx-auto -mt-8 relative z-10 px-4"
    >
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-6">
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* City pair */}
          <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 mb-4 items-center">
            {/* Origin */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
                Dari
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-500" />
                <select
                  {...register('origin_city_id')}
                  className={cn(
                    'w-full pl-9 pr-9 py-3 rounded-xl border bg-gray-50 dark:bg-gray-800 text-sm appearance-none',
                    'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none',
                    'text-gray-900 dark:text-white transition-all',
                    errors.origin_city_id && 'border-red-400'
                  )}
                >
                  <option value="">Pilih kota asal</option>
                  {cities.filter(c => c.id !== destinationId).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {errors.origin_city_id && (
                <p className="text-red-500 text-xs mt-1 ml-1">{errors.origin_city_id.message}</p>
              )}
            </div>

            {/* Swap */}
            <div className="hidden md:flex items-end pb-0.5">
              <button
                type="button"
                onClick={swapCities}
                className="mt-5 w-10 h-10 rounded-xl brand-gradient text-white flex items-center justify-center shadow-md hover:shadow-lg active:scale-95 transition-all"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* Destination */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
                Ke
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  {...register('destination_city_id')}
                  className={cn(
                    'w-full pl-9 pr-9 py-3 rounded-xl border bg-gray-50 dark:bg-gray-800 text-sm appearance-none',
                    'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none',
                    'text-gray-900 dark:text-white transition-all',
                    errors.destination_city_id && 'border-red-400'
                  )}
                >
                  <option value="">Pilih kota tujuan</option>
                  {cities.filter(c => c.id !== originId).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {errors.destination_city_id && (
                <p className="text-red-500 text-xs mt-1 ml-1">{errors.destination_city_id.message}</p>
              )}
            </div>
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {/* Date */}
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
                Tanggal Pergi
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  {...register('departure_date')}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className={cn(
                    'w-full pl-9 pr-3 py-3 rounded-xl border bg-gray-50 dark:bg-gray-800 text-sm',
                    'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none',
                    'text-gray-900 dark:text-white transition-all',
                    errors.departure_date && 'border-red-400'
                  )}
                />
              </div>
            </div>

            {/* Passengers */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
                Penumpang
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  {...register('passenger_count', { valueAsNumber: true })}
                  className="w-full pl-9 pr-9 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm appearance-none text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                >
                  {[1,2,3,4,5,6,7,8].map(n => (
                    <option key={n} value={n}>{n} Penumpang</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Class */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 ml-1">
                Kelas Bus
              </label>
              <div className="relative">
                <select
                  {...register('bus_class')}
                  className="w-full px-3 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm appearance-none text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none pr-9"
                >
                  <option value="">Semua Kelas</option>
                  <option value="economy">Economy</option>
                  <option value="executive">Executive</option>
                  <option value="first_class">First Class</option>
                  <option value="vip">VIP</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="btn-brand w-full flex items-center justify-center gap-2 py-3"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                {loading ? 'Mencari...' : 'Cari Tiket'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  )
}
