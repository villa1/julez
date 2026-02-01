import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageIcon, Eye } from 'lucide-react';

type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'center' | 'top-right' | 'top-left';
type WatermarkFont = 'serif' | 'sans' | 'script' | 'display' | 'mono';
type WatermarkType = 'text' | 'logo';
type WatermarkColorMode = 'solid' | 'gradient';
type GradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

interface WatermarkPreviewProps {
  watermarkType: WatermarkType;
  text: string;
  logoUrl: string;
  font: WatermarkFont;
  position: WatermarkPosition;
  size: string;
  opacity: number;
  diagonalEnabled: boolean;
  diagonalOpacity: number;
  quality: string;
  colorMode: WatermarkColorMode;
  color: string;
  gradientColor1: string;
  gradientColor2: string;
  gradientDirection: GradientDirection;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

const positionLabels: Record<WatermarkPosition, string> = {
  'bottom-right': 'Kanan Bawah',
  'bottom-left': 'Kiri Bawah',
  'center': 'Tengah',
  'top-right': 'Kanan Atas',
  'top-left': 'Kiri Atas',
};

const fontFamilies: Record<WatermarkFont, string> = {
  'serif': '"Playfair Display", Georgia, serif',
  'sans': '"Inter", system-ui, sans-serif',
  'script': '"Brush Script MT", cursive',
  'display': '"Impact", "Haettenschweiler", sans-serif',
  'mono': '"Courier New", monospace',
};

const fontLabels: Record<WatermarkFont, string> = {
  'serif': 'Serif',
  'sans': 'Sans-serif',
  'script': 'Script',
  'display': 'Display',
  'mono': 'Monospace',
};

const getPositionClasses = (position: WatermarkPosition): string => {
  switch (position) {
    case 'bottom-right': return 'bottom-2 right-2 text-right';
    case 'bottom-left': return 'bottom-2 left-2 text-left';
    case 'center': return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center';
    case 'top-right': return 'top-2 right-2 text-right';
    case 'top-left': return 'top-2 left-2 text-left';
    default: return 'bottom-2 right-2 text-right';
  }
};

const getSizeStyles = (size: string, isLogo: boolean) => {
  if (isLogo) {
    switch (size) {
      case 'small': return { maxHeight: '24px', maxWidth: '60px' };
      case 'medium': return { maxHeight: '36px', maxWidth: '90px' };
      case 'large': return { maxHeight: '48px', maxWidth: '120px' };
      default: return { maxHeight: '36px', maxWidth: '90px' };
    }
  }
  switch (size) {
    case 'small': return { fontSize: '0.625rem' };
    case 'medium': return { fontSize: '0.75rem' };
    case 'large': return { fontSize: '1rem' };
    default: return { fontSize: '0.75rem' };
  }
};

const getDiagonalSizeStyles = (size: string, isLogo: boolean) => {
  if (isLogo) {
    switch (size) {
      case 'small': return { maxHeight: '48px', maxWidth: '120px' };
      case 'medium': return { maxHeight: '72px', maxWidth: '180px' };
      case 'large': return { maxHeight: '96px', maxWidth: '240px' };
      default: return { maxHeight: '72px', maxWidth: '180px' };
    }
  }
  switch (size) {
    case 'small': return { fontSize: '1rem' };
    case 'medium': return { fontSize: '1.25rem' };
    case 'large': return { fontSize: '1.75rem' };
    default: return { fontSize: '1.25rem' };
  }
};

const getGradientCSS = (color1: string, color2: string, direction: GradientDirection): string => {
  switch (direction) {
    case 'horizontal':
      return `linear-gradient(90deg, ${color1}, ${color2})`;
    case 'vertical':
      return `linear-gradient(180deg, ${color1}, ${color2})`;
    case 'diagonal':
      return `linear-gradient(135deg, ${color1}, ${color2})`;
    case 'radial':
      return `radial-gradient(circle, ${color1}, ${color2})`;
    default:
      return `linear-gradient(90deg, ${color1}, ${color2})`;
  }
};

const WatermarkPreview = ({
  watermarkType,
  text,
  logoUrl,
  font,
  position,
  size,
  opacity,
  diagonalEnabled,
  diagonalOpacity,
  quality,
  colorMode,
  color,
  gradientColor1,
  gradientColor2,
  gradientDirection,
  borderEnabled,
  borderColor,
  borderWidth,
}: WatermarkPreviewProps) => {
  const isLogo = watermarkType === 'logo' && logoUrl;
  const positionStyles = getSizeStyles(size, !!isLogo);
  const diagonalStyles = getDiagonalSizeStyles(size, !!isLogo);
  const isGradient = colorMode === 'gradient';

  // Generate text shadow for border effect
  const getTextShadow = () => {
    if (!borderEnabled) return 'none';
    const w = borderWidth;
    return `
      -${w}px -${w}px 0 ${borderColor},
      ${w}px -${w}px 0 ${borderColor},
      -${w}px ${w}px 0 ${borderColor},
      ${w}px ${w}px 0 ${borderColor},
      0 -${w}px 0 ${borderColor},
      0 ${w}px 0 ${borderColor},
      -${w}px 0 0 ${borderColor},
      ${w}px 0 0 ${borderColor}
    `;
  };

  // Get text styles for gradient or solid color
  const getTextStyles = () => {
    const baseStyles = {
      fontFamily: fontFamilies[font],
      textShadow: getTextShadow(),
    };

    if (isGradient) {
      return {
        ...baseStyles,
        background: getGradientCSS(gradientColor1, gradientColor2, gradientDirection),
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      };
    }

    return {
      ...baseStyles,
      color: color,
    };
  };
  
  return (
    <Card className="border-border/50 bg-muted/30">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          Pratinjau Watermark Real-time
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Preview Image Container */}
        <div className="relative bg-gradient-to-br from-forest/20 via-sage/30 to-cream rounded-lg aspect-video overflow-hidden border shadow-inner">
          {/* Simulated image background with pattern */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgwLDAsMCwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />
          </div>
          
          {/* Sample plant illustration */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <ImageIcon className="w-20 h-20 text-primary/20" />
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-muted-foreground/50 whitespace-nowrap">
                Contoh Gambar
              </span>
            </div>
          </div>
          
          {/* Diagonal watermark preview */}
          {diagonalEnabled && (
            <div 
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ opacity: diagonalOpacity }}
            >
              {isLogo ? (
                <img 
                  src={logoUrl} 
                  alt="Watermark logo" 
                  className="transform -rotate-[30deg] object-contain"
                  style={{
                    ...diagonalStyles,
                    filter: borderEnabled ? `drop-shadow(0 0 ${borderWidth}px ${borderColor})` : undefined,
                  }}
                />
              ) : (
                <span 
                  className="font-bold transform -rotate-[30deg] whitespace-nowrap"
                  style={{ 
                    ...diagonalStyles,
                    ...getTextStyles(),
                  }}
                >
                  {text}
                </span>
              )}
            </div>
          )}
          
          {/* Position watermark preview */}
          <div
            className={`absolute pointer-events-none ${getPositionClasses(position)}`}
            style={{ opacity }}
          >
            {isLogo ? (
              <img 
                src={logoUrl} 
                alt="Watermark logo" 
                className="object-contain"
                style={{
                  ...positionStyles,
                  filter: borderEnabled ? `drop-shadow(0 0 ${borderWidth}px ${borderColor})` : undefined,
                }}
              />
            ) : (
              <span 
                className="font-bold whitespace-nowrap"
                style={{
                  ...positionStyles,
                  ...getTextStyles(),
                }}
              >
                {text}
              </span>
            )}
          </div>
        </div>
        
        {/* Settings Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs p-3 bg-background rounded-lg border">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Jenis:</span>
            <span className="font-medium">{watermarkType === 'text' ? 'Teks' : 'Logo'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Posisi:</span>
            <span className="font-medium">{positionLabels[position]}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Ukuran:</span>
            <span className="font-medium">
              {size === 'small' ? 'Kecil' : size === 'large' ? 'Besar' : 'Sedang'}
            </span>
          </div>
          {watermarkType === 'text' && (
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary/50" />
              <span className="text-muted-foreground">Font:</span>
              <span className="font-medium">{fontLabels[font]}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            {isGradient ? (
              <span 
                className="w-4 h-3 rounded border border-border" 
                style={{ background: getGradientCSS(gradientColor1, gradientColor2, gradientDirection) }}
              />
            ) : (
              <span 
                className="w-3 h-3 rounded-full border border-border" 
                style={{ backgroundColor: color }}
              />
            )}
            <span className="text-muted-foreground">Warna:</span>
            <span className="font-medium">{isGradient ? 'Gradien' : 'Solid'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Border:</span>
            <span className="font-medium">{borderEnabled ? 'Aktif' : 'Nonaktif'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Opacity:</span>
            <span className="font-medium">{Math.round(opacity * 100)}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Diagonal:</span>
            <span className="font-medium">{diagonalEnabled ? 'Aktif' : 'Nonaktif'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary/50" />
            <span className="text-muted-foreground">Kualitas:</span>
            <span className="font-medium">
              {quality === 'low' ? 'Rendah' : quality === 'medium' ? 'Sedang' : 'Tinggi'}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Pratinjau ini menunjukkan bagaimana watermark akan muncul pada gambar yang diunduh
        </p>
      </CardContent>
    </Card>
  );
};

export default WatermarkPreview;