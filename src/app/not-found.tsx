import Link from 'next/link'
import { Bus, Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 brand-gradient rounded-2xl flex items-center justify-center mb-6 shadow-lg">
        <Bus className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-7xl font-extrabold text-brand-500 mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Halaman Tidak Ditemukan</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm">
        Bus yang kamu cari sudah berangkat atau tidak pernah ada di rute ini.
      </p>
      <Link href="/" className="btn-brand flex items-center gap-2 py-3 px-6 inline-flex">
        <Home className="w-4 h-4" /> Kembali ke Beranda
      </Link>
    </div>
  )
}
