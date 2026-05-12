'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Bus, LayoutDashboard, Ticket, Map, Users, Settings, BarChart2, LogOut, CheckSquare, ClipboardList, DollarSign } from 'lucide-react'
import { cn, getRoleLabel, getRoleColor } from '@/lib/utils'

type NavItem = { href: string; icon: React.ElementType; label: string; roles: string[] }

const navItems: NavItem[] = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'staff', 'agen'] },
  { href: '/admin/bookings', icon: Ticket, label: 'Pemesanan', roles: ['admin', 'staff', 'agen'] },
  { href: '/admin/buses', icon: Bus, label: 'Armada', roles: ['admin'] },
  { href: '/admin/routes', icon: Map, label: 'Rute & Jadwal', roles: ['admin'] },
  { href: '/admin/users', icon: Users, label: 'Pengguna', roles: ['admin'] },
  { href: '/admin/checkin', icon: CheckSquare, label: 'Check-in', roles: ['admin', 'staff'] },
  { href: '/admin/manifest', icon: ClipboardList, label: 'Manifest', roles: ['admin', 'staff'] },
  { href: '/admin/commission', icon: DollarSign, label: 'Komisi', roles: ['admin', 'agen'] },
  { href: '/admin/analytics', icon: BarChart2, label: 'Analitik', roles: ['admin'] },
  { href: '/admin/settings', icon: Settings, label: 'Pengaturan', roles: ['admin'] },
]

export function AdminSidebar({ role }: { role: string }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user as any

  const filteredNav = navItems.filter(item => item.roles.includes(role))

  return (
    <aside className="hidden lg:flex w-56 flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800">
      <div className="p-5 border-b border-gray-100 dark:border-gray-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center">
            <Bus className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 dark:text-white text-sm">Rosalia</span>
            <span className="font-bold text-brand-500 text-sm"> Indah</span>
          </div>
        </Link>
      </div>

      <div className="p-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getRoleColor(role)}`}>
              {getRoleLabel(role)}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {filteredNav.map((item) => {
          const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn('admin-sidebar-link', active && 'active')}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-0.5">
        <Link href="/dashboard" className="admin-sidebar-link">
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          Portal Pelanggan
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="admin-sidebar-link w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Keluar
        </button>
      </div>
    </aside>
  )
}
