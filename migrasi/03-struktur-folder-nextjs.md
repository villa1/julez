# STRUKTUR FOLDER NEXT.JS APP ROUTER (TARGET)

---

## 📁 PROJECT LAYOUT

```
next-sikas-wonder-box/
│
├── .env.local                      ← Environment variables (LOCAL)
├── .env.production                 ← Production env (git ignored)
├── .env.example                    ← Template (git tracked)
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── eslint.config.js
├── .prettierrc                     ← Code formatter
│
├── prisma/
│   └── schema.prisma              ← Database schema (if using Prisma)
│
├── public/                         ← Static files (images, etc)
│   ├── favicon.ico
│   ├── robots.txt
│   └── images/
│       ├── logo.png
│       ├── placeholder.svg
│       └── [other static images]
│
├── app/                            ← Next.js App Router (CORE)
│   ├── layout.tsx                 ← Root layout (wraps all pages)
│   ├── page.tsx                   ← / (homepage)
│   ├── not-found.tsx              ← 404 page
│   ├── error.tsx                  ← Error boundary
│   ├── globals.css                ← Global styles
│   │
│   ├── (public)/                  ← Route group (no URL segment)
│   │   ├── layout.tsx             ← Public layout (header, footer, sidebar)
│   │   ├── page.tsx               ← / (homepage - duplicate? no, deleted above)
│   │   │
│   │   ├── produk/
│   │   │   ├── page.tsx           ← /produk (products listing)
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx       ← /produk/123 (product detail)
│   │   │   │   └── loading.tsx    ← Loading UI for detail page
│   │   │   └── loading.tsx        ← Loading UI for listing
│   │   │
│   │   ├── portofolio/
│   │   │   ├── page.tsx           ← /portofolio (portfolio articles)
│   │   │   └── loading.tsx
│   │   │
│   │   ├── knowledge/
│   │   │   ├── page.tsx           ← /knowledge (knowledge base)
│   │   │   └── loading.tsx
│   │   │
│   │   ├── profile/
│   │   │   ├── page.tsx           ← /profile (user profile)
│   │   │   └── loading.tsx
│   │   │
│   │   └── page/
│   │       ├── [...slug]/
│   │       │   ├── page.tsx       ← /page/about-us (mandatory pages)
│   │       │   └── loading.tsx
│   │       └── loading.tsx
│   │
│   ├── (auth)/                    ← Auth pages (no sidebar)
│   │   ├── layout.tsx             ← Auth layout (no main layout)
│   │   ├── register/
│   │   │   ├── page.tsx           ← /register
│   │   │   └── loading.tsx
│   │   ├── forgot-password/
│   │   │   ├── page.tsx           ← /forgot-password
│   │   │   └── loading.tsx
│   │   └── reset-password/
│   │       ├── page.tsx           ← /reset-password
│   │       └── loading.tsx
│   │
│   ├── admin/                     ← Admin area (protected)
│   │   ├── layout.tsx             ← Admin layout (sidebar, header)
│   │   ├── page.tsx               ← /admin (admin overview)
│   │   ├── loading.tsx            ← Loading UI
│   │   ├── error.tsx              ← Error boundary
│   │   │
│   │   ├── login/
│   │   │   ├── page.tsx           ← /admin/login
│   │   │   └── loading.tsx
│   │   │
│   │   ├── setup/
│   │   │   ├── page.tsx           ← /admin/setup
│   │   │   └── loading.tsx
│   │   │
│   │   ├── plants/
│   │   │   ├── page.tsx           ← /admin/plants (list)
│   │   │   ├── loading.tsx
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx       ← /admin/plants/123 (edit)
│   │   │   │   └── loading.tsx
│   │   │   └── new/
│   │   │       ├── page.tsx       ← /admin/plants/new (create)
│   │   │       └── loading.tsx
│   │   │
│   │   ├── categories/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── articles/
│   │   │   ├── page.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx
│   │   │   │   └── loading.tsx
│   │   │   └── new/
│   │   │       ├── page.tsx
│   │   │       └── loading.tsx
│   │   │
│   │   ├── customers/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── statistics/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── site-settings/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── hero-sections/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── page-content/
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   └── mandatory-pages/
│   │       ├── page.tsx
│   │       └── loading.tsx
│   │
│   └── api/                        ← API Routes (optional, for backend logic)
│       ├── auth/
│       │   ├── login/
│       │   │   └── route.ts       ← POST /api/auth/login
│       │   ├── register/
│       │   │   └── route.ts       ← POST /api/auth/register
│       │   ├── logout/
│       │   │   └── route.ts       ← POST /api/auth/logout
│       │   └── session/
│       │       └── route.ts       ← GET /api/auth/session
│       ├── plants/
│       │   ├── route.ts           ← GET/POST /api/plants
│       │   └── [id]/
│       │       └── route.ts       ← GET/PUT/DELETE /api/plants/123
│       ├── upload/
│       │   └── route.ts           ← POST /api/upload (handle file upload)
│       └── webhooks/
│           └── supabase.ts        ← Handle Supabase webhooks
│
├── src/ (or rename to lib/)       ← Shared utilities
│   ├── lib/
│   │   ├── db.ts                 ← Database client
│   │   ├── supabase/
│   │   │   ├── client.ts         ← Supabase client (client-side)
│   │   │   ├── server.ts         ← Supabase client (server-side)
│   │   │   ├── middleware.ts     ← Auth middleware
│   │   │   └── types.ts          ← Generated types
│   │   ├── auth.ts               ← Auth utilities
│   │   ├── utils.ts              ← General utilities
│   │   ├── constants.ts          ← App constants
│   │   └── validators.ts         ← Zod schemas
│   │
│   ├── hooks/                    ← Custom React hooks (client-side only!)
│   │   ├── use-auth.ts           ← useAuth hook (replaces context)
│   │   ├── use-mobile.ts         ← Mobile detection
│   │   ├── use-toast.ts          ← Toast notifications
│   │   ├── use-sidebar.ts        ← Sidebar state
│   │   └── use-upload-queue.ts   ← Upload queue
│   │
│   ├── components/               ← Reusable components
│   │   ├── ui/                   ← shadcn/ui components (unchanged)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── [... 40+ more]
│   │   │
│   │   ├── layout/               ← Layout components (refactored for RSC)
│   │   │   ├── header.tsx        ← 'use client' (has interactive elements)
│   │   │   ├── footer.tsx        ← Can be 'use server' (mostly static)
│   │   │   ├── sidebar.tsx       ← 'use client'
│   │   │   ├── mobile-nav.tsx    ← 'use client'
│   │   │   ├── page-header.tsx   ← Static or 'use client'
│   │   │   └── breadcrumbs.tsx   ← Static
│   │   │
│   │   ├── sections/             ← Page sections (refactored)
│   │   │   ├── hero.tsx          ← Static content
│   │   │   ├── features.tsx      ← Static content
│   │   │   ├── products.tsx      ← 'use client' (interactive)
│   │   │   ├── team.tsx          ← Static
│   │   │   ├── process.tsx       ← Static
│   │   │   ├── stats.tsx         ← Static or 'use client'
│   │   │   ├── testimony.tsx     ← Static or 'use client'
│   │   │   ├── knowledge.tsx     ← 'use client' (filters)
│   │   │   ├── cta.tsx           ← Static
│   │   │   ├── dynamic-hero.tsx  ← Server component (fetch from DB)
│   │   │   └── section-divider.tsx ← Static
│   │   │
│   │   ├── products/             ← Product-related components
│   │   │   ├── product-card.tsx
│   │   │   ├── product-grid.tsx  ← 'use client' (interactive)
│   │   │   ├── product-filters.tsx ← 'use client'
│   │   │   ├── products-hero-compact.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── mobile-shop-bar.tsx ← 'use client'
│   │   │
│   │   ├── product-detail/       ← Product detail components
│   │   │   ├── header.tsx
│   │   │   ├── gallery.tsx       ← 'use client' (image lightbox)
│   │   │   ├── info.tsx
│   │   │   ├── care-guide.tsx
│   │   │   ├── specifications.tsx
│   │   │   ├── accordion/        ← Detail sections
│   │   │   └── [20+ sub-components]
│   │   │
│   │   ├── admin/                ← Admin UI components
│   │   │   ├── sidebar.tsx       ← 'use client'
│   │   │   ├── header.tsx        ← 'use client'
│   │   │   ├── nav.tsx           ← 'use client'
│   │   │   ├── form-plant.tsx    ← 'use client'
│   │   │   ├── form-article.tsx  ← 'use client'
│   │   │   ├── image-gallery.tsx ← 'use client'
│   │   │   ├── table-plants.tsx  ← 'use client'
│   │   │   └── [... more forms]
│   │   │
│   │   ├── auth/                 ← Auth components
│   │   │   ├── login-form.tsx    ← 'use client'
│   │   │   ├── register-form.tsx ← 'use client'
│   │   │   ├── protected-route.tsx ← Redirect component
│   │   │   └── session-provider.tsx ← Wraps app
│   │   │
│   │   ├── common/
│   │   │   ├── navbar-link.tsx
│   │   │   ├── breadcrumbs.tsx
│   │   │   ├── share-button.tsx  ← 'use client'
│   │   │   ├── whatsapp-button.tsx ← 'use client'
│   │   │   ├── seo-head.tsx      ← Metadata component
│   │   │   ├── page-transition.tsx ← 'use client' (Framer Motion)
│   │   │   └── testimony.tsx     ← 'use client' (carousel)
│   │   │
│   │   └── upload-queue/
│   │       ├── upload-trigger.tsx ← 'use client'
│   │       ├── upload-panel.tsx  ← 'use client'
│   │       └── upload-item.tsx   ← 'use client'
│   │
│   ├── actions/                  ← Server Actions
│   │   ├── auth.ts              ← Sign in, sign up, sign out
│   │   ├── plants.ts            ← Fetch, create, update, delete plants
│   │   ├── articles.ts          ← Fetch, create, update, delete articles
│   │   ├── categories.ts        ← Variety & species management
│   │   ├── settings.ts          ← Site settings CRUD
│   │   ├── upload.ts            ← File upload handler
│   │   └── page-content.ts      ← Dynamic content CRUD
│   │
│   ├── types/                    ← TypeScript types (shared)
│   │   ├── index.ts             ← Re-exports
│   │   ├── plant.ts             ← Plant-related types
│   │   ├── article.ts           ← Article types
│   │   ├── auth.ts              ← Auth types
│   │   ├── api.ts               ← API response types
│   │   └── db.ts                ← Database types
│   │
│   ├── config/                   ← Configuration
│   │   ├── constants.ts         ← App constants
│   │   ├── site.ts              ← Site metadata
│   │   └── navigation.ts        ← Menu/nav structure
│   │
│   ├── middleware.ts             ← Auth middleware (Next.js edge)
│   └── env.ts                    ← Environment validation
│
├── middleware.ts                 ← Auth & redirect logic (top level)
│
└── .github/
    └── workflows/
        └── deploy.yml           ← CI/CD for Vercel
```

