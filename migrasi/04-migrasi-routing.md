# MIGRASI ROUTING: React Router → Next.js File-Based

---

## 📋 OVERVIEW

**Saat ini**: React Router manual definition in `AnimatedRoutes.tsx`  
**Target**: Next.js automatic file-based routing  
**Benefit**: 80% less routing code

---

## 🔄 STEP-BY-STEP MIGRATION

### STEP 1: Hapus React Router Setup

**File to delete**:
- ❌ `/src/components/layout/AnimatedRoutes.tsx`
- ❌ `react-router-dom` dari package.json

**File to modify**:
- `/src/App.tsx` (in old Vite project)

**Current App.tsx**:
```typescript
import { BrowserRouter } from "react-router-dom";
import AnimatedRoutes from "@/components/layout/AnimatedRoutes";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  </QueryClientProvider>
);
```

**What happens in Next.js**:
- ❌ No BrowserRouter needed
- ❌ No AnimatedRoutes needed
- ✅ Routing is handled by `/app` folder structure

---

### STEP 2: Create File-Based Routes

#### Public Routes

**Current** (React Router):
```typescript
<Route path="/" element={<PublicLayout><Index /></PublicLayout>} />
<Route path="/produk" element={<PublicLayout><Products /></PublicLayout>} />
<Route path="/produk/:id" element={<PublicLayout><ProductDetail /></PublicLayout>} />
```

**New** (Next.js):

```
app/
├── (public)/
│   ├── layout.tsx          ← Wraps with PublicLayout
│   ├── page.tsx            ← / (Index component)
│   ├── produk/
│   │   ├── page.tsx        ← /produk (Products component)
│   │   └── [id]/
│   │       └── page.tsx    ← /produk/123 (ProductDetail component)
│   ├── portofolio/
│   │   └── page.tsx        ← /portofolio
│   ├── knowledge/
│   │   └── page.tsx        ← /knowledge
│   ├── profile/
│   │   └── page.tsx        ← /profile
│   └── page/
│       └── [...slug]/
│           └── page.tsx    ← /page/about-us (catch-all)
```

**Code for each file**:

```typescript
// app/(public)/layout.tsx
import PublicLayout from '@/components/layout/public-layout';

export default function PublicRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicLayout>{children}</PublicLayout>;
}
```

```typescript
// app/(public)/page.tsx
import Index from '@/components/pages/index';

export default function HomePage() {
  return <Index />;
}
```

```typescript
// app/(public)/produk/page.tsx
import Products from '@/components/pages/products';

export default function ProductsPage() {
  return <Products />;
}
```

```typescript
// app/(public)/produk/[id]/page.tsx
import ProductDetail from '@/components/pages/product-detail';

export default function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <ProductDetail id={params.id} />;
}
```

```typescript
// app/(public)/page/[...slug]/page.tsx
import MandatoryPage from '@/components/pages/mandatory-page';

export default function MandatoryPageRoute({
  params,
}: {
  params: { slug: string[] };
}) {
  const slug = params.slug.join('/');
  return <MandatoryPage slug={slug} />;
}
```

---

#### Auth Routes (Public, no sidebar)

**Current**:
```typescript
<Route path="/register" element={<Register />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />
```

**New**:
```
app/
├── (auth)/
│   ├── layout.tsx           ← Minimal layout (no sidebar)
│   ├── register/
│   │   └── page.tsx
│   ├── forgot-password/
│   │   └── page.tsx
│   └── reset-password/
│       └── page.tsx
```

```typescript
// app/(auth)/layout.tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      {/* No sidebar, just centered layout */}
      {children}
    </div>
  );
}
```

```typescript
// app/(auth)/register/page.tsx
import Register from '@/components/pages/auth/register';

export default function RegisterPage() {
  return <Register />;
}
```

---

#### Admin Routes (Protected)

**Current** (complex nested):
```typescript
<Route path="/admin/login" element={<AdminLogin />} />
<Route path="/admin/setup" element={<AdminSetup />} />
<Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>}>
  <Route index element={<AdminOverview />} />
  <Route path="plants" element={<AdminPlants />} />
  <Route path="plants/:id" element={<AdminPlantForm />} />
  <Route path="plants/new" element={<AdminPlantForm />} />
  {/* ... 10+ more nested routes */}
</Route>
```

