# NEXTAUTH + SUPABASE - COMPLETE SETUP GUIDE

## 🎯 OVERVIEW

Mengintegrasikan NextAuth (JWT) dengan Supabase untuk authentication yang aman dan production-ready.

**Architecture:**
```
Client (Next.js)
    ↓
NextAuth Middleware
    ↓
NextAuth API Route (/api/auth/[...nextauth])
    ↓
Supabase Auth
    ↓
Supabase Database (PostgreSQL)
```

---

## 📦 DEPENDENCIES

```json
{
  "dependencies": {
    "next-auth": "^5.0.0",
    "@supabase/supabase-js": "^2.43.0",
    "jose": "^5.0.0"
  }
}
```

Install:
```bash
npm install next-auth@latest @supabase/supabase-js jose
```

---

## 🔧 SETUP STEPS

### Step 1: Environment Variables

Create `.env.local`:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx  # Keep secret!

# NextAuth
NEXTAUTH_URL=http://localhost:3000  # Change in production
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

---

### Step 2: Create NextAuth Route Handler

File: `/app/api/auth/[...nextauth]/route.ts`

```typescript
import NextAuth from "next-auth";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client with SERVICE role key (server-side only)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Initialize Supabase client with ANON key (client-safe)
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
        email: {
          label: "Email",
          type: "email",
          placeholder: "you@example.com",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          // Sign in dengan Supabase
          const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password,
          });

          if (error || !data.user || !data.session) {
            console.error("[Auth] Sign in error:", error?.message);
            return null;
          }

          // Return user object untuk JWT
          return {
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.name || data.user.email,
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            expiresAt: data.session.expires_at,
          };
        } catch (error) {
          console.error("[Auth] Authorize error:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    // JWT callback - dijalankan setiap kali JWT dibuat/diupdate
    async jwt({ token, user, trigger, session }) {
      if (user) {
        // Initial sign in
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.expiresAt = user.expiresAt;
      }

      // Check if token needs refresh
      if (trigger === "update" && session?.accessToken) {
        token.accessToken = session.accessToken;
      }

      // Refresh token jika expired
      if (token.expiresAt && Date.now() > token.expiresAt * 1000) {
        return await refreshAccessToken(token);
      }

      return token;
    },

    // Session callback - dijalankan setiap kali session diminta
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.accessToken = token.accessToken as string;
        session.user.refreshToken = token.refreshToken as string;
      }
      return session;
    },

    // Redirect callback
    async redirect({ url, baseUrl }) {
      // Redirect hanya ke relative URLs atau same origin
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },

  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // Update every hour
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 24 * 60 * 60, // 24 hours
  },

  secret: process.env.NEXTAUTH_SECRET,
};

// Refresh access token
async function refreshAccessToken(token: any) {
  try {
    if (!token.refreshToken) {
      throw new Error("No refresh token available");
    }

    const { data, error } = await supabaseClient.auth.refreshSession({
      refresh_token: token.refreshToken,
    });

    if (error || !data.session) {
      throw error || new Error("Failed to refresh session");
    }

    return {
      ...token,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at,
    };
  } catch (error) {
    console.error("[Auth] Token refresh failed:", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

---

### Step 3: Create Auth Layout

File: `/app/auth/layout.tsx`

```typescript
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
```

---

### Step 4: Create Sign In Page

File: `/app/auth/signin/page.tsx`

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
  const [isLoading, setIsLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error("[SignIn] Error:", err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center">Sign In</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
```

---

### Step 5: Create SessionProvider

File: `/app/providers.tsx`

```typescript
"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

Update root layout untuk menggunakan SessionProvider:

File: `/app/layout.tsx`

```typescript
import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sikas Wonder Box",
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

---

### Step 6: Create Middleware untuk Auth Protection

File: `/middleware.ts` (di root folder)

