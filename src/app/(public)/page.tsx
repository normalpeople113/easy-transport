import { HeroSection } from '@/components/search/hero-section'
import { SearchWidget } from '@/components/search/search-widget'
import { Metadata } from 'next'
import { Bus, MapPin, Star, Users, ArrowRight, Shield, Clock, Headphones, Crown } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Rosalia Indah — Tiket Bus Online Terpercaya',
}

async function getPopularRoutes() {
  const supabase = createClient()
  const { data } = await supabase
    .from('routes')
    .select(`*, origin_city:cities!routes_origin_city_id_fkey(*), destination_city:cities!routes_destination_city_id_fkey(*)`)
    .eq('is_active', true)
    .limit(6)
  return data || []
}

async function getLowestPrices() {
  const supabase = createClient()
  const { data } = await supabase
    .from('schedules')
    .select('route_id, price')
    .eq('status', 'scheduled')
    .gte('departure_time', new Date().toISOString())
    .order('price', { ascending: true })
  const map: Record<string, number> = {}
  data?.forEach(s => { if (!map[s.route_id]) map[s.route_id] = s.price })
  return map
}

const features = [
  { icon: Shield, title: 'Aman & Terpercaya', desc: 'Pengemudi bersertifikat, armada terawat rutin, dilengkapi GPS tracking real-time.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { icon: Crown, title: 'Armada Premium', desc: 'Kursi recline lebar, AC individual, WiFi, toilet, selimut & bantal tersedia.', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  { icon: Clock, title: 'Tepat Waktu', desc: '99% keberangkatan sesuai jadwal yang telah ditentukan tanpa delay.', color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
  { icon: Headphones, title: 'CS 24 Jam', desc: 'Tim customer service siap membantu via WhatsApp, telepon, dan live chat.', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
]

const busClasses = [
  { class: 'Economy', price: 'Mulai Rp 80.000', desc: 'AC, kursi nyaman, USB charger', color: 'from-gray-500 to-gray-600', badge: 'bg-gray-100 text-gray-700' },
  { class: 'Executive', price: 'Mulai Rp 145.000', desc: 'AC, WiFi, toilet, selimut & bantal, snack', color: 'from-brand-500 to-brand-600', badge: 'bg-brand-50 text-brand-600', popular: true },
  { class: 'First Class', price: 'Mulai Rp 250.000', desc: 'Semua fasilitas + makan, entertainment', color: 'from-amber-500 to-amber-600', badge: 'bg-amber-50 text-amber-600' },
  { class: 'VIP', price: 'Mulai Rp 450.000', desc: 'Kursi massager, lounge, makan prasmanan', color: 'from-purple-500 to-purple-600', badge: 'bg-purple-50 text-purple-600' },
]

const testimonials = [
  { name: 'Ahmad Suryadi', city: 'Solo', rating: 5, text: 'Sangat nyaman dan tepat waktu! Bus executive Rosalia Indah jauh lebih bagus dari yang saya bayangkan.' },
  { name: 'Siti Rahayu', city: 'Jakarta', rating: 5, text: 'Sudah langganan sejak 5 tahun lalu. Konsisten dari segi kenyamanan dan ketepatan waktu.' },
  { name: 'Budi Santoso', city: 'Surabaya', rating: 5, text: 'WiFi-nya kencang, kursinya nyaman buat tidur. Cocok banget buat perjalanan malam.' },
]

export default async function HomePage() {
  const [routes, lowestPrices] = await Promise.all([getPopularRoutes(), getLowestPrices()])

  return (
    <div>
      <HeroSection />
      <SearchWidget />

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 mt-8">
        <div className="text-center mb-12">
          <h2 className="section-heading mb-3">Kenapa Pilih Rosalia Indah?</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            Lebih dari tiga dekade melayani jutaan penumpang dengan standar kualitas terbaik
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 card-hover">
              <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mb-4`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Routes */}
      <section className="bg-gray-100 dark:bg-gray-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-heading mb-2">Rute Populer</h2>
              <p className="text-gray-500 dark:text-gray-400">Destinasi favorit pelanggan kami</p>
            </div>
            <Link href="/jadwal" className="hidden md:flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors">
              Lihat semua rute <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {routes.map((route: any) => (
              <Link
                key={route.id}
                href={`/search?origin=${route.origin_city_id}&destination=${route.destination_city_id}&date=${new Date().toISOString().split('T')[0]}&passengers=1`}
                className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 card-hover"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 brand-gradient rounded-lg flex items-center justify-center shrink-0">
                    <Bus className="w-4 h-4 text-white" />
                  </div>
                  <div className="font-bold text-gray-900 dark:text-white group-hover:text-brand-500 transition-colors">
                    {route.origin_city?.name} → {route.destination_city?.name}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-extrabold text-brand-500">
                      {lowestPrices[route.id] ? formatCurrency(lowestPrices[route.id]) : 'Cek harga'}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">per kursi</div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
                    <Clock className="w-3.5 h-3.5" />
                    {Math.floor(route.estimated_duration_minutes / 60)}j perjalanan
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center md:hidden">
            <Link href="/jadwal" className="btn-outline text-sm inline-flex items-center gap-1.5">
              Lihat semua rute <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bus Classes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="section-heading mb-3">Pilihan Kelas Bus</h2>
          <p className="text-gray-500 dark:text-gray-400">Sesuaikan dengan kebutuhan dan budget perjalananmu</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {busClasses.map((bc) => (
            <div
              key={bc.class}
              className={`relative bg-white dark:bg-gray-900 rounded-2xl border overflow-hidden ${bc.popular ? 'border-brand-300 dark:border-brand-700 shadow-lg shadow-brand-500/10' : 'border-gray-100 dark:border-gray-800'}`}
            >
              {bc.popular && (
                <div className="absolute top-0 inset-x-0 h-1 brand-gradient" />
              )}
              <div className={`h-2 bg-gradient-to-r ${bc.color}`} />
              <div className="p-5">
                {bc.popular && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 mb-3 inline-block">
                    Terpopuler
                  </span>
                )}
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{bc.class}</h3>
                <div className="text-sm font-semibold text-brand-500 mb-2">{bc.price}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{bc.desc}</p>
                <Link
                  href={`/search?class=${bc.class.toLowerCase().replace(' ', '_')}`}
                  className="mt-4 block text-center text-sm font-semibold py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                >
                  Lihat Jadwal
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-100 dark:bg-gray-900/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-heading mb-3">Kata Pelanggan Kami</h2>
            <p className="text-gray-500 dark:text-gray-400">Ribuan pelanggan puas setiap harinya</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 brand-gradient rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {t.city}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="brand-gradient rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)', backgroundSize: '20px 20px' }} />
          <div className="relative">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-4">Siap Untuk Perjalanan Selanjutnya?</h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">Pesan sekarang dan dapatkan harga terbaik. Lebih dari 200 rute siap mengantarmu ke tujuan.</p>
            <Link href="/search" className="inline-flex items-center gap-2 bg-white text-brand-600 font-bold px-8 py-4 rounded-xl hover:bg-brand-50 transition-all active:scale-95 shadow-lg">
              <Bus className="w-5 h-5" />
              Pesan Tiket Sekarang
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
