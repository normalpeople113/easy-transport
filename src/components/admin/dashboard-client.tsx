'use client'
import { formatCurrency, formatDate, formatTime, getBookingStatusColor, getBookingStatusLabel } from '@/lib/utils'
import { TrendingUp, TrendingDown, Users, Bus, Ticket, DollarSign, ArrowUp, ArrowDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

interface AdminDashboardClientProps {
  stats: {
    total_revenue: number
    this_month_revenue: number
    last_month_revenue: number
    revenue_growth: number
    total_bookings_this_month: number
    total_users: number
    occupancy_rate: number
    active_schedules: number
  }
  recentBookings: any[]
  monthlyLabels: string[]
}

const MOCK_CHART_DATA = [
  { month: 'Feb', revenue: 45000000, bookings: 230 },
  { month: 'Mar', revenue: 52000000, bookings: 265 },
  { month: 'Apr', revenue: 38000000, bookings: 195 },
  { month: 'Mei', revenue: 61000000, bookings: 310 },
  { month: 'Jun', revenue: 55000000, bookings: 280 },
  { month: 'Jul', revenue: 72000000, bookings: 365 },
]

const CLASS_DATA = [
  { name: 'Executive', value: 45, color: '#C41E3A' },
  { name: 'First Class', value: 25, color: '#D4A017' },
  { name: 'Economy', value: 20, color: '#6B7280' },
  { name: 'VIP', value: 10, color: '#7C3AED' },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-lg">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} className="text-sm font-bold" style={{ color: p.color }}>
            {p.dataKey === 'revenue' ? formatCurrency(p.value) : `${p.value} booking`}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export function AdminDashboardClient({ stats, recentBookings, monthlyLabels }: AdminDashboardClientProps) {
  const statCards = [
    {
      label: 'Revenue Bulan Ini',
      value: formatCurrency(stats.this_month_revenue),
      change: stats.revenue_growth,
      icon: DollarSign,
      color: 'text-green-500',
      bg: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      label: 'Booking Bulan Ini',
      value: stats.total_bookings_this_month.toLocaleString('id-ID'),
      change: 12,
      icon: Ticket,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      label: 'Total Pelanggan',
      value: stats.total_users.toLocaleString('id-ID'),
      change: 8,
      icon: Users,
      color: 'text-purple-500',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
    },
    {
      label: 'Okupansi Armada',
      value: `${stats.occupancy_rate.toFixed(1)}%`,
      change: 3.2,
      icon: Bus,
      color: 'text-brand-500',
      bg: 'bg-brand-50 dark:bg-brand-900/20',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard Admin</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Ringkasan performa platform</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <span className={`flex items-center gap-1 text-xs font-semibold ${card.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {card.change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(card.change).toFixed(1)}%
              </span>
            </div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white mb-1">{card.value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-5">Revenue & Booking (6 Bulan)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_CHART_DATA} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-100 dark:text-gray-800" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000000).toFixed(0)}jt`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="#C41E3A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-5">Distribusi Kelas</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={CLASS_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {CLASS_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {CLASS_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{item.name}</span>
                </div>
                <span className="text-xs font-semibold text-gray-900 dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white">Pemesanan Terbaru</h2>
          <a href="/admin/bookings" className="text-xs text-brand-500 font-medium hover:text-brand-600">Lihat semua</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                {['Kode', 'Pelanggan', 'Rute', 'Tanggal', 'Total', 'Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-sm text-gray-400 dark:text-gray-500">Belum ada pemesanan</td>
                </tr>
              ) : recentBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-500">{booking.booking_code}</td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{booking.user?.name}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{booking.user?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600 dark:text-gray-400">
                    {booking.schedule?.route?.origin_city?.name} → {booking.schedule?.route?.destination_city?.name}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600 dark:text-gray-400">
                    {booking.schedule ? formatDate(booking.schedule.departure_time, 'dd MMM yyyy') : '-'}
                  </td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(booking.total_price)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getBookingStatusColor(booking.status)}`}>
                      {getBookingStatusLabel(booking.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
