import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Leaf, Menu, X, Search, Phone, MapPin, Clock, ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: "Beranda", href: "/", icon: "🏠" },
    { label: "Produk", href: "/produk", icon: "🌿" },
    { label: "Portofolio", href: "/portofolio", icon: "📁" },
    { label: "Knowledge", href: "/knowledge", icon: "📚" },
    { label: "Profile", href: "/profile", icon: "👥" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Body scroll lock when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Escape key handler
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setMobileMenuOpen(false);
      setSearchOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/produk?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Top Bar - Minimal */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 bg-foreground transition-all duration-300 ${
          scrolled ? "h-0 opacity-0 overflow-hidden" : "h-8"
        }`}
      >
        <div className="container mx-auto px-4 h-full">
          <div className="h-full flex items-center justify-between text-xs text-primary-foreground/80">
            <span className="font-medium">Since 2010 • Cipanas, Cianjur</span>
            <a
              href="tel:+6281234567890"
              className="flex items-center gap-1.5 hover:text-primary-foreground transition-colors"
            >
              <Phone className="w-3 h-3" />
              +62 812-3456-7890
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "top-0 bg-background/98 backdrop-blur-sm shadow-sm"
            : "top-8 bg-background"
        }`}
      >
        {/* Bottom border separator */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <div className="container mx-auto px-4">
          <div className="h-16 flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif font-semibold text-lg text-foreground leading-tight">
                  Indo Cipanas Flora
                </span>
                <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-widest">
                  Premium Plant Supplier
                </span>
              </div>
            </Link>

            {/* Desktop Navigation - Text Only */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`px-4 py-2 text-sm transition-colors relative ${
                    isActive(item.href)
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground font-medium"
                  }`}
                >
                  {item.label}
                  {isActive(item.href) && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary" />
                  )}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
              <Button asChild className="h-9 px-5 font-medium">
                <Link to="/produk">Katalog</Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Overlay Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="fixed inset-0 z-[100] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop with blur */}
            <motion.div 
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            
            {/* Menu Content - Slide from right with dark theme + swipe gesture */}
            <motion.div 
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm flex flex-col bg-foreground shadow-2xl overflow-hidden touch-pan-y"
              initial={{ x: "100%", opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.5 }}
              transition={{ type: "spring", damping: 28, stiffness: 350 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0, right: 0.5 }}
              onDragEnd={(_, info) => {
                // Close menu if swiped right more than 100px or with velocity > 500
                if (info.offset.x > 100 || info.velocity.x > 500) {
                  setMobileMenuOpen(false);
                }
              }}
            >
              {/* Header with elegant gradient */}
              <div className="relative px-5 pt-6 pb-8 bg-gradient-to-br from-foreground via-foreground to-primary/30">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
                
                {/* Pattern overlay */}
                <div 
                  className="absolute inset-0 opacity-[0.03]"
                  style={{
                    backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
                    backgroundSize: '20px 20px',
                  }}
                />
                
                <div className="relative">
                  <motion.div 
                    className="flex items-center justify-between mb-6"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                  >
                    <Link 
                      to="/" 
                      className="flex items-center gap-3"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <motion.div 
                        className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30"
                        whileHover={{ scale: 1.05, rotate: 5 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Leaf className="w-6 h-6 text-primary-foreground" />
                      </motion.div>
                      <div>
                        <span className="font-serif font-bold text-xl text-primary-foreground block leading-tight">
                          Indo Cipanas Flora
                        </span>
                        <span className="text-[10px] text-primary-foreground/50 font-medium uppercase tracking-widest">
                          Premium Plant Supplier
                        </span>
                      </div>
                    </Link>
                    <motion.button
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-primary-foreground hover:bg-white/20 transition-colors"
                      aria-label="Tutup menu"
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  </motion.div>

                  {/* Search bar */}
                  <motion.form 
                    onSubmit={handleSearch}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                  >
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-foreground/40" />
                      <Input
                        type="text"
                        placeholder="Cari tanaman favorit..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-11 h-12 bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/40 focus:bg-white/15 focus:border-primary/50 rounded-xl"
                      />
                    </div>
                  </motion.form>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-5 bg-background scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <motion.p 
                  className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Menu Navigasi
                </motion.p>
                <ul className="space-y-1.5">
                  {navItems.map((item, index) => (
                    <motion.li 
                      key={item.label}
                      initial={{ opacity: 0, x: 60, scale: 0.8 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ 
                        delay: index * 0.08 + 0.25,
                        type: "spring",
                        stiffness: 400,
                        damping: 25
                      }}
                    >
                      <Link
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`group flex items-center justify-between py-4 px-4 rounded-xl transition-all duration-300 ${
                          isActive(item.href)
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                            : "text-foreground hover:bg-muted active:scale-[0.98]"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <motion.span 
                            className={`text-xl ${isActive(item.href) ? '' : 'grayscale group-hover:grayscale-0 transition-all'}`}
                            whileHover={{ scale: 1.2, rotate: 10 }}
                          >
                            {item.icon}
                          </motion.span>
                          <span className="text-base font-medium">{item.label}</span>
                        </div>
                        <motion.div
                          initial={false}
                          animate={{ x: isActive(item.href) ? 0 : -5, opacity: isActive(item.href) ? 1 : 0.5 }}
                          whileHover={{ x: 0, opacity: 1 }}
                        >
                          <ChevronRight className="w-5 h-5" />
                        </motion.div>
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                {/* CTA Button */}
                <motion.div 
                  className="mt-6 pt-5 border-t border-border"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                >
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-3">
                    Aksi Cepat
                  </p>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button 
                      asChild 
                      className="w-full h-14 text-base font-bold gap-2 rounded-xl shadow-lg shadow-primary/20"
                      size="lg"
                    >
                      <Link to="/produk" onClick={() => setMobileMenuOpen(false)}>
                        <span>Lihat Katalog Lengkap</span>
                        <motion.div
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        >
                          <ArrowRight className="w-5 h-5" />
                        </motion.div>
                      </Link>
                    </Button>
                  </motion.div>
                </motion.div>
              </div>

              {/* Footer with contact info - dark theme */}
              <motion.div 
                className="border-t border-border px-4 py-4 bg-muted/80"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <motion.a 
                  href="tel:+6281234567890" 
                  className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border hover:border-primary/50 hover:shadow-md transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md">
                    <Phone className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Hubungi Kami</p>
                    <p className="text-sm font-bold text-foreground">+62 812-3456-7890</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </motion.a>
                <div className="flex items-center justify-center gap-6 mt-3 py-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Cipanas, Cianjur</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-border" />
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>08:00 - 17:00</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Search Modal - Clean */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60]">
          <div
            className="absolute inset-0 bg-foreground/50"
            onClick={() => setSearchOpen(false)}
          />
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-xl px-4">
            <div className="bg-background rounded-lg shadow-xl p-4">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Cari tanaman..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 pr-10 h-12 text-base border-border"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </form>
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2 font-medium">
                  Populer
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Bonsai", "Monstera", "Tanaman Indoor", "Aroid"].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          navigate(`/produk?search=${encodeURIComponent(term)}`);
                          setSearchOpen(false);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-muted-foreground bg-muted hover:bg-accent hover:text-accent-foreground rounded transition-colors"
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
