/**
 * Centralized Image Processing Service
 * Unified pipeline for compression, watermark, and upload
 */

import { supabase } from '@/integrations/supabase/client';
import type { WatermarkSettings } from '@/hooks/useWatermarkSettings';

// ============= Types =============

export interface NetworkInfo {
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  downlink: number;
  rtt: number;
}

export interface CompressionSettings {
  maxWidth: number;
  maxHeight: number;
  quality: number;
}

export interface ProcessingOptions {
  compression?: {
    enabled: boolean;
    adaptive: boolean;
    settings?: Partial<CompressionSettings>;
  };
  watermark?: {
    enabled: boolean;
    settings: WatermarkSettings;
    sizeMultiplier: number;
    diagonalSizeMultiplier: number;
    logoSizeMultiplier: number;
    qualityValue: number;
  };
}

export interface UploadResult {
  success: boolean;
  publicUrl?: string;
  error?: string;
  filePath?: string;
}

export interface ProcessingResult {
  success: boolean;
  blob?: Blob;
  error?: string;
}

// ============= Network Detection =============

export const getNetworkInfo = (): NetworkInfo | null => {
  const connection = (navigator as any).connection || 
                     (navigator as any).mozConnection || 
                     (navigator as any).webkitConnection;
  
  if (connection) {
    return {
      effectiveType: connection.effectiveType || '4g',
      downlink: connection.downlink || 10,
      rtt: connection.rtt || 50
    };
  }
  
  return null;
};

// ============= Compression Settings =============

const getFileSizeBasedSettings = (fileSizeBytes: number): CompressionSettings => {
  const sizeMB = fileSizeBytes / (1024 * 1024);
  
  if (sizeMB > 8) {
    return { maxWidth: 1200, maxHeight: 1200, quality: 0.7 };
  } else if (sizeMB > 5) {
    return { maxWidth: 1400, maxHeight: 1400, quality: 0.75 };
  } else if (sizeMB > 2) {
    return { maxWidth: 1600, maxHeight: 1600, quality: 0.8 };
  } else if (sizeMB > 1) {
    return { maxWidth: 1800, maxHeight: 1800, quality: 0.85 };
  } else {
    return { maxWidth: 2000, maxHeight: 2000, quality: 0.9 };
  }
};

const getNetworkBasedSettings = (networkInfo: NetworkInfo | null): CompressionSettings => {
  if (!networkInfo) {
    return { maxWidth: 1400, maxHeight: 1400, quality: 0.8 };
  }
  
  switch (networkInfo.effectiveType) {
    case 'slow-2g':
    case '2g':
      return { maxWidth: 800, maxHeight: 800, quality: 0.6 };
    case '3g':
      return { maxWidth: 1000, maxHeight: 1000, quality: 0.7 };
    case '4g':
    default:
      if (networkInfo.downlink < 1) {
        return { maxWidth: 1200, maxHeight: 1200, quality: 0.75 };
      } else if (networkInfo.downlink < 5) {
        return { maxWidth: 1400, maxHeight: 1400, quality: 0.8 };
      } else {
        return { maxWidth: 1600, maxHeight: 1600, quality: 0.85 };
      }
  }
};

export const getAdaptiveCompressionSettings = (
  fileSizeBytes: number,
  networkInfo: NetworkInfo | null = null
): CompressionSettings => {
  const fileBased = getFileSizeBasedSettings(fileSizeBytes);
  const networkBased = getNetworkBasedSettings(networkInfo || getNetworkInfo());
  
  return {
    maxWidth: Math.min(fileBased.maxWidth, networkBased.maxWidth),
    maxHeight: Math.min(fileBased.maxHeight, networkBased.maxHeight),
    quality: Math.min(fileBased.quality, networkBased.quality)
  };
};

