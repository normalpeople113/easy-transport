export type UserRole = 'customer' | 'staff' | 'agen' | 'admin'
export type BusClass = 'economy' | 'executive' | 'first_class' | 'vip'
export type BusStatus = 'active' | 'maintenance' | 'retired'
export type ScheduleStatus = 'scheduled' | 'boarding' | 'departed' | 'arrived' | 'cancelled'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded' | 'failed'

export interface Profile {
  id: string
  name: string
  phone?: string
  role: UserRole
  avatar_url?: string
  ktp_number?: string
  birth_date?: string
  address?: string
  agent_id?: string
  points: number
  membership_level: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface City {
  id: string
  name: string
  province: string
  code: string
  is_active: boolean
}

export interface Terminal {
  id: string
  city_id: string
  name: string
  address?: string
  latitude?: number
  longitude?: number
  city?: City
}

export interface Bus {
  id: string
  plate_number: string
  name: string
  class: BusClass
  capacity: number
  facilities: string[]
  photos: string[]
  manufacture_year?: number
  brand?: string
  status: BusStatus
  last_maintenance?: string
  next_maintenance?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface Route {
  id: string
  origin_city_id: string
  destination_city_id: string
  origin_terminal_id?: string
  destination_terminal_id?: string
  distance_km?: number
  estimated_duration_minutes: number
  is_active: boolean
  origin_city?: City
  destination_city?: City
  origin_terminal?: Terminal
  destination_terminal?: Terminal
}

export interface Schedule {
  id: string
  route_id: string
  bus_id: string
  departure_time: string
  arrival_time: string
  price: number
  price_child?: number
  quota: number
  booked_count: number
  status: ScheduleStatus
  notes?: string
  created_at: string
  updated_at: string
  route?: Route
  bus?: Bus
  available_seats?: number
}

export interface Booking {
  id: string
  booking_code: string
  user_id: string
  schedule_id: string
  agent_id?: string
  passenger_count: number
  subtotal: number
  service_fee: number
  discount: number
  total_price: number
  status: BookingStatus
  payment_status: PaymentStatus
  payment_method?: string
  payment_url?: string
  paid_at?: string
  notes?: string
  cancelled_at?: string
  cancel_reason?: string
  created_at: string
  updated_at: string
  schedule?: Schedule
  booking_seats?: BookingSeat[]
  user?: Profile
}

export interface BookingSeat {
  id: string
  booking_id: string
  seat_number: string
  passenger_name: string
  passenger_ktp?: string
  passenger_phone?: string
  birth_date?: string
  gender: 'male' | 'female' | 'any'
  is_child: boolean
  price: number
}

export interface Agent {
  id: string
  user_id: string
  agency_name: string
  region: string
  city: string
  address?: string
  phone?: string
  commission_rate: number
  balance: number
  total_commission: number
  is_active: boolean
  created_at: string
  user?: Profile
}

export interface Promotion {
  id: string
  code: string
  name: string
  description?: string
  type: 'percentage' | 'fixed'
  value: number
  min_purchase: number
  max_discount?: number
  usage_limit?: number
  used_count: number
  start_date: string
  end_date: string
  is_active: boolean
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'booking' | 'payment' | 'promo' | 'system' | 'reminder'
  is_read: boolean
  data?: Record<string, unknown>
  created_at: string
}

export interface SearchParams {
  origin_city_id: string
  destination_city_id: string
  departure_date: string
  passenger_count: number
  bus_class?: BusClass
}

export interface DashboardStats {
  total_revenue: number
  total_bookings: number
  total_passengers: number
  occupancy_rate: number
  revenue_growth: number
  booking_growth: number
}
