# MIGRASI DATA FETCHING: useQuery → Server Actions & RSC

---

## 🎯 OVERVIEW

**Saat ini**: React Query (`useQuery`) di client  
**Target**: Server Actions + React Server Components  
**Benefit**: No waterfall, better SEO, faster SSR

---

## 📊 DATA FETCHING PATTERNS

### Current Pattern (React SPA)

```typescript
// hooks/useFeaturedProducts.ts
export const useFeaturedProducts = () => {
  return useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('plants')
        .select('*')
        .eq('is_featured', true);
      
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60,
    refetchOnWindowFocus: true,
  });
};

// components/sections/ProductsSection.tsx
export const ProductsSection = () => {
  const { data: products, isLoading } = useFeaturedProducts();
  
  if (isLoading) return <Skeleton />;
  return <ProductGrid products={products} />;
};
```

**Issues**:
- ❌ Fetch starts AFTER hydration (waterfall)
- ❌ Loading skeleton in HTML (CLS)
- ❌ Data not in SSR HTML
- ❌ SEO cannot see products

**Timeline**:
```
Page loads → Hydrate (1s) → useQuery runs (500ms) → Data fetches (500ms) → Render = 2s
```

---

### Target Pattern (Next.js)

#### Option A: Server Component (Recommended for public pages)

```typescript
// app/(public)/page.tsx (Server Component by default)
import { fetchFeaturedProducts } from '@/actions/products';

export default async function HomePage() {
  // Fetch on SERVER (not client)
  const products = await fetchFeaturedProducts();
  
  // HTML already has product data
  return <ProductGrid products={products} />;
}
```

```typescript
// src/actions/products.ts (Server Action)
'use server';

import { createServerClient } from '@/lib/supabase/server';

export async function fetchFeaturedProducts() {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('plants')
    .select('*')
    .eq('is_featured', true);
  
  if (error) throw error;
  return data;
}
```

**Benefits**:
- ✅ Data fetched on server
- ✅ HTML includes data (better SEO)
- ✅ No loading state in HTML
- ✅ No waterfall

**Timeline**:
```
Server fetches (200ms) → Render to HTML (300ms) → Browser displays (100ms) = 600ms
```

---

#### Option B: Using `unstable_cache` for ISR

```typescript
// src/actions/products.ts
'use server';

import { unstable_cache } from 'next/cache';

const getCachedFeaturedProducts = unstable_cache(
  async () => {
    const supabase = createServerClient();
    return supabase
      .from('plants')
      .select('*')
      .eq('is_featured', true);
  },
  ['featured-products'],
  { revalidate: 3600 } // 1 hour cache
);

export async function fetchFeaturedProducts() {
  return getCachedFeaturedProducts();
}
```

**Benefits**:
- ✅ Cached for 1 hour (fast)
- ✅ Revalidate in background
- ✅ No database calls every request

---

## 🔄 STEP-BY-STEP MIGRATION

### STEP 1: Delete React Query

**Remove from package.json**:
```json
{
  "dependencies": {
    "@tanstack/react-query": "^5.83.0" // ❌ DELETE
  }
}
```

**Remove from code**:
- ❌ Delete all custom hooks in `/src/hooks/` that use `useQuery`
- ❌ Remove `QueryClientProvider` from `App.tsx`

---

### STEP 2: Create Server Actions

**Create** `/src/actions/` directory:

```typescript
// src/actions/products.ts
'use server';

import { createServerClient } from '@/lib/supabase/server';

export async function fetchFeaturedProducts() {
  const supabase = createServerClient();
  
  const { data, error } = await supabase
    .from('plants')
    .select(`
      id,
      name,
      scientific_name,
      image_url,
      price,
      stock,
      varieties:variety_id (name)
    `)
    .eq('is_featured', true)
    .limit(4);
  
  if (error) {
    console.error('Error fetching featured products:', error);
    throw new Error('Failed to fetch products');
  }
  
  return data || [];
}

export async function fetchPlantDetail(id: string) {
  const supabase = createServerClient();
  
  const { data: plant, error } = await supabase
    .from('plants')
    .select(`
      *,
      species:species_id (*),
      variety:variety_id (*)
    `)
    .eq('id', id)
    .single();
  
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  
  const { data: images } = await supabase
    .from('plant_images')
    .select('*')
    .eq('plant_id', id)
    .order('sort_order', { ascending: true });
  
  return { ...plant, images: images || [] };
}

export async function fetchArticles(category?: string) {
  const supabase = createServerClient();
  
  let query = supabase
    .from('articles')
    .select('*')
    .eq('is_published', true);
  
  if (category) {
    query = query.eq('category', category);
  }
  
  const { data, error } = await query.order('published_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}
```

