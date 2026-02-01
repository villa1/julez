# AUDIT MENYELURUH PROJECT REACT + VITE

---

## 1. FRONTEND ARCHITECTURE

### 1.1 Project Structure

```
src/
├── App.tsx                    ← Root component dengan providers
├── main.tsx                   ← Entry point (Vite)
├── pages/                     ← 18 page components (manual routing)
│   ├── Index.tsx
│   ├── Products.tsx
│   ├── ProductDetail.tsx
│   ├── Portfolio.tsx
│   ├── Knowledge.tsx
│   ├── Profile.tsx
│   ├── MandatoryPage.tsx
│   ├── NotFound.tsx
│   ├── ServerError.tsx
│   ├── auth/                  ← Auth pages
│   │   ├── Register.tsx
│   │   ├── ForgotPassword.tsx
│   │   └── ResetPassword.tsx
│   └── admin/                 ← 15 admin pages
│       ├── AdminLogin.tsx
│       ├── AdminSetup.tsx
│       ├── AdminDashboard.tsx
│       ├── AdminOverview.tsx
│       ├── AdminPlants.tsx
│       ├── AdminPlantForm.tsx
│       ├── AdminCategories.tsx
│       ├── AdminCustomers.tsx
│       ├── AdminStatistics.tsx
│       ├── AdminSettings.tsx
│       ├── AdminSiteSettings.tsx
│       ├── AdminHeroSections.tsx
│       ├── AdminPageContent.tsx
│       ├── AdminContentEditor.tsx
│       ├── AdminArticles.tsx
│       ├── AdminArticleEditor.tsx
│       ├── AdminMandatoryPages.tsx
│       └── [more if any]
│
├── components/
│   ├── layout/                ← Layout wrappers
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── PublicLayout.tsx   ← Wraps public pages
│   │   ├── MainSidebar.tsx
│   │   ├── MobileBottomNav.tsx
│   │   ├── AnimatedRoutes.tsx ← Routing logic ⚠️ CRITICAL
│   │   ├── PageTransition.tsx
│   │   └── PageHeader.tsx
│   │
│   ├── sections/              ← Reusable section components
│   │   ├── HeroSection.tsx
│   │   ├── ProductsSection.tsx
│   │   ├── DynamicHeroSection.tsx
│   │   ├── FeaturesSection.tsx
│   │   ├── KnowledgeSection.tsx
│   │   ├── ProcessSection.tsx
│   │   ├── ServicesSection.tsx
│   │   ├── StatsSection.tsx
│   │   ├── TeamSection.tsx
│   │   └── CTASection.tsx
│   │
│   ├── product-detail/        ← 20+ product detail sub-components
│   ├── products/              ← Product listing components
│   ├── admin/                 ← 15+ admin UI components
│   ├── auth/                  ← Auth components
│   │   └── ProtectedAdminRoute.tsx ⚠️ CRITICAL
│   ├── upload-queue/
│   └── ui/                    ← 50+ shadcn/ui components
│
├── contexts/                  ← Context providers
│   ├── AuthContext.tsx        ⚠️ CRITICAL - localStorage, useEffect
│   ├── NotificationContext.tsx
│   ├── SidebarContext.tsx
│   └── UploadQueueContext.tsx
│
├── hooks/                     ← Custom React hooks
│   ├── useFeaturedProducts.ts ← useQuery
│   ├── useArticles.ts
│   ├── useArticleImages.ts
│   ├── usePlantDetail.ts      ← useQuery
│   ├── usePlantImages.ts
│   ├── usePageContent.ts
│   ├── useMandatoryPages.ts
│   ├── useHeroSections.ts
│   ├── useDynamicContent.ts
│   ├── useSpecies.ts
│   ├── useVarieties.ts
│   ├── useSiteSettings.ts
│   ├── useDeviceType.ts
│   ├── useNotificationPermission.ts
│   ├── useQueueUpload.ts
│   ├── use-mobile.tsx
│   ├── use-mobile-phone.tsx
│   ├── use-scroll-direction.tsx
│   └── use-toast.ts
│
├── integrations/
│   └── supabase/
│       ├── client.ts          ← Supabase client ⚠️ CRITICAL
│       └── types.ts           ← Generated types
│
├── lib/
│   ├── imageProcessingService.ts
│   └── utils.ts
│
├── assets/                    ← 30+ images
│   ├── products/
│   ├── portfolio/
│   ├── knowledge/
│   ├── team/
│   └── [various hero images]
│
├── App.css
└── index.html                 ← Vite entry

prisma/
└── schema.prisma              ← MySQL schema ❓ UNUSED or outdated?

public/
├── favicon.ico
├── robots.txt
└── placeholder.svg

vite.config.ts                 ← Vite configuration
package.json                   ← Dependencies
```