---

## 🗂️ FOLDER PURPOSES

### `/app` (Next.js App Router - CORE)

**Purpose**: Route definitions and page files

**Rules**:
- Each folder = URL segment
- `page.tsx` = The actual page
- `layout.tsx` = Wrapper for children routes
- `loading.tsx` = Skeleton/spinner while loading
- `error.tsx` = Error boundary
- `(group)/` = Route group (no URL segment)
- `[id]/` = Dynamic segment
- `[...slug]/` = Catch-all segment

---

### `/src/lib` (Shared Utilities)

**Purpose**: Business logic, database access, auth helpers

**Contents**:
- `db.ts` - Database client (Supabase or Prisma)
- `auth.ts` - Auth utilities (JWT validation, session)
- `supabase/` - Supabase-specific code
- `utils.ts` - General utilities
- `constants.ts` - App-wide constants

---

### `/src/hooks` (Custom Hooks)

**⚠️ IMPORTANT**: Only for client-side logic!

**DO NOT put**:
- Data fetching (use Server Actions instead)
- Server-side operations

**DO use for**:
- `useState` state management
- `useContext` (local state)
- `useCallback` memoization
- Browser API interactions

---

### `/src/components` (Reusable Components)

**Sub-folders**:
- `ui/` - shadcn/ui primitives (50+ components)
- `layout/` - Page layout wrappers
- `sections/` - Homepage sections
- `products/` - Product-specific components
- `product-detail/` - Product detail page components
- `admin/` - Admin dashboard components
- `auth/` - Auth-related components
- `common/` - Shared utility components

