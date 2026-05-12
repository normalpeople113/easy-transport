import { auth } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { ProfileSettingsForm } from '@/components/dashboard/profile-settings-form'

export default async function SettingsPage() {
  const session = await auth()
  const user = session!.user as any
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pengaturan Akun</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Kelola profil dan preferensi akun Anda</p>
      </div>
      <ProfileSettingsForm profile={profile} userEmail={user.email || ''} />
    </div>
  )
}
