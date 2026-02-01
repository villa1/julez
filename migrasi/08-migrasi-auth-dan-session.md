# MIGRASI AUTH: Context + localStorage → Middleware + Sessions

---

## 🎯 OVERVIEW

**Current**: AuthContext (localStorage, useEffect)  
**Target**: Middleware + Server Sessions + HTTP-only cookies  
**Benefit**: Secure, XSS-proof, server-side validation

---

## 🔐 CURRENT AUTH ISSUES

### AuthContext Problems

```typescript
// src/contexts/AuthContext.tsx (Current)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  
  useEffect(() => {
    // ❌ localStorage in browser (XSS risk)
    supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });
  }, []);
  
  const signIn = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };
  
  // ❌ Exposed API key in client
  // ❌ Protected routes checked client-side
  // ❌ Window API usage (breaks SSR)
};
```

**Security Issues**:
- ❌ JWT token in localStorage (XSS vulnerable)
- ❌ Auth check client-side (can be bypassed)
- ❌ Protected routes not enforced server-side
- ❌ No CSRF protection

---

## ✅ TARGET AUTH FLOW (SECURE)

```
User → Login Form → Server Action
                        ↓
                   Validate email/password
                   (Supabase Auth)
                        ↓
                   Get JWT token
                   Store in HTTP-only cookie
                        ↓
                   Set auth header
                        ↓
                   Redirect to /admin
                        ↓
Browser → Middleware checks cookie
          (before rendering page)
               ↓
         User authenticated?
         (via next-auth or manual)
               ↓
          Yes → Continue to /admin
          No → Redirect to /admin/login
```

---

## 📋 STEP-BY-STEP MIGRATION

### STEP 1: Setup Supabase Client for Next.js

**Create** `/src/lib/supabase/middleware.ts`:

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
```

**Create** `/src/lib/supabase/server.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createServerSideClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

**Update** `/src/lib/supabase/client.ts` (for client-side):

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

---

### STEP 2: Create Middleware for Auth

**Create** `/middleware.ts` (at project root):

```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg).*)',
  ],
}
```

**Create** `/src/lib/supabase/middleware.ts` (updated):

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session if needed
  const { data: { user } } = await supabase.auth.getUser()

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (
      !user &&
      !request.nextUrl.pathname.startsWith('/admin/login') &&
      !request.nextUrl.pathname.startsWith('/admin/setup')
    ) {
      // User is not authenticated, redirect to login
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      return NextResponse.redirect(loginUrl)
    }

    // Check if user is admin
    if (user && !request.nextUrl.pathname.startsWith('/admin/login')) {
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle()

      if (!userRole) {
        // Not an admin, redirect to login
        const loginUrl = request.nextUrl.clone()
        loginUrl.pathname = '/admin/login'
        return NextResponse.redirect(loginUrl)
      }
    }
  }

  return supabaseResponse
}
```

---

### STEP 3: Create Auth Server Actions

**Create** `/src/actions/auth.ts`:

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerSideClient } from '@/lib/supabase/server'

export async function signIn(email: string, password: string) {
  const supabase = createServerSideClient()

  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/admin')
}

export async function signUp(email: string, password: string) {
  const supabase = createServerSideClient()

  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  return { data }
}

export async function signOut() {
  const supabase = createServerSideClient()

  await supabase.auth.signOut()

  revalidatePath('/', 'layout')
  redirect('/admin/login')
}

export async function getSession() {
  const supabase = createServerSideClient()
  
  const { data: { session } } = await supabase.auth.getSession()
  
  return session
}

export async function getUser() {
  const supabase = createServerSideClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  return user
}

export async function getCurrentUserRole() {
  const supabase = createServerSideClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null
  
  const { data: userRole } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()
  
  return userRole?.role || null
}
```

---

### STEP 4: Create Auth Components

**Create** `/src/components/auth/login-form.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { signIn } from '@/actions/auth'
import { useRouter } from 'next/navigation'

export default function LoginForm() {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const result = await signIn(email, password)

    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
    // If successful, redirect happens via server action
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          disabled={isLoading}
        />
      </div>

      {error && <div className="text-red-600">{error}</div>}

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  )
}
```

**Create** `/src/components/auth/user-menu.tsx`:

```typescript
'use client'

import { useRouter } from 'next/navigation'
import { signOut } from '@/actions/auth'
import { useUser } from '@/hooks/use-user'

export default function UserMenu() {
  const { user } = useUser()
  const router = useRouter()

  if (!user) return null

  const handleLogout = async () => {
    await signOut()
  }

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm">{user.email}</span>
      <button onClick={handleLogout}>Sign Out</button>
    </div>
  )
}
```

---

### STEP 5: Create useUser Hook

**Create** `/src/hooks/use-user.ts`:

```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { type User } from '@supabase/supabase-js'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    // Get initial user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setIsLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription?.unsubscribe()
  }, [])

  return { user, isLoading }
}
```

---

### STEP 6: Delete AuthContext

**Delete** `/src/contexts/AuthContext.tsx`

**Remove from** `/app/layout.tsx`:

```typescript
// Remove:
// import { AuthProvider } from '@/contexts/AuthContext'
// <AuthProvider>{children}</AuthProvider>
```

---

## 🔄 PROTECTED ROUTES PATTERN

### Before (Client-side):

```typescript
const ProtectedAdminRoute = ({ children }) => {
  const { user, isAdmin } = useAuth();
  
  if (!isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};
```

### After (Middleware-based):

Protected by `/middleware.ts` automatically! No component needed.

```typescript
// app/admin/page.tsx
import { getUser } from '@/actions/auth'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const user = await getUser()
  
  if (!user) {
    redirect('/admin/login')
  }
  
  return <AdminDashboard />
}
```

---

## 📊 AUTH COMPARISON

| Aspek | Current | Next.js |
|-------|---------|---------|
| **Token Storage** | localStorage | HTTP-only cookie |
| **Protection** | Client-side checks | Middleware |
| **Session Refresh** | Client-side | Server-side (middleware) |
| **CSRF** | Manual | Built-in |
| **XSS Risk** | High | Minimal |
| **User Check** | useContext hook | Server action or middleware |

---

## ⏭️ NEXT STEP

Baca: `11-breaking-changes-dan-risiko.md` untuk common pitfalls dan cara mengatasinya.