```typescript
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Inject user info ke headers jika dibutuhkan
    if (req.nextauth.token) {
      const requestHeaders = new Headers(req.headers);
      requestHeaders.set("x-user-id", req.nextauth.token.sub || "");
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // /admin/* routes require authentication
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return !!token;
        }
        // Semua routes lain accessible
        return true;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: [
    // Protect admin routes
    "/admin/:path*",
    // API routes yang butuh auth (optional)
    "/api/protected/:path*",
  ],
};
```

---

### Step 7: Use Session dalam Components

**Server Component (untuk data yang butuh auth):**

```typescript
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div>
      <h1>Welcome, {session.user?.email}</h1>
    </div>
  );
}
```

**Client Component (untuk UI yang bergantung session):**

```typescript
"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function Header() {
  const { data: session, status } = useSession();

  if (status === "loading") return <div>Loading...</div>;

  return (
    <header className="bg-white shadow">
      <div className="flex justify-between items-center p-4">
        <Link href="/" className="text-xl font-bold">
          Logo
        </Link>
        <nav className="flex gap-4">
          {session ? (
            <>
              <span className="text-sm text-gray-600">{session.user?.email}</span>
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

---

## 🔐 SECURITY BEST PRACTICES

### 1. Never expose SUPABASE_SERVICE_ROLE_KEY to client
```typescript
// ✅ CORRECT - SERVER ONLY
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // Only in server actions/API routes
);

// ❌ WRONG - Exposed to client
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
```

### 2. Use Row Level Security (RLS) pada Supabase
```sql
-- Supabase SQL Editor
CREATE POLICY "Users can read own data"
ON users FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
ON users FOR UPDATE
USING (auth.uid() = id);
```

### 3. Validate tokens in Server Actions
```typescript
"use server";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function createProduct(formData: FormData) {
  // Always verify session in server actions
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Safe to use user ID
  const userId = session.user.id;
  // ... create product
}
```

### 4. Use HTTPS in production
```env
# .env.production.local
NEXTAUTH_URL=https://yourdomain.com
```

---

## 🧪 TESTING AUTH FLOW

### Test Local
```bash
# Terminal 1: Run dev server
npm run dev

# Terminal 2: Test endpoints
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### Test Protected Page
1. Open http://localhost:3000/admin/dashboard
2. Should redirect to /auth/signin
3. Sign in with valid credentials
4. Should redirect to /admin/dashboard

### Test Session Refresh
```typescript
// pages/test.tsx
"use client";

import { useSession } from "next-auth/react";

export default function TestPage() {
  const { data: session, status } = useSession();

  return (
    <div>
      <p>Status: {status}</p>
      <p>User: {session?.user?.email}</p>
      <button onClick={() => location.reload()}>Refresh</button>
    </div>
  );
}
```

---

## 🐛 TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| "NEXTAUTH_SECRET not found" | Run `openssl rand -base64 32` and add to .env.local |
| "Supabase error: Invalid login credentials" | Check email/password valid di Supabase |
| "Session not persisting" | Ensure SessionProvider wraps app |
| "Middleware not protecting routes" | Check matcher in middleware.ts |
| "CSRF error" | Check NEXTAUTH_URL matches deployment URL |
| "Token refresh fails" | Verify SUPABASE_SERVICE_ROLE_KEY valid |
| "Type error: user.accessToken undefined" | Authorize callback must return accessToken |

---

## 📋 SETUP CHECKLIST

- [ ] Dependencies installed
- [ ] .env.local configured
- [ ] NextAuth route handler created
- [ ] SessionProvider setup
- [ ] Middleware configured
- [ ] Sign in page created
- [ ] RLS policies in Supabase
- [ ] Test sign in locally
- [ ] Test admin route protection
- [ ] Test in production build (`npm run build && npm start`)

---

## 🚀 NEXT STEPS

After setup complete:
1. Test auth flow thoroughly
2. Setup Supabase RLS policies
3. Create sign up page (optional)
4. Add password reset (optional)
5. Add 2FA support (advanced)

**You're ready to go! 🎉**
