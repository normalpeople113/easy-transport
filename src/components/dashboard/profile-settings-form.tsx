'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateProfileSchema, type UpdateProfileInput } from '@/lib/validations'
import { User, Phone, MapPin, CreditCard, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProfileSettingsFormProps {
  profile: any
  userEmail: string
}

export function ProfileSettingsForm({ profile, userEmail }: ProfileSettingsFormProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: profile?.name || '',
      phone: profile?.phone || '',
      ktp_number: profile?.ktp_number || '',
      birth_date: profile?.birth_date || '',
      address: profile?.address || '',
    },
  })

  const onSubmit = async (data: UpdateProfileInput) => {
    setLoading(true)
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    setLoading(false)
    if (res.ok) {
      toast.success('Profil berhasil diperbarui')
      router.refresh()
    } else {
      const json = await res.json()
      toast.error(json.error || 'Gagal memperbarui profil')
    }
  }

  const fields = [
    { name: 'name' as const, label: 'Nama Lengkap', type: 'text', icon: User, placeholder: 'Nama sesuai KTP' },
    { name: 'phone' as const, label: 'No. HP', type: 'tel', icon: Phone, placeholder: '08xxxxxxxxxx' },
    { name: 'ktp_number' as const, label: 'No. KTP', type: 'text', icon: CreditCard, placeholder: '16 digit NIK' },
    { name: 'birth_date' as const, label: 'Tanggal Lahir', type: 'date', icon: Calendar, placeholder: '' },
  ]

  return (
    <div className="space-y-5">
      {/* Avatar section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 brand-gradient rounded-2xl flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">{profile?.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{userEmail}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Member sejak {new Date(profile?.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>
      </div>

      {/* Email (read-only) */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Informasi Akun</h2>
        <div className="mb-4">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
            Email
          </label>
          <div className="input-base bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 cursor-not-allowed flex items-center gap-2">
            <span>{userEmail}</span>
            <span className="ml-auto text-xs bg-gray-200 dark:bg-gray-700 text-gray-500 px-2 py-0.5 rounded-full">Terverifikasi</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Email tidak dapat diubah</p>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Data Diri</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {fields.map(({ name, label, type, icon: Icon, placeholder }) => (
              <div key={name} className={name === 'name' ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                  {label}
                </label>
                <div className="relative">
                  <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    {...register(name)}
                    type={type}
                    placeholder={placeholder}
                    className={cn('input-base pl-10', errors[name] && 'border-red-400 focus:ring-red-400')}
                  />
                </div>
                {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]?.message}</p>}
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Alamat
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <textarea
                  {...register('address')}
                  placeholder="Alamat lengkap"
                  rows={3}
                  className="input-base pl-10 resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading || !isDirty}
              className="btn-brand py-2.5 px-6 text-sm"
            >
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </form>

      {/* Danger zone */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-red-100 dark:border-red-900/30 p-6">
        <h2 className="font-bold text-red-500 mb-2">Zona Bahaya</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Menghapus akun bersifat permanen dan tidak dapat dipulihkan.
        </p>
        <button className="text-sm font-medium text-red-500 border border-red-200 dark:border-red-800 px-4 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
          Hapus Akun
        </button>
      </div>
    </div>
  )
}
