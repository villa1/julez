import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Send } from "lucide-react";
import { usePageSectionContent } from "@/hooks/useDynamicContent";
import { Skeleton } from "@/components/ui/skeleton";

// Default content sebagai fallback
const defaultContent = {
  title: "Start Your Plant Project Today",
  subtitle: "Contact our team for a free consultation and get the best offer for your project's plant needs.",
  buttonText: "Hubungi Kami",
  buttonLink: "https://wa.me/6281234567890",
};

const CTASection = () => {
  const { data: sectionContent, isLoading } = usePageSectionContent('home', 'cta');

  // Parse content dari database atau gunakan default
  const title = sectionContent?.title || defaultContent.title;
  const subtitle = sectionContent?.subtitle || defaultContent.subtitle;
  const buttonText = sectionContent?.content?.button_text || defaultContent.buttonText;
  const buttonLink = sectionContent?.content?.button_link || defaultContent.buttonLink;

  const handleWhatsApp = () => {
    window.open(buttonLink, "_blank");
  };

  if (isLoading) {
    return (
      <section className="py-10 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="relative bg-primary rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto overflow-hidden">
            <div className="relative z-10 space-y-4">
              <Skeleton className="h-10 w-3/4 mx-auto bg-primary-foreground/20" />
              <Skeleton className="h-6 w-1/2 mx-auto bg-primary-foreground/20" />
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Skeleton className="h-11 flex-1 bg-primary-foreground/20" />
                <Skeleton className="h-11 w-24 bg-primary-foreground/20" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-10 md:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Card Container */}
        <div className="relative bg-primary rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto overflow-hidden">
          {/* Pattern overlay */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, hsl(var(--primary-foreground)) 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />
          
          <div className="relative z-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {title}
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
              {subtitle}
            </p>

            {/* Email Form */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-6">
              <Input
                type="email"
                placeholder="Your email address"
                className="h-11 bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground placeholder:text-primary-foreground/50 focus:border-primary-foreground/60"
              />
              <Button 
                className="h-11 bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-semibold shrink-0"
              >
                Send
                <Send className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {/* WhatsApp Link */}
            <Button
              variant="link"
              onClick={handleWhatsApp}
              className="text-primary-foreground/70 hover:text-primary-foreground"
            >
              Or contact us directly via WhatsApp
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