---

### 1.2 Routing Strategy (Current)

**Framework**: React Router v6.30.1

**Routing Location**: `/src/components/layout/AnimatedRoutes.tsx`

```typescript
// Current pattern:
<BrowserRouter>
  <AnimatePresence mode="wait" initial={false}>
    <Routes location={location} key={location.pathname}>
      {/* Public routes wrapped with PublicLayout */}
      <Route path="/" element={<PublicLayout><Index /></PublicLayout>} />
      <Route path="/produk" element={<PublicLayout><Products /></PublicLayout>} />
      <Route path="/produk/:id" element={<PublicLayout><ProductDetail /></PublicLayout>} />
      
      {/* Auth routes */}
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Protected admin routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/setup" element={<AdminSetup />} />
      <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>}>
        <Route index element={<AdminOverview />} />
        <Route path="plants" element={<AdminPlants />} />
        <Route path="plants/:id" element={<AdminPlantForm />} />
        {/* ... 10+ more nested routes */}
      </Route>
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  </AnimatePresence>
</BrowserRouter>
```

**Issues dengan React Router**:
- ❌ Manual route definition (vs Next.js file-based)
- ❌ Nested layouts kompleks (hard to SSR)
- ❌ Param handling via `useParams()` (client-only)
- ❌ Protected routes via component wrapper (not middleware)

---

### 1.3 State Management

#### Context API (Used)

```typescript
// 4 Context providers in /src/contexts/:

1. AuthContext.tsx
   - State: user, session, isAdmin, isLoading
   - Methods: signIn(), signUp(), signOut()
   - ⚠️ Uses localStorage for session persistence
   - ⚠️ window.location.origin in signUp

2. NotificationContext.tsx
   - For push notifications

3. SidebarContext.tsx
   - For mobile sidebar state

4. UploadQueueContext.tsx
   - For upload queue management
```

**Issues**:
- ❌ AuthContext uses `localStorage` → breaks in SSR
- ❌ Auth check in `useEffect` → hydration mismatch
- ❌ No server-side session validation

#### React Query (TanStack Query v5.83.0)

```typescript
// All data fetching via useQuery:

const queryClient = new QueryClient();

<QueryClientProvider client={queryClient}>
  {children}
</QueryClientProvider>

// Usage in hooks:
useQuery({
  queryKey: ['featured-products'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('plants')
      .select('...')
      .eq('is_featured', true);
    return data;
  },
  staleTime: 1000 * 60,
  refetchOnWindowFocus: true,
})
```

**Issues**:
- ❌ All fetches are client-side (no SSR data)
- ❌ Duplication: fetch happens on client AND server would be redundant
- ❌ No ISR/ISG benefit

---

### 1.4 Data Fetching Patterns

**Current Pattern**: useQuery (React Query) in components

**Hooks Affected**:
1. `useFeaturedProducts.ts` - Fetch featured/random/latest products
2. `usePlantDetail.ts` - Fetch single plant detail + related
3. `usePlantImages.ts` - Fetch plant images
4. `useArticles.ts` - Fetch articles
5. `useArticleImages.ts` - Fetch article images
6. `usePageContent.ts` - Fetch page content
7. `useMandatoryPages.ts` - Fetch legal pages
8. `useHeroSections.ts` - Fetch hero sections
9. `useDynamicContent.ts` - Fetch page sections
10. `useSpecies.ts` - Fetch species
11. `useVarieties.ts` - Fetch varieties
12. `useSiteSettings.ts` - Fetch site settings

**Query Pattern**:
```typescript
export const useArticles = (category?: string) => {
  return useQuery({
    queryKey: ['articles', category],
    queryFn: async () => {
      let query = supabase
        .from('articles')
        .select('...')
        .eq('is_published', true);
      
      if (category) {
        query = query.eq('category', category);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};
```

**Problems**:
- ❌ Client-side only data fetching
- ❌ Waterfall requests (data loads AFTER hydration)
- ❌ CLS (Cumulative Layout Shift) issues
- ❌ Bad SEO (content not in HTML)
- ❌ Duplicate requests if component rendered multiple times

---

### 1.5 Component Architecture

#### Atomic Structure
- ✅ Good: Components organized by domain (`product-detail/`, `sections/`, etc)
- ✅ Good: 50+ shadcn/ui components available
- ⚠️ Concern: Many components do data fetching (mixing concerns)

#### Issue: Client-Only Components

