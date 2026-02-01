import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Upload, ImageIcon } from 'lucide-react';

interface ProcessedFile {
  file: File;
  blob?: Blob;
}

interface UploadConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingFiles: File[];
  processedFiles: ProcessedFile[];
  setAsNewFeatured: boolean;
  onSetAsNewFeaturedChange: (checked: boolean) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const UploadConfirmDialog = ({
  open,
  onOpenChange,
  pendingFiles,
  processedFiles,
  setAsNewFeatured,
  onSetAsNewFeaturedChange,
  onConfirm,
  onCancel
}: UploadConfirmDialogProps) => {
  const getPreviewUrl = () => {
    if (processedFiles[0]?.blob) {
      return URL.createObjectURL(processedFiles[0].blob);
    }
    if (pendingFiles[0]) {
      return URL.createObjectURL(pendingFiles[0]);
    }
    if (processedFiles[0]?.file) {
      return URL.createObjectURL(processedFiles[0].file);
    }
    return null;
  };

  const previewUrl = getPreviewUrl();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-primary" />
            Upload Gambar
          </DialogTitle>
          <DialogDescription>
            Gambar akan ditambahkan ke galeri tanpa menghapus foto yang sudah ada.
          </DialogDescription>
        </DialogHeader>
        
        {/* Preview of pending file */}
        {previewUrl && (
          <div className="flex justify-center">
            <div className="w-32 h-32 rounded-lg overflow-hidden border border-border">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
        
        <div className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
          <Checkbox
            id="setAsFeatured"
            checked={setAsNewFeatured}
            onCheckedChange={(checked) => onSetAsNewFeaturedChange(checked === true)}
          />
          <div className="space-y-1">
            <label
              htmlFor="setAsFeatured"
              className="text-sm font-medium leading-none cursor-pointer"
            >
              Jadikan sebagai foto utama
            </label>
            <p className="text-xs text-muted-foreground">
              Foto lama tetap tersimpan di galeri, hanya status "utama" yang dipindahkan
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Batal
          </Button>
          <Button onClick={onConfirm}>
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadConfirmDialog;
