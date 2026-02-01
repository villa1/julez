import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductsCategorySidebar from "@/components/products/ProductsCategorySidebar";
import ProductsHeroCompact from "@/components/products/ProductsHeroCompact";
import ProductsGrid from "@/components/products/ProductsGrid";
import MobileShopBar from "@/components/products/MobileShopBar";
import { supabase } from "@/integrations/supabase/client";
import { useVarieties } from "@/hooks/useVarieties";

export type SortOption = "name" | "price-asc" | "price-desc" | "newest";
export type PriceRange = "all" | "under-200k" | "200k-400k" | "400k-600k" | "over-600k";
export type BadgeFilter = "new" | "popular" | "trending" | null;

type Category = {
  id: string;
  name: string;
  icon?: string;
  count: number;
};

type Plant = {
  id: string;
  name: string;
  scientific_name: string | null;
  variety_id: string | null;
  species_id: string | null;
  price: number | null;
  image_url: string | null;
  is_featured: boolean | null;
  created_at: string;
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSpecies, setSelectedSpecies] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleProducts, setVisibleProducts] = useState(12);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [activeBadge, setActiveBadge] = useState<BadgeFilter>(null);

  // Fetch varieties for mobile shop bar categories
  const { varieties } = useVarieties(true, false);

  // Build categories for mobile shop bar from varieties
  const categories: Category[] = useMemo(() => {
    const totalCount = varieties.reduce((acc, v) => acc + (v.plant_count || 0), 0);
    const dynamicCategories: Category[] = varieties.map((v) => ({
      id: v.id,
      name: v.name,
      icon: v.icon || undefined,
      count: v.plant_count || 0,
    }));
    return [
      { id: "all", name: "Semua Tanaman", count: totalCount },
      ...dynamicCategories,
    ];
  }, [varieties]);

  // Build category labels dynamically
  const categoryLabels: Record<string, { label: string; color: string }> = useMemo(() => {
    const labels: Record<string, { label: string; color: string }> = {};
    varieties.forEach((v) => {
      labels[v.id] = { label: v.name, color: "bg-primary/10 text-primary" };
    });
    return labels;
  }, [varieties]);

  // Fetch plants using React Query for proper caching and refetching
  const { data: plants = [], isLoading } = useQuery({
    queryKey: ['products-page-plants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plants")
        .select("id, name, scientific_name, variety_id, species_id, price, image_url, is_featured, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data || []) as Plant[];
    },
    staleTime: 1000 * 60, // 1 minute
    refetchOnWindowFocus: true, // Refetch when user comes back to the page
  });

  // Sync search query from URL params
  useEffect(() => {
    const urlSearch = searchParams.get("search");
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  // Update URL when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };

  const handleCategoryChange = (categoryId: string, speciesId?: string | null) => {
    setSelectedCategory(categoryId);
    setSelectedSpecies(speciesId || null);
    setActiveBadge(null); // Clear badge when selecting category
    setVisibleProducts(12);
  };

  const handleMobileCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedSpecies(null);
    setVisibleProducts(12);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
  };

  const handlePriceRangeChange = (range: PriceRange) => {
    setPriceRange(range);
    setVisibleProducts(12);
  };

  const handleBadgeChange = (badge: BadgeFilter) => {
    setActiveBadge(badge);
    if (badge) {
      setSelectedCategory("all");
      setSelectedSpecies(null);
    }
    setVisibleProducts(12);
  };

  // Helper function to check if plant is new (created within last 7 days)
  const isNewPlant = (createdAt: string): boolean => {
    const plantDate = new Date(createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return plantDate >= sevenDaysAgo;
  };

  // Helper function to check if plant is popular (price > 500k as proxy)
  const isPopularPlant = (price: number | null): boolean => {
    return (price || 0) >= 500000;
  };

  // Helper function to check if plant is trending (featured)
  const isTrendingPlant = (isFeatured: boolean | null): boolean => {
    return isFeatured === true;
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = plants;

    // Apply badge filters first (these override category filters)
    if (activeBadge) {
      switch (activeBadge) {
        case "new":
          result = result.filter((plant) => isNewPlant(plant.created_at));
          break;
        case "popular":
          result = result.filter((plant) => isPopularPlant(plant.price));
          break;
        case "trending":
          result = result.filter((plant) => isTrendingPlant(plant.is_featured));
          break;
      }
    } else {
      // Filter by category (variety_id) and species only when no badge is active
      result = result.filter((plant) => {
        const matchesCategory = selectedCategory === "all" || plant.variety_id === selectedCategory;
        const matchesSpecies = !selectedSpecies || plant.species_id === selectedSpecies;
        return matchesCategory && matchesSpecies;
      });
    }

    // Filter by search query
    result = result.filter((plant) => {
      const matchesSearch =
        plant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (plant.scientific_name || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    // Filter by price range
    result = result.filter((plant) => {
      const price = plant.price || 0;
      switch (priceRange) {
        case "under-200k":
          return price < 200000;
        case "200k-400k":
          return price >= 200000 && price <= 400000;
        case "400k-600k":
          return price > 400000 && price <= 600000;
        case "over-600k":
          return price > 600000;
        default:
          return true;
      }
    });

    // Sort
    switch (sortBy) {
      case "name":
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "price-asc":
        result = [...result].sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case "price-desc":
        result = [...result].sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case "newest":
      default:
        // Already sorted by created_at desc from API
        break;
    }

    return result;
  }, [plants, selectedCategory, selectedSpecies, searchQuery, sortBy, priceRange, activeBadge]);

  // Map plants to product format for ProductsGrid
  const productsForGrid = useMemo(() => {
    return filteredAndSortedProducts.map((plant) => ({
      id: plant.id,
      name: plant.name,
      scientificName: plant.scientific_name || "",
      category: plant.variety_id || "",
      price: plant.price || 0,
      image: plant.image_url || "/placeholder.svg",
    }));
  }, [filteredAndSortedProducts]);

  const selectedCategoryName = useMemo(() => {
    if (activeBadge) {
      switch (activeBadge) {
        case "new":
          return "Produk Baru";
        case "popular":
          return "Produk Populer";
        case "trending":
          return "Produk Trending";
        default:
          return "Katalog Tanaman";
      }
    }
    if (selectedCategory === "all") return "Katalog Tanaman";
    const variety = varieties.find((v) => v.id === selectedCategory);
    return variety?.name || "Katalog";
  }, [selectedCategory, varieties, activeBadge]);

  // Build breadcrumb items based on current filters
  const breadcrumbItems = useMemo(() => {
    const items: { label: string; href?: string }[] = [{ label: "Produk", href: "/produk" }];
    
    if (activeBadge) {
      const badgeLabels: Record<string, string> = {
        new: "Produk Baru",
        popular: "Produk Populer",
        trending: "Trending",
      };
      items.push({ label: badgeLabels[activeBadge] || activeBadge });
    } else if (selectedCategory !== "all") {
      const variety = varieties.find((v) => v.id === selectedCategory);
      if (variety) {
        items.push({ label: variety.name });
      }
    }
    
    return items;
  }, [selectedCategory, varieties, activeBadge]);

  return (
    <PageTransition>
      <SEOHead
        title={selectedCategoryName === "Katalog Tanaman" ? "Produk - Koleksi Tanaman Hias Premium" : `${selectedCategoryName} - Koleksi Tanaman`}
        description="Jelajahi koleksi tanaman hias premium kami. Aroid, Bonsai, Succulent, dan berbagai tanaman eksotis dengan kualitas terbaik dan pengiriman nasional."
        path="/produk"
        type="website"
      />
      <div className="min-h-screen bg-muted/30">
        <Header />

      <main className="main-content">
        {/* Breadcrumb Navigation */}
        <div className="container mx-auto px-4 mb-4">
          <Breadcrumbs 
            items={breadcrumbItems}
            enableSchemaOrg={true}
          />
        </div>

        {/* Hero Section - Always at top on mobile */}
        <div className="container mx-auto px-4 lg:hidden">
          <ProductsHeroCompact
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          />
        </div>

        {/* Main Layout: Sidebar + Content */}
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            {/* Left Sidebar - Categories (hidden on mobile, uses MobileShopBar instead) */}
            <ProductsCategorySidebar
              selectedCategory={selectedCategory}
              selectedSpecies={selectedSpecies}
              onCategoryChange={handleCategoryChange}
              activeBadge={activeBadge}
              onBadgeChange={handleBadgeChange}
            />

            {/* Right Content Area */}
            <div className="flex-1 space-y-8">
              {/* Hero Section - Only on desktop (mobile shows above) */}
              <div className="hidden lg:block">
                <ProductsHeroCompact
                  searchQuery={searchQuery}
                  onSearchChange={handleSearchChange}
                />
              </div>

              {/* Products Grid Section */}
              <ProductsGrid
                products={productsForGrid}
                visibleProducts={visibleProducts}
                onLoadMore={() => setVisibleProducts((prev) => prev + 8)}
                categoryLabels={categoryLabels}
                selectedCategoryName={selectedCategoryName}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Shop Bar - only on /produk */}
      <MobileShopBar
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleMobileCategoryChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        priceRange={priceRange}
        onPriceRangeChange={handlePriceRangeChange}
        activeBadge={activeBadge}
        onBadgeChange={handleBadgeChange}
      />

      <Footer />
      </div>
    </PageTransition>
  );
};

export default Products;
