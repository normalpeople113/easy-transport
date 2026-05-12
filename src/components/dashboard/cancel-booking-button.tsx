'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { X } from 'lucide-react'

interface CancelBookingButtonProps {
  bookingId: string
  bookingCode: string
}

export function CancelBookingButton({ bookingId, bookingCode }: CancelBookingButtonProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const cancel = async () => {
    if (!reason.trim()) { toast.error('Isi alasan pembatalan'); return }
    setLoading(true)
    const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    })
    setLoading(false)
    if (res.ok) {
      toast.success('Pemesanan berhasil dibatalkan')
      setOpen(false)
      router.refresh()
    } else {
      const data = await res.json()
      toast.error(data.error || 'Gagal membatalkan')
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-500 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
      >
        <X className="w-4 h-4" /> Batalkan Pesanan
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Batalkan Pemesanan?</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Kode: <span className="font-mono font-bold text-brand-500">{bookingCode}</span>
              <br />Pembatalan mungkin dikenakan biaya sesuai kebijakan.
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Alasan pembatalan..."
              rows={3}
              className="input-base resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 btn-outline text-sm py-2.5"
              >
                Batal
              </button>
              <button
                onClick={cancel}
                disabled={loading}
                className="flex-1 py-2.5 text-sm font-semibold bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all disabled:opacity-50"
              >
                {loading ? 'Memproses...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
