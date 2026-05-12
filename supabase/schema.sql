-- ============================================
-- ROSALIA INDAH - SUPABASE DATABASE SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- ENUMS
-- ============================================
CREATE TYPE user_role AS ENUM ('customer', 'staff', 'agen', 'admin');
CREATE TYPE bus_class AS ENUM ('economy', 'executive', 'first_class', 'vip');
CREATE TYPE bus_status AS ENUM ('active', 'maintenance', 'retired');
CREATE TYPE schedule_status AS ENUM ('scheduled', 'boarding', 'departed', 'arrived', 'cancelled');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE payment_status AS ENUM ('unpaid', 'paid', 'refunded', 'failed');
CREATE TYPE seat_gender AS ENUM ('male', 'female', 'any');

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT UNIQUE,
  role user_role NOT NULL DEFAULT 'customer',
  avatar_url TEXT,
  ktp_number TEXT UNIQUE,
  birth_date DATE,
  address TEXT,
  agent_id UUID,
  points INTEGER NOT NULL DEFAULT 0,
  membership_level TEXT NOT NULL DEFAULT 'silver',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- AGENTS
-- ============================================
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agency_name TEXT NOT NULL,
  region TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 5.00,
  balance DECIMAL(15,2) NOT NULL DEFAULT 0,
  total_commission DECIMAL(15,2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ADD CONSTRAINT fk_agent FOREIGN KEY (agent_id) REFERENCES agents(id);

-- ============================================
-- CITIES & TERMINALS
-- ============================================
CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  province TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE terminals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city_id UUID NOT NULL REFERENCES cities(id),
  name TEXT NOT NULL,
  address TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8)
);

-- ============================================
-- BUSES
-- ============================================
CREATE TABLE buses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plate_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  class bus_class NOT NULL,
  capacity INTEGER NOT NULL,
  facilities TEXT[] NOT NULL DEFAULT '{}',
  photos TEXT[] NOT NULL DEFAULT '{}',
  manufacture_year INTEGER,
  brand TEXT,
  status bus_status NOT NULL DEFAULT 'active',
  last_maintenance DATE,
  next_maintenance DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ROUTES
-- ============================================
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  origin_city_id UUID NOT NULL REFERENCES cities(id),
  destination_city_id UUID NOT NULL REFERENCES cities(id),
  origin_terminal_id UUID REFERENCES terminals(id),
  destination_terminal_id UUID REFERENCES terminals(id),
  distance_km INTEGER,
  estimated_duration_minutes INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- SCHEDULES
-- ============================================
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id UUID NOT NULL REFERENCES routes(id),
  bus_id UUID NOT NULL REFERENCES buses(id),
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  price_child DECIMAL(12,2),
  quota INTEGER NOT NULL,
  booked_count INTEGER NOT NULL DEFAULT 0,
  status schedule_status NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_schedules_route_id ON schedules(route_id);
CREATE INDEX idx_schedules_departure ON schedules(departure_time);
CREATE INDEX idx_schedules_status ON schedules(status);

-- ============================================
-- BOOKINGS
-- ============================================
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_code TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES profiles(id),
  schedule_id UUID NOT NULL REFERENCES schedules(id),
  agent_id UUID REFERENCES agents(id),
  passenger_count INTEGER NOT NULL DEFAULT 1,
  subtotal DECIMAL(12,2) NOT NULL,
  service_fee DECIMAL(12,2) NOT NULL DEFAULT 5000,
  discount DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(12,2) NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  payment_status payment_status NOT NULL DEFAULT 'unpaid',
  payment_method TEXT,
  payment_token TEXT,
  payment_url TEXT,
  paid_at TIMESTAMPTZ,
  notes TEXT,
  cancelled_at TIMESTAMPTZ,
  cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_schedule_id ON bookings(schedule_id);
CREATE INDEX idx_bookings_code ON bookings(booking_code);
CREATE INDEX idx_bookings_status ON bookings(status);

-- ============================================
-- BOOKING SEATS
-- ============================================
CREATE TABLE booking_seats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  seat_number TEXT NOT NULL,
  passenger_name TEXT NOT NULL,
  passenger_ktp TEXT,
  passenger_phone TEXT,
  birth_date DATE,
  gender seat_gender NOT NULL DEFAULT 'any',
  is_child BOOLEAN NOT NULL DEFAULT false,
  price DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_booking_seats_booking_id ON booking_seats(booking_id);

-- ============================================
-- CHECK-INS
-- ============================================
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  booking_seat_id UUID NOT NULL REFERENCES booking_seats(id),
  staff_id UUID NOT NULL REFERENCES profiles(id),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT
);

