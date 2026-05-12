'use client'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const classes = [
  { value: '', label: 'Semua Kelas' },
  { value: 'economy', label: 'Economy' },
  { value: 'executive', label: 'Executive' },
  { value: 'first_class', label: 'First Class' },
  { value: 'vip', label: 'VIP' },
]

const sortOptions = [
  { value: 'departure', label: 'Jam Berangkat' },
  { value: 'price_asc', label: 'Harga Termurah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
]

const departureSlots = [
  { value: 'morning', label: 'Pagi', sub: '04.00–12.00' },
  { value: 'afternoon', label: 'Siang', sub: '12.00–18.00' },
  { value: 'evening', label: 'Malam', sub: '18.00–24.00' },
]

export function SearchFilters({ currentParams }: { currentParams: Record<string, string | undefined> }) {
  const router = useRouter()
  const pathname = usePathname()

  const updateParam = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(currentParams as Record<string, string>)
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`${pathname}?${params.toString()}`)
  }, [currentParams, pathname, router])

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 sticky top-24">
      <div className="flex items-center gap-2 mb-5">
        <SlidersHorizontal className="w-4 h-4 text-brand-500" />
        <h3 className="font-bold text-gray-900 dark:text-white text-sm">Filter</h3>
      </div>

      {/* Sort */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5">Urutkan</p>
        <div className="space-y-1.5">
          {sortOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => updateParam('sort', opt.value)}
              className={cn(
                'w-full text-left text-sm px-3 py-2 rounded-xl transition-all',
                (currentParams.sort || 'departure') === opt.value
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Class */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5">Kelas Bus</p>
        <div className="space-y-1.5">
          {classes.map(cls => (
            <button
              key={cls.value}
              onClick={() => updateParam('class', cls.value)}
              className={cn(
                'w-full text-left text-sm px-3 py-2 rounded-xl transition-all',
                (currentParams.class || '') === cls.value
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              {cls.label}
            </button>
          ))}
        </div>
      </div>

      {/* Departure time */}
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5">Waktu Berangkat</p>
        <div className="space-y-1.5">
          {departureSlots.map(slot => (
            <button
              key={slot.value}
              onClick={() => updateParam('time', currentParams.time === slot.value ? '' : slot.value)}
              className={cn(
                'w-full text-left px-3 py-2 rounded-xl transition-all',
                currentParams.time === slot.value
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              )}
            >
              <span className="text-sm font-medium block">{slot.label}</span>
              <span className="text-xs text-gray-400">{slot.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
