import { Leaf, Award, Truck } from "lucide-react";

interface ProductShortDescriptionProps {
  description?: string;
  highlights?: string[];
}

// Mock data untuk sample
const MOCK_DESCRIPTION = "Tanaman eksotis dengan daun berbentuk tanduk rusa yang menawan. Cocok untuk dekorasi indoor maupun outdoor, memberikan kesan tropis yang elegan pada ruangan Anda.";

const MOCK_HIGHLIGHTS = [
  "Dibudidayakan langsung di Cipanas",
  "Garansi kesehatan tanaman 7 hari",
  "Packaging premium anti-rusak",
];

const ProductShortDescription = ({ 
  description = MOCK_DESCRIPTION,
  highlights = MOCK_HIGHLIGHTS 
}: ProductShortDescriptionProps) => {
  const icons = [Leaf, Award, Truck];

  return (
    <div className="bg-gradient-to-br from-accent/30 via-background to-accent/20 rounded-xl border border-border/50 p-5 space-y-4">
      {/* Short Description */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Tentang Tanaman
        </h3>
        <p className="text-sm text-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {/* Highlights */}
      <div className="pt-3 border-t border-border/50">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {highlights.map((highlight, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div 
                key={index}
                className="flex items-center gap-2.5 text-sm"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-muted-foreground text-xs font-medium leading-tight">
                  {highlight}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductShortDescription;