export const getCompressionDescription = (settings: CompressionSettings): string => {
  const qualityPercent = Math.round(settings.quality * 100);
  
  if (qualityPercent >= 85) {
    return `Kualitas Tinggi (${qualityPercent}%, max ${settings.maxWidth}px)`;
  } else if (qualityPercent >= 75) {
    return `Kualitas Sedang (${qualityPercent}%, max ${settings.maxWidth}px)`;
  } else if (qualityPercent >= 65) {
    return `Kompresi Tinggi (${qualityPercent}%, max ${settings.maxWidth}px)`;
  } else {
    return `Kompresi Maksimal (${qualityPercent}%, max ${settings.maxWidth}px)`;
  }
};

// ============= Core Image Processing =============

/**
 * Compress an image to specified dimensions and quality
 */
export const compressImage = (
  file: File | Blob,
  maxWidth: number = 1200,
  maxHeight: number = 1200,
  quality: number = 0.8
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const img = new Image();
      
      img.onload = () => {
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file as File);
  });
};

/**
 * Apply adaptive compression based on file size and network
 */
export const adaptiveCompress = (
  file: File,
  networkInfo: NetworkInfo | null = null
): Promise<Blob> => {
  const settings = getAdaptiveCompressionSettings(file.size, networkInfo);
  return compressImage(file, settings.maxWidth, settings.maxHeight, settings.quality);
};

/**
 * Create a thumbnail from an image
 */
export const createThumbnail = (
  file: File,
  size: number = 300
): Promise<Blob> => {
  return compressImage(file, size, size, 0.7);
};

// ============= Watermark Processing =============

const fontFamilies: Record<string, string> = {
  'serif': '"Playfair Display", Georgia, serif',
  'sans': '"Inter", system-ui, sans-serif',
  'script': '"Brush Script MT", cursive',
  'display': '"Impact", "Haettenschweiler", sans-serif',
  'mono': '"Courier New", monospace',
};

/**
 * Apply watermark to an image blob
 */
interface WatermarkApplyOptions {
  settings: WatermarkSettings;
  sizeMultiplier: number;
  diagonalSizeMultiplier: number;
  logoSizeMultiplier: number;
  qualityValue: number;
}

export const applyWatermark = async (
  imageBlob: Blob,
  options: WatermarkApplyOptions
): Promise<Blob> => {
  const { settings, sizeMultiplier, diagonalSizeMultiplier, logoSizeMultiplier, qualityValue } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = async () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Apply diagonal watermark if enabled
        if (settings.diagonalEnabled) {
          await drawDiagonalWatermark(ctx, img.width, img.height, settings, diagonalSizeMultiplier, logoSizeMultiplier);
        }

        // Apply position watermark
        await drawPositionWatermark(ctx, img.width, img.height, settings, sizeMultiplier, logoSizeMultiplier);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to create watermarked image'));
            }
          },
          'image/jpeg',
          qualityValue
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(imageBlob);
  });
};

const drawDiagonalWatermark = async (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkSettings,
  diagonalSizeMultiplier: number,
  logoSizeMultiplier: number
): Promise<void> => {
  const isLogo = settings.type === 'logo' && settings.logoUrl;
  
  ctx.save();
  ctx.globalAlpha = settings.diagonalOpacity;
  
  const centerX = width / 2;
  const centerY = height / 2;
  ctx.translate(centerX, centerY);
  ctx.rotate(-30 * Math.PI / 180);

  if (isLogo) {
    await drawLogoWatermark(ctx, settings, width * logoSizeMultiplier * 2, 0, 0, true);
  } else {
    drawTextWatermark(ctx, settings, width, height, diagonalSizeMultiplier, 0, 0, true);
  }

  ctx.restore();
};

