# CHECKLIST VALIDASI MIGRASI

---

## ✅ PRE-MIGRATION CHECKLIST

### Project Setup
- [ ] Next.js project created with `create-next-app`
- [ ] TypeScript configured
- [ ] Tailwind CSS configured
- [ ] shadcn/ui installed and working
- [ ] Environment variables setup (.env.local)
- [ ] Supabase connected (both client and server)

### Dependencies
- [ ] Next.js 16+ installed
- [ ] React 18+ installed
- [ ] All shadcn/ui components copied over
- [ ] Framer Motion ready for animations
- [ ] Recharts for charts
- [ ] React Hook Form ready
- [ ] Zod for validation

### Database
- [ ] Supabase project accessible
- [ ] Database schema matches Prisma schema
- [ ] ❓ MySQL vs PostgreSQL clarified (critical!)
- [ ] RLS policies reviewed (if any)

---

## ✅ PHASE 1: ROUTING MIGRATION

### Public Routes
- [ ] `/` route works (`app/page.tsx`)
- [ ] `/produk` route works (`app/produk/page.tsx`)
- [ ] `/produk/[id]` dynamic route works
- [ ] `/portofolio` route works
- [ ] `/knowledge` route works
- [ ] `/profile` route works
- [ ] `/page/[...slug]` catch-all works for mandatory pages
- [ ] 404 page shows for invalid routes
- [ ] Route groups setup:
  - [ ] `(public)` group for public pages
  - [ ] `(auth)` group for auth pages
  - [ ] `admin` for admin pages

### Navigation
- [ ] Links use `next/link` and `href` prop
- [ ] Internal links navigate without page refresh
- [ ] Dynamic links work (e.g., `/produk/${id}`)
- [ ] No console errors for routing

---

## ✅ PHASE 2: LAYOUT & UI

### Layout Files
- [ ] `/app/layout.tsx` (root layout) renders
- [ ] `/app/(public)/layout.tsx` wraps public pages
- [ ] `/app/(auth)/layout.tsx` wraps auth pages
- [ ] `/app/admin/layout.tsx` wraps admin pages
- [ ] Layouts don't cause hydration mismatches

### Components
- [ ] Header component displays correctly
- [ ] Footer component displays correctly
- [ ] Sidebar toggles on mobile
- [ ] Mobile bottom nav works
- [ ] All shadcn/ui components render without errors
- [ ] Framer Motion animations work

### Styling
- [ ] Tailwind CSS classes work
- [ ] Responsive breakpoints work (md:, lg:)
- [ ] Dark mode (if applicable)
- [ ] Global styles apply correctly

---

## ✅ PHASE 3: DATA FETCHING

### Server Actions
- [ ] `/src/actions/` directory created
- [ ] `fetchFeaturedProducts()` works
- [ ] `fetchPlantDetail(id)` works
- [ ] `fetchArticles()` works
- [ ] `fetchPageContent()` works
- [ ] `fetchMandatoryPages()` works
- [ ] All server actions return correct data types

### Server Components
- [ ] Home page fetches data on server (no useQuery)
- [ ] Product listing page fetches on server
- [ ] Product detail page fetches correct product
- [ ] Data appears in SSR HTML (inspect page source)
- [ ] Suspense fallbacks show during data fetching

### Client-Side Data Fetching
- [ ] Product filters work (client-side search)
- [ ] Pagination works (if applicable)
- [ ] Real-time updates work (if applicable)

---

## ✅ PHASE 4: AUTHENTICATION

### Auth Setup
- [ ] Middleware.ts created and working
- [ ] Supabase client setup (server-side)
- [ ] HTTP-only cookies configured
- [ ] Auth callbacks setup

### Login/Sign Up
- [ ] `/admin/login` page loads
- [ ] Login form submits correctly
- [ ] Invalid credentials show error
- [ ] Valid credentials redirect to `/admin`
- [ ] `/register` page works (if available)
- [ ] Forgot password flow works

### Session Management
- [ ] User session persists after page reload
- [ ] Logout clears session
- [ ] JWT tokens stored in HTTP-only cookies (check DevTools Network)
- [ ] No JWT in localStorage

### Protected Routes
- [ ] `/admin/*` routes redirect to login when not authenticated
- [ ] Admin dashboard only accessible to admins
- [ ] Non-admins redirected from admin pages
- [ ] Admin role checked server-side (middleware)
- [ ] No flash of unauthorized content

---

## ✅ PHASE 5: ADMIN DASHBOARD

### Admin Sidebar
- [ ] Navigation links work
- [ ] Sidebar collapsible on mobile
- [ ] Active page highlighted

### Admin Pages
- [ ] Admin Overview page loads
- [ ] Admin Plants list displays
- [ ] Plant form loads (create & edit)
- [ ] Image upload works
- [ ] Plant deletion works
- [ ] Admin Articles page works
- [ ] Article editor works
- [ ] Categories/Varieties management works
- [ ] Settings pages load

