'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Bus, Home, Ticket, Settings, Bell, LogOut, Star, MapPin } from 'lucide-react'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Beranda' },
  { href: '/dashboard/bookings', icon: Ticket, label: 'Pemesanan Saya' },
  { href: '/dashboard/notifications', icon: Bell, label: 'Notifikasi' },
  { href: '/dashboard/settings', icon: Settings, label: 'Pengaturan' },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user as any

  return (
    <aside className="hidden lg:flex w-56 flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 min-h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center">
            <Bus className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-sm">
            Rosalia <span className="text-brand-500">Indah</span>
          </span>
        </Link>
      </div>

      {/* User card */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium capitalize">
                {user?.membership_level || 'Silver'}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-gray-500 dark:text-gray-400">Poin Reward</span>
          <span className="font-bold text-brand-500">{user?.points?.toLocaleString('id-ID') || 0}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'admin-sidebar-link',
                active && 'active'
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
        <Link href="/" className="admin-sidebar-link">
          <MapPin className="w-4 h-4 shrink-0" />
          Pesan Tiket
        </Link>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800">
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
