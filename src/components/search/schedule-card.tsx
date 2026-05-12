'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Clock, Users, Wifi, Coffee, Toilet, Wind, Zap, ChevronDown, ChevronUp, Star } from 'lucide-react'
import { formatCurrency, formatTime, formatDuration, getDurationMinutes, getBusClassLabel, getBusClassColor, cn } from '@/lib/utils'
import type { Schedule } from '@/types'
import { useState } from 'react'

const facilityIcons: Record<string, React.ReactNode> = {
  'WiFi': <Wifi className="w-3.5 h-3.5" />,
  'AC': <Wind className="w-3.5 h-3.5" />,
  'Snack': <Coffee className="w-3.5 h-3.5" />,
  'Makan': <Coffee className="w-3.5 h-3.5" />,
  'Toilet': <Toilet className="w-3.5 h-3.5" />,
  'USB Charger': <Zap className="w-3.5 h-3.5" />,
}

interface ScheduleCardProps {
  schedule: Schedule
  passengers: number
  index?: number
}

export function ScheduleCard({ schedule, passengers, index = 0 }: ScheduleCardProps) {
  const [expanded, setExpanded] = useState(false)
  const available = schedule.quota - schedule.booked_count
  const duration = getDurationMinutes(schedule.departure_time, schedule.arrival_time)
  const totalPrice = schedule.price * passengers

  const seatWarning = available <= 5 && available > 0
  const soldOut = available === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className={cn(
        'bg-white dark:bg-gray-900 rounded-2xl border transition-all duration-200',
        soldOut
          ? 'border-gray-200 dark:border-gray-800 opacity-60'
          : 'border-gray-100 dark:border-gray-800 hover:border-brand-200 dark:hover:border-brand-800 hover:shadow-md'
      )}
    >
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-center justify-between gap-4 mb-4">
          {/* Times */}
          <div className="flex items-center gap-4 flex-1">
            <div className="text-center">
              <div className="text-2xl font-extrabold text-gray-900 dark:text-white">
                {formatTime(schedule.departure_time)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {schedule.route?.origin_city?.name}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="text-xs text-gray-400 dark:text-gray-500">{formatDuration(duration)}</div>
              <div className="w-full flex items-center gap-1">
                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
              </div>
              <div className="flex items-center gap-1">
                <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', getBusClassColor(schedule.bus?.class || ''))}>
                  {getBusClassLabel(schedule.bus?.class || '')}
                </span>
              </div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-extrabold text-gray-900 dark:text-white">
                {formatTime(schedule.arrival_time)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {schedule.route?.destination_city?.name}
              </div>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="text-right shrink-0">
            <div className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">
              {passengers > 1 ? `${passengers} penumpang` : 'per kursi'}
            </div>
            <div className="text-xl font-extrabold text-brand-500">
              {formatCurrency(passengers > 1 ? totalPrice : schedule.price)}
            </div>
            {passengers > 1 && (
              <div className="text-xs text-gray-400 dark:text-gray-500">
                {formatCurrency(schedule.price)}/kursi
              </div>
            )}
            <div className="mt-2">
              {soldOut ? (
                <span className="block text-center text-xs font-semibold px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-400">
                  Habis Terjual
                </span>
              ) : (
                <Link
                  href={`/booking/${schedule.id}?passengers=${passengers}`}
                  className="block text-center btn-brand text-sm py-2.5 px-5"
                >
                  Pilih Kursi
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Badges row */}
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {/* Seat availability */}
            {!soldOut && (
              <span className={cn(
                'inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium',
                seatWarning
                  ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
                  : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
              )}>
                <Users className="w-3 h-3" />
                {seatWarning ? `Sisa ${available} kursi!` : `${available} kursi tersedia`}
              </span>
            )}

            {/* Facilities */}
            {schedule.bus?.facilities?.slice(0, 4).map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                {facilityIcons[f] || null}
                {f}
              </span>
            ))}
            {(schedule.bus?.facilities?.length || 0) > 4 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400">
                +{(schedule.bus?.facilities?.length || 0) - 4} lagi
              </span>
            )}
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-brand-500 transition-colors ml-2 shrink-0"
          >
            Detail {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Expanded detail */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Armada</h4>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{schedule.bus?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{schedule.bus?.brand} · {schedule.bus?.capacity} kursi total</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Plat: {schedule.bus?.plate_number}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Terminal</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Berangkat:</span> {schedule.route?.origin_terminal?.name || 'Terminal Pusat'}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Tiba:</span> {schedule.route?.destination_terminal?.name || 'Terminal Pusat'}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Semua Fasilitas</h4>
                <div className="flex flex-wrap gap-1.5">
                  {schedule.bus?.facilities?.map((f) => (
                    <span key={f} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400">
                      {facilityIcons[f] || null} {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            {schedule.notes && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                <p className="text-xs text-amber-700 dark:text-amber-400"><span className="font-semibold">Info:</span> {schedule.notes}</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export function ScheduleCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="skeleton w-16 h-8 rounded-lg" />
          <div className="flex-1 skeleton h-4 rounded-full" />
          <div className="skeleton w-16 h-8 rounded-lg" />
        </div>
        <div className="text-right">
          <div className="skeleton w-28 h-7 rounded-lg mb-2" />
          <div className="skeleton w-24 h-9 rounded-xl" />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="skeleton w-24 h-6 rounded-full" />
        <div className="skeleton w-16 h-6 rounded-full" />
        <div className="skeleton w-20 h-6 rounded-full" />
      </div>
    </div>
  )
}