### Forms & Uploads
- [ ] Forms submit without errors
- [ ] Form validation works (Zod)
- [ ] Image upload handling works
- [ ] Drag & drop (if implemented)
- [ ] File size validation
- [ ] Success/error messages display

---

## ✅ PHASE 6: PERFORMANCE

### Build
- [ ] `npm run build` completes without errors
- [ ] No warnings about unused components
- [ ] Build time < 60 seconds

### Runtime
- [ ] Static pages load < 1s (SSG)
- [ ] Dynamic pages load < 2s (SSR)
- [ ] LCP (Largest Contentful Paint) < 2.5s
- [ ] CLS (Cumulative Layout Shift) < 0.1
- [ ] No layout shifts when data loads

### Images
- [ ] Images load correctly
- [ ] Images are optimized (next/image)
- [ ] Responsive images work
- [ ] No broken image links

### Caching
- [ ] ISR revalidation works (check revalidateTag)
- [ ] Static assets cached by browser
- [ ] API responses cached appropriately

---

## ✅ PHASE 7: SEO & METADATA

### Meta Tags
- [ ] Home page has meta title & description
- [ ] Product pages have product-specific meta
- [ ] Admin pages have robot:noindex (if applicable)
- [ ] Open Graph tags present

### Structured Data
- [ ] Schema.org markup (if needed)
- [ ] JSON-LD for products (if applicable)

### Accessibility
- [ ] Semantic HTML used (main, header, footer)
- [ ] ARIA labels for interactive elements
- [ ] Color contrast acceptable (WCAG AA)
- [ ] Screen reader test passed
- [ ] Keyboard navigation works

---

## ✅ PHASE 8: SECURITY

### Environment Variables
- [ ] No secret keys in client-side code
- [ ] All secrets in .env.local (not committed)
- [ ] .env.example has template (no real values)

### Auth Security
- [ ] Passwords never logged
- [ ] API calls include CSRF token (if applicable)
- [ ] No XSS vulnerabilities (test with `<script>alert('xss')</script>`)
- [ ] Rate limiting (if applicable)

### Database
- [ ] Supabase RLS policies reviewed
- [ ] Users can only access their own data
- [ ] Admin operations protected

---

## ✅ PHASE 9: ERROR HANDLING

### Error Boundaries
- [ ] 404 page shows for missing pages
- [ ] 404 page styling matches site
- [ ] `error.tsx` catches component errors
- [ ] Error pages show recovery options

### API Errors
- [ ] Database errors handled gracefully
- [ ] Network errors show user-friendly message
- [ ] Timeout errors handled

### Form Errors
- [ ] Form validation errors displayed
- [ ] Field-level error messages shown
- [ ] Submit errors show error toast/notification

---

## ✅ PHASE 10: BROWSER COMPATIBILITY

### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Mobile Browsers
- [ ] Chrome Mobile
- [ ] Safari Mobile
- [ ] Samsung Internet

### Features
- [ ] Responsive design works on all screens
- [ ] Touch interactions work on mobile
- [ ] Forms work on mobile keyboards

---

## ✅ PHASE 11: DEPLOYMENT

### Vercel Deployment
- [ ] Vercel project created
- [ ] Environment variables set in Vercel
- [ ] Deploy preview works
- [ ] Production deploy works

### Post-Deploy Checks
- [ ] All pages load on production
- [ ] All links work
- [ ] Forms submit
- [ ] Admin login works
- [ ] Images load
- [ ] No console errors (open DevTools)

### Monitoring
- [ ] Sentry/error tracking setup (if applicable)
- [ ] Analytics setup (if applicable)
- [ ] Performance monitoring setup

---

## ✅ FINAL VALIDATION

### Smoke Tests
- [ ] Visit home page ✓
- [ ] Visit product page ✓
- [ ] Visit product detail ✓
- [ ] Login to admin ✓
- [ ] Navigate admin pages ✓
- [ ] Create/edit product ✓
- [ ] Upload image ✓
- [ ] Logout ✓

### Regression Tests
- [ ] All old functionality works
- [ ] No broken pages
- [ ] No broken links
- [ ] No console errors

### Performance Tests
```bash
# Lighthouse audit
npm run build
npm start
# Open http://localhost:3000 in Chrome
# Run Lighthouse
```

Target scores:
- [ ] Performance: > 90
- [ ] Accessibility: > 90
- [ ] Best Practices: > 90
- [ ] SEO: > 90

---

## 🔴 CRITICAL FAILURES (Hard Block)

If ANY of these fail, DO NOT DEPLOY:

- [ ] Build fails (`npm run build` exits with error)
- [ ] Production runtime errors (check logs)
- [ ] Login doesn't work
- [ ] Admin pages crash
- [ ] Database queries fail
- [ ] Security issue (XSS, exposed keys, etc)
- [ ] 404 pages don't load

---

## 📋 SIGNOFF

- [ ] All checklists completed
- [ ] QA review passed
- [ ] Performance acceptable
- [ ] Security review passed
- [ ] Ready for production

**Approved by**: ________________  
**Date**: ________________  
**Notes**: ________________

---

**Next Step**: Deploy to production!

