import { useState, forwardRef, useRef, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, ShoppingBag, Search, MessageCircle, Menu, X, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDeviceType } from "@/hooks/useDeviceType";
import { useWebShare } from "@/hooks/useWebShare";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface NavItemBadge {
  count: number;
  type?: "default" | "warning" | "success";
}

interface NavItem {
  label: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: NavItemBadge;
  action?: "search" | "whatsapp" | "menu" | "share";
}

const navItems: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  { label: "Produk", href: "/produk", icon: ShoppingBag },
  { label: "Cari", icon: Search, action: "search" },
  { label: "Bagikan", icon: Share2, action: "share" },
  { label: "Menu", icon: Menu, action: "menu" },
];

interface NotificationBadgeProps extends NavItemBadge {}

const NotificationBadge = forwardRef<HTMLSpanElement, NotificationBadgeProps>(
  ({ count, type = "default" }, ref) => {
    if (count <= 0) return null;

    const bgColors = {
      default: "bg-primary",
      warning: "bg-amber-500",
      success: "bg-emerald-500",
    };

    return (
      <motion.span
        ref={ref}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className={cn(
          "absolute -top-1 -right-1 min-w-[16px] h-[16px] flex items-center justify-center",
          "text-[9px] font-bold text-primary-foreground rounded-full px-0.5",
          bgColors[type]
        )}
      >
        {count > 99 ? "99+" : count}
      </motion.span>
    );
  }
);

NotificationBadge.displayName = "NotificationBadge";

type ActivePanel = 'none' | 'search' | 'menu';

const menuLinks = [
  { label: "Portofolio", href: "/portofolio" },
  { label: "Knowledge", href: "/knowledge" },
  { label: "Profile", href: "/profile" },
];

const MobileBottomNav = () => {
  const { isMobile } = useDeviceType();
  const { share } = useWebShare();
  const location = useLocation();
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hide bottom nav on admin pages and /produk page (replaced by MobileShopBar)
  const isAdminPage = location.pathname.startsWith("/admin");
  const isProductsPage = location.pathname.startsWith("/produk");

  // Focus search input when panel opens
  useEffect(() => {
    if (activePanel === 'search' && searchInputRef.current) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activePanel]);

  // Close panels on route change
  useEffect(() => {
    setActivePanel('none');
  }, [location.pathname]);

  const isActive = (href?: string) => {
    if (!href) return false;
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  const handleWhatsApp = useCallback(() => {
    const phoneNumber = "6281234567890";
    const message = "Halo, saya tertarik dengan produk tanaman Anda. Mohon informasi lebih lanjut.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  }, []);

  const handleShare = useCallback(async () => {
    await share({
      title: 'Indo Cipanas Flora - Premium Plant Supplier',
      text: 'Temukan koleksi tanaman hias premium dari Cipanas',
      url: window.location.href,
    });
  }, [share]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/produk?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setActivePanel('none');
    }
  }, [searchQuery, navigate]);

  const handleItemClick = useCallback((item: NavItem) => {
    if (item.action === "search") {
      setActivePanel(prev => prev === 'search' ? 'none' : 'search');
    } else if (item.action === "whatsapp") {
      handleWhatsApp();
    } else if (item.action === "share") {
      handleShare();
    } else if (item.action === "menu") {
      setActivePanel(prev => prev === 'menu' ? 'none' : 'menu');
    }
  }, [handleWhatsApp, handleShare]);

  const closePanel = useCallback(() => {
    setActivePanel('none');
  }, []);

  // Only render on mobile phones, not tablets, and not on admin or products pages
  if (!isMobile || isAdminPage || isProductsPage) return null;

  // Drawer animation variants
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
      {/* Search Panel - Above navbar */}
      <AnimatePresence mode="wait">
        {activePanel === 'search' && (
          <motion.div
            key="search-panel"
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-9 h-10 text-sm"
                />
                <button
                  type="button"
                  onClick={closePanel}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {/* Quick search tags */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {["Bonsai", "Monstera", "Aroid", "Indoor"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      navigate(`/produk?search=${encodeURIComponent(term)}`);
                      closePanel();
                    }}
                    className="px-2 py-1 text-xs font-medium text-muted-foreground bg-muted hover:bg-accent active:bg-accent hover:text-accent-foreground rounded transition-colors touch-manipulation"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </form>
          </motion.div>
        )}

        {activePanel === 'menu' && (
          <motion.div
            key="menu-panel"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <div className="p-3 space-y-1">
              {menuLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={closePanel}
                  className={cn(
                    "block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors touch-manipulation",
                    location.pathname.startsWith(link.href)
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted active:bg-muted"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation Bar - Static, always visible */}
      <nav
        className="bg-background/95 backdrop-blur-md border-t border-border shadow-lg safe-area-bottom"
        aria-label="Mobile navigation"
      >
        <div className="flex items-stretch h-14 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const isSearchActive = item.action === "search" && activePanel === 'search';
            const isMenuActive = item.action === "menu" && activePanel === 'menu';
            const isHighlighted = active || isSearchActive || isMenuActive;
            const isWhatsApp = item.action === "whatsapp";

            const content = (
              <div
                className={cn(
                  "relative flex flex-col items-center justify-center w-full h-full py-1.5",
                  isWhatsApp && "text-green-600"
                )}
              >
                {/* Icon container with badge */}
                <div className="relative">
                  <Icon
                    className={cn(
                      "w-5 h-5 transition-transform",
                      isHighlighted && "scale-110"
                    )}
                  />
                  {/* Badge */}
                  <AnimatePresence>
                    {item.badge && item.badge.count > 0 && (
                      <NotificationBadge
                        count={item.badge.count}
                        type={item.badge.type}
                      />
                    )}
                  </AnimatePresence>
                </div>

                <span
                  className={cn(
                    "text-[10px] font-medium leading-tight mt-0.5",
                    isHighlighted && "font-semibold"
                  )}
                >
                  {item.action === "menu" && activePanel === 'menu' ? "Tutup" : item.label}
                </span>

                {/* Active indicator - Simple span, no layoutId */}
                {isHighlighted && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-primary rounded-full" />
                )}
              </div>
            );

            if (item.href) {
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className={cn(
                    "flex-1 flex items-center justify-center transition-colors touch-manipulation",
                    isHighlighted
                      ? "text-primary"
                      : "text-muted-foreground active:text-foreground"
                  )}
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={item.label}
                onClick={() => handleItemClick(item)}
                className={cn(
                  "flex-1 flex items-center justify-center transition-colors touch-manipulation",
                  isHighlighted
                    ? "text-primary"
                    : isWhatsApp
                    ? "text-green-600 active:text-green-700"
                    : "text-muted-foreground active:text-foreground"
                )}
              >
                {content}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default MobileBottomNav;
