import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, ArrowUpDown, Search, ShoppingCart, X, Check, Filter, Flame, Star, TrendingUp, Sparkles, Leaf } from "lucide-react";
import { useIsMobilePhone } from "@/hooks/use-mobile-phone";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getIconByName } from "@/components/admin/IconPicker";
import type { SortOption, PriceRange, BadgeFilter } from "@/pages/Products";

type Category = {
  id: string;
  name: string;
  icon?: string;
  count: number;
};

interface MobileShopBarProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (id: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  priceRange: PriceRange;
  onPriceRangeChange: (range: PriceRange) => void;
  activeBadge: BadgeFilter;
  onBadgeChange: (badge: BadgeFilter) => void;
}

const sortOptions: { id: SortOption; label: string }[] = [
  { id: "newest", label: "Terbaru" },
  { id: "name", label: "Nama A-Z" },
  { id: "price-asc", label: "Harga Terendah" },
  { id: "price-desc", label: "Harga Tertinggi" },
];

const priceRanges: { id: PriceRange; label: string }[] = [
  { id: "all", label: "Semua Harga" },
  { id: "under-200k", label: "< Rp 200.000" },
  { id: "200k-400k", label: "Rp 200.000 - 400.000" },
  { id: "400k-600k", label: "Rp 400.000 - 600.000" },
  { id: "over-600k", label: "> Rp 600.000" },
];

const BADGE_FILTERS = [
  { 
    id: 'new' as BadgeFilter, 
    label: 'Baru', 
    icon: Star, 
    description: 'Ditambahkan minggu ini',
    className: 'bg-emerald-500 hover:bg-emerald-600 text-white border-0'
  },
  { 
    id: 'popular' as BadgeFilter, 
    label: 'Populer', 
    icon: Flame, 
    description: 'Produk terlaris',
    className: 'bg-orange-500 hover:bg-orange-600 text-white border-0'
  },
  { 
    id: 'trending' as BadgeFilter, 
    label: 'Trending', 
    icon: TrendingUp, 
    description: 'Produk unggulan',
    className: 'bg-violet-500 hover:bg-violet-600 text-white border-0'
  },
];

type ActiveDrawer = 'none' | 'search' | 'category' | 'sort' | 'filter';

