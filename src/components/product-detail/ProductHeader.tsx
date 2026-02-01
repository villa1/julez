import { Badge } from "@/components/ui/badge";

interface ProductHeaderProps {
  brand?: string;
  category: string;
  name: string;
  scientificName: string;
  price: number;
  stock: number;
  availability?: string;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID").format(price);
};

const ProductHeader = ({
  brand = "INDO CIPANAS",
  category,
  name,
  scientificName,
  price,
  stock,
  availability = "1 SPECIMEN",
}: ProductHeaderProps) => {
  const inStock = stock > 0;

  return (
    <div className="space-y-4">
      {/* Brand & Category */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          {brand}
        </span>
      </div>

      {/* Title */}
      <div>
        <p className="text-sm font-medium text-primary tracking-wide uppercase mb-1">
          {category}
        </p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground leading-tight">
          {name}
        </h1>
        <p className="text-sm italic text-muted-foreground mt-1">
          {scientificName}
        </p>
      </div>

      {/* Availability Badge */}
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="text-xs font-medium uppercase tracking-wide px-3 py-1">
          Available: {availability}
        </Badge>
      </div>

      {/* Price & Stock */}
      <div className="pt-2 border-t border-border">
        <p className="font-serif text-2xl md:text-3xl font-bold text-foreground">
          Rp {formatPrice(price)}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-medium ${
              inStock ? "text-primary" : "text-destructive"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                inStock ? "bg-primary" : "bg-destructive"
              }`}
            />
            {inStock ? "IN STOCK" : "OUT OF STOCK"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;
