# AUDIT & MIGRASI SPA REACT + VITE → NEXT.JS APP ROUTER

## 📋 Ringkasan Dokumen

Dokumentasi ini berisi **AUDIT MENYELURUH** dan **INSTRUKSI MIGRASI TERPERINCI** untuk mengkonversi project React + Vite SPA (Sikas Wonder Box) ke Next.js App Router.

Dokumen ini **BUKAN** best practice generik, tetapi **SPESIFIK** untuk codebase ini.

---

## 🎯 Tujuan Migrasi

Mengubah:
- **React SPA + Vite** (client-only, file-based routing manual, build di client)
- **→ Next.js App Router** (hybrid rendering, file-based routing otomatis, build-time optimization)

### Manfaat Utama:
- ✅ Server-side rendering (SSR) untuk SEO
- ✅ Incremental Static Regeneration (ISR) untuk performa
- ✅ API routes built-in (no separate backend needed)
- ✅ Edge middleware untuk auth
- ✅ Image optimization otomatis
- ✅ Code splitting automatic
- ✅ Lebih mudah deploy ke Vercel

---

## ⚠️ TEMUAN RISIKO KRITIS

### 1. **Auth Context + Client-Only Logic**
- **Lokasi**: `/src/contexts/AuthContext.tsx`
- **Risiko**: Menggunakan `localStorage` dan `window` API
- **Impact**: Di SSR environment tidak bekerja, harus dikonversi ke session-based auth
- **Aksi**: Lihat dokumen `08-migrasi-auth-dan-session.md`

### 2. **React Router Complex Routing**
- **Lokasi**: `/src/components/layout/AnimatedRoutes.tsx`
- **Risiko**: Nested routes, protected routes, layout wrapping kompleks
- **Impact**: Next.js file-based routing NOT support nested layout complex seperti ini
- **Aksi**: Refactor menggunakan Next.js layouts dan middleware

### 3. **Data Fetching di useQuery (React Query)**
- **Lokasi**: Multiple hooks (`useFeaturedProducts.ts`, `usePlantDetail.ts`, dll)
- **Risiko**: Semua fetch terjadi di client (useEffect implisit)
- **Impact**: No SSR data, SEO tidak optimal, CLS issues
- **Aksi**: Migrasi ke server actions & server components

### 4. **Framer Motion + Page Transitions**
- **Lokasi**: `/src/components/layout/PageTransition.tsx`, `AnimatedRoutes.tsx`
- **Risiko**: Client-only transitions, `AnimatePresence` + `Routes`
- **Impact**: Next.js app router tidak support animasi di route level sama seperti ini
- **Aksi**: Migrasi ke `@react-pages/next` atau custom implementation

### 5. **Supabase Client Direct**
- **Lokasi**: `/src/integrations/supabase/client.ts`
- **Risiko**: `localStorage` untuk session, public key di client (secure tapi exposed)
- **Impact**: Tidak bisa digunakan di Server Components
- **Aksi**: Setup Supabase middleware untuk Next.js

### 6. **Prisma Schema Mismatch**
- **Lokasi**: `/prisma/schema.prisma`
- **Temuan Ambigu**: 
  - Schema berbasis MySQL tapi Supabase adalah PostgreSQL
  - ❓ PERTANYAAN: Apakah DB sudah migrasi ke MySQL? Atau masih PostgreSQL?
  - **AKSI WAJIB**: Klarifikasi database provider SEBELUM migrasi!

### 7. **No Backend API Routes**
- **Lokasi**: `N/A` (tidak ada `/src/api`)
- **Temuan**: Semua data access langsung dari client ke Supabase
- **Risiko**: Row Level Security (RLS) tidak terkonfigurasi dengan benar
- **Aksi**: Setup API routes di Next.js untuk data access

---

## 📂 Struktur Dokumen Migrasi

```
/migrasi/
├── 00-overview.md                    ← Anda di sini
├── 01-audit-project.md              ← Detail audit lengkap
├── 02-perbedaan-arsitektur.md       ← SPA vs Next.js
├── 03-struktur-folder-nextjs.md     ← Folder layout baru
├── 04-migrasi-routing.md            ← React Router → File-based routing
├── 05-migrasi-layout-dan-ui.md      ← Layout system & components
├── 06-migrasi-state-management.md   ← Context → Server state
├── 07-migrasi-data-fetching.md      ← useQuery → Server Actions
├── 08-migrasi-auth-dan-session.md   ← Auth Context → Middleware + Session
├── 09-migrasi-api-dan-backend.md    ← Direct Supabase → API Routes
├── 10-env-dan-konfigurasi.md        ← Env, next.config, dll
├── 11-breaking-changes-dan-risiko.md ← Common pitfalls & solutions
├── 12-checklist-validasi.md         ← QA checklist
└── 13-post-migration-hardening.md   ← Security & performance tuning
```

---

## 🔴 STRATEGI MIGRASI (RECOMMENDED)

### Tidak boleh Big Bang ❌
Migrasi seluruh app sekaligus akan menyebabkan:
- Banyak kegagalan sekaligus (sulit debug)
- Auth broken, routing broken, data fetching broken
- Waktu deployment lama

### Strategi: Incremental + Parallel Structure ✅

**Phase 0: Setup** (1-2 hari)
1. Buat Next.js project baru (jangan delete Vite yet)
2. Setup Vercel + database connection
3. Setup Auth middleware

**Phase 1: Core Infrastructure** (2-3 hari)
1. Migrasi layout system
2. Migrasi routing (public routes dulu)
3. Setup API routes

**Phase 2: Public Pages** (3-5 hari)
1. Index → `/app/page.tsx`
2. Products → `/app/produk/page.tsx` (server component)
3. Product Detail → `/app/produk/[id]/page.tsx`

**Phase 3: Auth & Protected Routes** (2-3 hari)
1. Setup auth middleware
2. Migrasi admin routes
3. Test protected routes

**Phase 4: Data & State** (2-3 hari)
1. Convert useQuery → server actions
2. Setup incremental static generation (ISG)
3. Cache optimization

**Phase 5: Polish & Deployment** (1-2 hari)
1. Error handling
2. Performance tuning
3. Deploy to Vercel

---

## ⏭️ Next Step

👉 **Baca dokumen berikutnya**: `01-audit-project.md` untuk detail lengkap setiap aspek project.

---

## 🚨 CRITICAL DECISION POINT

**SEBELUM LANJUT MIGRASI:**

### ❓ Pertanyaan yang HARUS dijawab:

1. **Database Provider**: 
   - MySQL atau PostgreSQL?
   - Prisma untuk apa? (Currently tidak digunakan?)
   - Apakah migration dari Supabase already done?

2. **Auth Strategy**:
   - Tetap pakai Supabase Auth? (Recommended)
   - Atau custom auth dengan Prisma?

3. **Performance Target**:
   - ISR untuk home page?
   - SSR untuk product detail?
   - Cache strategy?

4. **Timeline**:
   - Production deployment target: kapan?
   - Backward compatibility dengan old Vite needed?

5. **Team Capacity**:
   - Berapa engineer available?
   - Siapa untuk auth, siapa untuk routing, dll?

---

**Status**: ⏳ AWAITING ANSWERS  
**Last Updated**: 2026-02-01