const drawPositionWatermark = async (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: WatermarkSettings,
  sizeMultiplier: number,
  logoSizeMultiplier: number
): Promise<void> => {
  const isLogo = settings.type === 'logo' && settings.logoUrl;
  const padding = Math.min(width, height) * 0.03;
  
  ctx.save();
  ctx.globalAlpha = settings.opacity;

  const { x, y, textAlign, textBaseline } = getPositionCoordinates(
    settings.position,
    width,
    height,
    padding
  );

  if (isLogo) {
    await drawLogoWatermark(ctx, settings, width * logoSizeMultiplier, x, y, false, settings.position);
  } else {
    ctx.textAlign = textAlign as CanvasTextAlign;
    ctx.textBaseline = textBaseline as CanvasTextBaseline;
    drawTextWatermark(ctx, settings, width, height, sizeMultiplier, x, y, false);
  }

  ctx.restore();
};

const drawTextWatermark = (
  ctx: CanvasRenderingContext2D,
  settings: WatermarkSettings,
  width: number,
  height: number,
  sizeMultiplier: number,
  x: number,
  y: number,
  isCentered: boolean
): void => {
  const fontSize = Math.max(12, Math.min(width, height) * sizeMultiplier);
  const fontFamily = fontFamilies[settings.font] || fontFamilies.serif;
  
  ctx.font = `bold ${fontSize}px ${fontFamily}`;
  
  if (isCentered) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  if (settings.borderEnabled) {
    ctx.strokeStyle = settings.borderColor;
    ctx.lineWidth = settings.borderWidth * (fontSize / 20);
    ctx.lineJoin = 'round';
    ctx.strokeText(settings.text, x, y);
  }

  if (settings.colorMode === 'gradient') {
    const textMetrics = ctx.measureText(settings.text);
    const textWidth = textMetrics.width;
    const textHeight = fontSize;
    
    const gradient = createGradient(
      ctx,
      settings.gradientDirection,
      x - textWidth / 2,
      y - textHeight / 2,
      textWidth,
      textHeight,
      settings.gradientColor1,
      settings.gradientColor2
    );
    ctx.fillStyle = gradient;
  } else {
    ctx.fillStyle = settings.color;
  }

  ctx.fillText(settings.text, x, y);
};

const drawLogoWatermark = async (
  ctx: CanvasRenderingContext2D,
  settings: WatermarkSettings,
  maxSize: number,
  x: number,
  y: number,
  isCentered: boolean,
  position?: string
): Promise<void> => {
  if (!settings.logoUrl) return;

  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  
  await new Promise<void>((resolve, reject) => {
    logo.onload = () => {
      const aspectRatio = logo.width / logo.height;
      let logoWidth = maxSize;
      let logoHeight = maxSize / aspectRatio;

      if (logoHeight > maxSize) {
        logoHeight = maxSize;
        logoWidth = maxSize * aspectRatio;
      }

      let drawX = x;
      let drawY = y;

      if (isCentered) {
        drawX = -logoWidth / 2;
        drawY = -logoHeight / 2;
      } else if (position) {
        switch (position) {
          case 'bottom-right':
          case 'top-right':
            drawX = x - logoWidth;
            break;
          case 'center':
            drawX = x - logoWidth / 2;
            drawY = y - logoHeight / 2;
            break;
        }
        
        if (position === 'bottom-right' || position === 'bottom-left') {
          drawY = y - logoHeight;
        }
      }

      if (settings.borderEnabled) {
        ctx.shadowColor = settings.borderColor;
        ctx.shadowBlur = settings.borderWidth * 2;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }

      ctx.drawImage(logo, drawX, drawY, logoWidth, logoHeight);
      ctx.shadowBlur = 0;
      
      resolve();
    };
    logo.onerror = () => reject(new Error('Failed to load logo'));
    logo.src = settings.logoUrl;
  });
};

