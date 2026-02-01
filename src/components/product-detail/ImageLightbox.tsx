import { useState, useRef, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import { useWatermarkSettings, fontFamilies } from "@/hooks/useWatermarkSettings";

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
}

const ImageLightbox = ({
  images,
  initialIndex,
  isOpen,
  onClose,
  productName = "Product",
}: ImageLightboxProps) => {
  const { 
    settings: watermarkSettings, 
    qualityValue, 
    sizeMultiplier, 
    diagonalSizeMultiplier,
    logoSizeMultiplier,
    fontFamily 
  } = useWatermarkSettings();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Reset state when image changes or lightbox opens
  useEffect(() => {
    setCurrentIndex(initialIndex);
    resetZoom();
  }, [initialIndex, isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          goToPrev();
          break;
        case "ArrowRight":
          goToNext();
          break;
        case "+":
        case "=":
          zoomIn();
          break;
        case "-":
          zoomOut();
          break;
        case "0":
          resetZoom();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, currentIndex]);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.5, 4));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => {
      const newScale = Math.max(prev - 0.5, 1);
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  }, []);

  const goToPrev = useCallback(() => {
    resetZoom();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length, resetZoom]);

  const goToNext = useCallback(() => {
    resetZoom();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length, resetZoom]);

  // Helper function to draw text watermark with color and border support
  const drawTextWatermark = (
    ctx: CanvasRenderingContext2D, 
    text: string, 
    x: number, 
    y: number, 
    fontSize: number,
    opacity: number,
    textAlign: CanvasTextAlign = 'right',
    textBaseline: CanvasTextBaseline = 'bottom'
  ) => {
    ctx.save();
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    ctx.textAlign = textAlign;
    ctx.textBaseline = textBaseline;
    ctx.globalAlpha = opacity;
    
    // Draw border/stroke first if enabled
    if (watermarkSettings.borderEnabled) {
      ctx.strokeStyle = watermarkSettings.borderColor;
      ctx.lineWidth = watermarkSettings.borderWidth * 2;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, x, y);
    }
    
    // Draw fill with custom color
    ctx.fillStyle = watermarkSettings.color;
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  // Helper function to draw logo watermark with border support
  const drawLogoWatermark = async (
    ctx: CanvasRenderingContext2D,
    logoUrl: string,
    x: number,
    y: number,
    maxWidth: number,
    maxHeight: number,
    opacity: number,
    anchor: 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' = 'bottomRight'
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      const logoImg = new Image();
      logoImg.crossOrigin = "anonymous";
      logoImg.onload = () => {
        // Calculate scaled dimensions maintaining aspect ratio
        const scale = Math.min(maxWidth / logoImg.width, maxHeight / logoImg.height);
        const width = logoImg.width * scale;
        const height = logoImg.height * scale;
        
        // Calculate position based on anchor
        let drawX = x;
        let drawY = y;
        
        switch (anchor) {
          case 'center':
            drawX = x - width / 2;
            drawY = y - height / 2;
            break;
          case 'topLeft':
            // x, y is already top-left
            break;
          case 'topRight':
            drawX = x - width;
            break;
          case 'bottomLeft':
            drawY = y - height;
            break;
          case 'bottomRight':
            drawX = x - width;
            drawY = y - height;
            break;
        }
        
        ctx.save();
        ctx.globalAlpha = opacity;
        
        // Add border glow if enabled
        if (watermarkSettings.borderEnabled) {
          ctx.shadowColor = watermarkSettings.borderColor;
          ctx.shadowBlur = watermarkSettings.borderWidth * 2;
        }
        
        ctx.drawImage(logoImg, drawX, drawY, width, height);
        ctx.restore();
        resolve();
      };
      logoImg.onerror = reject;
      logoImg.src = logoUrl;
    });
  };

  // Download image with watermark
  const downloadWithWatermark = useCallback(async () => {
    if (isDownloading) return;
    
    setIsDownloading(true);
    
    try {
      const imageUrl = images[currentIndex];
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // Create canvas
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Determine watermark type
      const isLogoWatermark = watermarkSettings.type === 'logo' && watermarkSettings.logoUrl;
      const watermarkText = watermarkSettings.text;
      const fontSize = Math.max(img.width * sizeMultiplier, 14);
      const padding = fontSize * 1.2;
      const logoSize = img.width * logoSizeMultiplier;

      // Position watermark based on setting
      if (isLogoWatermark) {
        const logoUrl = watermarkSettings.logoUrl;
        let x: number, y: number;
        let anchor: 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
        
        switch (watermarkSettings.position) {
          case 'bottom-right':
            x = img.width - padding;
            y = img.height - padding;
            anchor = 'bottomRight';
            break;
          case 'bottom-left':
            x = padding;
            y = img.height - padding;
            anchor = 'bottomLeft';
            break;
          case 'top-right':
            x = img.width - padding;
            y = padding;
            anchor = 'topRight';
            break;
          case 'top-left':
            x = padding;
            y = padding;
            anchor = 'topLeft';
            break;
          case 'center':
            x = img.width / 2;
            y = img.height / 2;
            anchor = 'center';
            break;
          default:
            x = img.width - padding;
            y = img.height - padding;
            anchor = 'bottomRight';
        }
        
        await drawLogoWatermark(ctx, logoUrl, x, y, logoSize, logoSize * 0.5, watermarkSettings.opacity, anchor);
      } else {
        // Text watermark
        switch (watermarkSettings.position) {
          case 'bottom-right':
            drawTextWatermark(ctx, watermarkText, img.width - padding, img.height - padding, fontSize, watermarkSettings.opacity, 'right', 'bottom');
            break;
          case 'bottom-left':
            drawTextWatermark(ctx, watermarkText, padding, img.height - padding, fontSize, watermarkSettings.opacity, 'left', 'bottom');
            break;
          case 'top-right':
            drawTextWatermark(ctx, watermarkText, img.width - padding, padding, fontSize, watermarkSettings.opacity, 'right', 'top');
            break;
          case 'top-left':
            drawTextWatermark(ctx, watermarkText, padding, padding, fontSize, watermarkSettings.opacity, 'left', 'top');
            break;
          case 'center':
            drawTextWatermark(ctx, watermarkText, img.width / 2, img.height / 2, fontSize, watermarkSettings.opacity, 'center', 'middle');
            break;
          default:
            drawTextWatermark(ctx, watermarkText, img.width - padding, img.height - padding, fontSize, watermarkSettings.opacity, 'right', 'bottom');
        }
      }

      // Add additional diagonal watermark across image (if enabled)
      if (watermarkSettings.diagonalEnabled) {
        ctx.save();
        ctx.globalAlpha = watermarkSettings.diagonalOpacity;
        ctx.translate(img.width / 2, img.height / 2);
        ctx.rotate(-Math.PI / 6); // -30 degrees
        
        if (isLogoWatermark) {
          const diagonalLogoSize = img.width * logoSizeMultiplier * 2;
          await drawLogoWatermark(
            ctx, 
            watermarkSettings.logoUrl, 
            0, 0, 
            diagonalLogoSize, diagonalLogoSize * 0.5, 
            1, // opacity already set by globalAlpha
            'center'
          );
        } else {
          const diagonalFontSize = img.width * diagonalSizeMultiplier;
          ctx.font = `bold ${diagonalFontSize}px ${fontFamily}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          
          // Draw border for diagonal if enabled
          if (watermarkSettings.borderEnabled) {
            ctx.strokeStyle = watermarkSettings.borderColor;
            ctx.lineWidth = watermarkSettings.borderWidth * 2;
            ctx.lineJoin = 'round';
            ctx.strokeText(watermarkText, 0, 0);
          }
          
          ctx.fillStyle = watermarkSettings.color;
          ctx.fillText(watermarkText, 0, 0);
        }
        ctx.restore();
      }

      // Convert to blob and download with dynamic quality
      canvas.toBlob((blob) => {
        if (!blob) {
          toast({
            title: "Gagal mengunduh",
            description: "Tidak dapat membuat file gambar.",
            variant: "destructive",
          });
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${productName.replace(/\s+/g, "-")}-${currentIndex + 1}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast({
          title: "Berhasil diunduh!",
          description: `Gambar disimpan dengan kualitas ${watermarkSettings.quality === 'high' ? 'tinggi' : watermarkSettings.quality === 'medium' ? 'sedang' : 'rendah'}.`,
        });
      }, "image/jpeg", qualityValue);
      
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Gagal mengunduh",
        description: "Terjadi kesalahan saat mengunduh gambar. Coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  }, [images, currentIndex, productName, watermarkSettings, qualityValue, sizeMultiplier, diagonalSizeMultiplier, logoSizeMultiplier, fontFamily, isDownloading]);

  // Handle mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    setScale((prev) => {
      const newScale = Math.min(Math.max(prev + delta, 1), 4);
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  }, []);

  // Handle mouse drag for panning
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  }, [scale, position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  }, [isDragging, scale, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Handle touch gestures for pinch-to-zoom
  const getTouchDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return null;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      setLastTouchDistance(getTouchDistance(e.touches));
    } else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  }, [scale, position]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const distance = getTouchDistance(e.touches);
      if (distance && lastTouchDistance) {
        const delta = (distance - lastTouchDistance) * 0.01;
        setScale((prev) => {
          const newScale = Math.min(Math.max(prev + delta, 1), 4);
          if (newScale === 1) {
            setPosition({ x: 0, y: 0 });
          }
          return newScale;
        });
        setLastTouchDistance(distance);
      }
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  }, [lastTouchDistance, isDragging, scale, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setLastTouchDistance(null);
    setIsDragging(false);
  }, []);

  // Double tap to zoom
  const lastTapRef = useRef<number>(0);
  const handleDoubleTap = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      if (scale > 1) {
        resetZoom();
      } else {
        setScale(2);
      }
    }
    lastTapRef.current = now;
  }, [scale, resetZoom]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-black/98 flex flex-col"
          ref={containerRef}
        >
          {/* Header Controls - Safe area aware */}
          <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-3 sm:p-4 bg-gradient-to-b from-black/70 via-black/30 to-transparent safe-area-inset-top">
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="text-white/90 text-xs sm:text-sm font-medium bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full">
                {currentIndex + 1} / {images.length}
              </span>
              <span className="text-white/70 text-xs sm:text-sm hidden sm:block truncate max-w-[200px]">
                {productName}
              </span>
            </div>

            {/* Zoom Controls - Responsive layout */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Zoom controls hidden on mobile, shown on larger screens */}
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  onClick={zoomOut}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors disabled:opacity-40"
                  disabled={scale <= 1}
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <span className="text-white/80 text-xs sm:text-sm min-w-[2.5rem] sm:min-w-[3rem] text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  onClick={zoomIn}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors disabled:opacity-40"
                  disabled={scale >= 4}
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={resetZoom}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
              
              {/* Download Button */}
              <button
                onClick={downloadWithWatermark}
                disabled={isDownloading}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/80 backdrop-blur-md flex items-center justify-center text-primary-foreground hover:bg-primary transition-colors disabled:opacity-50"
                aria-label="Download dengan watermark"
              >
                <Download className={`w-4 h-4 sm:w-5 sm:h-5 ${isDownloading ? 'animate-bounce' : ''}`} />
              </button>
            </div>
          </div>

          {/* Navigation Arrows - Hidden on mobile (swipe instead) */}
          {images.length > 1 && (
            <>
              <button
                onClick={goToPrev}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/25 transition-all hover:scale-105 active:scale-95"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/25 transition-all hover:scale-105 active:scale-95"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </>
          )}

          {/* Main Image Container with Close Button positioned near image */}
          <div
            className="flex-1 w-full flex items-center justify-center overflow-hidden touch-none select-none px-2 sm:px-16 py-16 sm:py-20 relative"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={handleDoubleTap}
            style={{ cursor: scale > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in" }}
          >
            {/* Image wrapper with relative positioning for close button */}
            <div className="relative max-w-full max-h-full">
              <motion.img
                ref={imageRef}
                key={currentIndex}
                src={images[currentIndex]}
                alt={`${productName} - Image ${currentIndex + 1}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ 
                  opacity: 1, 
                  scale: scale,
                  x: position.x,
                  y: position.y,
                }}
                exit={{ opacity: 0 }}
                transition={{ 
                  opacity: { duration: 0.15 },
                  scale: { duration: 0.15, ease: "easeOut" },
                  x: { duration: isDragging ? 0 : 0.1 },
                  y: { duration: isDragging ? 0 : 0.1 },
                }}
                className="max-w-full max-h-[70vh] sm:max-h-[75vh] w-auto h-auto object-contain pointer-events-none rounded-lg shadow-2xl"
                draggable={false}
              />
              
              {/* Close Button - Positioned at top-right corner of image */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-[110] w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-destructive hover:bg-destructive/90 flex items-center justify-center text-destructive-foreground shadow-2xl transition-all hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-white/50 border-4 border-black/50"
                aria-label="Tutup / Close (Tekan Escape)"
                autoFocus
              >
                <X className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={3} />
              </button>
            </div>
          </div>

          {/* Thumbnails - Fixed at bottom with safe area */}
          {images.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 z-20 p-3 sm:p-4 pb-safe bg-gradient-to-t from-black/80 via-black/40 to-transparent">
              <div className="flex justify-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide max-w-full px-2 sm:px-4">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      resetZoom();
                      setCurrentIndex(index);
                    }}
                    className={`shrink-0 w-11 h-11 sm:w-14 sm:h-14 rounded-md sm:rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      currentIndex === index
                        ? "border-white opacity-100 scale-105 ring-2 ring-white/30"
                        : "border-white/30 opacity-50 hover:opacity-90 hover:border-white/60"
                    }`}
                  >
                    <img
                      src={image}
                      alt=""
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </button>
                ))}
              </div>
              {/* Mobile hint */}
              <p className="text-center text-white/50 text-[11px] mt-2.5 sm:hidden">
                Cubit untuk zoom • Ketuk dua kali untuk toggle
              </p>
            </div>
          )}

          {/* Mobile Action Bar - Fixed at bottom for easy reach */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] sm:hidden safe-area-inset-bottom flex items-center gap-3">
            {/* Download Button Mobile */}
            <button
              onClick={downloadWithWatermark}
              disabled={isDownloading}
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-2xl active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-white/50 disabled:opacity-50"
              aria-label="Download"
            >
              <Download className={`w-5 h-5 ${isDownloading ? 'animate-bounce' : ''}`} />
            </button>
            
            {/* Close Button Mobile */}
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold shadow-2xl active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-white/50"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" strokeWidth={2.5} />
              <span>Tutup</span>
            </button>
          </div>

          {/* Instructions Tooltip - Desktop only */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 text-white/40 text-xs text-center hidden lg:block bg-black/30 backdrop-blur-sm px-4 py-2 rounded-full">
            Scroll to zoom • Drag to pan • Double-click to toggle • Arrow keys to navigate • Click download for watermarked image
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImageLightbox;
