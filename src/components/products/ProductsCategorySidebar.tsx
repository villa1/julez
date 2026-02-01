import { useState, useEffect } from "react";
import { 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  Sparkles, 
  Loader2, 
  Flame, 
  Star, 
  TrendingUp,
  Leaf,
  Droplets,
  Flower2,
  TreeDeciduous,
  Sprout,
  Apple,
  Salad,
  Heart,
  TreePalm,
  Paintbrush,
  Feather,
  Layers,
  Building2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useVarieties, Variety } from "@/hooks/useVarieties";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger
} from "@/components/ui/tooltip";
import type { BadgeFilter } from "@/pages/Products";

interface ProductsCategorySidebarProps {
  selectedCategory: string;
  selectedSpecies: string | null;
  onCategoryChange: (categoryId: string, speciesId?: string | null) => void;
  activeBadge?: BadgeFilter;
  onBadgeChange?: (badge: BadgeFilter) => void;
}

// Map category names to specific aesthetic icons
const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "aquatic plant": Droplets,
  "aroid": Leaf,
  "begonia": Flower2,
  "bonsai": TreeDeciduous,
  "flower": Flower2,
  "fruit": Apple,
  "herb": Salad,
  "hoya": Heart,
  "jungle plant": TreePalm,
  "ornamental plant": Paintbrush,
  "platycerium": Feather,
  "sansevieria": Layers,
  "tanaman proyek": Building2,
};

// Get icon for a category based on name
const getCategoryIcon = (categoryName: string): React.ComponentType<{ className?: string }> => {
  const normalizedName = categoryName.toLowerCase();
  return CATEGORY_ICONS[normalizedName] || Sprout;
};