const getPositionCoordinates = (
  position: string,
  width: number,
  height: number,
  padding: number
): { x: number; y: number; textAlign: string; textBaseline: string } => {
  switch (position) {
    case 'bottom-right':
      return { x: width - padding, y: height - padding, textAlign: 'right', textBaseline: 'bottom' };
    case 'bottom-left':
      return { x: padding, y: height - padding, textAlign: 'left', textBaseline: 'bottom' };
    case 'top-right':
      return { x: width - padding, y: padding, textAlign: 'right', textBaseline: 'top' };
    case 'top-left':
      return { x: padding, y: padding, textAlign: 'left', textBaseline: 'top' };
    case 'center':
      return { x: width / 2, y: height / 2, textAlign: 'center', textBaseline: 'middle' };
    default:
      return { x: width - padding, y: height - padding, textAlign: 'right', textBaseline: 'bottom' };
  }
};

const createGradient = (
  ctx: CanvasRenderingContext2D,
  direction: string,
  x: number,
  y: number,
  width: number,
  height: number,
  color1: string,
  color2: string
): CanvasGradient => {
  let gradient: CanvasGradient;

  switch (direction) {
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

  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);

  return gradient;
};

// ============= Unified Processing Pipeline =============

/**
 * Process an image through the full pipeline (compression + watermark)
 */
export const processImage = async (
  file: File,
  options: ProcessingOptions
): Promise<ProcessingResult> => {
  try {
    let processedBlob: Blob = file;

    // Step 1: Compression
    if (options.compression?.enabled) {
      if (options.compression.adaptive) {
        const networkInfo = getNetworkInfo();
        processedBlob = await adaptiveCompress(file, networkInfo);
      } else {
        const settings = options.compression.settings || {};
        processedBlob = await compressImage(
          file,
          settings.maxWidth || 1200,
          settings.maxHeight || 1200,
          settings.quality || 0.85
        );
      }
    }

    // Step 2: Watermark
    if (options.watermark?.enabled && options.watermark.settings) {
      processedBlob = await applyWatermark(processedBlob, options.watermark);
    }

    return { success: true, blob: processedBlob };
  } catch (error: any) {
    return { success: false, error: error.message || 'Processing failed' };
  }
};

/**
 * Upload a processed image to Supabase storage
 */
export const uploadToStorage = async (
  blob: Blob,
  bucket: string,
  path: string
): Promise<UploadResult> => {
  try {
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, blob, { contentType: 'image/jpeg' });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return { success: true, publicUrl, filePath: path };
  } catch (error: any) {
    return { success: false, error: error.message || 'Upload failed' };
  }
};

/**
 * Complete pipeline: process and upload an image
 */
export const processAndUpload = async (
  file: File,
  options: ProcessingOptions,
  bucket: string,
  targetPath: string
): Promise<UploadResult> => {
  const processingResult = await processImage(file, options);
  
  if (!processingResult.success || !processingResult.blob) {
    return { success: false, error: processingResult.error };
  }

  return uploadToStorage(processingResult.blob, bucket, targetPath);
};

// ============= Plant Image Upload Service =============

export interface PlantImageUploadOptions {
  plantId: string;
  file: File;
  blob?: Blob; // Pre-cropped blob
  sortOrder: number;
  setAsPrimary?: boolean;
  enableWatermark?: boolean;
  watermarkOptions?: {
    settings: WatermarkSettings;
    sizeMultiplier: number;
    diagonalSizeMultiplier: number;
    logoSizeMultiplier: number;
    qualityValue: number;
  };
  onProgress?: (progress: number) => void;
}

export interface PlantImageUploadResult {
  success: boolean;
  imageData?: {
    id: string;
    plant_id: string;
    image_url: string;
    sort_order: number;
    is_primary: boolean;
    created_at: string;
  };
  error?: string;
}

/**
 * Unified plant image upload function
 * Handles: validation → compression → watermark → storage upload → database insert
 */
