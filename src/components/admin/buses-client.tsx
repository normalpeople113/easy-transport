'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Bus, X, Check } from 'lucide-react'
import { busSchema, type BusInput } from '@/lib/validations'
import { getBusClassLabel, getBusClassColor, cn } from '@/lib/utils'
import type { Bus as BusType } from '@/types'

const FACILITIES = ['AC', 'WiFi', 'Toilet', 'Selimut', 'Bantal', 'Snack', 'Makan', 'USB Charger', 'Entertainment', 'Seat Massager']
const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  maintenance: 'bg-amber-100 text-amber-700',
  retired: 'bg-gray-100 text-gray-500',
}

interface BusesClientProps {
  initialBuses: BusType[]
}

export function BusesClient({ initialBuses }: BusesClientProps) {
  const [buses, setBuses] = useState(initialBuses)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<BusInput>({
    resolver: zodResolver(busSchema),
    defaultValues: { status: 'active', capacity: 36, facilities: [] },
  })

  const openAdd = () => {
    reset({ status: 'active', capacity: 36, facilities: [], class: 'executive' })
    setSelectedFacilities([])
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (bus: BusType) => {
    reset({
      plate_number: bus.plate_number,
      name: bus.name,
      class: bus.class,
      capacity: bus.capacity,
      brand: bus.brand || '',
      manufacture_year: bus.manufacture_year,
      status: bus.status,
      facilities: bus.facilities,
      notes: bus.notes || '',
    })
    setSelectedFacilities(bus.facilities)
    setEditingId(bus.id)
    setShowForm(true)
  }

  const toggleFacility = (f: string) => {
    const next = selectedFacilities.includes(f)
      ? selectedFacilities.filter(x => x !== f)
      : [...selectedFacilities, f]
    setSelectedFacilities(next)
    setValue('facilities', next)
  }

  const onSubmit = async (data: BusInput) => {
    data.facilities = selectedFacilities
    setLoading(true)
    const url = editingId ? `/api/admin/buses/${editingId}` : '/api/admin/buses'
    const method = editingId ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    setLoading(false)
    if (res.ok) {
      const json = await res.json()
      if (editingId) {
        setBuses(prev => prev.map(b => b.id === editingId ? { ...b, ...json } : b))
        toast.success('Armada berhasil diperbarui')
      } else {
        setBuses(prev => [json, ...prev])
        toast.success('Armada berhasil ditambahkan')
      }
      setShowForm(false)
      setEditingId(null)
    } else {
      const json = await res.json()
      toast.error(json.error || 'Terjadi kesalahan')
    }
  }

  const deleteBus = async (id: string) => {
    if (!confirm('Hapus armada ini?')) return
    const res = await fetch(`/api/admin/buses/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setBuses(prev => prev.filter(b => b.id !== id))
      toast.success('Armada dihapus')
    } else toast.error('Gagal menghapus')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Manajemen Armada</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{buses.length} unit terdaftar</p>
        </div>
        <button onClick={openAdd} className="btn-brand flex items-center gap-2 text-sm py-2.5">
          <Plus className="w-4 h-4" /> Tambah Bus
        </button>
      </div>

      {/* Bus grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {buses.map((bus) => (
          <div key={bus.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center">
                  <Bus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{bus.name}</p>
                  <p className="text-xs font-mono text-gray-400 dark:text-gray-500">{bus.plate_number}</p>
                </div>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[bus.status] || ''}`}>
                {bus.status === 'active' ? 'Aktif' : bus.status === 'maintenance' ? 'Servis' : 'Pensiun'}
              </span>
            </div>

            <div className="flex gap-2 mb-3">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getBusClassColor(bus.class)}`}>
                {getBusClassLabel(bus.class)}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                {bus.capacity} kursi
              </span>
              {bus.brand && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                  {bus.brand}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
              {bus.facilities.slice(0, 4).map(f => (
                <span key={f} className="text-xs px-2 py-0.5 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-lg">{f}</span>
              ))}
              {bus.facilities.length > 4 && (
                <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-400 rounded-lg">+{bus.facilities.length - 4}</span>
              )}
            </div>

            <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button onClick={() => openEdit(bus)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-500 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-xl transition-all">
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button onClick={() => deleteBus(bus.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all">
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 w-full max-w-xl my-8 shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white">{editingId ? 'Edit Armada' : 'Tambah Armada'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Nama Bus *</label>
                  <input {...register('name')} placeholder="Srikandi Executive 01" className={cn('input-base', errors.name && 'border-red-400')} />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Nomor Plat *</label>
                  <input {...register('plate_number')} placeholder="AD-1234-AB" className={cn('input-base', errors.plate_number && 'border-red-400')} />
                  {errors.plate_number && <p className="text-red-500 text-xs mt-1">{errors.plate_number.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Merek</label>
                  <input {...register('brand')} placeholder="Mercedes, Volvo..." className="input-base" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Kelas *</label>
                  <select {...register('class')} className="input-base">
                    <option value="economy">Economy</option>
                    <option value="executive">Executive</option>
                    <option value="first_class">First Class</option>
                    <option value="vip">VIP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Kapasitas *</label>
                  <input {...register('capacity', { valueAsNumber: true })} type="number" min={10} max={60} className={cn('input-base', errors.capacity && 'border-red-400')} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Tahun</label>
                  <input {...register('manufacture_year', { valueAsNumber: true })} type="number" placeholder="2023" className="input-base" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Status *</label>
                  <select {...register('status')} className="input-base">
                    <option value="active">Aktif</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="retired">Pensiun</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Fasilitas</label>
                <div className="flex flex-wrap gap-2">
                  {FACILITIES.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFacility(f)}
                      className={cn(
                        'flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border transition-all',
                        selectedFacilities.includes(f)
                          ? 'bg-brand-500 border-brand-500 text-white'
                          : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-brand-300'
                      )}
                    >
                      {selectedFacilities.includes(f) && <Check className="w-3 h-3" />}
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Catatan</label>
                <textarea {...register('notes')} rows={2} className="input-base resize-none" placeholder="Catatan tambahan..." />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-outline text-sm py-2.5">
                  Batal
                </button>
                <button type="submit" disabled={loading} className="flex-1 btn-brand text-sm py-2.5">
                  {loading ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Armada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
