import { useState, useRef, useCallback, useEffect } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Crop as CropIcon, 
  RotateCcw, 
  Check, 
  X,
  Maximize2,
  Square,
  RectangleHorizontal,
  RectangleVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageFile: File | null;
  onCropComplete: (croppedBlob: Blob, originalFile: File) => void;
  onSkip?: () => void;
}

type AspectRatioOption = 'free' | '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

const aspectRatioOptions: { value: AspectRatioOption; label: string; icon: React.ReactNode }[] = [
  { value: 'free', label: 'Bebas', icon: <Maximize2 className="w-4 h-4" /> },
  { value: '1:1', label: '1:1', icon: <Square className="w-4 h-4" /> },
  { value: '4:3', label: '4:3', icon: <RectangleHorizontal className="w-4 h-4" /> },
  { value: '3:4', label: '3:4', icon: <RectangleVertical className="w-4 h-4" /> },
  { value: '16:9', label: '16:9', icon: <RectangleHorizontal className="w-4 h-4" /> },
  { value: '9:16', label: '9:16', icon: <RectangleVertical className="w-4 h-4" /> },
];

const getAspectRatioValue = (option: AspectRatioOption): number | undefined => {
  switch (option) {
    case '1:1': return 1;
    case '4:3': return 4 / 3;
    case '3:4': return 3 / 4;
    case '16:9': return 16 / 9;
    case '9:16': return 9 / 16;
    default: return undefined;
  }
};

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

const ImageCropDialog = ({
  open,
  onOpenChange,
  imageFile,
  onCropComplete,
  onSkip,
}: ImageCropDialogProps) => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('1:1');
  const [scale, setScale] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Load image when file changes
  useEffect(() => {
    if (imageFile) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
      });
      reader.readAsDataURL(imageFile);
    } else {
      setImgSrc('');
    }
  }, [imageFile]);

  // Reset crop when aspect ratio changes
  useEffect(() => {
    if (imgRef.current && imgSrc) {
      const aspect = getAspectRatioValue(aspectRatio);
      if (aspect) {
        const { width, height } = imgRef.current;
        setCrop(centerAspectCrop(width, height, aspect));
      }
    }
  }, [aspectRatio, imgSrc]);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const aspect = getAspectRatioValue(aspectRatio) || 1;
    setCrop(centerAspectCrop(width, height, aspect));
  }, [aspectRatio]);

  const handleReset = () => {
    setScale(1);
    setAspectRatio('1:1');
    if (imgRef.current) {
      const { width, height } = imgRef.current;
      setCrop(centerAspectCrop(width, height, 1));
    }
  };

  const getCroppedImg = useCallback(async (): Promise<Blob | null> => {
    if (!completedCrop || !imgRef.current) return null;

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(completedCrop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(completedCrop.height * scaleY * pixelRatio);

    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';

    const cropX = completedCrop.x * scaleX;
    const cropY = completedCrop.y * scaleY;

    const centerX = image.naturalWidth / 2;
    const centerY = image.naturalHeight / 2;

    ctx.save();

    ctx.translate(-cropX, -cropY);
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);
    ctx.translate(-centerX, -centerY);

    ctx.drawImage(
      image,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight
    );

    ctx.restore();

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob),
        'image/jpeg',
        0.92
      );
    });
  }, [completedCrop, scale]);

  const handleApplyCrop = async () => {
    if (!imageFile) return;

    setIsProcessing(true);
    try {
      const croppedBlob = await getCroppedImg();
      if (croppedBlob) {
        onCropComplete(croppedBlob, imageFile);
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error cropping image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSkip = () => {
    onSkip?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CropIcon className="w-5 h-5 text-primary" />
            Crop & Resize Gambar
          </DialogTitle>
          <DialogDescription>
            Sesuaikan area gambar yang ingin digunakan. Anda bisa mengubah rasio aspek dan skala.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-4">
          {/* Crop controls */}
          <div className="flex flex-wrap gap-4 items-center">
            {/* Aspect Ratio */}
            <div className="flex items-center gap-2">
              <Label className="text-sm whitespace-nowrap">Rasio:</Label>
              <div className="flex gap-1">
                {aspectRatioOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={aspectRatio === option.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAspectRatio(option.value)}
                    className="h-8 px-2"
                    title={option.label}
                  >
                    {option.icon}
                  </Button>
                ))}
              </div>
            </div>

            {/* Scale slider */}
            <div className="flex items-center gap-2 flex-1 min-w-[150px]">
              <Label className="text-sm whitespace-nowrap">Zoom:</Label>
              <Slider
                value={[scale]}
                onValueChange={([value]) => setScale(value)}
                min={0.5}
                max={3}
                step={0.1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-12 text-right">
                {(scale * 100).toFixed(0)}%
              </span>
            </div>

            {/* Reset button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-8"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
          </div>

          {/* Crop area */}
          <div className="flex justify-center bg-muted/50 rounded-lg p-4 min-h-[300px]">
            {imgSrc ? (
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={getAspectRatioValue(aspectRatio)}
                className="max-h-[400px]"
              >
                <img
                  ref={imgRef}
                  src={imgSrc}
                  alt="Crop preview"
                  onLoad={onImageLoad}
                  style={{ 
                    transform: `scale(${scale})`,
                    transformOrigin: 'center',
                    maxHeight: '400px',
                    objectFit: 'contain'
                  }}
                />
              </ReactCrop>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                Memuat gambar...
              </div>
            )}
          </div>

          {/* Size info */}
          {completedCrop && imgRef.current && (
            <div className="text-xs text-muted-foreground text-center">
              Ukuran hasil crop: {Math.round(completedCrop.width * (imgRef.current.naturalWidth / imgRef.current.width))} x {Math.round(completedCrop.height * (imgRef.current.naturalHeight / imgRef.current.height))} px
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={handleSkip}
            disabled={isProcessing}
          >
            Lewati (gunakan asli)
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isProcessing}
            >
              <X className="w-4 h-4 mr-1" />
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleApplyCrop}
              disabled={isProcessing || !completedCrop}
            >
              <Check className="w-4 h-4 mr-1" />
              Terapkan Crop
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImageCropDialog;
