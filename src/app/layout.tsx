import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { ThemeProvider } from '@/components/layout/theme-provider'
import { Toaster } from 'sonner'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Rosalia Indah — Tiket Bus Online',
    template: '%s | Rosalia Indah',
  },
  description: 'Pesan tiket bus online Rosalia Indah. Rute lengkap, armada premium, harga terjangkau.',
  keywords: ['tiket bus', 'rosalia indah', 'bus solo', 'bus jakarta', 'pesan tiket online'],
  authors: [{ name: 'Rosalia Indah' }],
  creator: 'Rosalia Indah',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: 'Rosalia Indah — Tiket Bus Online',
    description: 'Pesan tiket bus online Rosalia Indah. Rute lengkap, armada premium, harga terjangkau.',
    siteName: 'Rosalia Indah',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rosalia Indah — Tiket Bus Online',
    description: 'Pesan tiket bus online Rosalia Indah.',
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${jakarta.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: { fontFamily: 'var(--font-jakarta)' },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
