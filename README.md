# 🚌 Rosalia Indah — Bus Ticketing Platform

Platform pemesanan tiket bus full-stack, siap deploy ke Vercel.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion
- **Backend**: Next.js API Routes + NextAuth.js v5
- **Database**: Supabase (PostgreSQL) dengan Row Level Security
- **Auth**: NextAuth.js v5 (Credentials + Google OAuth)
- **UI**: Radix UI + Lucide React + Recharts
- **Forms**: React Hook Form + Zod

## Struktur Halaman

```
/ (Landing page)
/search (Hasil pencarian jadwal)
/booking/[scheduleId] (Pemilihan kursi & checkout)
/login
/register

/dashboard (User dashboard)
/dashboard/bookings (Riwayat pemesanan)
/dashboard/bookings/[code] (Detail pemesanan)
/dashboard/settings (Pengaturan profil)
/dashboard/notifications

/admin (Admin dashboard)
/admin/buses (Manajemen armada)
/admin/routes (Manajemen rute & jadwal)
/admin/bookings (Semua pemesanan)
/admin/users (Manajemen pengguna)
/admin/analytics
/admin/checkin
```

## Setup & Installation

### 1. Clone & Install

```bash
git clone <repo-url>
cd rosalia-indah
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka SQL Editor, copy-paste isi file `supabase/schema.sql` dan jalankan
3. Copy URL dan anon key dari Settings → API

### 3. Environment Variables

Buat file `.env.local` dari template:

```bash
cp .env.example .env.local
```

Isi semua variabel:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# NextAuth
AUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (optional)
AUTH_GOOGLE_ID=xxx.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=GOCSPX-xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate `AUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 4. Run Development

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Deploy ke Vercel

### One-click deploy:

1. Push ke GitHub
2. Import di [vercel.com/new](https://vercel.com/new)
3. Tambah semua environment variables
4. Deploy!

### Manual:

```bash
npm i -g vercel
vercel --prod
```

## Setup Admin User

Setelah daftar akun biasa, ubah role lewat Supabase SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'admin@kamu.com';
```

## Role & Permissions

| Role | Akses |
|------|-------|
| `customer` | Pesan tiket, lihat riwayat, download e-ticket |
| `staff` | Check-in penumpang, lihat manifest, update status |
| `agen` | Kelola booking agen, komisi, cetak tiket |
| `admin` | Full access semua fitur |

## Fitur Utama

- ✅ Search jadwal bus dengan filter lengkap
- ✅ Seat picker interaktif dengan layout visual
- ✅ Multi-step booking form (kursi → penumpang → pembayaran)
- ✅ Kode promo & diskon
- ✅ Dashboard pelanggan dengan riwayat & e-ticket
- ✅ Admin dashboard dengan analytics (Recharts)
- ✅ Manajemen armada, rute, jadwal, pengguna
- ✅ RBAC (Role-Based Access Control)
- ✅ Row Level Security di Supabase
- ✅ Dark mode
- ✅ Fully responsive (mobile-first)
- ✅ Notifikasi in-app
- ✅ Audit log untuk aktivitas kritis

## Struktur Folder

```
src/
├── app/
│   ├── (public)/          # Landing, search, booking
│   ├── (auth)/dashboard/  # User dashboard
│   ├── (admin)/admin/     # Admin panel
│   ├── api/               # API routes
│   ├── login/
│   └── register/
├── components/
│   ├── layout/            # Navbar, footer, providers
│   ├── search/            # Hero, search widget, schedule cards
│   ├── booking/           # Seat picker, booking form, order summary
│   ├── dashboard/         # User dashboard components
│   └── admin/             # Admin panel components
└── lib/
    ├── auth.ts            # NextAuth config
    ├── supabase/          # Supabase clients
    ├── utils.ts           # Helper functions
    └── validations.ts     # Zod schemas
```

## Pengembangan Lanjutan

- [ ] Integrasi payment gateway (Midtrans/Xendit)
- [ ] Push notification (Firebase)
- [ ] QR code untuk e-ticket & check-in
- [ ] GPS tracking bus real-time
- [ ] Loyalty points system
- [ ] Mobile app (React Native)
