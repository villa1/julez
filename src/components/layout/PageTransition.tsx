import { motion } from "framer-motion";
import { ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
  variant?: "fade" | "slideUp" | "slideLeft" | "scale" | "fadeSlide";
  duration?: number;
  delay?: number;
}

/**
 * PageTransition Component
 * 
 * Wraps page content with smooth animated transitions.
 * Use this component at the top level of each page for consistent
 * entry/exit animations across the application.
 * 
 * Variants:
 * - fade: Simple opacity fade
 * - slideUp: Fade with upward slide motion
 * - slideLeft: Fade with left slide (good for forward navigation)
 * - scale: Subtle scale with fade
 * - fadeSlide: Combined fade and slide (default, most natural)
 */
const PageTransition = ({
  children,
  className = "",
  variant = "fadeSlide",
  duration = 0.4,
  delay = 0,
}: PageTransitionProps) => {
  // Animation variants for different transition styles
  const variants = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    },
    slideUp: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -10 },
    },
    slideLeft: {
      initial: { opacity: 0, x: 30 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -20 },
    },
    scale: {
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.98 },
    },
    fadeSlide: {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
    },
  };

  const selectedVariant = variants[variant];

  return (
    <motion.div
      initial={selectedVariant.initial}
      animate={selectedVariant.animate}
      exit={selectedVariant.exit}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smooth feel
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
