import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search, X, Sparkles } from "lucide-react";
import greenhouseHero from "@/assets/greenhouse-hero.jpg";
import { useIsMobilePhone } from "@/hooks/use-mobile-phone";
import { motion, type Variants } from "framer-motion";

interface ProductsHeroCompactProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

const ProductsHeroCompact = ({ searchQuery, onSearchChange }: ProductsHeroCompactProps) => {
  const isMobile = useIsMobilePhone();

  // Animation variants with proper typing
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 12,
      },
    },
  };

  const imageVariants: Variants = {
    hidden: { scale: 1.1, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      },
    },
  };

  const searchBarVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 80,
        damping: 15,
        delay: 0.4,
      },
    },
  };

  return (
    <motion.div 
      className="relative rounded-2xl overflow-hidden h-[180px] sm:h-[240px] md:h-[280px]"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Background Image with zoom animation */}
      <motion.div 
        className="absolute inset-0"
        variants={imageVariants}
      >
        <img
          src={greenhouseHero}
          alt="Botanical greenhouse"
          className="w-full h-full object-cover"
        />
        <motion.div 
          className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30 sm:to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        />
      </motion.div>

      {/* Content */}
      <div className="absolute inset-0 p-4 sm:p-6 md:p-8 flex flex-col justify-center">
        {/* Badge */}
        <motion.div 
          className="inline-flex items-center gap-1.5 bg-primary/20 backdrop-blur-sm rounded-full px-2.5 py-1 w-fit mb-2 sm:mb-3"
          variants={itemVariants}
        >
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            <Sparkles className="w-3 h-3 text-primary" />
          </motion.div>
          <span className="text-primary text-[10px] sm:text-xs font-semibold uppercase tracking-wider">
            Collection 2026
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1 
          className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-primary-foreground leading-tight mb-2 sm:mb-3 max-w-md"
          variants={itemVariants}
        >
          Katalog Botani{" "}
          <motion.span 
            className="text-primary inline-block"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, type: "spring" as const, stiffness: 100 }}
          >
            Industri
          </motion.span>
        </motion.h1>

        {/* Description - Hidden on mobile for cleaner look */}
        <motion.p 
          className="hidden sm:block text-primary-foreground/70 text-xs md:text-sm mb-4 max-w-sm"
          variants={itemVariants}
        >
          Koleksi tanaman industri dan spesimen eksotis berkualitas tinggi.
        </motion.p>

        {/* Search Bar - Desktop Only */}
        {!isMobile && (
          <motion.div 
            className="flex items-center gap-2 max-w-md"
            variants={searchBarVariants}
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="Cari tanaman, spesimen, atau kategori..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 pr-10 bg-background/95 backdrop-blur-sm border-0 h-11 text-sm rounded-xl shadow-lg focus-visible:ring-primary/30"
              />
              {searchQuery && (
                <motion.button
                  onClick={() => onSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-accent rounded-full transition-colors"
                  aria-label="Hapus pencarian"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </motion.button>
              )}
            </div>
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button 
                size="default" 
                className="h-11 gap-2 px-5 text-sm font-semibold rounded-xl shadow-lg"
              >
                Telusuri
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          </motion.div>
        )}

        {/* Mobile: Quick Stats/Info instead of search */}
        {isMobile && (
          <motion.div 
            className="flex items-center gap-3 mt-1"
            variants={itemVariants}
          >
            <motion.div 
              className="flex items-center gap-1.5 text-primary-foreground/80"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[11px] font-medium">500+ Koleksi</span>
            </motion.div>
            <motion.div 
              className="w-px h-3 bg-primary-foreground/30"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.6 }}
            />
            <motion.div 
              className="flex items-center gap-1.5 text-primary-foreground/80"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <span className="text-[11px] font-medium">🌿 Grade Premium</span>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ProductsHeroCompact;
