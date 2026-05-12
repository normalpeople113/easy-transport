'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { cn, generateSeatLayout } from '@/lib/utils'
import type { Bus } from '@/types'

interface SeatPickerProps {
  bus: Bus
  takenSeats: string[]
  maxSelect: number
  onChange: (seats: string[]) => void
}

export function SeatPicker({ bus, takenSeats, maxSelect, onChange }: SeatPickerProps) {
  const [selected, setSelected] = useState<string[]>([])
  const seats = generateSeatLayout(bus.capacity, bus.class)
  const rows = Math.max(...seats.map(s => s.row))
  const isVip = bus.class === 'vip'

  const toggle = (seatNum: string) => {
    if (takenSeats.includes(seatNum)) return
    setSelected(prev => {
      const next = prev.includes(seatNum)
        ? prev.filter(s => s !== seatNum)
        : prev.length < maxSelect
          ? [...prev, seatNum]
          : prev
      onChange(next)
      return next
    })
  }

  const colLabels = isVip ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D']

  return (
    <div>
      {/* Legend */}
      <div className="flex items-center gap-6 mb-5">
        {[
          { cls: 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700', label: 'Tersedia' },
          { cls: 'bg-brand-500 border-brand-600', label: 'Dipilih' },
          { cls: 'bg-gray-300 dark:bg-gray-700 border-gray-300 dark:border-gray-600', label: 'Terisi' },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-2">
            <div className={cn('w-5 h-5 rounded border-2', cls)} />
            <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
          </div>
        ))}
        <div className="ml-auto text-xs font-medium text-gray-600 dark:text-gray-400">
          Dipilih: <span className="text-brand-500 font-bold">{selected.length}</span>/{maxSelect}
        </div>
      </div>

      {/* Bus frame */}
      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-5 bg-gray-50 dark:bg-gray-900/50">
        {/* Driver area */}
        <div className="flex items-center justify-between mb-5 pb-4 border-b-2 border-dashed border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
              <span className="text-lg">🚌</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">{bus.name}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{bus.class.replace('_', ' ').toUpperCase()} · {bus.capacity} kursi</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 dark:text-gray-500">Kemudi</p>
            <span className="text-xl">🧑‍✈️</span>
          </div>
        </div>

        {/* Column labels */}
        <div className="flex mb-2 pl-8">
          {colLabels.slice(0, isVip ? 1 : 2).map(l => (
            <div key={l} className="w-9 text-center text-xs font-semibold text-gray-400 dark:text-gray-500">{l}</div>
          ))}
          <div className={isVip ? 'w-6' : 'w-8'} />
          {colLabels.slice(isVip ? 1 : 2).map(l => (
            <div key={l} className="w-9 text-center text-xs font-semibold text-gray-400 dark:text-gray-500">{l}</div>
          ))}
        </div>

        {/* Seats */}
        <div className="space-y-2">
          {Array.from({ length: rows }, (_, i) => i + 1).map(row => {
            const rowSeats = seats.filter(s => s.row === row)
            const leftSeats = rowSeats.filter(s => s.col < (isVip ? 1 : 2))
            const rightSeats = rowSeats.filter(s => s.col >= (isVip ? 1 : 2))

            return (
              <div key={row} className="flex items-center gap-0">
                <div className="w-7 text-center text-xs text-gray-400 dark:text-gray-500 shrink-0">{row}</div>

                {/* Left pair */}
                <div className="flex gap-1.5">
                  {leftSeats.map(seat => (
                    <SeatButton
                      key={seat.number}
                      number={seat.number}
                      taken={takenSeats.includes(seat.number)}
                      selected={selected.includes(seat.number)}
                      disabled={!selected.includes(seat.number) && selected.length >= maxSelect && !takenSeats.includes(seat.number)}
                      onClick={() => toggle(seat.number)}
                    />
                  ))}
                </div>

                {/* Aisle */}
                <div className={isVip ? 'w-6' : 'w-8'} />

                {/* Right pair/single */}
                <div className="flex gap-1.5">
                  {rightSeats.map(seat => (
                    <SeatButton
                      key={seat.number}
                      number={seat.number}
                      taken={takenSeats.includes(seat.number)}
                      selected={selected.includes(seat.number)}
                      disabled={!selected.includes(seat.number) && selected.length >= maxSelect && !takenSeats.includes(seat.number)}
                      onClick={() => toggle(seat.number)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Rear */}
        <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-200 dark:border-gray-700 text-center">
          <span className="text-xs text-gray-400 dark:text-gray-500">Pintu Belakang</span>
        </div>
      </div>

      {/* Selection summary */}
      {selected.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex flex-wrap gap-2"
        >
          <span className="text-xs text-gray-500 dark:text-gray-400 self-center">Kursi dipilih:</span>
          {selected.map(s => (
            <span key={s} className="inline-flex items-center gap-1 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-semibold px-2.5 py-1 rounded-lg">
              {s}
              <button onClick={() => toggle(s)} className="ml-0.5 hover:text-brand-800">×</button>
            </span>
          ))}
        </motion.div>
      )}
    </div>
  )
}

function SeatButton({
  number, taken, selected, disabled, onClick,
}: {
  number: string
  taken: boolean
  selected: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      whileTap={!taken && !disabled ? { scale: 0.9 } : {}}
      onClick={onClick}
      disabled={taken || (disabled && !selected)}
      title={taken ? 'Kursi terisi' : `Kursi ${number}`}
      className={cn(
        'w-9 h-10 rounded-lg border-2 text-xs font-bold transition-all duration-150 relative',
        // Headrest shape via pseudo
        'before:absolute before:-top-1.5 before:left-1 before:right-1 before:h-1.5 before:rounded-t-md',
        taken
          ? 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 cursor-not-allowed before:bg-gray-300 dark:before:bg-gray-600'
          : selected
            ? 'bg-brand-500 border-brand-600 text-white cursor-pointer before:bg-brand-600'
            : disabled
              ? 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300 cursor-not-allowed before:bg-gray-200 dark:before:bg-gray-700'
              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 cursor-pointer hover:border-brand-400 hover:text-brand-500 before:bg-gray-200 dark:before:bg-gray-700'
      )}
    >
      {number}
    </motion.button>
  )
}