**New** (file-based):
```
app/
├── admin/
│   ├── layout.tsx                  ← Admin layout (protected by middleware)
│   ├── page.tsx                    ← /admin (overview)
│   ├── login/
│   │   └── page.tsx               ← /admin/login (public)
│   ├── setup/
│   │   └── page.tsx               ← /admin/setup (public)
│   ├── plants/
│   │   ├── page.tsx               ← /admin/plants (list)
│   │   ├── new/
│   │   │   └── page.tsx           ← /admin/plants/new (create)
│   │   └── [id]/
│   │       └── page.tsx           ← /admin/plants/123 (edit)
│   ├── categories/
│   │   └── page.tsx
│   ├── articles/
│   │   ├── page.tsx
│   │   ├── new/
│   │   │   └── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── customers/
│   │   └── page.tsx
│   ├── statistics/
│   │   └── page.tsx
│   ├── settings/
│   │   └── page.tsx
│   ├── site-settings/
│   │   └── page.tsx
│   ├── hero-sections/
│   │   └── page.tsx
│   ├── page-content/
│   │   └── page.tsx
│   └── mandatory-pages/
│       └── page.tsx
```

```typescript
// app/admin/layout.tsx
import AdminLayout from '@/components/admin/layout';

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
```

```typescript
// app/admin/page.tsx
import AdminOverview from '@/components/pages/admin/overview';

export default function AdminPage() {
  return <AdminOverview />;
}
```

```typescript
// app/admin/plants/page.tsx
import AdminPlants from '@/components/pages/admin/plants';

export default function AdminPlantsPage() {
  return <AdminPlants />;
}
```

```typescript
// app/admin/plants/new/page.tsx
import AdminPlantForm from '@/components/pages/admin/plant-form';

export default function AdminPlantNewPage() {
  return <AdminPlantForm />;
}
```

```typescript
// app/admin/plants/[id]/page.tsx
import AdminPlantForm from '@/components/pages/admin/plant-form';

export default function AdminPlantEditPage({
  params,
}: {
  params: { id: string };
}) {
  return <AdminPlantForm id={params.id} />;
}
```

---

### STEP 3: Handle Parameters & Hooks

#### Before (React Router):

```typescript
// In component:
import { useParams, useSearchParams } from 'react-router-dom';

export default function ProductDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');
  
  // Fetch data
  const { data: product } = usePlantDetail(id);
  
  return <div>{product?.name}</div>;
}
```

**Issues**:
- ❌ Client-side parameter reading
- ❌ Data fetching in component
- ❌ No SSR

#### After (Next.js):

```typescript
// app/produk/[id]/page.tsx (Server Component)
import { notFound } from 'next/navigation';
import { fetchPlant } from '@/actions/plants';

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { category?: string };
}) {
  // Server-side data fetching
  const product = await fetchPlant(params.id);
  
  if (!product) {
    notFound();
  }
  
  return <div>{product.name}</div>;
}
```

**Benefits**:
- ✅ Parameters available server-side
- ✅ Data fetched on server (in HTML)
- ✅ Better SEO
- ✅ Faster page load

---

### STEP 4: Handle Navigation Links

#### Before (React Router):

```typescript
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/produk">Products</Link>
      <Link to={`/produk/${productId}`}>Product Detail</Link>
    </nav>
  );
}
```

#### After (Next.js):

```typescript
'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/produk">Products</Link>
      <Link href={`/produk/${productId}`}>Product Detail</Link>
    </nav>
  );
}
```

**Syntax**:
- `Link` component dari `next/link` (bukan react-router)
- Prop adalah `href` (bukan `to`)
- Still need `'use client'` if using router programmatically

---

### STEP 5: Handle Redirects & Navigation

#### Before (React Router):

```typescript
import { useNavigate } from 'react-router-dom';

export default function LoginForm() {
  const navigate = useNavigate();
  
  const handleLogin = async () => {
    await login(email, password);
    navigate('/admin'); // Client-side redirect
  };
  
  return <form onSubmit={handleLogin}>...</form>;
}
```

#### After (Next.js):

```typescript
'use client';

import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  
  const handleLogin = async () => {
    await login(email, password);
    router.push('/admin'); // Client-side redirect
  };
  
  return <form onSubmit={handleLogin}>...</form>;
}
```

**⚠️ Important**: Use `next/navigation` (not `next/router`)

---

#### Better: Server Action Redirect

```typescript
// app/(auth)/login/page.tsx
import LoginForm from '@/components/auth/login-form';

export default function LoginPage() {
  return <LoginForm />;
}
```

