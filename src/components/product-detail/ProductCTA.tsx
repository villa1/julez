import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductCTAProps {
  productName: string;
  price: number;
  onInquiry: () => void;
  onCall?: () => void;
  shippingRisk?: "LOW" | "MEDIUM" | "HIGH";
}

const riskColors = {
  LOW: "text-primary",
  MEDIUM: "text-amber-600",
  HIGH: "text-destructive",
};

const ProductCTA = ({
  productName,
  price,
  onInquiry,
  onCall,
  shippingRisk = "LOW",
}: ProductCTAProps) => {
  return (
    <div className="space-y-3">
      {/* Primary CTA - Eye-catching gradient with animation */}
      <Button
        size="lg"
        onClick={onInquiry}
        className="w-full gap-2.5 text-base font-semibold 
                   bg-gradient-to-r from-primary via-primary to-primary/90
                   hover:from-primary/90 hover:via-primary hover:to-primary
                   shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30
                   hover:scale-[1.02] active:scale-[0.98]
                   transition-all duration-200 ease-out
                   ring-2 ring-primary/20 hover:ring-primary/40"
      >
        <MessageCircle className="w-5 h-5" />
        Inquire About Specimen
      </Button>

      {/* Secondary CTA - More prominent outline */}
      {onCall && (
        <Button
          size="lg"
          variant="outline"
          onClick={onCall}
          className="w-full gap-2.5 font-medium
                     border-2 border-primary/30 hover:border-primary/60
                     hover:bg-primary/5 hover:text-primary
                     hover:scale-[1.01] active:scale-[0.99]
                     transition-all duration-200"
        >
          <Phone className="w-5 h-5" />
          Contact Sales
        </Button>
      )}

      {/* Shipping Risk Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm">
        <span className="text-muted-foreground">Shipping Risk:</span>
        <span className={`font-semibold ${riskColors[shippingRisk]}`}>
          {shippingRisk}
        </span>
      </div>
    </div>
  );
};

export default ProductCTA;