---

### `/src/actions` (Server Actions)

**Purpose**: Server-side functions that handle data mutations & fetching

**Pattern**:
```typescript
// src/actions/plants.ts
'use server';

export async function fetchPlants(filters?: any) {
  const supabase = createServerClient();
  return supabase.from('plants').select('*');
}

export async function createPlant(formData: FormData) {
  const supabase = createServerClient();
  return supabase.from('plants').insert({...});
}
```

---

### `/src/types` (TypeScript Types)

**Purpose**: Centralized type definitions

**Organization**:
- `plant.ts` - Plant-related types
- `article.ts` - Article types
- `auth.ts` - Auth types
- etc.

---

### `/src/config` (Configuration)

**Purpose**: Non-secret configuration

**Examples**:
- `site.ts` - Site title, description, etc.
- `constants.ts` - Magic numbers, enum values
- `navigation.ts` - Menu structure

---

### `/app/api` (Optional API Routes)

**Purpose**: Backend API endpoints (optional)

**When to use**:
- ✅ File upload handling
- ✅ Webhook receivers
- ✅ Third-party integrations
- ❌ NOT for simple data fetching (use Server Actions)

---

## 🔄 MIGRATION MAPPING

### From React SPA to Next.js

| React SPA | Next.js |
|-----------|---------|
| `/src/pages/Index.tsx` | `/app/page.tsx` |
| `/src/pages/Products.tsx` | `/app/(public)/produk/page.tsx` |
| `/src/pages/ProductDetail.tsx` | `/app/(public)/produk/[id]/page.tsx` |
| `/src/components/layout/AnimatedRoutes.tsx` | DELETED (file-based routing) |
| `/src/contexts/AuthContext.tsx` | `/src/lib/supabase/middleware.ts` + `/src/actions/auth.ts` |
| `/src/hooks/useFeaturedProducts.ts` | `/app/(public)/page.tsx` (server component) |
| `/src/hooks/usePlantDetail.ts` | `/app/(public)/produk/[id]/page.tsx` (server component) |
| `/src/integrations/supabase/client.ts` | `/src/lib/supabase/client.ts` + `/src/lib/supabase/server.ts` |
| `/vite.config.ts` | `/next.config.js` |
| `/src/App.tsx` | `/app/layout.tsx` |

---

## ⏭️ Next Step

**Baca dokumen berikutnya**: `04-migrasi-routing.md` untuk detail cara mengkonversi React Router ke Next.js file-based routing.

