import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadPlantImage } from '@/lib/imageProcessingService';
import { useWatermarkSettings } from '@/hooks/useWatermarkSettings';
import SortableImageGrid from './SortableImageGrid';
import ImageCropDialog from './ImageCropDialog';
import {
  GalleryDropzone,
  GalleryHeader,
  PendingUploadsPreview,
  UploadConfirmDialog,
  ImagePreviewDialog
} from './gallery';
import { PlantImage } from '@/types/admin';

export type { PlantImage };

interface ProcessedFile {
  file: File;
  blob?: Blob;
}

interface PlantImageGalleryProps {
  plantId: string | null;
  images: PlantImage[];
  onImagesChange: (images: PlantImage[]) => void;
  isNewPlant?: boolean;
  pendingUploads?: File[];
  onPendingUploadsChange?: (files: File[]) => void;
}

const PlantImageGallery = ({ 
  plantId, 
  images, 
  onImagesChange,
  isNewPlant = false,
  pendingUploads = [],
  onPendingUploadsChange
}: PlantImageGalleryProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [setAsNewFeatured, setSetAsNewFeatured] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  
  // Crop dialog state
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [enableCropBeforeUpload, setEnableCropBeforeUpload] = useState(true);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  
  // Watermark state
  const [enableWatermark, setEnableWatermark] = useState(true);
  const { 
    settings: watermarkSettings, 
    sizeMultiplier, 
    diagonalSizeMultiplier, 
    logoSizeMultiplier, 
    qualityValue 
  } = useWatermarkSettings();

  // Upload a single image using unified service
  const uploadSingleImage = async (
    fileOrBlob: File | Blob, 
    originalFile: File,
    order: number, 
    setAsPrimary: boolean = false
  ): Promise<PlantImage | null> => {
    if (!plantId) return null;

    const result = await uploadPlantImage({
      plantId,
      file: originalFile,
      blob: fileOrBlob instanceof Blob && !(fileOrBlob instanceof File) ? fileOrBlob : undefined,
      sortOrder: order,
      setAsPrimary: setAsPrimary || (images.length === 0 && order === 0),
      enableWatermark: enableWatermark && !!watermarkSettings,
      watermarkOptions: watermarkSettings ? {
        settings: watermarkSettings,
        sizeMultiplier,
        diagonalSizeMultiplier,
        logoSizeMultiplier,
        qualityValue
      } : undefined
    });

    if (result.success && result.imageData) {
      return result.imageData as PlantImage;
    }
    
    console.error('Error uploading image:', result.error);
    return null;
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} bukan file gambar`);
        continue;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} terlalu besar (max 10MB)`);
        continue;
      }
      
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    if (isNewPlant && onPendingUploadsChange) {
      onPendingUploadsChange([...pendingUploads, ...validFiles]);
      toast.success(`${validFiles.length} gambar siap diupload setelah tanaman disimpan`);
      return;
    }

    if (!plantId) {
      toast.error('Simpan tanaman terlebih dahulu');
      return;
    }

    if (enableCropBeforeUpload && validFiles.length === 1) {
      setFileToCrop(validFiles[0]);
      setCropDialogOpen(true);
      return;
    }

    if (enableCropBeforeUpload && validFiles.length > 1) {
      setCropQueue(validFiles);
      setFileToCrop(validFiles[0]);
      setProcessedFiles([]);
      setCropDialogOpen(true);
      return;
    }

    if (images.length > 0 && validFiles.length === 1) {
      setPendingFiles(validFiles);
      setSetAsNewFeatured(false);
      setUploadDialogOpen(true);
      return;
    }

    await processFileUpload(validFiles.map(f => ({ file: f })), false);
  };

  const handleCropComplete = (croppedBlob: Blob, originalFile: File) => {
    if (cropQueue.length > 1) {
      const newProcessed = [...processedFiles, { file: originalFile, blob: croppedBlob }];
      setProcessedFiles(newProcessed);
      
      const remaining = cropQueue.slice(1);
      if (remaining.length > 0) {
        setCropQueue(remaining);
        setFileToCrop(remaining[0]);
      } else {
        setCropQueue([]);
        setFileToCrop(null);
        processFileUpload(newProcessed, false);
      }
    } else {
      if (images.length > 0) {
        setPendingFiles([originalFile]);
        setProcessedFiles([{ file: originalFile, blob: croppedBlob }]);
        setSetAsNewFeatured(false);
        setUploadDialogOpen(true);
      } else {
        processFileUpload([{ file: originalFile, blob: croppedBlob }], false);
      }
    }
  };

  const handleSkipCrop = () => {
    if (fileToCrop) {
      if (cropQueue.length > 1) {
        const newProcessed = [...processedFiles, { file: fileToCrop }];
        setProcessedFiles(newProcessed);
        
        const remaining = cropQueue.slice(1);
        if (remaining.length > 0) {
          setCropQueue(remaining);
          setFileToCrop(remaining[0]);
          setCropDialogOpen(true);
        } else {
          setCropQueue([]);
          setFileToCrop(null);
          processFileUpload(newProcessed, false);
        }
      } else {
        if (images.length > 0) {
          setPendingFiles([fileToCrop]);
          setProcessedFiles([{ file: fileToCrop }]);
          setSetAsNewFeatured(false);
          setUploadDialogOpen(true);
        } else {
          processFileUpload([{ file: fileToCrop }], false);
        }
      }
    }
  };

  const processFileUpload = async (
    files: ProcessedFile[], 
    setAsFeatured: boolean
  ) => {
    if (!plantId) return;

    setIsUploading(true);
    setUploadDialogOpen(false);
    setCropDialogOpen(false);
    const uploadedImages: PlantImage[] = [];

    for (let i = 0; i < files.length; i++) {
      setUploadProgress(`Mengupload ${i + 1}/${files.length}...`);
      
      const { file, blob } = files[i];
      const makeThisPrimary = setAsFeatured && i === 0;
      const result = await uploadSingleImage(
        blob || file, 
        file,
        images.length + i, 
        makeThisPrimary
      );
      if (result) {
        uploadedImages.push(result);
      }
    }

    setIsUploading(false);
    setUploadProgress('');
    setPendingFiles([]);
    setProcessedFiles([]);

    if (uploadedImages.length > 0) {
      if (setAsFeatured && uploadedImages[0]?.is_primary) {
        const updatedExisting = images.map(img => ({ ...img, is_primary: false }));
        onImagesChange([...updatedExisting, ...uploadedImages]);
        toast.success(`${uploadedImages.length} gambar diupload, foto utama diperbarui`);
      } else {
        onImagesChange([...images, ...uploadedImages]);
        toast.success(`${uploadedImages.length} gambar berhasil diupload`);
      }
    }
  };

  const handleConfirmUpload = () => {
    if (processedFiles.length > 0) {
      processFileUpload(processedFiles, setAsNewFeatured);
    } else if (pendingFiles.length > 0) {
      processFileUpload(pendingFiles.map(f => ({ file: f })), setAsNewFeatured);
    }
  };

  const handleSetPrimary = async (imageId: string) => {
    if (!plantId) return;

    try {
      // Find the image to set as primary
      const newPrimaryImage = images.find(img => img.id === imageId);
      if (!newPrimaryImage) return;

      // Unset all images as primary
      await supabase
        .from('plant_images')
        .update({ is_primary: false })
        .eq('plant_id', plantId);

      // Set the selected image as primary
      await supabase
        .from('plant_images')
        .update({ is_primary: true })
        .eq('id', imageId);

      // CRITICAL: Sync plants.image_url with the new primary image
      // This ensures homepage and product listings show the correct image
      await supabase
        .from('plants')
        .update({ image_url: newPrimaryImage.image_url })
        .eq('id', plantId);

      const updated = images.map(img => ({
        ...img,
        is_primary: img.id === imageId
      }));
      onImagesChange(updated);
      toast.success('Foto utama berhasil diubah');
    } catch (error) {
      console.error('Error setting primary:', error);
      toast.error('Gagal mengubah foto utama');
    }
  };

  const handleDelete = async (imageId: string, imageUrl: string) => {
    if (!confirm('Hapus gambar ini?')) return;

    try {
      const urlParts = imageUrl.split('/plant-images/');
      if (urlParts.length > 1) {
        await supabase.storage.from('plant-images').remove([urlParts[1]]);
      }

      await supabase.from('plant_images').delete().eq('id', imageId);

      const updated = images.filter(img => img.id !== imageId);
      
      // If we deleted the primary image, set a new one
      if (updated.length > 0 && !updated.some(img => img.is_primary)) {
        updated[0].is_primary = true;
        await supabase
          .from('plant_images')
          .update({ is_primary: true })
          .eq('id', updated[0].id);
        
        // CRITICAL: Sync plants.image_url with the new primary image
        await supabase
          .from('plants')
          .update({ image_url: updated[0].image_url })
          .eq('id', plantId);
      } else if (updated.length === 0 && plantId) {
        // No images left, clear plants.image_url
        await supabase
          .from('plants')
          .update({ image_url: null })
          .eq('id', plantId);
      }

      onImagesChange(updated);
      toast.success('Gambar berhasil dihapus');
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Gagal menghapus gambar');
    }
  };

  const handleReorder = async (reorderedImages: PlantImage[]) => {
    onImagesChange(reorderedImages);

    setIsSavingOrder(true);
    try {
      const updates = reorderedImages.map((img, index) => 
        supabase
          .from('plant_images')
          .update({ sort_order: index })
          .eq('id', img.id)
      );

      await Promise.all(updates);
      toast.success('Urutan gambar berhasil disimpan');
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error('Gagal menyimpan urutan');
    } finally {
      setIsSavingOrder(false);
    }
  };

  const removePendingUpload = (index: number) => {
    if (onPendingUploadsChange) {
      const updated = [...pendingUploads];
      updated.splice(index, 1);
      onPendingUploadsChange(updated);
    }
  };

  return (
    <div className="space-y-3">
      <GalleryHeader
        imageCount={images.length}
        showReorderHint={images.length > 1}
        showPrimaryHint={images.length > 0}
      />

      {/* Sortable Image Grid */}
      {images.length > 0 && (
        <div className="relative">
          <SortableImageGrid
            images={images}
            onReorder={handleReorder}
            onSetPrimary={handleSetPrimary}
            onDelete={handleDelete}
            onPreview={setPreviewImage}
            disabled={isSavingOrder || isUploading}
          />
          {isSavingOrder && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center rounded-lg">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}
        </div>
      )}

      {/* Pending uploads preview (for new plants) */}
      <PendingUploadsPreview
        files={pendingUploads}
        onRemove={removePendingUpload}
      />

      {/* Dropzone */}
      <GalleryDropzone
        isUploading={isUploading}
        uploadProgress={uploadProgress}
        enableCrop={enableCropBeforeUpload}
        onEnableCropChange={setEnableCropBeforeUpload}
        enableWatermark={enableWatermark}
        onEnableWatermarkChange={setEnableWatermark}
        onFilesSelected={handleFileSelect}
        disabled={isUploading}
        showCropToggle={!isNewPlant}
        showWatermarkToggle={!isNewPlant}
      />

      {/* Image Crop Dialog */}
      <ImageCropDialog
        open={cropDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setCropDialogOpen(false);
            setFileToCrop(null);
            setCropQueue([]);
            setProcessedFiles([]);
          }
        }}
        imageFile={fileToCrop}
        onCropComplete={handleCropComplete}
        onSkip={handleSkipCrop}
      />

      {/* Upload confirmation dialog */}
      <UploadConfirmDialog
        open={uploadDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setUploadDialogOpen(false);
            setPendingFiles([]);
            setProcessedFiles([]);
          }
        }}
        pendingFiles={pendingFiles}
        processedFiles={processedFiles}
        setAsNewFeatured={setAsNewFeatured}
        onSetAsNewFeaturedChange={setSetAsNewFeatured}
        onConfirm={handleConfirmUpload}
        onCancel={() => {
          setUploadDialogOpen(false);
          setPendingFiles([]);
          setProcessedFiles([]);
        }}
      />

      {/* Full-screen preview dialog */}
      <ImagePreviewDialog
        imageUrl={previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
};

export default PlantImageGallery;
