'use client'
import { formatCurrency, formatDate, formatTime, getBusClassLabel } from '@/lib/utils'
import type { Schedule } from '@/types'
import { Shield, Tag } from 'lucide-react'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface OrderSummaryProps {
  schedule: Schedule
  selectedSeats: string[]
  passengerData: { name: string; is_child: boolean }[]
  promoCode?: string
  onPromoApplied: (discount: number, code: string) => void
}

const SERVICE_FEE = 5000

export function OrderSummary({
  schedule, selectedSeats, passengerData, promoCode, onPromoApplied
}: OrderSummaryProps) {
  const [code, setCode] = useState(promoCode || '')
  const [discount, setDiscount] = useState(0)
  const [checking, setChecking] = useState(false)

  const adultCount = passengerData.filter(p => !p.is_child).length
  const childCount = passengerData.filter(p => p.is_child).length
  const subtotal = (adultCount * schedule.price) + (childCount * (schedule.price_child || schedule.price * 0.75))
  const total = subtotal + SERVICE_FEE - discount

  const checkPromo = async () => {
    if (!code.trim()) return
    setChecking(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('promotions')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .gte('end_date', new Date().toISOString())
      .lte('start_date', new Date().toISOString())
      .single()

    setChecking(false)
    if (!data) { toast.error('Kode promo tidak valid atau sudah kadaluarsa'); return }
    if (subtotal < data.min_purchase) {
      toast.error(`Minimum pembelian ${formatCurrency(data.min_purchase)}`)
      return
    }
    const disc = data.type === 'percentage'
      ? Math.min((subtotal * data.value) / 100, data.max_discount || Infinity)
      : data.value
    setDiscount(disc)
    onPromoApplied(disc, code.toUpperCase())
    toast.success(`Promo "${data.name}" berhasil! Hemat ${formatCurrency(disc)}`)
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 sticky top-24">
      <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <span>Ringkasan Pesanan</span>
      </h3>

      {/* Route info */}
      <div className="brand-gradient-subtle dark:bg-brand-900/20 rounded-xl p-3.5 mb-4">
        <p className="font-bold text-brand-700 dark:text-brand-400 text-sm">
          {schedule.route?.origin_city?.name} → {schedule.route?.destination_city?.name}
        </p>
        <p className="text-xs text-brand-600/70 dark:text-brand-500/70 mt-0.5">
          {formatDate(schedule.departure_time)} · {formatTime(schedule.departure_time)} WIB
        </p>
        <p className="text-xs text-brand-600/70 dark:text-brand-500/70 mt-0.5">
          {schedule.bus?.name} · {getBusClassLabel(schedule.bus?.class || '')}
        </p>
      </div>

      {/* Seats */}
      {selectedSeats.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Kursi</p>
          <div className="flex flex-wrap gap-1.5">
            {selectedSeats.map(s => (
              <span key={s} className="text-xs font-bold px-2 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-lg">{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown */}
      <div className="space-y-2 mb-4">
        {adultCount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Dewasa × {adultCount}</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(schedule.price * adultCount)}</span>
          </div>
        )}
        {childCount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Anak × {childCount}</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency((schedule.price_child || schedule.price * 0.75) * childCount)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Biaya layanan</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(SERVICE_FEE)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-600 dark:text-green-400 flex items-center gap-1"><Tag className="w-3 h-3" /> Diskon promo</span>
            <span className="font-medium text-green-600 dark:text-green-400">-{formatCurrency(discount)}</span>
          </div>
        )}
      </div>

      {/* Promo */}
      <div className="mb-4">
        <div className="flex gap-2">
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="Kode promo"
            className="flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
          />
          <button
            onClick={checkPromo}
            disabled={checking || !code}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 hover:bg-brand-100 disabled:opacity-50 transition-all"
          >
            {checking ? '...' : 'Pakai'}
          </button>
        </div>
      </div>

      {/* Total */}
      <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mb-4">
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-900 dark:text-white">Total Bayar</span>
          <span className="text-xl font-extrabold text-brand-500">{formatCurrency(Math.max(0, total))}</span>
        </div>
      </div>

      {/* Trust badge */}
      <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
        <Shield className="w-3.5 h-3.5 text-green-500 shrink-0" />
        <span>Pembayaran aman & terenkripsi SSL</span>
      </div>
    </div>
  )
}
