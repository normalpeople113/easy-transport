'use client'
import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { SeatPicker } from './seat-picker'
import { OrderSummary } from './order-summary'
import { bookingSchema, type BookingInput } from '@/lib/validations'
import { formatTime, formatDate, getBusClassLabel, cn } from '@/lib/utils'
import type { Schedule } from '@/types'
import { User, CreditCard, CheckCircle, ChevronRight, ArrowLeft } from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Pilih Kursi', icon: '🪑' },
  { id: 2, label: 'Data Penumpang', icon: '👤' },
  { id: 3, label: 'Pembayaran', icon: '💳' },
]

const PAYMENT_METHODS = [
  { id: 'bca_va', label: 'BCA Virtual Account', logo: '🏦' },
  { id: 'mandiri_va', label: 'Mandiri Virtual Account', logo: '🏦' },
  { id: 'bni_va', label: 'BNI Virtual Account', logo: '🏦' },
  { id: 'gopay', label: 'GoPay', logo: '💚' },
  { id: 'ovo', label: 'OVO', logo: '💜' },
  { id: 'dana', label: 'DANA', logo: '💙' },
  { id: 'qris', label: 'QRIS', logo: '📱' },
  { id: 'credit_card', label: 'Kartu Kredit/Debit', logo: '💳' },
]

interface BookingFormProps {
  schedule: Schedule
  takenSeats: string[]
  passengers: number
  userId: string
}

