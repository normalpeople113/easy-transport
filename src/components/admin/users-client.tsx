'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { Search, MoreVertical, ShieldCheck, ShieldOff } from 'lucide-react'
import { formatDate, getRoleColor, getRoleLabel } from '@/lib/utils'

interface AdminUsersClientProps {
  initialUsers: any[]
}

export function AdminUsersClient({ initialUsers }: AdminUsersClientProps) {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [actionMenu, setActionMenu] = useState<string | null>(null)

  const filtered = users.filter(u => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'all' || u.role === filterRole
    return matchSearch && matchRole
  })

  const toggleActive = async (userId: string, current: boolean) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    })
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: !current } : u))
      toast.success(current ? 'Akun dinonaktifkan' : 'Akun diaktifkan')
    } else toast.error('Gagal mengubah status')
    setActionMenu(null)
  }

  const changeRole = async (userId: string, role: string) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    if (res.ok) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u))
      toast.success('Role berhasil diubah')
    } else toast.error('Gagal mengubah role')
    setActionMenu(null)
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
      {/* Toolbar */}
      <div className="flex gap-3 p-4 border-b border-gray-100 dark:border-gray-800">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama atau email..."
            className="input-base pl-9 text-sm"
          />
        </div>
        <select
          value={filterRole}
          onChange={e => setFilterRole(e.target.value)}
          className="input-base text-sm w-40"
        >
          <option value="all">Semua Role</option>
          <option value="customer">Pelanggan</option>
          <option value="staff">Staff</option>
          <option value="agen">Agen</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              {['Pengguna', 'Role', 'Bergabung', 'Poin', 'Status', 'Aksi'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-sm text-gray-400 dark:text-gray-500">Tidak ada pengguna ditemukan</td></tr>
            ) : filtered.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {u.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{u.phone || u.id.slice(0, 8) + '...'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getRoleColor(u.role)}`}>
                    {getRoleLabel(u.role)}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {formatDate(u.created_at, 'dd MMM yyyy')}
                </td>
                <td className="px-4 py-3.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {u.points?.toLocaleString('id-ID') || 0}
                </td>
                <td className="px-4 py-3.5">
                  <span className={`flex items-center gap-1.5 w-fit text-xs font-medium px-2.5 py-1 rounded-full ${
                    u.is_active
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    {u.is_active ? <ShieldCheck className="w-3 h-3" /> : <ShieldOff className="w-3 h-3" />}
                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3.5 relative">
                  <button
                    onClick={() => setActionMenu(actionMenu === u.id ? null : u.id)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                  {actionMenu === u.id && (
                    <div className="absolute right-4 top-full mt-1 w-44 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-lg z-10 py-1.5">
                      <button
                        onClick={() => toggleActive(u.id, u.is_active)}
                        className="w-full text-left px-3 py-2 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        {u.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                      </button>
                      <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
                      <p className="px-3 py-1 text-xs text-gray-400 font-semibold uppercase tracking-wider">Ubah Role</p>
                      {['customer', 'staff', 'agen', 'admin'].filter(r => r !== u.role).map(role => (
                        <button
                          key={role}
                          onClick={() => changeRole(u.id, role)}
                          className="w-full text-left px-3 py-2 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 capitalize"
                        >
                          Jadikan {getRoleLabel(role)}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
