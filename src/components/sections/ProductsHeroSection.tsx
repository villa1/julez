import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search, X } from "lucide-react";
import greenhouseHero from "@/assets/greenhouse-hero.jpg";

interface ProductsHeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

const ProductsHeroSection = ({ searchQuery, onSearchChange }: ProductsHeroSectionProps) => {
  return (
    <section className="hero-section">
      <div className="container mx-auto">
        <div className="relative rounded-2xl overflow-hidden h-[320px] md:h-[380px]">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={greenhouseHero}
              alt="Botanical greenhouse"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-transparent" />
          </div>

          {/* Content */}
          <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-center">
            <p className="text-primary text-xs font-medium uppercase tracking-wider mb-3">
              COLLECTION 2026
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-primary-foreground leading-tight mb-4 max-w-lg">
              Katalog Botani
              <br />
              <span className="text-primary">Industri Nasional</span>
            </h1>
            <p className="text-primary-foreground/70 text-sm md:text-base mb-6 max-w-md">
              Gerbang utama menuju koleksi tanaman industri dan spesimen eksotis berkualitas tinggi.
            </p>

            {/* Search Bar */}
            <div className="flex items-center gap-2 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Cari tanaman atau produk..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-11 pr-10 bg-background/90 backdrop-blur border-0 h-11"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-accent rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <Button className="h-11 gap-2">
                Telusuri
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductsHeroSection;