---

### STEP 3: Update Components to Server Components

#### Before (Client Component with useQuery):

```typescript
// components/sections/ProductsSection.tsx
'use client';

import { useFeaturedProducts } from '@/hooks/useFeaturedProducts';
import ProductCard from '@/components/products/product-card';

export default function ProductsSection() {
  const { data: products, isLoading, error } = useFeaturedProducts();
  
  if (isLoading) {
    return <div className="grid grid-cols-4 gap-4">
      {[1, 2, 3, 4].map(i => <ProductCardSkeleton key={i} />)}
    </div>;
  }
  
  if (error) return <div>Error loading products</div>;
  
  return (
    <div className="grid grid-cols-4 gap-4">
      {products?.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
```

#### After (Server Component):

```typescript
// components/sections/products-section.tsx (No 'use client'!)
import { fetchFeaturedProducts } from '@/actions/products';
import ProductCard from '@/components/products/product-card';
import ProductCardSkeleton from '@/components/products/product-card-skeleton';
import { Suspense } from 'react';

async function ProductsContent() {
  const products = await fetchFeaturedProducts();
  
  if (!products.length) {
    return <div>No products available</div>;
  }
  
  return (
    <div className="grid grid-cols-4 gap-4">
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

export default function ProductsSection() {
  return (
    <Suspense fallback={<ProductsGridSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsGridSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-4">
      {[1, 2, 3, 4].map(i => <ProductCardSkeleton key={i} />)}
    </div>
  );
}
```

**Benefits**:
- ✅ No `'use client'` declaration
- ✅ Async/await directly
- ✅ Streaming with Suspense
- ✅ Better skeleton handling

---

### STEP 4: Handle Client-Side Data Fetching (When needed)

Sometimes you NEED client-side fetching (filters, search, pagination).

#### Pattern: Server Action + Client State

```typescript
// components/products/product-filters.tsx
'use client';

import { useState } from 'react';
import { searchProducts } from '@/actions/products';
import ProductGrid from './product-grid';

export default function ProductsWithFilters() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSearch = async (filters) => {
    setIsLoading(true);
    try {
      const results = await searchProducts(filters);
      setProducts(results);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div>
      <ProductFiltersForm onSearch={handleSearch} />
      {isLoading && <p>Searching...</p>}
      <ProductGrid products={products} />
    </div>
  );
}
```

```typescript
// src/actions/products.ts (new function)
'use server';

export async function searchProducts(filters: {
  search?: string;
  priceMin?: number;
  priceMax?: number;
  variety?: string;
}) {
  const supabase = createServerClient();
  
  let query = supabase
    .from('plants')
    .select('*');
  
  if (filters.search) {
    query = query.ilike('name', `%${filters.search}%`);
  }
  
  if (filters.priceMin) {
    query = query.gte('price', filters.priceMin);
  }
  
  if (filters.priceMax) {
    query = query.lte('price', filters.priceMax);
  }
  
  if (filters.variety) {
    query = query.eq('variety_id', filters.variety);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  return data || [];
}
```

---

### STEP 5: Handle Server vs Client State

#### Rule of Thumb:

| Data Type | Where Fetch | How |
|-----------|-------------|-----|
| Static content | Server | Direct in page.tsx |
| SEO-important | Server | Server Component + async |
| User-specific | Server | In page.tsx (requires auth) |
| Filters/Search | Client | Server Action + useState |
| Form state | Client | useState + useCallback |
| UI state (sidebar open) | Client | useState or Context |