-- ============================================
-- AGENT TRANSACTIONS
-- ============================================
CREATE TABLE agent_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id UUID NOT NULL REFERENCES agents(id),
  booking_id UUID REFERENCES bookings(id),
  type TEXT NOT NULL CHECK (type IN ('commission', 'withdrawal', 'bonus', 'deduction')),
  amount DECIMAL(12,2) NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PROMOTIONS
-- ============================================
CREATE TABLE promotions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value DECIMAL(10,2) NOT NULL,
  min_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
  max_discount DECIMAL(12,2),
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('booking', 'payment', 'promo', 'system', 'reminder')),
  is_read BOOLEAN NOT NULL DEFAULT false,
  data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- AUDIT LOGS
-- ============================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_buses_updated_at BEFORE UPDATE ON buses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Generate booking code
CREATE OR REPLACE FUNCTION generate_booking_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    code := 'RI-' || LPAD(FLOOR(RANDOM() * 100000)::TEXT, 5, '0');
    SELECT EXISTS(SELECT 1 FROM bookings WHERE booking_code = code) INTO exists;
    EXIT WHEN NOT exists;
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate booking code trigger
CREATE OR REPLACE FUNCTION set_booking_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.booking_code IS NULL OR NEW.booking_code = '' THEN
    NEW.booking_code := generate_booking_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_booking_code_trigger BEFORE INSERT ON bookings FOR EACH ROW EXECUTE FUNCTION set_booking_code();

-- Update schedule booked_count
CREATE OR REPLACE FUNCTION update_schedule_booked_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE schedules
  SET booked_count = (
    SELECT COALESCE(SUM(passenger_count), 0)
    FROM bookings
    WHERE schedule_id = COALESCE(NEW.schedule_id, OLD.schedule_id)
    AND status NOT IN ('cancelled')
  )
  WHERE id = COALESCE(NEW.schedule_id, OLD.schedule_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_booked_count_on_booking
AFTER INSERT OR UPDATE OR DELETE ON bookings
FOR EACH ROW EXECUTE FUNCTION update_schedule_booked_count();

-- Create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin can view all profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Staff can view customer profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff', 'agen'))
);

-- Bookings policies
CREATE POLICY "Customers can view own bookings" ON bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Customers can create bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin/staff can view all bookings" ON bookings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))
);
CREATE POLICY "Agen can view their bookings" ON bookings FOR SELECT USING (
  agent_id IN (SELECT id FROM agents WHERE user_id = auth.uid())
);

-- Booking seats policies
CREATE POLICY "Users can view own booking seats" ON booking_seats FOR SELECT USING (
  booking_id IN (SELECT id FROM bookings WHERE user_id = auth.uid())
);
CREATE POLICY "Users can insert booking seats" ON booking_seats FOR INSERT WITH CHECK (
  booking_id IN (SELECT id FROM bookings WHERE user_id = auth.uid())
);
CREATE POLICY "Admin/staff can manage all booking seats" ON booking_seats FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))
);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- ============================================
-- SEED DATA
-- ============================================

-- Cities
INSERT INTO cities (name, province, code) VALUES
('Solo', 'Jawa Tengah', 'SOC'),
('Semarang', 'Jawa Tengah', 'SRG'),
('Yogyakarta', 'DI Yogyakarta', 'JOG'),
('Jakarta', 'DKI Jakarta', 'JKT'),
('Surabaya', 'Jawa Timur', 'SUB'),
('Bandung', 'Jawa Barat', 'BDO'),
('Denpasar', 'Bali', 'DPS'),
('Malang', 'Jawa Timur', 'MLG'),
('Purwokerto', 'Jawa Tengah', 'PWK'),
('Tegal', 'Jawa Tengah', 'TGL');

-- Buses
INSERT INTO buses (plate_number, name, class, capacity, facilities, status, brand) VALUES
('AD-1234-AB', 'Srikandi Executive 01', 'executive', 36, ARRAY['AC', 'WiFi', 'Toilet', 'Selimut', 'Bantal', 'Snack', 'USB Charger'], 'active', 'Mercedes'),
('AD-5678-CD', 'Srikandi Executive 02', 'executive', 36, ARRAY['AC', 'WiFi', 'Toilet', 'Selimut', 'Bantal', 'Snack', 'USB Charger'], 'active', 'Mercedes'),
('AD-9999-EF', 'Royal Class 01', 'first_class', 24, ARRAY['AC', 'WiFi', 'Toilet', 'Selimut', 'Bantal', 'Makan', 'Entertainment', 'Seat Massager'], 'active', 'Volvo'),
('AD-7777-GH', 'VIP Prestige 01', 'vip', 16, ARRAY['AC', 'WiFi', 'Toilet Private', 'Selimut Premium', 'Makan Prasmanan', 'Entertainment', 'Seat Massager', 'Lounge'], 'active', 'Scania'),
('AD-3333-IJ', 'Economy 01', 'economy', 45, ARRAY['AC', 'USB Charger'], 'active', 'Hino');
