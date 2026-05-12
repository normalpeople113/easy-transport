'use client'
import { useSession } from 'next-auth/react'
import { Bell, Menu, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import Link from 'next/link'

export function DashboardHeader() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()

  return (
    <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center px-6 gap-4">
      <button className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
        <Menu className="w-4 h-4 text-gray-500" />
      </button>

      <div className="flex-1" />

      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <Link href="/dashboard/notifications" className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
      </Link>

      <div className="w-8 h-8 brand-gradient rounded-xl flex items-center justify-center text-white text-xs font-bold">
        {session?.user?.name?.charAt(0)?.toUpperCase() || 'U'}
      </div>
    </header>
  )
}
