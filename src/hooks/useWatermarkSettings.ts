import { useSiteSettings } from './useSiteSettings';

export type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'center' | 'top-right' | 'top-left';
export type WatermarkSize = 'small' | 'medium' | 'large';
export type WatermarkQuality = 'low' | 'medium' | 'high';
export type WatermarkFont = 'serif' | 'sans' | 'script' | 'display' | 'mono';
export type WatermarkType = 'text' | 'logo';
export type WatermarkColorMode = 'solid' | 'gradient';
export type GradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

export interface WatermarkSettings {
  type: WatermarkType;
  text: string;
  logoUrl: string;
  font: WatermarkFont;
  quality: WatermarkQuality;
  opacity: number;
  diagonalEnabled: boolean;
  diagonalOpacity: number;
  position: WatermarkPosition;
  size: WatermarkSize;
  // Color options
  colorMode: WatermarkColorMode;
  color: string;
  // Gradient options
  gradientColor1: string;
  gradientColor2: string;
  gradientDirection: GradientDirection;
  // Border options
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export const fontFamilies: Record<WatermarkFont, string> = {
  'serif': '"Playfair Display", Georgia, serif',
  'sans': '"Inter", system-ui, sans-serif',
  'script': '"Brush Script MT", cursive',
  'display': '"Impact", "Haettenschweiler", sans-serif',
  'mono': '"Courier New", monospace',
};

// Predefined color options
export const watermarkColors = [
  { name: 'Putih', value: '#FFFFFF' },
  { name: 'Hitam', value: '#000000' },
  { name: 'Merah', value: '#EF4444' },
  { name: 'Hijau', value: '#22C55E' },
  { name: 'Biru', value: '#3B82F6' },
  { name: 'Kuning', value: '#EAB308' },
  { name: 'Ungu', value: '#A855F7' },
  { name: 'Oranye', value: '#F97316' },
  { name: 'Abu-abu', value: '#6B7280' },
  { name: 'Emas', value: '#D4AF37' },
];

// Predefined gradient presets
export const gradientPresets = [
  { name: 'Sunset', color1: '#F97316', color2: '#EC4899', direction: 'horizontal' as GradientDirection },
  { name: 'Ocean', color1: '#3B82F6', color2: '#06B6D4', direction: 'horizontal' as GradientDirection },
  { name: 'Forest', color1: '#22C55E', color2: '#14B8A6', direction: 'horizontal' as GradientDirection },
  { name: 'Royal', color1: '#8B5CF6', color2: '#EC4899', direction: 'diagonal' as GradientDirection },
  { name: 'Gold', color1: '#F59E0B', color2: '#D4AF37', direction: 'horizontal' as GradientDirection },
  { name: 'Midnight', color1: '#1E3A8A', color2: '#7C3AED', direction: 'vertical' as GradientDirection },
  { name: 'Fire', color1: '#EF4444', color2: '#F97316', direction: 'horizontal' as GradientDirection },
  { name: 'Aurora', color1: '#10B981', color2: '#3B82F6', direction: 'diagonal' as GradientDirection },
];

export const useWatermarkSettings = () => {
  const { data, isLoading } = useSiteSettings();
  
  const settings: WatermarkSettings = {
    type: (data?.settings?.watermark_type as WatermarkType) || 'text',
    text: data?.settings?.watermark_text || 'Indo Cipanas Flora',
    logoUrl: data?.settings?.watermark_logo_url || '',
    font: (data?.settings?.watermark_font as WatermarkFont) || 'serif',
    quality: (data?.settings?.watermark_quality as WatermarkQuality) || 'high',
    opacity: parseFloat(data?.settings?.watermark_opacity) || 0.7,
    diagonalEnabled: data?.settings?.watermark_diagonal_enabled === true || 
                     data?.settings?.watermark_diagonal_enabled === 'true',
    diagonalOpacity: parseFloat(data?.settings?.watermark_diagonal_opacity) || 0.15,
    position: (data?.settings?.watermark_position as WatermarkPosition) || 'bottom-right',
    size: (data?.settings?.watermark_size as WatermarkSize) || 'medium',
    // Color mode
    colorMode: (data?.settings?.watermark_color_mode as WatermarkColorMode) || 'solid',
    color: data?.settings?.watermark_color || '#FFFFFF',
    // Gradient settings
    gradientColor1: data?.settings?.watermark_gradient_color1 || '#3B82F6',
    gradientColor2: data?.settings?.watermark_gradient_color2 || '#EC4899',
    gradientDirection: (data?.settings?.watermark_gradient_direction as GradientDirection) || 'horizontal',
    // Border settings
    borderEnabled: data?.settings?.watermark_border_enabled === true || 
                   data?.settings?.watermark_border_enabled === 'true',
    borderColor: data?.settings?.watermark_border_color || '#000000',
    borderWidth: parseFloat(data?.settings?.watermark_border_width) || 2,
  };

  // Convert quality to JPEG quality value
  const getQualityValue = (): number => {
    switch (settings.quality) {
      case 'low': return 0.6;
      case 'medium': return 0.8;
      case 'high': return 0.92;
      default: return 0.92;
    }
  };

  // Get font size multiplier based on size setting
  const getSizeMultiplier = (): number => {
    switch (settings.size) {
      case 'small': return 0.02;
      case 'medium': return 0.03;
      case 'large': return 0.045;
      default: return 0.03;
    }
  };

  // Get diagonal font size multiplier
  const getDiagonalSizeMultiplier = (): number => {
    switch (settings.size) {
      case 'small': return 0.06;
      case 'medium': return 0.08;
      case 'large': return 0.12;
      default: return 0.08;
    }
  };

  // Get logo size multiplier (relative to image dimension)
  const getLogoSizeMultiplier = (): number => {
    switch (settings.size) {
      case 'small': return 0.08;
      case 'medium': return 0.12;
      case 'large': return 0.18;
      default: return 0.12;
    }
  };

  // Get font family string
  const getFontFamily = (): string => {
    return fontFamilies[settings.font] || fontFamilies.serif;
  };

  // Convert hex color to rgba
  const hexToRgba = (hex: string, alpha: number): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Get CSS gradient string
  const getGradientCSS = (): string => {
    const { gradientColor1, gradientColor2, gradientDirection } = settings;
    switch (gradientDirection) {
      case 'horizontal':
        return `linear-gradient(90deg, ${gradientColor1}, ${gradientColor2})`;
      case 'vertical':
        return `linear-gradient(180deg, ${gradientColor1}, ${gradientColor2})`;
      case 'diagonal':
        return `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`;
      case 'radial':
        return `radial-gradient(circle, ${gradientColor1}, ${gradientColor2})`;
      default:
        return `linear-gradient(90deg, ${gradientColor1}, ${gradientColor2})`;
    }
  };

  // Get canvas gradient for watermark rendering
  const createCanvasGradient = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number
  ): CanvasGradient => {
    const { gradientColor1, gradientColor2, gradientDirection } = settings;
    let gradient: CanvasGradient;
    
    switch (gradientDirection) {
      case 'horizontal':
        gradient = ctx.createLinearGradient(x, y, x + width, y);
        break;
      case 'vertical':
        gradient = ctx.createLinearGradient(x, y, x, y + height);
        break;
      case 'diagonal':
        gradient = ctx.createLinearGradient(x, y, x + width, y + height);
        break;
      case 'radial':
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        const radius = Math.max(width, height) / 2;
        gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        break;
      default:
        gradient = ctx.createLinearGradient(x, y, x + width, y);
    }
    
    gradient.addColorStop(0, gradientColor1);
    gradient.addColorStop(1, gradientColor2);
    
    return gradient;
  };

  return {
    settings,
    isLoading,
    qualityValue: getQualityValue(),
    sizeMultiplier: getSizeMultiplier(),
    diagonalSizeMultiplier: getDiagonalSizeMultiplier(),
    logoSizeMultiplier: getLogoSizeMultiplier(),
    fontFamily: getFontFamily(),
    hexToRgba,
    getGradientCSS,
    createCanvasGradient,
  };
};
