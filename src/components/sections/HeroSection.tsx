import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-plants.jpg";
import { useHeroContent } from "@/hooks/useDynamicContent";
import { Skeleton } from "@/components/ui/skeleton";

// Default content sebagai fallback
const defaultContent = {
  title: "Otoritas Suplier",
  titleHighlight: "Tanaman Lanskap",
  subtitle: "NATIONAL NURSERY AUTHORITY",
  description: "Mitra andal dalam penyediaan tanaman lanskap berkualitas untuk proyek properti, pemerintahan, dan komersial di seluruh Indonesia.",
  buttonText: "Telusuri",
  buttonLink: "/produk",
};

const HeroSection = () => {
  const { data: heroContent, isLoading } = useHeroContent('home');

  // Merge dengan default content
  const content = {
    title: heroContent?.title || defaultContent.title,
    subtitle: heroContent?.subtitle || defaultContent.subtitle,
    description: heroContent?.description || defaultContent.description,
    buttonText: heroContent?.button_text || defaultContent.buttonText,
    buttonLink: heroContent?.button_link || defaultContent.buttonLink,
  };

  // Parse title untuk mendapatkan highlight (jika ada line break atau format khusus)
  const titleParts = content.title.split('\n');
  const mainTitle = titleParts[0] || defaultContent.title;
  const highlightTitle = titleParts[1] || defaultContent.titleHighlight;

  return (
    <section className="hero-section">
      <div className="container mx-auto">
        <div className="relative rounded-2xl overflow-hidden h-[320px] md:h-[380px]">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={heroContent?.image_url || heroImage}
              alt="Tropical plants"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-transparent" />
          </div>

          {/* Content */}
          <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-center">
            {isLoading ? (
              <div className="space-y-4 max-w-lg">
                <Skeleton className="h-4 w-40 bg-primary-foreground/20" />
                <Skeleton className="h-12 w-full bg-primary-foreground/20" />
                <Skeleton className="h-12 w-3/4 bg-primary-foreground/20" />
                <Skeleton className="h-16 w-full bg-primary-foreground/20" />
                <Skeleton className="h-11 w-64 bg-primary-foreground/20" />
              </div>
            ) : (
              <>
                <p className="text-forest-light text-xs font-medium uppercase tracking-wider mb-3">
                  {content.subtitle}
                </p>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-primary-foreground leading-tight mb-4 max-w-lg">
                  {mainTitle}
                  <br />
                  <span className="text-forest-light">{highlightTitle}</span>
                </h1>
                <p className="text-primary-foreground/70 text-sm md:text-base mb-6 max-w-md">
                  {content.description}
                </p>

                {/* Search Bar */}
                <div className="flex items-center gap-2 max-w-md">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Cari tanaman atau produk..."
                      className="pl-11 bg-background/90 backdrop-blur border-0 h-11"
                    />
                  </div>
                  <Button asChild className="h-11 gap-2">
                    <Link to={content.buttonLink || "/produk"}>
                      {content.buttonText}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
