import { useRef, useCallback, useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ImagePlus, Upload, Loader2, Crop, Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GalleryDropzoneProps {
  isUploading: boolean;
  uploadProgress: string;
  enableCrop: boolean;
  onEnableCropChange: (enabled: boolean) => void;
  enableWatermark: boolean;
  onEnableWatermarkChange: (enabled: boolean) => void;
  onFilesSelected: (files: FileList | null) => void;
  disabled?: boolean;
  showCropToggle?: boolean;
  showWatermarkToggle?: boolean;
}

const GalleryDropzone = ({
  isUploading,
  uploadProgress,
  enableCrop,
  onEnableCropChange,
  enableWatermark,
  onEnableWatermarkChange,
  onFilesSelected,
  disabled = false,
  showCropToggle = true,
  showWatermarkToggle = true
}: GalleryDropzoneProps) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!disabled) {
      onFilesSelected(e.dataTransfer.files);
    }
  }, [disabled, onFilesSelected]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const getUploadHint = () => {
    const features: string[] = [];
    if (enableCrop) features.push('crop');
    if (enableWatermark) features.push('watermark');
    
    if (features.length === 0) {
      return 'Gambar akan dikompresi otomatis (max 10MB/file)';
    } else if (features.length === 1) {
      return `Gambar akan di-${features[0]} sebelum upload (max 10MB/file)`;
    } else {
      return `Gambar akan di-crop & watermark sebelum upload (max 10MB/file)`;
    }
  };

  return (
    <div className="space-y-3">
      {/* Settings toggles */}
      {(showCropToggle || showWatermarkToggle) && (
        <div className="flex flex-wrap gap-2">
          {showCropToggle && (
            <div className="flex items-center gap-2 p-2.5 bg-muted/50 rounded-lg flex-1 min-w-[160px]">
              <Crop className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Crop</p>
                <p className="text-xs text-muted-foreground truncate">
                  Edit ukuran gambar
                </p>
              </div>
              <Switch
                checked={enableCrop}
                onCheckedChange={onEnableCropChange}
                disabled={disabled}
              />
            </div>
          )}
          
          {showWatermarkToggle && (
            <div className="flex items-center gap-2 p-2.5 bg-muted/50 rounded-lg flex-1 min-w-[160px]">
              <Droplets className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Watermark</p>
                <p className="text-xs text-muted-foreground truncate">
                  Tambah watermark
                </p>
              </div>
              <Switch
                checked={enableWatermark}
                onCheckedChange={onEnableWatermarkChange}
                disabled={disabled}
              />
            </div>
          )}
        </div>
      )}

      {/* Upload dropzone */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "w-full py-6 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors",
          dragOver 
            ? "border-primary bg-primary/10" 
            : "border-border bg-muted/50 hover:bg-muted/80",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {isUploading ? (
          <>
            <Loader2 className="w-8 h-8 text-muted-foreground animate-spin mb-2" />
            <span className="text-sm text-muted-foreground">{uploadProgress}</span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-2">
              <ImagePlus className="w-6 h-6 text-muted-foreground" />
              <Upload className="w-5 h-5 text-muted-foreground" />
            </div>
            <span className="text-sm text-muted-foreground text-center px-4">
              Klik atau drag & drop gambar
            </span>
            <span className="text-xs text-muted-foreground mt-1">
              {getUploadHint()}
            </span>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => onFilesSelected(e.target.files)}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
};

export default GalleryDropzone;
