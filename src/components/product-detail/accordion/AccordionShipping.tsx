import { Shield, Package, Thermometer } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ShippingData {
  risk?: string;
  isFragile?: boolean;
  requiresHeatPack?: boolean;
}

interface AccordionShippingProps {
  shipping: ShippingData;
}

const AccordionShipping = ({ shipping }: AccordionShippingProps) => {
  const hasContent = shipping.risk || shipping.isFragile || shipping.requiresHeatPack;
  
  if (!hasContent) return null;

  const getRiskStyles = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-50 text-green-700';
      case 'medium': return 'bg-amber-50 text-amber-700';
      case 'high': return 'bg-red-50 text-red-700';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getRiskLabel = (risk: string) => {
    switch (risk) {
      case 'low': return 'Rendah';
      case 'medium': return 'Sedang';
      case 'high': return 'Tinggi';
      default: return risk;
    }
  };

  return (
    <AccordionItem value="shipping" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Pengiriman</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 flex flex-wrap gap-2">
          {shipping.risk && (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${getRiskStyles(shipping.risk)}`}>
              <Shield className="w-4 h-4" />
              Risiko {getRiskLabel(shipping.risk)}
            </span>
          )}
          {shipping.isFragile && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-sm font-medium">
              <Package className="w-4 h-4" />
              Mudah Pecah
            </span>
          )}
          {shipping.requiresHeatPack && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm font-medium">
              <Thermometer className="w-4 h-4" />
              Perlu Heat Pack
            </span>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionShipping;
