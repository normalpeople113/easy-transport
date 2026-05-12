'use client'
import { motion } from 'framer-motion'
import { Shield, Clock, Star, Headphones } from 'lucide-react'

const stats = [
  { value: '35+', label: 'Tahun Pengalaman' },
  { value: '200+', label: 'Rute Aktif' },
  { value: '50rb+', label: 'Penumpang/Bulan' },
  { value: '99%', label: 'Tepat Waktu' },
]

export function HeroSection() {
  return (
    <section className="relative overflow-hidden brand-gradient">
      {/* Pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)`,
          backgroundSize: '24px 24px',
        }}
      />
      {/* Decorative circles */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 md:pt-24 md:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-medium px-4 py-2 rounded-full mb-6">
            <Star className="w-3.5 h-3.5 fill-gold-light text-gold-light" />
            Armada Bus Terpercaya Sejak 1989
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            Perjalanan Nyaman,{' '}
            <span className="text-gold-light">Harga Terjangkau</span>
          </h1>

          <p className="text-lg text-white/80 leading-relaxed">
            Ribuan rute ke seluruh Jawa & Bali. Armada premium dengan fasilitas modern,
            pengemudi berpengalaman, dan layanan 24 jam.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12"
        >
          {stats.map((stat) => (
            <div key={stat.value} className="text-center">
              <div className="text-2xl md:text-3xl font-extrabold text-white mb-1">{stat.value}</div>
              <div className="text-xs text-white/70">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Feature badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3"
        >
          {[
            { icon: Shield, text: 'Asuransi Perjalanan' },
            { icon: Clock, text: 'Reschedule Gratis' },
            { icon: Star, text: 'Rating 4.9/5' },
            { icon: Headphones, text: 'CS 24 Jam' },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs px-4 py-2 rounded-full"
            >
              <Icon className="w-3.5 h-3.5" />
              {text}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
