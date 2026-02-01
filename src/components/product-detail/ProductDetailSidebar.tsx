import { useState, useEffect } from "react";
import {
  Image,
  Info,
  FileText,
  Truck,
  MessageCircle,
  Share2,
  Check,
  Copy,
  ChevronLeft,
  Navigation,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";

interface SidebarSection {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  scrollTarget: string;
}

interface ProductDetailSidebarProps {
  productName: string;
  activeSection: string | null;
  onNavigate: (targetId: string) => void;
  onInquiry: () => void;
}

const sections: SidebarSection[] = [
  { id: "gallery", label: "Galeri", icon: Image, scrollTarget: "pdp-gallery" },
  { id: "info", label: "Informasi", icon: FileText, scrollTarget: "pdp-info" },
  { id: "details", label: "Detail", icon: Info, scrollTarget: "pdp-details" },
  { id: "delivery", label: "Pengiriman", icon: Truck, scrollTarget: "pdp-delivery" },
];

const shareOptions = [
  { id: "copy", label: "Salin Link", icon: Copy },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
];

const ProductDetailSidebar = ({
  productName,
  activeSection,
  onNavigate,
  onInquiry,
}: ProductDetailSidebarProps) => {
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  // Auto-collapse on smaller xl screens (1280-1440px)
  useEffect(() => {
    const handleAutoCollapse = () => {
      const width = window.innerWidth;
      // Auto-collapse between 1280-1440px for space efficiency
      if (width >= 1280 && width < 1440) {
        setIsExpanded(false);
      } else if (width >= 1440) {
        setIsExpanded(true);
      }
    };

    handleAutoCollapse();
    window.addEventListener("resize", handleAutoCollapse);
    return () => window.removeEventListener("resize", handleAutoCollapse);
  }, []);

  const handleShare = (optionId: string) => {
    const url = window.location.href;
    const text = `Lihat ${productName} di Indo Cipanas Nursery`;

    if (optionId === "copy") {
      navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link berhasil disalin!");
      setTimeout(() => setCopied(false), 2000);
    } else if (optionId === "whatsapp") {
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
      window.open(whatsappUrl, "_blank");
    }
    setShareOpen(false);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <motion.aside
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15, duration: 0.25 }}
        className="flex items-start justify-center"
      >
        <AnimatePresence mode="wait">
          {isExpanded ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, scale: 0.9, x: -10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-2"
            >
              {/* Navigation Items */}
              <div className="bg-background/95 backdrop-blur-md border border-border rounded-2xl p-2 shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30">
                <nav className="flex flex-col gap-1" aria-label="Product sections">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    const isActive = activeSection === section.id;

                    return (
                      <Tooltip key={section.id}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => onNavigate(section.scrollTarget)}
                            className={cn(
                              "relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors transition-transform hover:scale-105 active:scale-95",
                              isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                            aria-label={section.label}
                            aria-current={isActive ? "true" : undefined}
                          >
                            <Icon className="w-5 h-5" />

                            {/* Active indicator dot */}
                            <AnimatePresence>
                              {isActive && (
                                <motion.span
                                  layoutId="sidebarIndicator"
                                  className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary rounded-full"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  exit={{ scale: 0 }}
                                />
                              )}
                            </AnimatePresence>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={8}>
                          {section.label}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </nav>
              </div>

              {/* Divider */}
              <div className="h-px bg-border mx-2" />

              {/* Action Buttons */}
              <div className="bg-background/95 backdrop-blur-md border border-border rounded-2xl p-2 shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30">
                <div className="flex flex-col gap-1">
                  {/* Share Button with Popover */}
                  <Popover open={shareOpen} onOpenChange={setShareOpen}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                          <button
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            aria-label="Bagikan"
                          >
                            <Share2 className="w-5 h-5" />
                          </button>
                        </PopoverTrigger>
                      </TooltipTrigger>
                      <TooltipContent side="right" sideOffset={8}>
                        Bagikan
                      </TooltipContent>
                    </Tooltip>
                    <PopoverContent side="right" align="center" className="w-40 p-2">
                      <div className="flex flex-col gap-1">
                        {shareOptions.map((option) => {
                          const Icon = option.id === "copy" && copied ? Check : option.icon;
                          return (
                            <Button
                              key={option.id}
                              variant="ghost"
                              size="sm"
                              onClick={() => handleShare(option.id)}
                              className="justify-start gap-2 h-9"
                            >
                              <Icon
                                className={cn(
                                  "w-4 h-4",
                                  option.id === "whatsapp" && "text-green-600"
                                )}
                              />
                              <span className="text-sm">{option.label}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* WhatsApp Inquiry */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={onInquiry}
                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-600 text-white hover:bg-green-700 transition-colors"
                        aria-label="Tanya via WhatsApp"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" sideOffset={8}>
                      Tanya via WhatsApp
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Collapse Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={toggleExpanded}
                    className="w-10 h-10 mx-auto rounded-full flex items-center justify-center bg-muted/80 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-border"
                    aria-label="Tutup sidebar"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  Tutup
                </TooltipContent>
              </Tooltip>
            </motion.div>
          ) : (
            /* Collapsed State - Toggle Button Only */
            <motion.div
              key="collapsed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={toggleExpanded}
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center shadow-lg border transition-all",
                      "bg-background/95 backdrop-blur-md border-border hover:bg-muted",
                      activeSection && "ring-2 ring-primary/30"
                    )}
                    aria-label="Buka navigasi"
                  >
                    <Navigation className="w-5 h-5 text-primary" />
                    
                    {/* Active section indicator */}
                    {activeSection && (
                      <motion.span
                        className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        layoutId="collapsedIndicator"
                      />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  <div className="text-center">
                    <p className="font-medium">Navigasi</p>
                    {activeSection && (
                      <p className="text-xs text-muted-foreground">
                        {sections.find((s) => s.id === activeSection)?.label}
                      </p>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </TooltipProvider>
  );
};

export default ProductDetailSidebar;
