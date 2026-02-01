import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { 
  fontFamilies, 
  type WatermarkPosition, 
  type WatermarkFont, 
  type WatermarkType,
  type WatermarkSettings 
} from '@/hooks/useWatermarkSettings';
import { applyWatermark, compressImage } from '@/lib/imageProcessingService';
import { Upload, Download, X, ImageIcon, Loader2 } from 'lucide-react';

interface WatermarkTestUploadProps {
  watermarkType: WatermarkType;
  text: string;
  logoUrl: string;
  font: WatermarkFont;
  position: WatermarkPosition;
  size: string;
  opacity: number;
  diagonalEnabled: boolean;
  diagonalOpacity: number;
  color: string;
  colorMode?: 'solid' | 'gradient';
  gradientColor1?: string;
  gradientColor2?: string;
  gradientDirection?: string;
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
  quality: string;
}

/**
 * WatermarkTestUpload - Test watermark settings with actual images
 * 
 * Uses the centralized image processing service to avoid duplication.
 */
const WatermarkTestUpload = ({
  watermarkType,
  text,
  logoUrl,
  font,
  position,
  size,
  opacity,
  diagonalEnabled,
  diagonalOpacity,
  color,
  colorMode = 'solid',
  gradientColor1 = '#3B82F6',
  gradientColor2 = '#EC4899',
  gradientDirection = 'horizontal',
  borderEnabled,
  borderColor,
  borderWidth,
  quality,
}: WatermarkTestUploadProps) => {
  const [testImage, setTestImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getSizeMultiplier = () => {
    switch (size) {
      case 'small': return 0.02;
      case 'medium': return 0.03;
      case 'large': return 0.045;
      default: return 0.03;
    }
  };

  const getDiagonalSizeMultiplier = () => {
    switch (size) {
      case 'small': return 0.06;
      case 'medium': return 0.08;
      case 'large': return 0.12;
      default: return 0.08;
    }
  };

  const getLogoSizeMultiplier = () => {
    switch (size) {
      case 'small': return 0.08;
      case 'medium': return 0.12;
      case 'large': return 0.18;
      default: return 0.12;
    }
  };

  const getQualityValue = () => {
    switch (quality) {
      case 'low': return 0.6;
      case 'medium': return 0.8;
      case 'high': return 0.92;
      default: return 0.92;
    }
  };

  const handleTestImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTestImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearTestImage = () => {
    setTestImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadWithWatermark = useCallback(async () => {
    if (!testImage || isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // Convert data URL to blob
      const response = await fetch(testImage);
      const originalBlob = await response.blob();
      
      // Create watermark settings object
      const watermarkSettings: WatermarkSettings = {
        type: watermarkType,
        text,
        logoUrl,
        font,
        position,
        size: size as 'small' | 'medium' | 'large',
        opacity,
        diagonalEnabled,
        diagonalOpacity,
        color,
        colorMode: colorMode as 'solid' | 'gradient',
        gradientColor1,
        gradientColor2,
        gradientDirection: gradientDirection as 'horizontal' | 'vertical' | 'diagonal' | 'radial',
        borderEnabled,
        borderColor,
        borderWidth,
        quality: quality as 'low' | 'medium' | 'high',
      };

      // Apply watermark using centralized service
      const watermarkedBlob = await applyWatermark(originalBlob, {
        settings: watermarkSettings,
        sizeMultiplier: getSizeMultiplier(),
        diagonalSizeMultiplier: getDiagonalSizeMultiplier(),
        logoSizeMultiplier: getLogoSizeMultiplier(),
        qualityValue: getQualityValue(),
      });

      // Download the result
      const url = URL.createObjectURL(watermarkedBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `test-watermark-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Gambar berhasil diunduh dengan watermark!');
      
    } catch (error) {
      console.error("Download error:", error);
      toast.error('Gagal mengunduh gambar');
    } finally {
      setIsProcessing(false);
    }
  }, [
    testImage, watermarkType, text, logoUrl, font, position, size, 
    opacity, diagonalEnabled, diagonalOpacity, color, colorMode,
    gradientColor1, gradientColor2, gradientDirection,
    borderEnabled, borderColor, borderWidth, quality, isProcessing
  ]);

  return (
    <div className="space-y-4">
      {testImage ? (
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden border bg-muted/30">
            <img 
              src={testImage} 
              alt="Test image" 
              className="w-full h-auto max-h-64 object-contain"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 rounded-full"
              onClick={clearTestImage}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button
              onClick={downloadWithWatermark}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              {isProcessing ? 'Memproses...' : 'Download dengan Watermark'}
            </Button>
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Ganti Gambar
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground text-center">
            Klik "Download dengan Watermark" untuk mengunduh gambar dengan pengaturan watermark saat ini
          </p>
        </div>
      ) : (
        <div 
          className="border-2 border-dashed border-muted rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-muted-foreground">
            Upload gambar untuk menguji watermark
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Klik atau drag & drop gambar di sini
          </p>
        </div>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleTestImageUpload}
        className="hidden"
      />
    </div>
  );
};

export default WatermarkTestUpload;
