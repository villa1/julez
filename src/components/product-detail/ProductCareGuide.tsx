import { Sun, Droplets, Leaf, Thermometer } from "lucide-react";

interface CareItem {
  icon: "sun" | "droplets" | "leaf" | "thermometer";
  label: string;
  value: string;
}

interface ProductCareGuideProps {
  title?: string;
  description?: string;
  careItems: CareItem[];
}

const iconMap = {
  sun: Sun,
  droplets: Droplets,
  leaf: Leaf,
  thermometer: Thermometer,
};

const ProductCareGuide = ({
  title = "Care & Maintenance",
  description,
  careItems,
}: ProductCareGuideProps) => {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
      )}
      <div className="space-y-3">
        {careItems.map((item, index) => {
          const Icon = iconMap[item.icon];
          return (
            <div
              key={index}
              className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
            >
              <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 flex justify-between items-center">
                <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {item.label}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {item.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductCareGuide;