export function BookingForm({ schedule, takenSeats, passengers, userId }: BookingFormProps) {
  const [step, setStep] = useState(1)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [discount, setDiscount] = useState(0)
  const [promoCode, setPromoCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  const { register, handleSubmit, watch, control, formState: { errors } } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      schedule_id: schedule.id,
      seats: Array.from({ length: passengers }, () => ({
        seat_number: '',
        passenger_name: '',
        passenger_ktp: '',
        passenger_phone: '',
        gender: 'any' as const,
        is_child: false,
      })),
      payment_method: '',
    },
  })

  const { fields } = useFieldArray({ control, name: 'seats' })
  const watchedSeats = watch('seats')
  const watchedPayment = watch('payment_method')

  const canProceedStep1 = selectedSeats.length === passengers
  const canProceedStep2 = watchedSeats.every(s => s.passenger_name.trim().length >= 2)

  const nextStep = () => {
    if (step === 1 && !canProceedStep1) {
      toast.error(`Pilih ${passengers} kursi terlebih dahulu`)
      return
    }
    if (step === 2 && !canProceedStep2) {
      toast.error('Lengkapi nama semua penumpang')
      return
    }
    setStep(s => Math.min(s + 1, 3))
  }

  const onSubmit = async (data: BookingInput) => {
    data.seats = data.seats.map((s, i) => ({ ...s, seat_number: selectedSeats[i] }))
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, promo_code: promoCode }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Gagal membuat pesanan')
      toast.success('Pesanan berhasil dibuat!')
      router.push(`/dashboard/bookings/${json.booking_code}`)
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex items-center gap-2.5">
              <div className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all',
                step > s.id ? 'bg-green-500 text-white' :
                step === s.id ? 'brand-gradient text-white' :
                'bg-gray-100 dark:bg-gray-800 text-gray-400'
              )}>
                {step > s.id ? <CheckCircle className="w-4 h-4" /> : s.icon}
              </div>
              <div className="hidden sm:block">
                <p className={cn('text-xs font-semibold', step >= s.id ? 'text-gray-900 dark:text-white' : 'text-gray-400')}>{s.label}</p>
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('flex-1 h-0.5 mx-3', step > s.id ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700')} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        {/* Main content */}
        <div>
          <AnimatePresence mode="wait">
            {/* STEP 1: Seat picker */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
                  <h2 className="font-bold text-gray-900 dark:text-white mb-1">Pilih Kursi</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Pilih {passengers} kursi untuk perjalananmu</p>

                  {/* Journey info */}
                  <div className="flex items-center justify-between p-4 brand-gradient-subtle dark:bg-brand-900/20 rounded-xl mb-6">
                    <div className="text-center">
                      <div className="text-xl font-extrabold text-gray-900 dark:text-white">{formatTime(schedule.departure_time)}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{schedule.route?.origin_city?.name}</div>
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 text-center">
                      <div>{getBusClassLabel(schedule.bus?.class || '')}</div>
                      <div className="w-16 h-px bg-gray-300 dark:bg-gray-600 my-1.5 mx-auto" />
                      <div>{schedule.bus?.name}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-extrabold text-gray-900 dark:text-white">{formatTime(schedule.arrival_time)}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{schedule.route?.destination_city?.name}</div>
                    </div>
                  </div>

                  <SeatPicker
                    bus={schedule.bus!}
                    takenSeats={takenSeats}
                    maxSelect={passengers}
                    onChange={setSelectedSeats}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 2: Passenger data */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-5">
                  <h2 className="font-bold text-gray-900 dark:text-white">Data Penumpang</h2>
                  {fields.map((field, idx) => (
                    <div key={field.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-5">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-7 h-7 brand-gradient rounded-lg flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                          Penumpang {idx + 1} — Kursi {selectedSeats[idx] || '-'}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Nama Lengkap *</label>
                          <input
                            {...register(`seats.${idx}.passenger_name`)}
                            placeholder="Sesuai KTP"
                            className="input-base"
                          />
                          {errors.seats?.[idx]?.passenger_name && (
                            <p className="text-red-500 text-xs mt-1">{errors.seats[idx]?.passenger_name?.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">No. KTP / Paspor</label>
                          <input {...register(`seats.${idx}.passenger_ktp`)} placeholder="Opsional" className="input-base" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">No. HP</label>
                          <input {...register(`seats.${idx}.passenger_phone`)} placeholder="08xx" className="input-base" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Jenis Kelamin</label>
                          <select {...register(`seats.${idx}.gender`)} className="input-base">
                            <option value="any">Pilih</option>
                            <option value="male">Laki-laki</option>
                            <option value="female">Perempuan</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-3 self-end pb-1">
                          <input type="checkbox" {...register(`seats.${idx}.is_child`)} id={`child-${idx}`} className="w-4 h-4 accent-brand-500" />
                          <label htmlFor={`child-${idx}`} className="text-sm text-gray-600 dark:text-gray-400">Anak-anak (harga anak)</label>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Catatan (opsional)</label>
                    <textarea
                      {...register('notes')}
                      placeholder="Permintaan khusus, alergi, dll."
                      rows={2}
                      className="input-base resize-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Payment */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
                  <h2 className="font-bold text-gray-900 dark:text-white mb-5">Metode Pembayaran</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PAYMENT_METHODS.map(pm => (
                      <label
                        key={pm.id}
                        className={cn(
                          'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                          watchedPayment === pm.id
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                            : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
                        )}
                      >
                        <input type="radio" {...register('payment_method')} value={pm.id} className="sr-only" />
                        <span className="text-xl">{pm.logo}</span>
                        <span className={cn('text-sm font-medium', watchedPayment === pm.id ? 'text-brand-600 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300')}>
                          {pm.label}
                        </span>
                        {watchedPayment === pm.id && (
                          <CheckCircle className="w-4 h-4 text-brand-500 ml-auto" />
                        )}
                      </label>
                    ))}
                  </div>
                  {errors.payment_method && (
                    <p className="text-red-500 text-xs mt-2">{errors.payment_method.message}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="flex gap-3 mt-5">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="btn-outline flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn-brand flex items-center gap-2 ml-auto"
              >
                Lanjutkan <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || !watchedPayment}
                className="btn-brand flex items-center gap-2 ml-auto"
              >
                {submitting ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Memproses...</>
                ) : (
                  <><CreditCard className="w-4 h-4" /> Bayar Sekarang</>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Order summary sidebar */}
        <OrderSummary
          schedule={schedule}
          selectedSeats={selectedSeats}
          passengerData={watchedSeats}
          onPromoApplied={(disc, code) => { setDiscount(disc); setPromoCode(code) }}
        />
      </div>
    </form>
  )
}
