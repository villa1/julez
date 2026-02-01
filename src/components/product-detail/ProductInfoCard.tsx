import { Badge } from "@/components/ui/badge";
import { Package, AlertCircle, Clock, CheckCircle, ShoppingCart } from "lucide-react";

// Stock status type
type StockStatusType = 'available' | 'limited' | 'preorder' | 'sold_out';

interface ProductInfoCardProps {
  brand?: string;
  category: string;
  name: string;
  scientificName: string;
  localName?: string | null;
  price: number;
  stock: number;
  sku?: string | null;
  stockStatus?: StockStatusType | null;
  availabilityNote?: string | null;
  minOrderQty?: number | null;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

// Get stock status display info
const getStockStatusInfo = (
  stockStatus: StockStatusType | null | undefined,
  stock: number
) => {
  // Use stockStatus from DB if available, otherwise derive from stock count
  if (stockStatus) {
    switch (stockStatus) {
      case 'available':
        return {
          label: 'In Stock',
          color: 'text-primary',
          bgColor: 'bg-primary',
          badgeVariant: 'default' as const,
          icon: CheckCircle,
        };
      case 'limited':
        return {
          label: 'Limited Stock',
          color: 'text-amber-600',
          bgColor: 'bg-amber-500',
          badgeVariant: 'secondary' as const,
          icon: AlertCircle,
        };
      case 'preorder':
        return {
          label: 'Pre-order',
          color: 'text-blue-600',
          bgColor: 'bg-blue-500',
          badgeVariant: 'secondary' as const,
          icon: Clock,
        };
      case 'sold_out':
        return {
          label: 'Sold Out',
          color: 'text-destructive',
          bgColor: 'bg-destructive',
          badgeVariant: 'destructive' as const,
          icon: Package,
        };
    }
  }
  
  // Fallback: derive from stock count
  if (stock > 5) {
    return {
      label: 'In Stock',
      color: 'text-primary',
      bgColor: 'bg-primary',
      badgeVariant: 'default' as const,
      icon: CheckCircle,
    };
  } else if (stock > 0) {
    return {
      label: 'Limited Stock',
      color: 'text-amber-600',
      bgColor: 'bg-amber-500',
      badgeVariant: 'secondary' as const,
      icon: AlertCircle,
    };
  } else {
    return {
      label: 'Out of Stock',
      color: 'text-destructive',
      bgColor: 'bg-destructive',
      badgeVariant: 'destructive' as const,
      icon: Package,
    };
  }
};

const ProductInfoCard = ({
  brand = "INDO CIPANAS",
  category,
  name,
  scientificName,
  localName,
  price,
  stock,
  sku,
  stockStatus,
  availabilityNote,
  minOrderQty = 1,
}: ProductInfoCardProps) => {
  const statusInfo = getStockStatusInfo(stockStatus, stock);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="bg-card rounded-xl border border-border p-5 space-y-3">
      {/* Brand & Category */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
          {brand}
        </span>
        <Badge variant="secondary" className="text-[10px] font-medium uppercase tracking-wide">
          {category}
        </Badge>
      </div>

      {/* Title */}
      <div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground leading-tight">
          {name}
        </h1>
        {scientificName && (
          <p className="text-sm italic text-muted-foreground mt-0.5">
            {scientificName}
          </p>
        )}
        {localName && (
          <p className="text-xs text-muted-foreground mt-0.5">
            "{localName}"
          </p>
        )}
      </div>

      {/* SKU */}
      {sku && (
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
            SKU:
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            {sku}
          </span>
        </div>
      )}

      {/* Price, Stock & MOQ Row */}
      <div className="flex items-end justify-between pt-2 border-t border-border/50">
        <div className="space-y-1">
          <p className="font-serif text-2xl font-bold text-foreground">
            Rp {formatPrice(price)}
          </p>
          <div className="flex items-center gap-1.5">
            <StatusIcon className={`w-3.5 h-3.5 ${statusInfo.color}`} />
            <span className={`text-xs font-medium ${statusInfo.color}`}>
              {statusInfo.label}
              {stock > 0 && ` · ${stock} ${stock === 1 ? "specimen" : "specimens"}`}
            </span>
          </div>
          {/* MOQ Info */}
          {minOrderQty && minOrderQty > 1 && (
            <div className="flex items-center gap-1.5">
              <ShoppingCart className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Min. order: <span className="font-medium text-foreground">{minOrderQty} pcs</span>
              </span>
            </div>
          )}
          {availabilityNote && (
            <p className="text-[10px] text-muted-foreground">
              {availabilityNote}
            </p>
          )}
        </div>
        
        {/* Stock Status Badge */}
        <Badge 
          variant={statusInfo.badgeVariant}
          className="text-[10px] font-medium uppercase tracking-wide shrink-0"
        >
          {statusInfo.label}
        </Badge>
      </div>
    </div>
  );
};

export default ProductInfoCard;
