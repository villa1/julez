import { useHeroContent } from "@/hooks/useDynamicContent";
import { Skeleton } from "@/components/ui/skeleton";

interface DynamicHeroSectionProps {
  pageSlug: string;
  fallbackImage: string;
  defaultTitle: string;
  defaultSubtitle?: string;
  defaultDescription?: string;
  children?: React.ReactNode;
}

const DynamicHeroSection = ({
  pageSlug,
  fallbackImage,
  defaultTitle,
  defaultSubtitle = "",
  defaultDescription = "",
  children,
}: DynamicHeroSectionProps) => {
  const { data: heroContent, isLoading } = useHeroContent(pageSlug);

  // Parse title untuk highlight (jika ada line break)
  const title = heroContent?.title || defaultTitle;
  const titleParts = title.split('\n');
  const mainTitle = titleParts[0];
  const highlightTitle = titleParts[1] || "";

  const subtitle = heroContent?.subtitle || defaultSubtitle;
  const description = heroContent?.description || defaultDescription;
  const imageUrl = heroContent?.image_url || fallbackImage;

  return (
    <section className="hero-section">
      <div className="container mx-auto px-4">
        <div className="relative rounded-2xl overflow-hidden h-[320px] md:h-[380px]">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={imageUrl}
              alt={mainTitle}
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
              </div>
            ) : (
              <>
                {subtitle && (
                  <p className="text-forest-light text-xs font-medium uppercase tracking-wider mb-3">
                    {subtitle}
                  </p>
                )}
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-primary-foreground leading-tight mb-4 max-w-lg">
                  {mainTitle}
                  {highlightTitle && (
                    <>
                      <br />
                      <span className="text-forest-light">{highlightTitle}</span>
                    </>
                  )}
                </h1>
                {description && (
                  <p className="text-primary-foreground/70 text-sm md:text-base mb-6 max-w-md">
                    {description}
                  </p>
                )}
                {children}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DynamicHeroSection;
