import { Shield, Truck, Award, Leaf, Users, Clock, Heart, Star, Check, Sprout, LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { usePageSectionContent } from "@/hooks/useDynamicContent";
import { Skeleton } from "@/components/ui/skeleton";

// Default features sebagai fallback
const defaultFeatures = [
  {
    icon: "Shield",
    title: "Kualitas Terjamin",
    description: "Semua tanaman melalui proses quality control ketat dengan jaminan kesehatan tanaman.",
  },
  {
    icon: "Truck",
    title: "Infrastruktur Handal",
    description: "Armada pengiriman khusus dengan sistem penanganan yang menjaga kualitas tanaman.",
  },
  {
    icon: "Award",
    title: "Kemitraan Jangka Panjang",
    description: "Program partnership dengan benefit eksklusif untuk mitra bisnis terpercaya.",
  },
];

// Map icon names to components
const iconMap: Record<string, LucideIcon> = {
  Shield,
  Truck,
  Award,
  Leaf,
  Users,
  Clock,
  Heart,
  Star,
  Check,
  Sprout,
};

const getIcon = (iconName: string): LucideIcon => {
  return iconMap[iconName] || Leaf;
};

const FeaturesSection = () => {
  const { data: sectionContent, isLoading } = usePageSectionContent('home', 'features');

  // Parse content dari database atau gunakan default
  const features = sectionContent?.content?.items || defaultFeatures;

  if (isLoading) {
    return (
      <section className="py-6 md:py-10 relative z-20">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-lg sm:rounded-2xl p-3 sm:p-4 md:p-6 shadow-sm sm:shadow-lg border border-border">
                <Skeleton className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-lg sm:rounded-xl mb-2 sm:mb-3 md:mb-4" />
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 md:py-10 relative z-20">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
          {features.map((feature: any, index: number) => {
            const IconComponent = getIcon(feature.icon);
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ scale: 1.03, y: -4 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.1,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
                className={`bg-card rounded-lg sm:rounded-2xl p-3 sm:p-4 md:p-6 shadow-sm sm:shadow-lg border border-border md:hover:shadow-xl md:hover:border-primary/30 transition-all cursor-pointer group ${index === features.length - 1 && features.length % 2 !== 0 ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 md:mb-4 group-hover:scale-110 transition-transform duration-300">
                  <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary" />
                </div>
                <h3 className="font-serif font-semibold text-sm sm:text-sm md:text-lg mb-1 sm:mb-2 text-card-foreground leading-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-[10px] sm:text-xs md:text-sm leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
