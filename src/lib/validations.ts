import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  phone: z.string().regex(/^(\+62|62|0)[0-9]{8,12}$/, 'Nomor HP tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
})

export const searchSchema = z.object({
  origin_city_id: z.string().uuid('Pilih kota asal'),
  destination_city_id: z.string().uuid('Pilih kota tujuan'),
  departure_date: z.string().min(1, 'Pilih tanggal keberangkatan'),
  passenger_count: z.number().min(1).max(20),
  bus_class: z.enum(['economy', 'executive', 'first_class', 'vip']).optional(),
})

export const bookingSchema = z.object({
  schedule_id: z.string().uuid(),
  seats: z.array(z.object({
    seat_number: z.string().min(1),
    passenger_name: z.string().min(2, 'Nama penumpang minimal 2 karakter'),
    passenger_ktp: z.string().optional(),
    passenger_phone: z.string().optional(),
    gender: z.enum(['male', 'female', 'any']),
    is_child: z.boolean(),
  })).min(1, 'Pilih minimal 1 kursi'),
  promo_code: z.string().optional(),
  payment_method: z.string().min(1, 'Pilih metode pembayaran'),
  notes: z.string().optional(),
})

export const updateProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^(\+62|62|0)[0-9]{8,12}$/).optional().or(z.literal('')),
  ktp_number: z.string().optional(),
  birth_date: z.string().optional(),
  address: z.string().optional(),
})

export const busSchema = z.object({
  plate_number: z.string().min(5, 'Nomor plat tidak valid'),
  name: z.string().min(3, 'Nama bus minimal 3 karakter'),
  class: z.enum(['economy', 'executive', 'first_class', 'vip']),
  capacity: z.number().min(10).max(60),
  facilities: z.array(z.string()),
  brand: z.string().optional(),
  manufacture_year: z.number().min(2000).max(new Date().getFullYear()).optional(),
  status: z.enum(['active', 'maintenance', 'retired']),
  notes: z.string().optional(),
})

export const scheduleSchema = z.object({
  route_id: z.string().uuid(),
  bus_id: z.string().uuid(),
  departure_time: z.string().min(1),
  arrival_time: z.string().min(1),
  price: z.number().min(1000),
  price_child: z.number().optional(),
  quota: z.number().min(1),
  notes: z.string().optional(),
})

export const routeSchema = z.object({
  origin_city_id: z.string().uuid(),
  destination_city_id: z.string().uuid(),
  origin_terminal_id: z.string().uuid().optional(),
  destination_terminal_id: z.string().uuid().optional(),
  distance_km: z.number().optional(),
  estimated_duration_minutes: z.number().min(30),
  is_active: z.boolean(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type SearchInput = z.infer<typeof searchSchema>
export type BookingInput = z.infer<typeof bookingSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type BusInput = z.infer<typeof busSchema>
export type ScheduleInput = z.infer<typeof scheduleSchema>
export type RouteInput = z.infer<typeof routeSchema>
