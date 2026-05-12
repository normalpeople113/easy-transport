import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { SessionProvider } from 'next-auth/react'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </SessionProvider>
  )
}
