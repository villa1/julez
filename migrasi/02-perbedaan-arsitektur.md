# PERBEDAAN FUNDAMENTAL: SPA vs NEXT.JS APP ROUTER

---

## 📊 COMPARISON TABLE

| Aspek | React SPA + Vite | Next.js App Router |
|-------|------------------|-------------------|
| **Rendering** | Client-Side (CSR) | Hybrid (SSR/SSG/ISR) |
| **Routing** | Client-side (React Router) | File-based (automatic) |
| **Entry Point** | `index.html` + JavaScript | `page.tsx` per route |
| **Data Fetching** | useQuery/useEffect | Server Components (async/await) |
| **Build Output** | Static HTML + JS bundles | Optimized per route |
| **JavaScript Sent** | All needed for all pages | Only what each page needs |
| **SEO** | Manual (dangererous) | Automatic (metadata) |
| **Image Optimization** | Manual | Built-in Image component |
| **Auth Session** | localStorage | HTTP cookies (secure) |
| **API Layer** | Direct client (exposed) | Optional backend routes |
| **Deployment** | Static host (CDN) | Edge-ready, serverless functions |
| **Cold Start** | None (SPA) | Minimal (Next.js Edge) |
| **Performance** | Good (with optimization) | Excellent (default) |

---

## 🔄 EXECUTION FLOW COMPARISON

### React SPA (Current)

```
1. Browser requests index.html
2. HTML contains <div id="root"></div> + huge JS bundle
3. Browser downloads + parses all JavaScript (~500KB+)
4. React hydrates (renders to DOM)
5. App initializes:
   - AuthContext checks localStorage
   - useQuery hooks run (network requests)
   - State changes cause re-renders
6. UI appears (BUT data is loading)
7. Data fetches complete
8. UI re-renders with data
```

**Timeline**:
```
|--|--------|----------|-----------|
  DL Parse   Hydrate   Queries    Render
  100ms 200ms 500ms     1s         500ms = 2.3s total
```

**Problem**: FOUC (Flash of Unstyled Content), CLS (Layout Shift)

---

### Next.js App Router (Target)

```
1. Browser requests /produk/123
2. Next.js server processes request:
   - Checks middleware (auth)
   - Runs server component
   - Fetches data (server-side)
   - Renders to HTML
3. Browser receives COMPLETE HTML (with data already in it)
4. Browser displays HTML immediately
5. JavaScript hydrates interactivity
```

**Timeline**:
```
|---|----------|--------|
  Network  Server Render Hydrate
  300ms    200ms       100ms = 600ms total
```

**Benefit**: FASTER, NO WATERFALL, BETTER SEO

---

## 🏗️ ARCHITECTURE LAYERS

### React SPA Architecture

```
┌─────────────────────────────────────┐
│    Browser (Client-Side Only)       │
├─────────────────────────────────────┤
│  React App                          │
│  ├─ AuthContext (localStorage)     │
│  ├─ Components                      │
│  ├─ useQuery hooks (fetch data)    │
│  └─ Event handlers                  │
├─────────────────────────────────────┤
│  Vite Build Output                  │
│  ├─ index.html                      │
│  ├─ app-xxxxx.js (~500KB)          │
│  └─ vendor-xxxxx.js (~200KB)       │
└─────────────────────────────────────┘
                  ↓
        (Network to Supabase)
                  ↓
┌─────────────────────────────────────┐
│   Supabase (Database)               │
│   ├─ Auth (JWT)                    │
│   └─ Data (RLS)                    │
└─────────────────────────────────────┘
```

**Issues**:
- ❌ Browser must download ALL code for ALL pages
- ❌ Data fetching happens AFTER hydration
- ❌ No server-side validation
- ❌ Auth check client-side

---

### Next.js App Router Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Browser (Hybrid: Server + Client)                      │
├─────────────────────────────────────────────────────────┤
│  HTML (with data) + Minimal JS                          │
│  ├─ Server Components (no JS sent)                     │
│  ├─ Client Components (js sent only if needed)         │
│  └─ Event handlers + interactivity                      │
└─────────────────────────────────────────────────────────┘
                  ↑↓ (Edge Middleware)
                  ↓ (Auth check here)
┌─────────────────────────────────────────────────────────┐
│  Next.js Server (Runtime)                               │
│  ├─ Middleware (auth, redirects)                       │
│  ├─ Server Components (fetch, render)                  │
│  ├─ API Routes (optional backend)                      │
│  └─ Image optimization                                 │
└─────────────────────────────────────────────────────────┘
                  ↓
        (Server to Supabase)
                  ↓
