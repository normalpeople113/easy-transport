import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { SessionProvider } from 'next-auth/react'
import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { DashboardHeader } from '@/components/dashboard/header'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect('/login')
  const user = session.user as any
  if (!['admin', 'staff', 'agen'].includes(user.role)) redirect('/dashboard')

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
        <AdminSidebar role={user.role} />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardHeader />
          <main className="flex-1 p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </SessionProvider>
  )
}
