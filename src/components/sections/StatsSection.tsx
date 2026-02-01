import { motion } from "framer-motion";
import { usePageSectionContent } from "@/hooks/useDynamicContent";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Users, Leaf, Award } from "lucide-react";

// Default stats sebagai fallback
const defaultStats = [
  { value: "500+", label: "Proyek Selesai", icon: "TrendingUp" },
  { value: "10ha+", label: "Luas Nursery", icon: "Leaf" },
  { value: "14+", label: "Tahun Pengalaman", icon: "Award" },
  { value: "24/7", label: "Support", icon: "Users" },
];

const iconMap: Record<string, React.ElementType> = {
  TrendingUp,
  Users,
  Leaf,
  Award,
};

const StatsSection = () => {
  const { data: sectionContent, isLoading } = usePageSectionContent('home', 'stats');

  // Parse content dari database atau gunakan default
  const stats = sectionContent?.content?.items || defaultStats;
  const title = sectionContent?.title || "Partner Terpercaya Sejak 2010";

  if (isLoading) {
    return (
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <Skeleton className="h-8 w-64 mx-auto" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="text-center p-6 rounded-xl bg-card border border-border">
                <Skeleton className="h-12 w-12 mx-auto mb-4 rounded-full" />
                <Skeleton className="h-8 w-20 mx-auto mb-2" />
                <Skeleton className="h-4 w-24 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-20 relative overflow-hidden">
      {/* Background with gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/50 to-accent/30" />
      
      {/* Decorative leaf pattern */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23166534' fill-opacity='1'%3E%3Cpath d='M20 20c0 0 8-12 20-12s20 12 20 12s-8 12-20 12s-20-12-20-12z'/%3E%3Cpath d='M40 8c0 0 0 24 0 24' stroke='%23166534' stroke-width='1' fill='none'/%3E%3C/g%3E%3C/svg%3E")`,
      }} />

      {/* Decorative corner leaves - Top Left */}
      <div className="absolute -top-2 -left-2 md:-top-4 md:-left-4 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 opacity-[0.08] md:opacity-10">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path d="M10 90 Q10 50 50 50 Q50 10 90 10 Q50 10 50 50 Q10 50 10 90" fill="currentColor" />
          <path d="M15 85 Q15 55 45 55 Q45 25 75 25" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.5" />
        </svg>
      </div>
      
      {/* Decorative corner leaves - Top Right */}
      <div className="absolute -top-2 -right-2 md:-top-4 md:-right-4 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 opacity-[0.08] md:opacity-10 rotate-90">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path d="M10 90 Q10 50 50 50 Q50 10 90 10 Q50 10 50 50 Q10 50 10 90" fill="currentColor" />
          <path d="M15 85 Q15 55 45 55 Q45 25 75 25" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.5" />
        </svg>
      </div>
      
      {/* Decorative corner leaves - Bottom Left */}
      <div className="absolute -bottom-2 -left-2 md:-bottom-4 md:-left-4 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 opacity-[0.08] md:opacity-10 -rotate-90">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path d="M10 90 Q10 50 50 50 Q50 10 90 10 Q50 10 50 50 Q10 50 10 90" fill="currentColor" />
          <path d="M15 85 Q15 55 45 55 Q45 25 75 25" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.5" />
        </svg>
      </div>
      
      {/* Decorative corner leaves - Bottom Right */}
      <div className="absolute -bottom-2 -right-2 md:-bottom-4 md:-right-4 w-16 h-16 md:w-28 md:h-28 lg:w-36 lg:h-36 opacity-[0.08] md:opacity-10 rotate-180">
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary">
          <path d="M10 90 Q10 50 50 50 Q50 10 90 10 Q50 10 50 50 Q10 50 10 90" fill="currentColor" />
          <path d="M15 85 Q15 55 45 55 Q45 25 75 25" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.5" />
        </svg>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 mb-4 text-xs font-medium tracking-wider uppercase bg-primary/10 text-primary rounded-full border border-primary/20">
            Pencapaian Kami
          </span>
          <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground">
            {title}
          </h2>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat: any, index: number) => {
            const IconComponent = iconMap[stat.icon] || TrendingUp;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group relative"
              >
                <div className="relative p-6 md:p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border shadow-sm hover:shadow-lg hover:bg-card transition-all duration-300">
                  {/* Icon */}
                  <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  
                  {/* Value */}
                  <p className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-1">
                    {stat.value}
                  </p>
                  
                  {/* Label */}
                  <p className="text-sm text-muted-foreground font-medium">
                    {stat.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
