import { useState } from "react";
import { MessageSquare, ClipboardList, Truck, CheckCircle2, X } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: MessageSquare,
    title: "Consultation",
    description: "Discuss your project needs with our expert team. We'll understand your vision, space requirements, and budget to recommend the perfect plants for your project.",
    step: "01",
  },
  {
    icon: ClipboardList,
    title: "Product Selection",
    description: "Choose from our complete catalog with personal curation. Our experts will help you select the right varieties, sizes, and quantities for your specific needs.",
    step: "02",
  },
  {
    icon: Truck,
    title: "Delivery",
    description: "Specialized plant fleet with professional handling. Our climate-controlled vehicles ensure your plants arrive in perfect condition, anywhere in the region.",
    step: "03",
  },
  {
    icon: CheckCircle2,
    title: "Handover",
    description: "Quality check directly at your project location. We inspect every plant upon delivery and provide care instructions to ensure long-term success.",
    step: "04",
  },
];

interface ProcessCardProps {
  step: typeof steps[0];
  index: number;
  onTap?: () => void;
}

const ProcessCard = ({ step, index, onTap }: ProcessCardProps) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.03, y: -4 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{
        duration: 0.4,
        delay: index * 0.12,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="group relative h-full cursor-pointer"
      onClick={onTap}
    >
      {/* Connector Line - only on lg screens */}
      {index < steps.length - 1 && (
        <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-px bg-gradient-to-r from-border to-transparent" />
      )}

      {/* Card */}
      <div
        className={cn(
          "relative bg-background/80 backdrop-blur-sm rounded-lg md:rounded-2xl p-3 md:p-6 border shadow-sm transition-all duration-300 h-full",
          "border-border/50 md:hover:shadow-xl md:hover:border-primary/30 active:scale-[0.98]"
        )}
      >
        {/* Step Number */}
        <span className="absolute -top-1.5 -right-0.5 md:-top-3 md:-right-2 text-2xl md:text-5xl font-bold text-primary/10 font-serif select-none">
          {step.step}
        </span>

        {/* Icon */}
        <div className="w-9 h-9 md:w-14 md:h-14 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg md:rounded-xl flex items-center justify-center mb-2 md:mb-4 group-hover:scale-110 transition-transform duration-300">
          <step.icon className="w-4 h-4 md:w-6 md:h-6 text-primary" />
        </div>

        {/* Content */}
        <h3 className="font-serif font-semibold text-sm md:text-lg text-foreground leading-tight mb-1 md:mb-2">
          {step.title}
        </h3>
        {/* Desktop Description */}
        <p className="hidden md:block text-sm text-muted-foreground leading-relaxed">
          {step.description}
        </p>
        {/* Mobile hint */}
        <p className="md:hidden text-[10px] text-muted-foreground/60">
          Tap for details
        </p>
      </div>
    </motion.article>
  );
};

const ProcessSection = () => {
  const [selectedStep, setSelectedStep] = useState<typeof steps[0] | null>(null);
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-100px" });
  const isMobile = useIsMobile();

  const handleCardTap = (step: typeof steps[0]) => {
    if (isMobile) {
      setSelectedStep(step);
    }
  };

  return (
    <section className="relative py-10 md:py-16 overflow-hidden">
      {/* Gradient Background with smooth transition */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/20 via-primary/5 to-muted/20" />

      {/* Subtle pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <div className="container mx-auto px-3 md:px-4 relative z-10">
        {/* Header */}
        <motion.header
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-8 md:mb-16"
        >
          <span className="inline-block text-xs font-medium text-primary tracking-widest uppercase mb-2 md:mb-3">
            Our Process
          </span>
          <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground mb-2 md:mb-4">
            Working with Oeasis
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Four simple steps to your dream green space
          </p>
        </motion.header>

        {/* Mobile Grid */}
        <div className="md:hidden grid grid-cols-2 gap-2.5">
          {steps.map((step, index) => (
            <ProcessCard
              key={step.title}
              step={step}
              index={index}
              onTap={() => handleCardTap(step)}
            />
          ))}
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <ProcessCard
              key={step.title}
              step={step}
              index={index}
            />
          ))}
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      <Drawer open={!!selectedStep} onOpenChange={(open) => !open && setSelectedStep(null)}>
        <DrawerContent className="max-h-[60vh]">
          <DrawerHeader className="pb-4">
            <div className="flex items-center gap-3">
              {selectedStep && (
                <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl flex items-center justify-center">
                  <selectedStep.icon className="w-6 h-6 text-primary" />
                </div>
              )}
              <div className="flex-1 text-left">
                <DrawerTitle className="font-serif text-lg">
                  {selectedStep?.title}
                </DrawerTitle>
                <span className="text-xs text-muted-foreground">
                  Step {selectedStep?.step}
                </span>
              </div>
              <DrawerClose asChild>
                <button className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </DrawerClose>
            </div>
          </DrawerHeader>
          <DrawerDescription className="px-4 pb-8 text-muted-foreground leading-relaxed">
            {selectedStep?.description}
          </DrawerDescription>
        </DrawerContent>
      </Drawer>
    </section>
  );
};

export default ProcessSection;