```typescript
// src/actions/auth.ts (Server Action)
'use server';

import { redirect } from 'next/navigation';

export async function signIn(email: string, password: string) {
  const { user } = await supabase.auth.signInWithPassword({ email, password });
  
  if (user) {
    redirect('/admin');
  }
  
  return { error: 'Invalid credentials' };
}
```

```typescript
// components/auth/login-form.tsx (Client Component)
'use client';

import { signIn } from '@/actions/auth';

export default function LoginForm() {
  const [error, setError] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signIn(email, password);
    if (result.error) setError(result.error);
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
}
```

**Benefits**:
- ✅ Redirect happens server-side
- ✅ User cannot bypass redirect
- ✅ Clean error handling

---

### STEP 6: Handle Protected Routes

#### Before (React Router):

```typescript
// components/auth/ProtectedAdminRoute.tsx
const ProtectedAdminRoute = ({ children }) => {
  const { user, isAdmin } = useAuth();
  
  if (!isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};

// In AnimatedRoutes.tsx:
<Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>}>
```

**Issues**:
- ❌ Client-side protection (easy to bypass)
- ❌ Flash of unauthorized content

#### After (Next.js - Middleware):

```typescript
// middleware.ts (at project root)
import { type NextRequest, NextResponse } from 'next/server';
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Protect admin routes
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const response = NextResponse.next();
    const supabase = createMiddlewareClient({ req: request, res: response });
    
    const { data: { session } } = await supabase.auth.getSession();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Check if user is admin
    const isAdmin = await checkAdminRole(user?.id);
    
    if (!session || !isAdmin) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

**Benefits**:
- ✅ Protection happens BEFORE page renders
- ✅ No flash of unauthorized content
- ✅ More secure

---

## 🚫 COMMON MISTAKES & HOW TO FIX

### ❌ MISTAKE 1: Using `useParams()` without params prop

```typescript
// WRONG ❌
export default function ProductDetail() {
  const { id } = useParams(); // This won't work in App Router
  return <div>{id}</div>;
}

// RIGHT ✅
export default function ProductDetail({
  params,
}: {
  params: { id: string };
}) {
  return <div>{params.id}</div>;
}
```

---

### ❌ MISTAKE 2: Forgetting 'use client' in client components

```typescript
// WRONG ❌ (trying to use useState)
export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  // Error: useState only works in Client Components
}

// RIGHT ✅
'use client';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  // Works!
}
```

---

### ❌ MISTAKE 3: Trying to use browser APIs in server components

```typescript
// WRONG ❌
export default async function HomePage() {
  const windowSize = window.innerWidth; // window is undefined
  return <div>{windowSize}</div>;
}

// RIGHT ✅
'use client';

export default function HomePage() {
  const [windowSize, setWindowSize] = useState(0);
  
  useEffect(() => {
    setWindowSize(window.innerWidth);
  }, []);
  
  return <div>{windowSize}</div>;
}
```

---

### ❌ MISTAKE 4: Putting dynamic segments in wrong order

```typescript
// WRONG ❌ (create won't be reached)
app/
├── admin/
│   ├── plants/
│   │   ├── [id]/page.tsx      ← Matches /admin/plants/new!
│   │   └── new/page.tsx       ← Never reached

// RIGHT ✅ (specific routes before dynamic)
app/
├── admin/
│   ├── plants/
│   │   ├── new/page.tsx       ← /admin/plants/new
│   │   └── [id]/page.tsx      ← /admin/plants/123
```

---

## 📊 ROUTING COMPARISON SUMMARY

| Task | React Router | Next.js |
|------|--------------|---------|
| **Define route** | Add to Routes | Create file `page.tsx` |
| **Dynamic segment** | `:id` in path | `[id]` folder |
| **Catch-all** | `<Route path="*">` | `[...slug]/page.tsx` |
| **Access params** | `useParams()` | Props parameter |
| **Navigate** | `<Link>` or `navigate()` | `<Link>` or `router.push()` |
| **Redirect** | `<Navigate>` or `navigate()` | `redirect()` function |
| **Get query params** | `useSearchParams()` | Props `searchParams` |
| **Protect routes** | Component wrapper | Middleware |
| **Handle 404** | Wildcard route | `not-found.tsx` |
| **Error boundary** | `<ErrorBoundary>` | `error.tsx` |

---

## ⏭️ NEXT STEP

Baca: `05-migrasi-layout-dan-ui.md` untuk memahami bagaimana convert layout system dan components.

