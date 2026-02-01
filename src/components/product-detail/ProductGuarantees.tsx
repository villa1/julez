import { Shield, Truck } from "lucide-react";

interface Guarantee {
  icon: "shield" | "truck";
  title: string;
  description?: string;
}

interface ProductGuaranteesProps {
  guarantees: Guarantee[];
}

const iconMap = {
  shield: Shield,
  truck: Truck,
};

const ProductGuarantees = ({ guarantees }: ProductGuaranteesProps) => {
  return (
    <div className="space-y-3">
      {guarantees.map((guarantee, index) => {
        const Icon = iconMap[guarantee.icon];
        return (
          <div
            key={index}
            className="flex items-start gap-3 p-4 bg-accent/30 rounded-lg border border-border/30"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                {guarantee.title}
              </p>
              {guarantee.description && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {guarantee.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductGuarantees;