// Badge indicators for sidebar
const SIDEBAR_BADGES = [
  { 
    id: 'new' as BadgeFilter, 
    label: 'Baru', 
    icon: Star, 
    description: 'Produk minggu ini',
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

const SIDEBAR_COLLAPSED_KEY = "sidebar-collapsed-preference";

const ProductsCategorySidebar = ({
  selectedCategory,
  selectedSpecies,
  onCategoryChange,
  activeBadge,
  onBadgeChange,
}: ProductsCategorySidebarProps) => {
  const { varieties, isLoading, error } = useVarieties(true, true);
  const [expandedVarieties, setExpandedVarieties] = useState<Set<string>>(new Set());
  
  // Load collapsed state from localStorage on mount
  const [isCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // Auto-expand the selected variety
  useEffect(() => {
    if (selectedCategory && selectedCategory !== "all") {
      setExpandedVarieties((prev) => new Set(prev).add(selectedCategory));
    }
  }, [selectedCategory]);

  const toggleVariety = (varietyId: string) => {
    setExpandedVarieties((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(varietyId)) {
        newSet.delete(varietyId);
      } else {
        newSet.add(varietyId);
      }
      return newSet;
    });
  };

  const handleCategoryClick = (variety: Variety) => {
    onCategoryChange(variety.id, null);
    onBadgeChange?.(null);
    if (variety.species && variety.species.length > 0) {
      setExpandedVarieties((prev) => new Set(prev).add(variety.id));
    }
  };

  const handleSpeciesClick = (varietyId: string, speciesId: string) => {
    onCategoryChange(varietyId, speciesId);
    onBadgeChange?.(null);
  };

  const handleBadgeClick = (badgeId: BadgeFilter) => {
    if (onBadgeChange) {
      onBadgeChange(activeBadge === badgeId ? null : badgeId);
    }
  };

  const totalPlantCount = varieties.reduce((acc, v) => acc + (v.plant_count || 0), 0);

  // Collapsed sidebar view (icon-only mode)
  if (isCollapsed) {
    return (
      <aside className="hidden lg:block w-16 shrink-0">
        <div className="sticky top-28 bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          {/* Header - no toggle button */}
          <div className="p-2 border-b border-border bg-muted/30">
            <div className="flex items-center justify-center h-10">
              <Layers className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>

          {/* Icon-only categories */}
          <nav className="p-2 space-y-1">
            {/* All Plants */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => {
                    onCategoryChange("all", null);
                    onBadgeChange?.(null);
                  }}
                  className={cn(
                    "w-full flex items-center justify-center p-2.5 rounded-lg transition-all duration-200",
                    selectedCategory === "all" && !activeBadge
                      ? "bg-primary text-primary-foreground shadow-md scale-105"
                      : "text-foreground hover:bg-muted hover:scale-105"
                  )}
                >
                  <Sparkles className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Semua Tanaman ({totalPlantCount})</p>
              </TooltipContent>
            </Tooltip>

            {/* Category icons */}
            {!isLoading && !error && varieties.map((variety) => {
              const isSelected = selectedCategory === variety.id && !activeBadge;
              const CategoryIcon = getCategoryIcon(variety.name);

              return (
                <Tooltip key={variety.id}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => handleCategoryClick(variety)}
                      className={cn(
                        "w-full flex items-center justify-center p-2.5 rounded-lg transition-all duration-200",
                        isSelected
                          ? "bg-primary text-primary-foreground shadow-md scale-105"
                          : "text-foreground hover:bg-muted hover:scale-105"
                      )}
                    >
                      <CategoryIcon className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{variety.name} ({variety.plant_count || 0})</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}

            {/* Divider */}
            <div className="py-2">
              <div className="h-px bg-border" />
            </div>

            {/* Badge icons */}
            {SIDEBAR_BADGES.map((badge) => {
              const BadgeIcon = badge.icon;
              const isActive = activeBadge === badge.id;

              return (
                <Tooltip key={badge.id}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => handleBadgeClick(badge.id)}
                      className={cn(
                        "w-full flex items-center justify-center p-2.5 rounded-lg transition-all duration-200",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md scale-105"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground hover:scale-105"
                      )}
                    >
                      <BadgeIcon className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{badge.label} - {badge.description}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>
        </div>
      </aside>
    );
  }

  // Expanded sidebar view
  return (
    <aside className="hidden lg:block w-full lg:w-64 shrink-0">
      <div 
        className={cn(
          "sticky top-28 bg-card border border-border rounded-xl shadow-sm overflow-hidden",
          "transition-all duration-300 ease-out"
        )}
      >
        {/* Header - no toggle button */}
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-semibold text-foreground">Kategori</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {varieties.length} kategori tersedia
          </p>
        </div>

        {/* Categories List */}
        <nav className="p-2 space-y-0.5">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="text-sm text-destructive py-6 text-center">
              Gagal memuat kategori
            </div>
          ) : (
            <>
              {/* All Plants Option */}
              <button
                onClick={() => {
                  onCategoryChange("all", null);
                  onBadgeChange?.(null);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                  selectedCategory === "all" && !activeBadge
                    ? "bg-primary text-primary-foreground font-medium shadow-sm"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-lg transition-colors duration-200",
                  selectedCategory === "all" && !activeBadge
                    ? "bg-primary-foreground/20"
                    : "bg-muted"
                )}>
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="flex-1 text-left">Semua Tanaman</span>
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full font-medium",
                  selectedCategory === "all" && !activeBadge
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}>
                  {totalPlantCount}
                </span>
              </button>

              {/* Dynamic Categories with Aesthetic Icons */}
              {varieties.map((variety) => {
                const isSelected = selectedCategory === variety.id && !selectedSpecies && !activeBadge;
                const isParentOfSelected = selectedCategory === variety.id && selectedSpecies && !activeBadge;
                const isExpanded = expandedVarieties.has(variety.id);
                const hasSpecies = variety.species && variety.species.length > 0;
                const CategoryIcon = getCategoryIcon(variety.name);

                return (
                  <Collapsible 
                    key={variety.id}
                    open={isExpanded}
                    onOpenChange={() => toggleVariety(variety.id)}
                  >
                    <div className="flex items-center group">
                      <button
                        onClick={() => handleCategoryClick(variety)}
                        className={cn(
                          "flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                          isSelected
                            ? "bg-primary text-primary-foreground font-medium shadow-sm"
                            : isParentOfSelected
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <div className={cn(
                          "p-1.5 rounded-lg transition-all duration-200 group-hover:scale-110",
                          isSelected
                            ? "bg-primary-foreground/20"
                            : isParentOfSelected
                            ? "bg-primary/20"
                            : "bg-muted"
                        )}>
                          <CategoryIcon className="w-4 h-4" />
                        </div>
                        <span className="flex-1 text-left truncate">{variety.name}</span>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          isSelected
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : isParentOfSelected
                            ? "bg-primary/20 text-primary"
                            : "bg-muted text-muted-foreground"
                        )}>
                          {variety.plant_count || 0}
                        </span>
                      </button>
                      
                      {hasSpecies && (
                        <CollapsibleTrigger asChild>
                          <button
                            className={cn(
                              "p-2 rounded-lg transition-all duration-200",
                              isSelected || isParentOfSelected
                                ? "text-primary hover:bg-primary/10"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <ChevronDown className={cn(
                              "w-4 h-4 transition-transform duration-300 ease-out",
                              isExpanded && "rotate-180"
                            )} />
                          </button>
                        </CollapsibleTrigger>
                      )}
                    </div>

                    {/* Species Sub-items with smooth animation */}
                    <CollapsibleContent className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                      {hasSpecies && (
                        <div className="ml-6 pl-3 border-l-2 border-border mt-1 mb-2 space-y-0.5">
                          {variety.species?.map((species, index) => {
                            const isSpeciesSelected = 
                              selectedCategory === variety.id && 
                              selectedSpecies === species.id &&
                              !activeBadge;

                            return (
                              <button
                                key={species.id}
                                onClick={() => handleSpeciesClick(variety.id, species.id)}
                                style={{ 
                                  animationDelay: `${index * 50}ms`,
                                  opacity: 0,
                                  animation: isExpanded ? `fade-in 0.3s ease-out ${index * 50}ms forwards` : 'none'
                                }}
                                className={cn(
                                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-200",
                                  isSpeciesSelected
                                    ? "bg-primary text-primary-foreground font-medium shadow-sm"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"
                                )}
                              >
                                <span className="flex-1 text-left truncate">{species.name}</span>
                                <span className={cn(
                                  "text-[10px] px-1.5 py-0.5 rounded font-medium",
                                  isSpeciesSelected
                                    ? "bg-primary-foreground/20 text-primary-foreground"
                                    : "bg-muted text-muted-foreground"
                                )}>
                                  {species.plant_count || 0}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </>
          )}
        </nav>

        {/* Badge Indicators Section */}
        <div className="p-3 border-t border-border bg-muted/20">
          <p className="text-xs font-medium text-muted-foreground mb-2">Filter Cepat</p>
          <div className="flex flex-wrap gap-2">
            {SIDEBAR_BADGES.map((badge) => {
              const BadgeIcon = badge.icon;
              const isActive = activeBadge === badge.id;
              
              return (
                <Badge
                  key={badge.id}
                  className={cn(
                    "cursor-pointer transition-all duration-200 flex items-center gap-1.5 px-3 py-1.5",
                    badge.className,
                    isActive 
                      ? "ring-2 ring-offset-2 ring-offset-card scale-105 shadow-lg" 
                      : "opacity-80 hover:opacity-100 hover:scale-105 hover:shadow-md"
                  )}
                  onClick={() => handleBadgeClick(badge.id)}
                >
                  <BadgeIcon className="w-3 h-3" />
                  <span className="text-xs font-medium">{badge.label}</span>
                </Badge>
              );
            })}
          </div>
          {activeBadge && (
            <p className="text-xs text-muted-foreground mt-2 animate-fade-in">
              {SIDEBAR_BADGES.find(b => b.id === activeBadge)?.description}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};

export default ProductsCategorySidebar;
