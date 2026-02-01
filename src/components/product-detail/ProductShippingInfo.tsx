import { Truck, AlertTriangle, Package, Thermometer } from "lucide-react";
import type { ShippingRiskType } from "@/hooks/usePlantDetail";

interface ProductShippingInfoProps {
  shippingRisk?: ShippingRiskType | null;
  isFragile?: boolean | null;
  requiresHeatPack?: boolean | null;
  packagingNotes?: string | null;
}

const riskLabels: Record<ShippingRiskType, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
};

const riskColors: Record<ShippingRiskType, { bg: string; text: string; icon: string }> = {
  low: { bg: "bg-green-50", text: "text-green-700", icon: "text-green-600" },
  medium: { bg: "bg-amber-50", text: "text-amber-700", icon: "text-amber-600" },
  high: { bg: "bg-red-50", text: "text-red-700", icon: "text-red-600" },
};

const ProductShippingInfo = ({
  shippingRisk,
  isFragile,
  requiresHeatPack,
  packagingNotes,
}: ProductShippingInfoProps) => {
  const hasData = shippingRisk || isFragile || requiresHeatPack || packagingNotes;
  
  if (!hasData) return null;

  const riskStyle = shippingRisk ? riskColors[shippingRisk] : null;

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <Truck className="h-5 w-5 text-primary" />
        <h3 className="font-serif text-lg font-semibold text-foreground">
          Informasi Pengiriman
        </h3>
      </div>

      <div className="space-y-3">
        {/* Shipping Risk Badge */}
        {shippingRisk && riskStyle && (
          <div className={`flex items-center gap-3 p-3 rounded-lg ${riskStyle.bg}`}>
            <AlertTriangle className={`h-5 w-5 ${riskStyle.icon}`} />
            <div>
              <p className="text-xs uppercase tracking-wider opacity-75">Risiko Pengiriman</p>
              <p className={`text-sm font-semibold ${riskStyle.text}`}>
                {riskLabels[shippingRisk]}
              </p>
            </div>
          </div>
        )}

        {/* Special Handling Indicators */}
        <div className="flex flex-wrap gap-2">
          {isFragile && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-sm">
              <Package className="h-4 w-4" />
              <span>Mudah Pecah</span>
            </div>
          )}
          
          {requiresHeatPack && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">
              <Thermometer className="h-4 w-4" />
              <span>Perlu Heat Pack</span>
            </div>
          )}
        </div>

        {/* Packaging Notes */}
        {packagingNotes && (
          <div className="pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              Catatan Pengemasan
            </p>
            <p className="text-sm text-foreground leading-relaxed">{packagingNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductShippingInfo;
