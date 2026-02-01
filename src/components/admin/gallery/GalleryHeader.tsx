import { Label } from '@/components/ui/label';
import { Star, GripVertical } from 'lucide-react';

interface GalleryHeaderProps {
  imageCount: number;
  showReorderHint: boolean;
  showPrimaryHint: boolean;
}

const GalleryHeader = ({
  imageCount,
  showReorderHint,
  showPrimaryHint
}: GalleryHeaderProps) => {
  return (
    <div className="flex items-center justify-between flex-wrap gap-2">
      <Label className="flex items-center gap-2">
        Galeri Foto
        {imageCount > 0 && (
          <span className="text-xs text-muted-foreground">
            ({imageCount} foto)
          </span>
        )}
      </Label>
      <div className="flex items-center gap-3">
        {showReorderHint && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <GripVertical className="w-3 h-3" />
            Drag untuk ubah urutan
          </span>
        )}
        {showPrimaryHint && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Star className="w-3 h-3 text-primary fill-primary" />
            Klik untuk foto utama
          </span>
        )}
      </div>
    </div>
  );
};

export default GalleryHeader;
