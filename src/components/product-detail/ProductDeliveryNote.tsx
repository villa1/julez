import { Truck } from "lucide-react";

interface ProductDeliveryNoteProps {
  note: string;
}

const ProductDeliveryNote = ({ note }: ProductDeliveryNoteProps) => {
  return (
    <div className="bg-muted/50 rounded-lg p-4 border border-border/50">
      <div className="flex items-start gap-3">
        <Truck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase mb-1">
            Delivery Note
          </p>
          <p className="text-sm text-foreground leading-relaxed">{note}</p>
        </div>
      </div>
    </div>
  );
};

export default ProductDeliveryNote;
