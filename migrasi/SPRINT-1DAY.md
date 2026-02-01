# 🚀 SPRINT 1 HARI - MIGRASI AGRESIF REACT → NEXT.JS

**Constraints:**
- ⏱️ Target: 1 hari (8 jam work)
- 🔧 Tech Stack: Supabase PostgreSQL + NextAuth JWT + SSR
- 👥 Team: AI-assisted development
- 🎯 Goal: Minimal viable Next.js app dengan auth working

---

## ⚡ CRITICAL PATH (HANYA YANG PENTING)

```
Hour 0-1:   Setup Next.js + Dependencies
Hour 1-2:   NextAuth + Supabase config
Hour 2-4:   Migrate routing & core pages (3 pages only)
Hour 4-5:   Migrate data fetching dengan Server Actions
Hour 5-6:   Fix auth flow & middleware
Hour 6-7:   Test + bug fixes
Hour 7-8:   Deploy + validate production
```

---

## 📋 YANG HARUS DILAKUKAN (NO SCOPE CREEP)

### ✅ IN SCOPE (Must Do)
- Setup Next.js 16 project dengan App Router
- Setup NextAuth dengan JWT + Supabase
- Migrate 3 core pages (Homepage, ProductDetail, Admin Dashboard)
- Migrate Supabase client initialization
- Setup middleware untuk auth protection
- Basic Server Actions untuk data fetching
- Deploy ke Vercel

### ❌ OUT OF SCOPE (Skip First)
- Migrate semua 30+ pages → defer ke Week 2
- Optimize images → defer
- Analytics setup → defer
- Email notifications → defer
- Advanced caching strategies → defer
- Comprehensive testing → defer ke Week 2
- SEO optimization → defer

---

## 🏃 HOUR-BY-HOUR BREAKDOWN

### HOUR 0-1: SETUP (60 min)

#### Task: Setup fresh Next.js project
```bash
# Step 1: Create new Next.js 16 project
npx create-next-app@latest sikas-wonder-box-nextjs --typescript --tailwind --eslint

# Step 2: Copy existing components (UI)
# From: /src/components/* → /components/*
# DO NOT copy pages, only reusable components (cards, buttons, etc)

# Step 3: Install dependencies
npm install next-auth @auth/supabase-adapter @supabase/supabase-js bcryptjs jose

# Step 4: Setup environment variables
# Copy dari .env.example → .env.local
```

**Deliverables:**
- ✅ Next.js project running pada localhost:3000
- ✅ Dependencies installed
- ✅ .env.local configured

---

### HOUR 1-2: NEXTAUTH SETUP (60 min)

#### Task: Configure NextAuth dengan Supabase

**File 1: `/app/api/auth/[...nextauth]/route.ts`**
```typescript
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";
import { jwtDecode } from "jwt-decode";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // SERVER ONLY
);

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Verify dengan Supabase auth
        const { data, error } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        });

        if (error) return null;

        return {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name,
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
        };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
      }
      return token;
    },
    session: async ({ session, token }) => {
      session.user.accessToken = token.accessToken;
      session.user.refreshToken = token.refreshToken;
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    signOut: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const handlers = NextAuth(authOptions);
export { handlers as GET, handlers as POST };
```

**File 2: `/middleware.ts`** (Auth protection)
```typescript
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET 
  });

  // Protect /admin routes
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
```

**File 3: `/lib/auth.ts`** (Client helper)
```typescript
import { getSession } from "next-auth/react";
import { Session } from "next-auth";

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export function withAuth(fn: (session: Session) => Promise<any>) {
  return async () => {
    const session = await requireAuth();
    return fn(session);
  };
}
```

**Deliverables:**
- ✅ NextAuth endpoint running
- ✅ Middleware protecting /admin routes
- ✅ JWT tokens working

---

### HOUR 2-4: MIGRATE 3 CORE PAGES (120 min)

#### Priority Pages (ONLY THESE):
1. `/` (Homepage)
2. `/product/[id]` (Product Detail)
3. `/admin/dashboard` (Admin Dashboard)

#### Pattern untuk setiap page:

**Homepage Migration:**

