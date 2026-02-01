import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ImageLightbox from "./ImageLightbox";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

/**
 * Preloads images for smoother gallery transitions
 * Loads adjacent images (prev/next) to ensure instant display
 */
const useImagePreloader = (images: string[], currentIndex: number) => {
  useEffect(() => {
    if (!images || images.length <= 1) return;

    const imagesToPreload: string[] = [];
    
    // Preload next image
    const nextIndex = (currentIndex + 1) % images.length;
    imagesToPreload.push(images[nextIndex]);
    
    // Preload previous image
    const prevIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
    imagesToPreload.push(images[prevIndex]);
    
    // Preload all remaining images in background (lower priority)
    images.forEach((img, idx) => {
      if (idx !== currentIndex && idx !== nextIndex && idx !== prevIndex) {
        imagesToPreload.push(img);
      }
    });

    // Create Image objects to trigger browser preloading
    imagesToPreload.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [images, currentIndex]);
};

const ProductGallery = ({ images, productName }: ProductGalleryProps) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Preload adjacent images for smooth transitions
  useImagePreloader(images, selectedIndex);

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const openLightbox = (index?: number) => {
    if (typeof index === "number") {
      setSelectedIndex(index);
    }
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
  };

  // Handle empty images
  if (!images || images.length === 0) {
    return (
      <div className="space-y-3">
        <div className="relative aspect-[5/6] bg-muted rounded-xl overflow-hidden flex items-center justify-center">
          <span className="text-muted-foreground text-sm">No images available</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {/* Main Image - 4:3 aspect ratio for balanced proportions */}
        <div 
          className="relative aspect-[5/6] bg-muted rounded-xl overflow-hidden cursor-zoom-in group"
          onClick={() => openLightbox()}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={selectedIndex}
              src={images[selectedIndex]}
              alt={productName}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </AnimatePresence>
          
          {/* Expand Icon Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
            <div className="w-11 h-11 bg-background/95 backdrop-blur-md rounded-full flex items-center justify-center shadow-xl border border-border/50">
              <Expand className="w-4.5 h-4.5 text-foreground" />
            </div>
          </div>
          
          {/* Navigation Arrows - Hidden on mobile, shown on hover for desktop */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-background/95 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-background transition-all shadow-lg border border-border/50 opacity-80 hover:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 bg-background/95 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-background transition-all shadow-lg border border-border/50 opacity-80 hover:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
              </button>
            </>
          )}

          {/* Image Counter Badge */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-background/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-foreground shadow-lg border border-border/50">
              {selectedIndex + 1} / {images.length}
            </div>
          )}
        </div>

        {/* Thumbnails Strip */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1 -mx-1 px-1">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedIndex(index)}
                className={`shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  selectedIndex === index
                    ? "border-primary ring-2 ring-primary/20 scale-105"
                    : "border-border/50 hover:border-primary/50 opacity-70 hover:opacity-100"
                }`}
              >
                <img src={image} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <ImageLightbox
        images={images}
        initialIndex={selectedIndex}
        isOpen={isLightboxOpen}
        onClose={closeLightbox}
        productName={productName}
      />
    </>
  );
};

export default ProductGallery;
