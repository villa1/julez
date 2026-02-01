import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Image, Info, Package, Share2, X, Copy, Check, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobilePhone } from "@/hooks/use-mobile-phone";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// WhatsApp SVG Icon component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

interface NavSection {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: "back" | "scroll" | "whatsapp" | "share";
  scrollTarget?: string;
}

interface ProductDetailBottomNavProps {
  productName: string;
  onInquiry: () => void;
  onNavigate?: (targetId: string) => void;
}

// Left side navigation items
const leftSections: NavSection[] = [
  { id: "back", label: "Kembali", icon: ArrowLeft, action: "back" },
  { id: "gallery", label: "Galeri", icon: Image, action: "scroll", scrollTarget: "pdp-gallery" },
];

// Right side navigation items
const rightSections: NavSection[] = [
  { id: "details", label: "Detail", icon: Info, action: "scroll", scrollTarget: "pdp-details" },
  { id: "share", label: "Bagikan", icon: Share2, action: "share" },
];

const ProductDetailBottomNav = ({ productName, onInquiry, onNavigate }: ProductDetailBottomNavProps) => {
  const isMobilePhone = useIsMobilePhone();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Track scroll position
  useEffect(() => {
    let ticking = false;
    
    const handleScroll = () => {
      if (ticking) return;
      
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        setShowScrollTop(scrollY > 500);

        const galleryEl = document.getElementById("pdp-gallery");
        const detailsEl = document.getElementById("pdp-details");
        const viewportMiddle = window.innerHeight / 2;

        if (detailsEl) {
          const detailsTop = detailsEl.getBoundingClientRect().top;
          if (detailsTop < viewportMiddle) {
            setActiveSection("details");
            ticking = false;
            return;
          }
        }

        if (galleryEl) {
          const galleryTop = galleryEl.getBoundingClientRect().top;
          if (galleryTop < viewportMiddle) {
            setActiveSection("gallery");
            ticking = false;
            return;
          }
        }

        setActiveSection(null);
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = useCallback((type: "copy" | "whatsapp") => {
    const url = window.location.href;
    const text = `Lihat ${productName} di Indo Cipanas Nursery`;

    if (type === "copy") {
      navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link berhasil disalin!");
      setTimeout(() => {
        setCopied(false);
        setShareOpen(false);
      }, 1500);
    } else if (type === "whatsapp") {
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
      window.open(whatsappUrl, "_blank");
      setShareOpen(false);
    }
  }, [productName]);

  const handleNavClick = useCallback((section: NavSection) => {
    if (section.action === "back") {
      navigate("/produk");
    } else if (section.action === "scroll" && section.scrollTarget) {
      if (onNavigate) {
        onNavigate(section.scrollTarget);
      } else {
        const element = document.getElementById(section.scrollTarget);
        if (element) {
          const headerOffset = 100;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        }
      }
    } else if (section.action === "share") {
      setShareOpen(prev => !prev);
    }
  }, [navigate, onNavigate]);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (!isMobilePhone) return null;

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

  const NavButton = ({ section }: { section: NavSection }) => {
    const Icon = section.icon;
    const isActive = activeSection === section.id || (section.action === "share" && shareOpen);

    return (
      <button
        onClick={() => handleNavClick(section)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center transition-colors relative touch-manipulation py-2",
          isActive ? "text-primary" : "text-muted-foreground active:text-foreground"
        )}
      >
        <Icon className={cn("w-5 h-5 transition-transform", isActive && "scale-110")} />
        <span className={cn("text-[10px] font-medium leading-tight mt-1", isActive && "font-semibold")}>
          {section.label}
        </span>
        {isActive && (
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-primary rounded-full" />
        )}
      </button>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={handleScrollToTop}
            className="absolute -top-20 left-4 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center touch-manipulation"
            aria-label="Scroll to top"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Share Panel */}
      <AnimatePresence mode="wait">
        {shareOpen && (
          <motion.div
            key="share-panel"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={drawerVariants}
            className="bg-background border-t border-border overflow-hidden"
          >
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Bagikan Produk</span>
                <button
                  onClick={() => setShareOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleShare("copy")}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-muted hover:bg-accent active:bg-accent transition-colors touch-manipulation"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  <span className="text-sm font-medium">{copied ? "Tersalin!" : "Salin Link"}</span>
                </button>
                <button
                  onClick={() => handleShare("whatsapp")}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-green-600 text-white hover:bg-green-700 active:bg-green-700 transition-colors touch-manipulation"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">WhatsApp</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar */}
      <nav
        className="bg-background/95 backdrop-blur-md border-t border-border shadow-lg safe-area-bottom"
        aria-label="Product detail navigation"
      >
        <div className="relative flex items-stretch h-16 w-full">
          {/* Left Navigation Items */}
          <div className="flex-1 flex items-stretch">
            {leftSections.map((section) => (
              <NavButton key={section.id} section={section} />
            ))}
          </div>

          {/* Center WhatsApp CTA Button */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-5">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onInquiry}
              className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg shadow-green-500/30 
                         flex items-center justify-center touch-manipulation
                         ring-4 ring-background
                         hover:bg-[#20BD5A] active:bg-[#1DA851] transition-colors"
              aria-label="Hubungi via WhatsApp"
            >
              <WhatsAppIcon className="w-7 h-7" />
            </motion.button>
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-green-600 whitespace-nowrap">
              Tanya
            </span>
          </div>

          {/* Right Navigation Items */}
          <div className="flex-1 flex items-stretch">
            {rightSections.map((section) => (
              <NavButton key={section.id} section={section} />
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default ProductDetailBottomNav;