const MobileShopBar = ({
  categories,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  priceRange,
  onPriceRangeChange,
  activeBadge,
  onBadgeChange,
}: MobileShopBarProps) => {
  const isMobilePhone = useIsMobilePhone();
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [searchQueryLocal, setSearchQueryLocal] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync local search with parent
  useEffect(() => {
    setSearchQueryLocal(searchQuery);
  }, [searchQuery]);

  // Focus search input when drawer opens
  useEffect(() => {
    if (activeDrawer === 'search' && searchInputRef.current) {
      // Small delay to ensure drawer is rendered
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeDrawer]);

  const toggleDrawer = useCallback((drawer: ActiveDrawer) => {
    setActiveDrawer(prev => prev === drawer ? 'none' : drawer);
  }, []);

  const closeDrawer = useCallback(() => {
    setActiveDrawer('none');
  }, []);

  // Only render on mobile phones
  if (!isMobilePhone) return null;
 
  const handleWhatsApp = () => {
    const phoneNumber = "6281234567890";
    const message = "Halo, saya tertarik dengan produk tanaman Anda. Mohon informasi lebih lanjut.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };
 
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQueryLocal.trim()) {
      onSearchChange(searchQueryLocal.trim());
      closeDrawer();
    }
  };
 
  const handleCategorySelect = (catId: string) => {
    onCategoryChange(catId);
    onBadgeChange(null);
    closeDrawer();
  };

  const handleBadgeSelect = (badgeId: BadgeFilter) => {
    onBadgeChange(activeBadge === badgeId ? null : badgeId);
    if (activeBadge !== badgeId) {
      onCategoryChange("all");
    }
    closeDrawer();
  };

  // Drawer animation variants - consistent spring animation
  const drawerVariants = {
    hidden: { 
      height: 0, 
      opacity: 0,
      transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const }
    },
    visible: { 
      height: "auto", 
      opacity: 1,
      transition: { duration: 0.25, ease: [0, 0, 0.2, 1] as const }
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Drawer Panels - OUTSIDE the animated navbar, positioned above it */}
      <AnimatePresence mode="wait">
        {activeDrawer === 'search' && (
          <motion.div
            key="search-drawer"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <form onSubmit={handleSearch} className="p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Cari tanaman..."
                  value={searchQueryLocal}
                  onChange={(e) => setSearchQueryLocal(e.target.value)}
                  className="pl-9 pr-9 h-10 text-sm"
                />
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {activeDrawer === 'category' && (
          <motion.div
            key="category-drawer"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <div className="p-3">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Kategori Tanaman
                </p>
                <span className="text-xs text-muted-foreground">
                  {categories.length} kategori
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 max-h-[50vh] overflow-y-auto pb-2 overscroll-contain">
                {categories.map((cat) => {
                  const isActive = cat.id === selectedCategory && !activeBadge;
                  const CategoryIcon = cat.icon ? getIconByName(cat.icon) : (cat.id === 'all' ? Sparkles : Leaf);
                  
                  return (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors touch-manipulation",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-foreground bg-muted/50 hover:bg-muted active:bg-muted"
                      )}
                    >
                      <CategoryIcon className="w-4 h-4 shrink-0" />
                      <span className="flex-1 text-left truncate text-xs">{cat.name}</span>
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-full",
                        isActive
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-background text-muted-foreground"
                      )}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {activeDrawer === 'sort' && (
          <motion.div
            key="sort-drawer"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <div className="p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                Urutkan Berdasarkan
              </p>
              <div className="space-y-1">
                {sortOptions.map((sort) => (
                  <button
                    key={sort.id}
                    onClick={() => {
                      onSortChange(sort.id);
                      closeDrawer();
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors touch-manipulation",
                      sortBy === sort.id
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-muted active:bg-muted"
                    )}
                  >
                    <span>{sort.label}</span>
                    {sortBy === sort.id && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeDrawer === 'filter' && (
          <motion.div
            key="filter-drawer"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <div className="p-3 space-y-4">
              {/* Badge Quick Filters */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                  Filter Cepat
                </p>
                <div className="flex flex-wrap gap-2">
                  {BADGE_FILTERS.map((badge) => {
                    const BadgeIcon = badge.icon;
                    const isActive = activeBadge === badge.id;
                    
                    return (
                      <Badge
                        key={badge.id}
                        className={cn(
                          "cursor-pointer transition-all duration-200 flex items-center gap-1.5 px-3 py-2 touch-manipulation",
                          badge.className,
                          isActive 
                            ? "ring-2 ring-offset-2 ring-offset-background scale-105" 
                            : "opacity-80 hover:opacity-100"
                        )}
                        onClick={() => handleBadgeSelect(badge.id)}
                      >
                        <BadgeIcon className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium">{badge.label}</span>
                      </Badge>
                    );
                  })}
                  {activeBadge && (
                    <button
                      onClick={() => onBadgeChange(null)}
                      className="text-xs text-muted-foreground hover:text-foreground underline px-2 touch-manipulation"
                    >
                      Reset
                    </button>
                  )}
                </div>
                {activeBadge && (
                  <p className="text-xs text-muted-foreground mt-2 px-1">
                    {BADGE_FILTERS.find(b => b.id === activeBadge)?.description}
                  </p>
                )}
              </div>

              {/* Price Range */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                  Filter Harga
                </p>
                <div className="space-y-1">
                  {priceRanges.map((range) => (
                    <button
                      key={range.id}
                      onClick={() => {
                        onPriceRangeChange(range.id);
                        closeDrawer();
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors touch-manipulation",
                        priceRange === range.id
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-muted active:bg-muted"
                      )}
                    >
                      <span>{range.label}</span>
                      {priceRange === range.id && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Shop Bar - Static, no animation on show/hide */}
      <nav
        className="bg-gradient-to-t from-background via-background/98 to-background/95 backdrop-blur-xl border-t-2 border-primary/20 shadow-2xl shadow-primary/10 safe-area-bottom"
        aria-label="Shop navigation"
      >
        <div className="flex items-stretch h-16 w-full px-1">
          {/* Kategori */}
          <button
            onClick={() => toggleDrawer('category')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center transition-colors rounded-xl mx-0.5 touch-manipulation",
              activeDrawer === 'category' 
                ? "text-primary bg-primary/10" 
                : "text-muted-foreground hover:text-foreground active:bg-accent/50"
            )}
          >
            <SlidersHorizontal
              className={cn(
                "w-5 h-5 transition-transform",
                activeDrawer === 'category' && "scale-110"
              )}
            />
            <span
              className={cn(
                "text-[10px] font-medium leading-tight mt-1",
                activeDrawer === 'category' && "font-semibold"
              )}
            >
              {activeDrawer === 'category' ? "Tutup" : "Kategori"}
            </span>
          </button>
 
          {/* Sort */}
          <button
            onClick={() => toggleDrawer('sort')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center transition-colors rounded-xl mx-0.5 touch-manipulation",
              activeDrawer === 'sort' 
                ? "text-primary bg-primary/10" 
                : "text-muted-foreground hover:text-foreground active:bg-accent/50"
            )}
          >
            <ArrowUpDown
              className={cn(
                "w-5 h-5 transition-transform",
                activeDrawer === 'sort' && "scale-110"
              )}
            />
            <span
              className={cn(
                "text-[10px] font-medium leading-tight mt-1",
                activeDrawer === 'sort' && "font-semibold"
              )}
            >
              {activeDrawer === 'sort' ? "Tutup" : "Urutkan"}
            </span>
          </button>

          {/* Filter */}
          <button
            onClick={() => toggleDrawer('filter')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center transition-colors rounded-xl mx-0.5 touch-manipulation",
              activeDrawer === 'filter' 
                ? "text-primary bg-primary/10" 
                : (priceRange !== "all" || activeBadge)
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground active:bg-accent/50"
            )}
          >
            <div className="relative">
              <Filter
                className={cn(
                  "w-5 h-5 transition-transform",
                  activeDrawer === 'filter' && "scale-110"
                )}
              />
              {(priceRange !== "all" || activeBadge) && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
              )}
            </div>
            <span
              className={cn(
                "text-[10px] font-medium leading-tight mt-1",
                activeDrawer === 'filter' && "font-semibold"
              )}
            >
              {activeDrawer === 'filter' ? "Tutup" : "Filter"}
            </span>
          </button>

          {/* Search */}
          <button
            onClick={() => toggleDrawer('search')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center transition-colors rounded-xl mx-0.5 touch-manipulation",
              activeDrawer === 'search' 
                ? "text-primary bg-primary/10" 
                : "text-muted-foreground hover:text-foreground active:bg-accent/50"
            )}
          >
            <Search
              className={cn(
                "w-5 h-5 transition-transform",
                activeDrawer === 'search' && "scale-110"
              )}
            />
            <span
              className={cn(
                "text-[10px] font-medium leading-tight mt-1",
                activeDrawer === 'search' && "font-semibold"
              )}
            >
              Cari
            </span>
          </button>

          {/* Order / WhatsApp */}
          <button
            onClick={handleWhatsApp}
            className="flex-1 flex flex-col items-center justify-center transition-colors rounded-xl mx-0.5 bg-gradient-to-br from-green-500/10 to-green-600/5 active:from-green-500/20 active:to-green-600/10 touch-manipulation"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 text-green-600" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </div>
            <span className="text-[10px] font-medium leading-tight mt-1 text-green-600">
              Order
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};
 
export default MobileShopBar;