`/app/page.tsx` (SERVER COMPONENT)
```typescript
import { createClient } from "@supabase/supabase-js";
import ProductCard from "@/components/ProductCard";
import HeroSection from "@/components/HeroSection";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

async function getFeaturedProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("featured", true)
    .limit(6);

  if (error) {
    console.error("Supabase error:", error);
    return [];
  }
  return data;
}

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function Home() {
  const products = await getFeaturedProducts();

  return (
    <main className="min-h-screen">
      <HeroSection />
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}
```

**Product Detail Page:**

`/app/product/[id]/page.tsx`
```typescript
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

async function getProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) notFound();
  return data;
}

export async function generateStaticParams() {
  // Top 100 products untuk ISR
  const { data } = await supabase
    .from("products")
    .select("id")
    .limit(100);

  return data?.map((product) => ({ id: product.id })) || [];
}

export const revalidate = 3600; // Revalidate every hour

export default async function ProductPage({ 
  params 
}: { 
  params: { id: string } 
}) {
  const product = await getProduct(params.id);

  return (
    <div className="grid grid-cols-2 gap-8 p-6">
      <ProductGallery images={product.images} />
      <ProductInfo product={product} />
    </div>
  );
}
```

**Admin Dashboard (Protected):**

`/app/admin/dashboard/page.tsx`
```typescript
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import AdminStats from "@/components/AdminStats";

async function getAdminStats() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .limit(100);

  return { ordersCount: orders?.length || 0 };
}

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <AdminStats stats={stats} />
    </div>
  );
}
```

**Deliverables:**
- ✅ 3 core pages migrated
- ✅ Server-side data fetching working
- ✅ ISR configured
- ✅ Protected routes working

---

### HOUR 4-5: DATA FETCHING + SERVER ACTIONS (60 min)

#### Migrate React Query → Server Actions

**Old Pattern (Client-side React Query):**
```typescript
// ❌ OLD
const { data } = useQuery({
  queryKey: ["products"],
  queryFn: async () => {
    const res = await supabase.from("products").select("*");
    return res.data;
  },
});
```

**New Pattern (Server Actions):**

`/app/actions/products.ts`
```typescript
"use server";

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function fetchProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*");

  if (error) throw new Error(error.message);
  return data;
}

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);

  const { data, error } = await supabase
    .from("products")
    .insert([{ name, price }]);

  if (error) throw new Error(error.message);
  return data;
}
```

**Client Component menggunakan Server Actions:**
```typescript
"use client";

import { useState } from "react";
import { createProduct } from "@/app/actions/products";

export function ProductForm() {
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    try {
      await createProduct(formData);
      // Success - refresh page atau redirect
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form action={handleSubmit}>
      <input name="name" type="text" required />
      <input name="price" type="number" required />
      <button type="submit">Create</button>
      {error && <p className="text-red-500">{error}</p>}
    </form>
  );
}
```

**Deliverables:**
- ✅ Server Actions untuk CRUD
- ✅ Form handling working
- ✅ Error handling in place

---

### HOUR 5-6: AUTH FLOW + FIXES (60 min)

#### Create Auth Pages

`/app/auth/signin/page.tsx`
```typescript
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid credentials");
    } else {
      router.push("/");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={handleSubmit} className="w-full max-w-md p-6 border rounded">
        <h1 className="text-2xl font-bold mb-4">Sign In</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 border rounded mb-4"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-2 border rounded mb-4"
          required
        />
        <button
          type="submit"
          className="w-full p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}
```

`/app/auth/signout/page.tsx`
```typescript
"use client";

import { signOut } from "next-auth/react";
import { useEffect } from "react";

export default function SignOut() {
  useEffect(() => {
    signOut({ callbackUrl: "/" });
  }, []);

  return <div>Signing out...</div>;
}
```

**Update layout header dengan auth status:**

`/components/Header.tsx`
```typescript
"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-white shadow">
      <div className="flex justify-between items-center p-4">
        <Link href="/" className="text-xl font-bold">
          Sikas Wonder Box
        </Link>
        <nav className="flex gap-4">
          {session?.user ? (
            <>
              <span className="text-sm">{session.user.email}</span>
              <button
                onClick={() => signOut()}
                className="text-blue-600 hover:underline"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/auth/signin" className="text-blue-600 hover:underline">
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
```

