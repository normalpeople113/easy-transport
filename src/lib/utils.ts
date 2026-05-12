import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, differenceInMinutes } from 'date-fns'
import { id } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | Date, fmt = 'dd MMMM yyyy'): string {
  return format(new Date(date), fmt, { locale: id })
}

export function formatTime(date: string | Date): string {
  return format(new Date(date), 'HH.mm', { locale: id })
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy, HH.mm', { locale: id })
}

export function formatRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: id })
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h} jam`
  return `${h}j ${m}m`
}

export function getDurationMinutes(start: string | Date, end: string | Date): number {
  return differenceInMinutes(new Date(end), new Date(start))
}

export function getBusClassLabel(cls: string): string {
  const labels: Record<string, string> = {
    economy: 'Economy',
    executive: 'Executive',
    first_class: 'First Class',
    vip: 'VIP',
  }
  return labels[cls] || cls
}

export function getBusClassColor(cls: string): string {
  const colors: Record<string, string> = {
    economy: 'bg-gray-100 text-gray-700',
    executive: 'bg-brand-100 text-brand-600',
    first_class: 'bg-amber-100 text-amber-700',
    vip: 'bg-purple-100 text-purple-700',
  }
  return colors[cls] || 'bg-gray-100 text-gray-700'
}

export function getBookingStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-green-100 text-green-700',
  }
  return colors[status] || 'bg-gray-100 text-gray-700'
}

export function getBookingStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Menunggu',
    confirmed: 'Dikonfirmasi',
    cancelled: 'Dibatalkan',
    completed: 'Selesai',
  }
  return labels[status] || status
}

export function generateSeatLayout(capacity: number, busClass: string) {
  const cols = busClass === 'vip' ? 3 : 4
  const rows = Math.ceil(capacity / cols)
  const seats: { number: string; row: number; col: number }[] = []

  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seatNum = (r - 1) * cols + c + 1
      if (seatNum <= capacity) {
        const colLabel = ['A', 'B', 'C', 'D'][c]
        seats.push({ number: `${r}${colLabel}`, row: r, col: c })
      }
    }
  }
  return seats
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    customer: 'Pelanggan',
    staff: 'Staff',
    agen: 'Agen',
    admin: 'Admin',
  }
  return labels[role] || role
}

export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    customer: 'bg-gray-100 text-gray-700',
    staff: 'bg-blue-100 text-blue-700',
    agen: 'bg-amber-100 text-amber-700',
    admin: 'bg-red-100 text-red-700',
  }
  return colors[role] || 'bg-gray-100 text-gray-700'
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + '...' : str
}