Most components assume browser APIs:
```typescript
// Example: components/layout/PublicLayout.tsx
const PublicLayout = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  return (
    <div>
      <Header />
      <MainSidebar open={isSidebarOpen} />
      <main>{children}</main>
      <MobileBottomNav />
    </div>
  );
};
```

Issues:
- ❌ State management is client-only
- ❌ No way to SSR sidebar state
- ❌ useContext hooks inside (AuthContext)

---

## 2. UI/UX ANALYSIS

### 2.1 Layout System

**Desktop**:
```
┌─────────────────────────────────────────────┐
│  Header (fixed)                             │
├──────────────┬──────────────────────────────┤
│ MainSidebar  │ Main Content (dynamic)       │
│ (left)       │                              │
│              │ - Page components            │
│              │ - Sections                   │
│              │ - Footer                     │
└──────────────┴──────────────────────────────┘
```

**Mobile**:
```
┌────────────────────────────────────┐
│ Header (sticky)                    │
├────────────────────────────────────┤
│ Main Content                       │
│                                    │
│ (sidebar hidden, in drawer)        │
├────────────────────────────────────┤
│ MobileBottomNav (sticky bottom)    │
└────────────────────────────────────┘
```

**Breakpoints**: Tailwind default (`md:`, `lg:`, etc)

**Issues for SSR**:
- ❌ Sidebar state in Context (hydration mismatch)
- ❌ Mobile detection in `useDeviceType()` hook
- ✅ Responsive CSS is fine (no issues)

---

### 2.2 Page Structure

**Public Pages** (mostly static with dynamic content):
- Index: Hero + Features + Services + Products + Team + Process + Stats + Testimony + Knowledge + CTA
- Products: Product grid with filters & search
- Product Detail: Gallery + Info accordion + Care guide + Delivery notes + Reviews + Related products
- Portfolio: Article listing
- Knowledge: Article listing
- Profile: User profile (if logged in)
- MandatoryPage: Dynamic content from DB

**Admin Pages** (complex forms):
- AdminDashboard: Main layout
- AdminOverview: Stats & charts
- AdminPlants: CRUD for plants
- AdminPlantForm: Form with image upload
- AdminCategories: CRUD varieties
- AdminArticles: CRUD articles
- AdminSettings: Various settings forms
- etc.

**Dynamic Rendering Assumptions**:
- ✅ Home page sections can be SSR
- ⚠️ Product filters need client JS (but could be server actions)
- ⚠️ Admin pages need auth (middleware)

---

## 3. BACKEND & INTEGRATIONS

### 3.1 Database

**Provider**: Supabase (PostgreSQL)

**Schema**: Comprehensive with ~12 models

```
Models:
├── UserRole - Auth role mapping
├── CustomerProfile - Customer info
├── Variety - Plant categories (main)
├── Species - Plant sub-categories
├── Plant - Main product catalog (600+ fields)
├── PlantImage - Product images gallery
├── Article - Portfolio/knowledge articles
├── ArticleImage - Article images
├── HeroSection - Dynamic page headers
├── MandatoryPage - Legal/FAQ pages
├── PageContent - Dynamic page sections
└── SiteSetting - Global configuration
```

**Current Usage**:
- ✅ Supabase Auth for user authentication
- ✅ Supabase Database for data storage
- ❌ No API routes (direct client access)
- ❓ RLS policies unclear (assumed minimal)

**Issues**:
- ❌ Direct Supabase client in browser → exposed API key
- ❌ No backend layer for business logic
- ❌ RLS might not be strict enough
- ❓ Prisma schema unused (or outdated)?

---

### 3.2 Authentication Flow

**Current Auth** (Supabase Auth):

```typescript
// In AuthContext.tsx:
const signIn = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { error };
};

const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin, // ⚠️ SSR issue
    },
  });
  return { error, data };
};

const signOut = async () => {
  await supabase.auth.signOut();
  // Clear local state
};
```

**Session Handling**:
- ✅ Supabase manages JWT tokens
- ✅ `localStorage` persists session
- ❌ No server-side session validation
- ❌ `window.location.origin` not available in SSR

**Protected Routes**:
```typescript
// Current (client-side check):
const ProtectedAdminRoute = ({ children }) => {
  const { user, isAdmin } = useAuth();
  
  if (!isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};
```

Issues:
- ❌ Client-side protection (can bypass with dev tools)
- ❌ No middleware protection
- ❌ Flash of unauthorized content possible

---

### 3.3 API Consumption

**Current Pattern**: Direct Supabase Client

```typescript
// No separate API layer, direct queries:
const { data } = await supabase
  .from('plants')
  .select('*')
  .eq('is_featured', true);
```