┌─────────────────────────────────────────────────────────┐
│   Supabase (Database)                                   │
│   ├─ Auth (JWT + cookies)                             │
│   └─ Data (RLS)                                        │
└─────────────────────────────────────────────────────────┘
```

**Benefits**:
- ✅ Server-side rendering (HTML sent to browser)
- ✅ Data fetching on server (no network waterfall)
- ✅ Selective code shipping (only what's needed)
- ✅ Auth middleware (before rendering)

---

## 🎯 RENDERING STRATEGIES

### 1. Static Site Generation (SSG)

**Use Case**: Content yang tidak berubah (marketing pages, docs)

```typescript
// app/page.tsx
export default async function HomePage() {
  const products = await db.query('SELECT * FROM products WHERE featured=true');
  
  return <div>{products.map(p => <ProductCard key={p.id} {...p} />)}</div>;
}

// Built at compile time:
export const revalidate = 86400; // Revalidate setiap 24 jam
```

**Behavior**:
- ✅ HTML generated at build time
- ✅ Served as static file (super fast)
- ✅ Updated every 24 jam (ISR)

**For This Project**: 
- Home page (sections)
- Product listing (products)
- Mandatory pages

---

### 2. Server-Side Rendering (SSR)

**Use Case**: Dynamic content yang harus selalu fresh

```typescript
// app/produk/[id]/page.tsx
export default async function ProductDetailPage({ params }) {
  const plant = await db.query('SELECT * FROM plants WHERE id = ?', params.id);
  
  return <ProductDetail plant={plant} />;
}

// NO export const revalidate = ...
// = Rendered on every request
```

**Behavior**:
- ✅ HTML generated on every request
- ✅ Always fresh data
- ⚠️ Slower than SSG (but still fast with caching)

**For This Project**:
- Product detail (specific product)
- Dynamic pages (user-specific content)
- Admin pages (always fresh)

---

### 3. Client-Side Rendering (CSR) - Selective

**Use Case**: Highly interactive components

```typescript
// app/dashboard/page.tsx (Server Component)
export default async function DashboardPage() {
  const stats = await db.query('SELECT ...');
  
  return (
    <div>
      <h1>Dashboard</h1>
      <AnalyticsChart data={stats} />  {/* Client Component */}
    </div>
  );
}

// components/AnalyticsChart.tsx
'use client';
import { Chart } from 'recharts';
export default function AnalyticsChart({ data }) {
  const [filter, setFilter] = useState('monthly');
  return <Chart data={data} />;
}
```

**Behavior**:
- ✅ Server renders HTML
- ✅ Only interactive part is client JS
- ✅ Minimal JS sent to browser

**For This Project**:
- Product filters (interactive)
- Admin forms (interactive)
- Animations (Framer Motion)

---

## 🔐 AUTH & SESSION FLOW

### React SPA (Current - Insecure)

```
1. User submits login form
2. React sends email/password to Supabase
3. Supabase returns JWT token
4. React stores JWT in localStorage
5. React adds JWT to every request header
6. Problem: localStorage accessible via XSS!
```

**Security Issues**:
- ❌ JWT in localStorage (XSS vulnerability)
- ❌ Protected routes check client-side
- ❌ No CSRF protection

---

### Next.js Recommended (Secure)

```
1. User submits login form (server action)
2. Server sends email/password to Supabase
3. Supabase returns JWT token
4. Server stores JWT in HTTP-only cookie
5. Browser sends cookie automatically
6. Middleware validates cookie before rendering
7. If invalid: redirect to login
```

**Security Benefits**:
- ✅ JWT in HTTP-only cookie (XSS safe)
- ✅ CSRF protection (built-in)
- ✅ Protected routes via middleware
- ✅ Server-side validation

---

## 📊 DATA FETCHING COMPARISON

### React SPA (Waterfall)

```typescript
// Component A
const ProductPage = () => {
  const { data: product } = usePlantDetail(id);        // Request 1
  
  return <div>
    {product && <ProductGallery plantId={product.id} />}
  </div>;
};

// Component B (nested)
const ProductGallery = ({ plantId }) => {
  const { data: images } = usePlantImages(plantId);    // Request 2 (depends on Request 1)
  
  return <Carousel images={images} />;
};

