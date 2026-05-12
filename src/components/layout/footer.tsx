import Link from 'next/link'
import { Bus, Phone, Mail, MapPin, Instagram, Facebook, Youtube } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-white text-base">Rosalia</span>
                <span className="font-bold text-brand-500 text-base"> Indah</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5">
              Armada bus premium terpercaya sejak 1989. Melayani ribuan penumpang setiap hari dengan standar keamanan tertinggi.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Facebook, label: 'Facebook' },
                { icon: Youtube, label: 'YouTube' },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-brand-500 text-gray-400 hover:text-white flex items-center justify-center transition-all duration-150"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Layanan */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Layanan</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/jadwal', label: 'Cek Jadwal' },
                { href: '/booking', label: 'Pesan Tiket' },
                { href: '/cek-booking', label: 'Cek Pemesanan' },
                { href: '/armada', label: 'Armada Kami' },
                { href: '/agen', label: 'Daftar Agen' },
                { href: '/promo', label: 'Promo & Diskon' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm hover:text-brand-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Rute Populer */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Rute Populer</h4>
            <ul className="space-y-2.5">
              {[
                'Solo → Jakarta',
                'Semarang → Surabaya',
                'Yogyakarta → Bandung',
                'Solo → Surabaya',
                'Jakarta → Bali',
                'Semarang → Jakarta',
              ].map((route) => (
                <li key={route}>
                  <Link href={`/jadwal?q=${encodeURIComponent(route)}`} className="text-sm hover:text-brand-400 transition-colors">
                    {route}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Kontak</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                <span className="text-sm">Jl. Slamet Riyadi No. 123, Solo, Jawa Tengah 57141</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="text-sm">0271-123456 (24 jam)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="text-sm">cs@rosaliaindah.co.id</span>
              </li>
            </ul>
            <div className="mt-5 p-3 bg-gray-900 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">WhatsApp CS</p>
              <a href="https://wa.me/62271123456" className="text-sm text-green-400 font-medium hover:text-green-300 transition-colors">
                +62 271 123 456
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs">© {new Date().getFullYear()} PT Rosalia Indah Transport. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {['Kebijakan Privasi', 'Syarat & Ketentuan', 'FAQ'].map((item) => (
              <Link key={item} href="#" className="text-xs hover:text-brand-400 transition-colors">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
