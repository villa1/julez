import { Leaf, Sun, Droplets, TrendingUp, Sparkles } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface QuickSpec {
  label: string;
  value: string;
}

interface ProductQuickSpecsProps {
  specs: QuickSpec[];
}

// Map labels to icons
const getIconForLabel = (label: string) => {
  const labelLower = label.toLowerCase();
  if (labelLower.includes("variety") || labelLower.includes("varietas")) return Leaf;
  if (labelLower.includes("care") || labelLower.includes("perawatan")) return Sparkles;
  if (labelLower.includes("light") || labelLower.includes("cahaya")) return Sun;
  if (labelLower.includes("water") || labelLower.includes("air")) return Droplets;
  if (labelLower.includes("growth") || labelLower.includes("pertumbuhan")) return TrendingUp;
  return Leaf;
};

const ProductQuickSpecs = ({ specs }: ProductQuickSpecsProps) => {
  return (
    <div className="-mx-4 px-4 md:mx-0 md:px-0">
      {/* Mobile: Horizontal scroll */}
      <ScrollArea className="w-full md:hidden">
        <div className="flex gap-2.5 pb-3">
          {specs.map((spec, index) => {
            const Icon = getIconForLabel(spec.label);
            return (
              <div
                key={index}
                className="flex-shrink-0 flex flex-col items-center justify-center 
                           bg-gradient-to-br from-muted/80 to-muted/40 
                           rounded-xl px-4 py-3 border border-border/50 
                           min-w-[90px] text-center"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <Icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  {spec.label}
                </p>
                <p className="text-xs font-semibold text-foreground leading-tight mt-0.5">
                  {spec.value}
                </p>
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>

      {/* Desktop: Flex wrap layout */}
      <div className="hidden md:flex md:flex-wrap gap-3">
        {specs.map((spec, index) => {
          const Icon = getIconForLabel(spec.label);
          return (
            <div
              key={index}
              className="group flex items-center gap-3 bg-gradient-to-br from-muted/80 to-muted/40 
                         rounded-xl px-3.5 py-2.5 border border-border/50 
                         hover:border-primary/30 hover:shadow-sm transition-all duration-200
                         min-w-[130px]"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center
                              group-hover:bg-primary/15 transition-colors">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  {spec.label}
                </p>
                <p className="text-sm font-semibold text-foreground leading-tight mt-0.5">
                  {spec.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductQuickSpecs;