**Deliverables:**
- ✅ Sign in/out pages working
- ✅ Session management correct
- ✅ Protected routes enforced

---

### HOUR 6-7: TESTING + BUG FIXES (60 min)

#### Quick Test Checklist

```
[ ] npm run build → no errors
[ ] Homepage loads → 3 featured products visible
[ ] Product detail page loads with [id]
[ ] Sign In page accessible
[ ] Sign In with valid creds → redirects to home
[ ] Admin dashboard → protected (redirects if not logged in)
[ ] Middleware working
[ ] Styling/Tailwind applied
[ ] No console errors
```

#### Common Issues + Fixes

**Issue 1: Hydration mismatch**
```typescript
// ❌ WRONG
useEffect(() => {
  setUser(session.user); // Don't set state from session
}, [session]);

// ✅ CORRECT
const user = session?.user; // Use directly from session
```

**Issue 2: Supabase null error**
```typescript
// ❌ WRONG
const data = supabase.from("products").select("*"); // Async forgot

// ✅ CORRECT
const { data } = await supabase.from("products").select("*");
```

**Issue 3: Page not found**
```typescript
// ✅ Always use notFound() for missing resources
import { notFound } from "next/navigation";

if (!product) notFound();
```

**Deliverables:**
- ✅ Build passes
- ✅ No critical bugs
- ✅ All test cases pass

---

### HOUR 7-8: DEPLOY TO VERCEL (60 min)

#### Step 1: Prepare for production
```bash
# Test production build locally
npm run build
npm start

# Check for errors
```

#### Step 2: Setup Vercel environment variables
```
NEXT_PUBLIC_SUPABASE_URL=<your-url>
SUPABASE_ANON_KEY=<your-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=<generate-with: openssl rand -base64 32>
```

#### Step 3: Deploy
```bash
# Option A: Using Vercel CLI
npm i -g vercel
vercel

# Option B: Push to GitHub → Vercel auto-deploys
git push origin main
```

#### Step 4: Validate production
- ✅ Homepage loads
- ✅ Auth flow works
- ✅ Admin dashboard protected
- ✅ No errors in Vercel logs

**Deliverables:**
- ✅ App live on Vercel
- ✅ Production validated
- ✅ Ready for team

---

## 🚨 KNOWN LIMITATIONS (Will Fix in Week 2)

1. **Only 3 pages migrated** → Rest migrate next week
2. **No advanced caching** → Simple ISR only
3. **No image optimization** → Will add later
4. **No database migrations** → Schema already exists
5. **No comprehensive testing** → Basic smoke tests only
6. **Analytics/monitoring** → Setup in Week 2

---

## 📊 SUCCESS METRICS

After 1 day sprint, you should have:

- ✅ 3 core pages working
- ✅ Auth system operational
- ✅ Data fetching via Server Actions
- ✅ Protected routes working
- ✅ App deployed to Vercel
- ✅ Team familiar with new structure

---

## 🤖 AI TEAM WORKFLOW

### For each hour:
1. **Plan**: Read task description
2. **Code**: Generate/implement
3. **Test**: Verify locally
4. **Document**: Note issues

### Recommended split:
- **AI 1**: NextAuth setup (Hour 1-2)
- **AI 2**: Page migrations (Hour 2-4)
- **AI 3**: Server Actions + Auth pages (Hour 4-6)
- **AI 4**: Testing + Deployment (Hour 6-8)

All working in parallel on separate files = **4x faster**

---

## 📝 CONTINGENCY PLAN

### If something breaks:
```
Problem → Check file → Run build → Fix → Redeploy
```

### If running behind schedule:
- Skip authentication styling (use basic form)
- Skip admin dashboard (do later)
- Focus on: homepage + product detail + basic auth

### Target extension: +2 hours max
(Better to finish solid than rush)

---

## ✅ CHECKLIST SEBELUM START

- [ ] Next.js 16 ready
- [ ] Supabase credentials secured
- [ ] NextAuth secret generated
- [ ] GitHub repo setup
- [ ] Vercel account ready
- [ ] Team aligned on timeline
- [ ] .env.local prepared
- [ ] Components copied over

**GO! 🚀**