**Issues**:
- ❌ No centralized API error handling
- ❌ No rate limiting
- ❌ No logging/monitoring
- ❌ Supabase public key exposed
- ✅ But: Supabase RLS provides some protection (if configured)

---

### 3.4 Environment Variables

**Current Setup**:
```typescript
// Hardcoded in /src/integrations/supabase/client.ts
const SUPABASE_URL = "https://oqkihkhiydhgdqsfmltz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
```

**Issues**:
- ⚠️ Keys hardcoded (not ideal, but public key is OK)
- ❌ No .env file used (should use for Vite too)
- ❌ No secret key management

---

## 4. INFRASTRUKTUR & BUILD

### 4.1 Vite Configuration

```typescript
// vite.config.ts
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: { overlay: false },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger()
  ].filter(Boolean),
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
}));
```

**Features**:
- ✅ React Fast Refresh
- ✅ Path alias (@/)
- ✅ Component tagger (lovable integration)

**No Issues**, but Vite build:
- Bundles everything for browser
- No server-side logic possible
- Single index.html with all JS

---

### 4.2 Build & Deployment

**Current Build**:
```bash
npm run build  # Outputs: dist/
```

**Output**: Static files (HTML + JS bundles)

**Deployment Assumptions**:
- ✅ Static hosting (Vercel, Netlify, etc)
- ❌ No server-side processing
- ❌ No streaming
- ❌ No caching control headers

---

### 4.3 Dependencies

**Key Libraries**:
```json
{
  "@tanstack/react-query": "5.83.0",           // Data fetching
  "@radix-ui/*": "^1.x",                        // UI primitives (50+)
  "react-router-dom": "6.30.1",                // Routing
  "framer-motion": "12.29.0",                  // Animations
  "@supabase/supabase-js": "2.93.3",          // DB client
  "react-hook-form": "7.61.1",                // Form management
  "zod": "3.25.76",                            // Schema validation
  "tailwindcss": "3.4.17",                    // Styling
  "shadcn/ui": "^0.x",                        // Component library
  "lucide-react": "0.462.0",                  // Icons
  "recharts": "2.15.4",                       // Charts
  "sonner": "1.7.4",                          // Toasts
}
```

**Notable Absences**:
- ❌ No Next.js (what we're adding)
- ❌ No TypeScript config (but tsconfig.json exists)
- ❌ No testing library (vitest available but not much test coverage)

---

## 5. ASSET HANDLING

### 5.1 Images

**Locations**:
```
/public/          ← Static public files
/src/assets/      ← ~30 images (products, portfolio, team, etc)
```

**Formats**: JPG, SVG, PNG

**Issues for Migration**:
- ❌ No image optimization (Vite handles at build time only)
- ❌ All images served as-is (no responsive images)
- ✅ Next.js Image component will fix this automatically

---

### 5.2 Fonts

**Current**: Default system fonts (no custom fonts detected)

**CSS**: Global styles in `App.css` and Tailwind

---

## 6. SUMMARY MATRIX

| Aspek | Current | Status | Migrasi Path |
|-------|---------|--------|--------------|
| **Routing** | React Router v6 | ⚠️ Complex | File-based + Middleware |
| **SSR** | No | ❌ Missing | Next.js default |
| **Auth** | Supabase Auth | ⚠️ Client-only | Middleware + Server Sessions |
| **Data Fetching** | React Query | ❌ Client-only | Server Actions + RSC |
| **State** | Context API | ⚠️ Browser-only | Server State + Context |
| **Layout** | React components | ⚠️ Manual | Next.js Layouts |
| **API** | Direct Supabase | ❌ Exposed | API Routes (optional) |
| **Images** | Static | ⚠️ No optimization | Next.js Image |
| **Animations** | Framer Motion | ✅ OK | Keep, but adapt to RSC |
| **Styling** | Tailwind + CSS | ✅ OK | Keep as-is |
| **Database** | Supabase | ✅ OK | Keep, but add middleware |
| **Env Config** | Hardcoded | ❌ Bad | Use .env |

---

## 🔴 CRITICAL FINDINGS

### Must Fix Before Migration:

1. **❓ Clarify Prisma** - Why MySQL schema if using Supabase PostgreSQL?
2. **⚠️ Auth localStorage** - Must move to server sessions
3. **⚠️ Client-only data fetching** - Must add SSR data layer
4. **⚠️ Complex nested routing** - Must refactor for file-based system
5. **⚠️ Window API usage** - Multiple `window.` references will break

---

**Next**: Lanjut ke dokumen `02-perbedaan-arsitektur.md` untuk memahami perbedaan fundamental.

