# CODE TEMPLATES - COPY & PASTE READY

Semua template siap digunakan. Tinggal sesuaikan nama file dan logic sesuai kebutuhan.

---

## 📁 DIRECTORY STRUCTURE (COPY THIS)

```
app/
├── api/
│   └── auth/
│       └── [...nextauth]/
│           └── route.ts                 ← NextAuth handler
├── auth/
│   ├── layout.tsx                       ← Auth layout
│   ├── signin/
│   │   └── page.tsx                     ← Sign in page
│   └── error/
│       └── page.tsx                     ← Error page
├── admin/
│   ├── layout.tsx                       ← Admin layout
│   └── dashboard/
│       └── page.tsx                     ← Admin dashboard
├── product/
│   └── [id]/
│       └── page.tsx                     ← Product detail
├── actions/
│   ├── products.ts                      ← Product server actions
│   ├── auth.ts                          ← Auth server actions
│   └── orders.ts                        ← Order server actions
├── components/
│   ├── Header.tsx                       ← Header with session
│   ├── ProductCard.tsx
│   ├── ProductGallery.tsx
│   └── ... other components
├── layout.tsx                           ← Root layout with SessionProvider
├── page.tsx                             ← Homepage
└── providers.tsx                        ← SessionProvider wrapper

middleware.ts                             ← Auth middleware
```

---

## 🔑 TEMPLATE 1: NextAuth Handler

**File**: `/app/api/auth/[...nextauth]/route.ts`

```typescript
import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password,
          });

          if (error || !data.user || !data.session) return null;

          return {
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.name || data.user.email,
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            expiresAt: data.session.expires_at,
          };
        } catch (error) {
          console.error("[Auth]", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.expiresAt = user.expiresAt;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.accessToken = token.accessToken as string;
        session.user.refreshToken = token.refreshToken as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

---

## 🔑 TEMPLATE 2: Middleware

**File**: `/middleware.ts`

```typescript
import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    return undefined;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return !!token;
        }
        return true;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
```

---

## 🔑 TEMPLATE 3: Root Layout

**File**: `/app/layout.tsx`

```typescript
import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sikas Wonder Box",
  description: "Amazing products",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

**File**: `/app/providers.tsx`

```typescript
"use client";

import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

---

## 🔑 TEMPLATE 4: Sign In Page

**File**: `/app/auth/signin/page.tsx`

```typescript
"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid credentials");
    } else {
      router.push(callbackUrl);
    }
    setLoading(false);
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Sign In</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
```

---

## 🔑 TEMPLATE 5: Protected Page (Server Component)

**File**: `/app/admin/dashboard/page.tsx`

```typescript
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function getStats() {
  const { data } = await supabase.from("orders").select("*");
  return {
    totalOrders: data?.length || 0,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const stats = await getStats();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-gray-600">Welcome, {session.user?.email}</p>
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="p-4 bg-blue-100 rounded">
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-2xl font-bold">{stats.totalOrders}</p>
        </div>
      </div>
    </div>
  );
}
```

---

## 🔑 TEMPLATE 6: Server Action (Data Mutation)

**File**: `/app/actions/products.ts`

```typescript
"use server";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// Get products (public)
export async function getProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

// Get featured products
export async function getFeaturedProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("featured", true)
    .limit(6);

  if (error) throw new Error(error.message);
  return data;
}

// Get single product
export async function getProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// Create product (protected - admin only)
export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);
  const description = formData.get("description") as string;

  const { data, error } = await supabase
    .from("products")
    .insert([
      {
        name,
        price,
        description,
        created_by: session.user?.id,
      },
    ])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// Update product
export async function updateProduct(id: string, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const price = parseFloat(formData.get("price") as string);

  const { data, error } = await supabase
    .from("products")
    .update({ name, price })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// Delete product
export async function deleteProduct(id: string) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("Unauthorized");

  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) throw new Error(error.message);
  return { success: true };
}
```

---

## 🔑 TEMPLATE 7: Homepage (SSR)

**File**: `/app/page.tsx`

```typescript
import { getFeaturedProducts } from "@/app/actions/products";
import ProductCard from "@/components/ProductCard";
import HeroSection from "@/components/HeroSection";

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function HomePage() {
  const products = await getFeaturedProducts();

  return (
    <main className="min-h-screen">
      <HeroSection />
      <section className="px-6 py-12">
        <h2 className="text-3xl font-bold mb-8">Featured Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
```

---

## 🔑 TEMPLATE 8: Product Detail Page (SSR + Dynamic Routes)

**File**: `/app/product/[id]/page.tsx`

```typescript
import { getProduct, getProducts } from "@/app/actions/products";
import { notFound } from "next/navigation";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";

export const revalidate = 3600; // Revalidate hourly

export async function generateStaticParams() {
  // Pre-render top 100 products
  const products = await getProducts();
  return products?.slice(0, 100).map((p) => ({ id: p.id })) || [];
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}) {
  const product = await getProduct(params.id);
  return {
    title: product?.name,
    description: product?.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await getProduct(params.id);

  if (!product) notFound();

  return (
    <div className="grid grid-cols-2 gap-8 p-6">
      <ProductGallery images={product.images} />
      <ProductInfo product={product} />
    </div>
  );
}
```

---

## 🔑 TEMPLATE 9: Client Component dengan Session

**File**: `/components/Header.tsx`

```typescript
"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="bg-white shadow sticky top-0">
      <div className="flex justify-between items-center p-4 max-w-7xl mx-auto">
        <Link href="/" className="text-2xl font-bold">
          Sikas Wonder Box
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <Link href="/products" className="hover:text-blue-600">
            Products
          </Link>

          {status === "loading" ? (
            <div>Loading...</div>
          ) : session?.user ? (
            <>
              <Link href="/admin/dashboard" className="hover:text-blue-600">
                Admin
              </Link>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{session.user.email}</span>
                <button
                  onClick={() => signOut()}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <Link
              href="/auth/signin"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
```

---

## 🔑 TEMPLATE 10: Form dengan Server Action

**File**: `/app/admin/create-product/page.tsx`

```typescript
"use client";

import { createProduct } from "@/app/actions/products";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateProductPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");

    try {
      await createProduct(formData);
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Create Product</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form action={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Product Name</label>
          <input
            type="text"
            name="name"
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Price</label>
          <input
            type="number"
            name="price"
            step="0.01"
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            rows={4}
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Creating..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}
```

---

## 🔑 TEMPLATE 11: Environment Variables

**File**: `.env.local`

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx

# Server only - JANGAN EXPOSE KE CLIENT
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate: openssl rand -base64 32>
```

---

## 🔑 TEMPLATE 12: TypeScript Types

**File**: `/types/next-auth.d.ts`

```typescript
import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  }

  interface Session {
    user: User & {
      id: string;
      accessToken: string;
      refreshToken: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  }
}
```

---

## ✅ USAGE CHECKLIST

- [ ] Copy all templates to your project
- [ ] Update .env.local dengan credentials
- [ ] Test di localhost:3000
- [ ] Test sign in flow
- [ ] Test protected routes
- [ ] Test Server Actions
- [ ] Build production (`npm run build`)
- [ ] Test production build (`npm start`)

**Ready to implement! 🚀**
