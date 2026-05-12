import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { formatDate, getRoleColor, getRoleLabel } from '@/lib/utils'
import { Users, UserCheck, UserX } from 'lucide-react'
import { AdminUsersClient } from '@/components/admin/users-client'

async function getUsers() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminUsersPage() {
  const session = await auth()
  const user = session?.user as any
  if (user?.role !== 'admin') redirect('/dashboard')

  const users = await getUsers()
  const stats = {
    total: users.length,
    active: users.filter((u: any) => u.is_active).length,
    inactive: users.filter((u: any) => !u.is_active).length,
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Manajemen Pengguna</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stats.total} total pengguna terdaftar</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { icon: Users, label: 'Total', value: stats.total, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { icon: UserCheck, label: 'Aktif', value: stats.active, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { icon: UserX, label: 'Nonaktif', value: stats.inactive, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card flex items-center gap-4">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <AdminUsersClient initialUsers={users} />
    </div>
  )
}