export const uploadPlantImage = async (
  options: PlantImageUploadOptions
): Promise<PlantImageUploadResult> => {
  const {
    plantId,
    file,
    blob,
    sortOrder,
    setAsPrimary = false,
    enableWatermark = false,
    watermarkOptions,
    onProgress
  } = options;

  try {
    onProgress?.(10);

    // Step 1: Validate
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    onProgress?.(20);

    // Step 2: Compress (use pre-cropped blob if provided)
    let processedBlob = await compressImage(blob || file, 1200, 1200, 0.85);
    
    onProgress?.(40);

    // Step 3: Apply watermark if enabled
    if (enableWatermark && watermarkOptions) {
      processedBlob = await applyWatermark(processedBlob, watermarkOptions);
    }
    
    onProgress?.(60);

    // Step 4: Upload to storage
    const fileName = generateFileName();
    const filePath = `plants/${plantId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('plant-images')
      .upload(filePath, processedBlob, { contentType: 'image/jpeg' });

    if (uploadError) throw uploadError;

    onProgress?.(80);

    // Step 5: Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('plant-images')
      .getPublicUrl(filePath);

    // Step 6: Handle is_primary flag
    // If setting as primary, unset all other images first
    if (setAsPrimary) {
      await supabase
        .from('plant_images')
        .update({ is_primary: false })
        .eq('plant_id', plantId);
    }

    // Step 7: Insert into database
    const { data: imageData, error: insertError } = await supabase
      .from('plant_images')
      .insert({
        plant_id: plantId,
        image_url: publicUrl,
        sort_order: sortOrder,
        is_primary: setAsPrimary
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Step 8: Sync plants.image_url with primary image
    // This ensures homepage and product listings show the correct image
    if (setAsPrimary) {
      await supabase
        .from('plants')
        .update({ image_url: publicUrl })
        .eq('id', plantId);
    }

    onProgress?.(100);

    return {
      success: true,
      imageData: imageData as PlantImageUploadResult['imageData']
    };

  } catch (error: any) {
    console.error('Error uploading plant image:', error);
    return {
      success: false,
      error: error.message || 'Upload gagal'
    };
  }
};

/**
 * Upload multiple plant images in sequence
 */
export const uploadPlantImages = async (
  plantId: string,
  files: Array<{ file: File; blob?: Blob }>,
  options: {
    startSortOrder?: number;
    setFirstAsPrimary?: boolean;
    enableWatermark?: boolean;
    watermarkOptions?: PlantImageUploadOptions['watermarkOptions'];
    onProgress?: (current: number, total: number, progress: number) => void;
  } = {}
): Promise<{
  success: boolean;
  uploadedImages: PlantImageUploadResult['imageData'][];
  failedCount: number;
  errors: string[];
}> => {
  const {
    startSortOrder = 0,
    setFirstAsPrimary = false,
    enableWatermark = false,
    watermarkOptions,
    onProgress
  } = options;

  const uploadedImages: PlantImageUploadResult['imageData'][] = [];
  const errors: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const { file, blob } = files[i];
    const isFirst = i === 0;

    const result = await uploadPlantImage({
      plantId,
      file,
      blob,
      sortOrder: startSortOrder + i,
      setAsPrimary: isFirst && setFirstAsPrimary,
      enableWatermark,
      watermarkOptions,
      onProgress: (progress) => onProgress?.(i + 1, files.length, progress)
    });

    if (result.success && result.imageData) {
      uploadedImages.push(result.imageData);
    } else {
      errors.push(result.error || `Failed to upload ${file.name}`);
    }
  }

  return {
    success: errors.length === 0,
    uploadedImages,
    failedCount: errors.length,
    errors
  };
};

// ============= Utility Functions =============

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: `${file.name} bukan file gambar` };
  }
  
  if (file.size > 10 * 1024 * 1024) {
    return { valid: false, error: `${file.name} terlalu besar (max 10MB)` };
  }
  
  return { valid: true };
};

export const generateFileName = (prefix: string = ''): string => {
  return `${prefix}${Date.now()}-${Math.random().toString(36).substring(2)}.jpg`;
};