#### Example: Product Detail Page

```typescript
// app/(public)/produk/[id]/page.tsx (Server Component)
import { fetchPlantDetail } from '@/actions/products';
import ProductDetail from '@/components/product-detail/product-detail';
import { notFound } from 'next/navigation';

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  // Server-side data fetching
  const product = await fetchPlantDetail(params.id);
  
  if (!product) {
    notFound();
  }
  
  return (
    <>
      {/* Static parts */}
      <ProductHeader product={product} />
      
      {/* Interactive parts (client component) */}
      <ProductInteractiveSection product={product} />
      
      {/* More static parts */}
      <ProductFooter />
    </>
  );
}
```

```typescript
// components/product-detail/product-interactive-section.tsx
'use client';

import { useState } from 'react';
import ImageLightbox from './image-lightbox';
import AddToCart from './add-to-cart';

export default function ProductInteractiveSection({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product.image_url);
  
  return (
    <div>
      <ImageLightbox images={product.images} />
      <AddToCart product={product} quantity={quantity} onQuantityChange={setQuantity} />
    </div>
  );
}
```

---

## 🚫 COMMON MISTAKES

### ❌ MISTAKE 1: Forgetting 'use server' in Server Actions

```typescript
// WRONG ❌
export async function fetchProducts() {
  const data = await supabase.from('plants').select('*');
  return data;
}

// RIGHT ✅
'use server';

export async function fetchProducts() {
  const supabase = createServerClient();
  const { data } = await supabase.from('plants').select('*');
  return data;
}
```

---

### ❌ MISTAKE 2: Passing non-serializable objects

```typescript
// WRONG ❌
export async function processProducts(products) {
  const result = products.map(p => {
    const obj = new Date(); // ❌ Non-serializable
    return p;
  });
}

// RIGHT ✅
export async function processProducts(products) {
  const result = products.map(p => ({
    ...p,
    createdAt: new Date().toISOString(), // ✅ Serializable
  }));
}
```

---

### ❌ MISTAKE 3: Trying to useContext in Server Component

```typescript
// WRONG ❌ (Server Component)
import { useUser } from '@/contexts/UserContext';

export async function UserProfile() {
  const { user } = useUser(); // ❌ useContext doesn't work in Server Components
  return <div>{user.name}</div>;
}

// RIGHT ✅
// app/profile/page.tsx (Server Component)
import { getCurrentUser } from '@/actions/auth';

export default async function UserProfile() {
  const user = await getCurrentUser(); // ✅ Server-side auth
  return <div>{user.name}</div>;
}
```

---

### ❌ MISTAKE 4: useQuery patterns still in client component

```typescript
// WRONG ❌ (Still using React Query in client)
'use client';

import { useQuery } from '@tanstack/react-query';

export function ProductList() {
  const { data } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      // Redundant fetch - should be Server Action
    }
  });
}

// RIGHT ✅
'use client';

import { useState } from 'react';
import { searchProducts } from '@/actions/products';

export function ProductList() {
  const [products, setProducts] = useState([]);
  
  const handleSearch = async (query) => {
    const results = await searchProducts({ search: query });
    setProducts(results);
  };
  
  return <div>...</div>;
}
```

---

## 📊 MIGRATION CHECKLIST

- [ ] Create `/src/actions/` directory
- [ ] Create server action files for each data type (products.ts, articles.ts, etc)
- [ ] Convert all `useFeaturedProducts` → `fetchFeaturedProducts` server action
- [ ] Convert all `usePlantDetail` → `fetchPlantDetail` server action
- [ ] Convert all `useArticles` → `fetchArticles` server action
- [ ] Convert all `usePageContent` → `fetchPageContent` server action
- [ ] Update components to remove 'use client' where possible
- [ ] Add Suspense boundaries for loading states
- [ ] Remove React Query (QueryClient) from App
- [ ] Test all data fetching on production build

---

## ⏭️ NEXT STEP

Baca: `08-migrasi-auth-dan-session.md` untuk migrasi auth context ke middleware + server sessions.

