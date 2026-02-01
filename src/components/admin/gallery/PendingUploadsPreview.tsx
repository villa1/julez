import { X } from 'lucide-react';

interface PendingUploadsPreviewProps {
  files: File[];
  onRemove: (index: number) => void;
}

const PendingUploadsPreview = ({ files, onRemove }: PendingUploadsPreviewProps) => {
  if (files.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Gambar akan diupload setelah tanaman disimpan:
      </p>
      <div className="flex flex-wrap gap-2">
        {files.map((file, index) => (
          <div
            key={index}
            className="relative w-16 h-16 rounded-lg overflow-hidden border border-dashed border-primary/50 bg-muted"
          >
            <img
              src={URL.createObjectURL(file)}
              alt={`Pending ${index + 1}`}
              className="w-full h-full object-cover opacity-70"
            />
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PendingUploadsPreview;