// Timeline:
// |--Request 1--|--Request 2--|  = Sequential fetching ❌
```

**Problem**: Waterfall effect (Request 2 waits for Request 1)

---

### Next.js (Parallel Server Fetching)

```typescript
// page.tsx (Server Component)
export default async function ProductDetailPage({ params }) {
  // Both requests run in parallel on server
  const [plant, images] = await Promise.all([
    db.query('SELECT * FROM plants WHERE id = ?', params.id),
    db.query('SELECT * FROM plant_images WHERE plant_id = ?', params.id),
  ]);
  
  return <ProductDetail plant={plant} images={images} />;
}

// Timeline:
// |--Request 1 & 2 (parallel)--|  = Optimal ✅
```

**Benefit**: Parallel fetching on server

---

## 🚀 PERFORMANCE IMPLICATIONS

### Bundle Size

**React SPA**:
- React: ~40KB
- React Router: ~60KB
- React Query: ~30KB
- Radix UI components: ~50KB
- All your code: ~200KB
- **Total**: ~380KB+ (gzipped)
- Sent to EVERY page

**Next.js**:
- React: ~40KB
- Only for interactive components
- Server components send ZERO JS
- Per-page JS only what's needed
- **Total**: ~50-100KB per page (gzipped)
- 3-5x smaller!

---

### Metrics

| Metric | React SPA | Next.js |
|--------|-----------|---------|
| **TTFB** (Time to First Byte) | 1s+ | 300ms |
| **FCP** (First Contentful Paint) | 1.5s+ | 600ms |
| **LCP** (Largest Contentful Paint) | 2-3s | 800ms-1s |
| **CLS** (Cumulative Layout Shift) | 0.2+ (bad) | <0.1 (good) |
| **TTI** (Time to Interactive) | 2-3s | 1s |
| **Bundle Size** | 380KB+ | 50-100KB |

---

## 🔄 FILE-BASED ROUTING

### React Router (Manual)

```typescript
// Need to manually define in AnimatedRoutes.tsx:
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/products" element={<Products />} />
  <Route path="/products/:id" element={<ProductDetail />} />
  <Route path="/admin/*" element={<AdminLayout />}>
    <Route path="" element={<AdminDashboard />} />
    <Route path="plants" element={<AdminPlants />} />
  </Route>
</Routes>
```

**Issues**:
- ❌ Manual maintenance
- ❌ Typos can break routes
- ❌ Hard to track which routes exist
- ❌ Nested routes get complex

---

### Next.js File-Based (Automatic)

```
app/
├── page.tsx                    ← / (home)
├── products/
│   ├── page.tsx               ← /products
│   └── [id]/
│       └── page.tsx           ← /products/123
├── admin/
│   ├── layout.tsx             ← Admin layout wrapper
│   ├── page.tsx               ← /admin
│   ├── plants/
│   │   ├── page.tsx           ← /admin/plants
│   │   └── [id]/
│   │       └── page.tsx       ← /admin/plants/123
│   └── [...rest]/
│       └── page.tsx           ← Catch-all
```

**Benefits**:
- ✅ Routes defined by file structure
- ✅ Automatic route generation
- ✅ Nested layouts automatic
- ✅ Params automatically available

```typescript
// app/produk/[id]/page.tsx
export default async function ProductDetailPage({ params }) {
  // params.id is automatically available
  const product = await db.query('...', params.id);
  return <ProductDetail product={product} />;
}
```

---

## 📝 SUMMARY: WHY MIGRATE?

### ✅ Why You SHOULD Migrate to Next.js:

1. **SEO**: HTML sent to search engines (not JS-rendered)
2. **Performance**: 3-5x faster (server rendering + smaller bundles)
3. **User Experience**: Less waterfall, faster interactions
4. **Developer Experience**: File-based routing, less boilerplate
5. **Scalability**: Server components handle complex logic
6. **Security**: Server-side auth, no exposed API keys
7. **Deployment**: Optimized for Vercel (edge functions, streaming)

### ❌ Why Migration is Hard:

1. **Architecture Change**: CSR → SSR mindset shift
2. **State Management**: localStorage → server state
3. **Data Fetching**: useQuery → async/await (different paradigm)
4. **Routing**: Manual React Router → automatic file-based
5. **Layout Complexity**: Nested components → nested layouts
6. **Animation**: Page transitions need refactoring
7. **Auth**: Client-side checking → middleware

---

## ⏭️ Next Step

**Baca dokumen berikutnya**: `03-struktur-folder-nextjs.md` untuk memahami bagaimana project baru akan diorganisir.

