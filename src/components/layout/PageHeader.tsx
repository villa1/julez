import { ReactNode } from "react";
import { motion } from "framer-motion";
import Breadcrumbs, { BreadcrumbItem } from "@/components/Breadcrumbs";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  /** Page title - main heading */
  title: string;
  /** Optional subtitle or description */
  subtitle?: string;
  /** Breadcrumb navigation items */
  breadcrumbs?: BreadcrumbItem[];
  /** Show home link in breadcrumbs */
  showHomeBreadcrumb?: boolean;
  /** Custom home href for breadcrumbs */
  homeHref?: string;
  /** Custom home label for breadcrumbs */
  homeLabel?: string;
  /** Action buttons or menus to display on the right */
  actions?: ReactNode;
  /** Additional content below the header */
  children?: ReactNode;
  /** Custom className for the container */
  className?: string;
  /** Header size variant */
  size?: "default" | "compact" | "large";
  /** Whether to animate the header on mount */
  animated?: boolean;
  /** Sticky header behavior */
  sticky?: boolean;
  /** Center-align the content */
  centered?: boolean;
}

/**
 * PageHeader Component
 * 
 * A reusable, flexible header component that combines:
 * - Breadcrumb navigation
 * - Page title and optional subtitle
 * - Action buttons or menus
 * - Customizable layout and animations
 * 
 * Benefits:
 * - Consistent header design across all pages
 * - Easy to maintain and update
 * - Accessible with proper heading hierarchy
 * - Flexible for various page contexts
 */
const PageHeader = ({
  title,
  subtitle,
  breadcrumbs = [],
  showHomeBreadcrumb = true,
  homeHref = "/",
  homeLabel = "Home",
  actions,
  children,
  className,
  size = "default",
  animated = true,
  sticky = false,
  centered = false,
}: PageHeaderProps) => {
  // Size-specific styles
  const sizeStyles = {
    compact: {
      container: "py-3 sm:py-4",
      title: "text-xl sm:text-2xl",
      subtitle: "text-sm",
    },
    default: {
      container: "py-4 sm:py-6",
      title: "text-2xl sm:text-3xl",
      subtitle: "text-sm sm:text-base",
    },
    large: {
      container: "py-6 sm:py-10",
      title: "text-3xl sm:text-4xl lg:text-5xl",
      subtitle: "text-base sm:text-lg",
    },
  };

  const styles = sizeStyles[size];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  const Wrapper = animated ? motion.header : "header";
  const TitleWrapper = animated ? motion.div : "div";
  const BreadcrumbWrapper = animated ? motion.div : "div";
  const ActionsWrapper = animated ? motion.div : "div";

  const wrapperProps = animated
    ? {
        variants: containerVariants,
        initial: "hidden",
        animate: "visible",
      }
    : {};

  const itemProps = animated ? { variants: itemVariants } : {};

  return (
    <Wrapper
      className={cn(
        styles.container,
        sticky && "sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-border",
        className
      )}
      {...(wrapperProps as any)}
    >
      <div className={cn("container mx-auto px-4", centered && "text-center")}>
        {/* Breadcrumbs */}
        {breadcrumbs.length > 0 && (
          <BreadcrumbWrapper {...(itemProps as any)} className="mb-3">
            <Breadcrumbs
              items={breadcrumbs}
              showHome={showHomeBreadcrumb}
              homeHref={homeHref}
              homeLabel={homeLabel}
            />
          </BreadcrumbWrapper>
        )}

        {/* Title Row - Title + Actions */}
        <div
          className={cn(
            "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
            centered && "sm:flex-col sm:items-center"
          )}
        >
          {/* Title and Subtitle */}
          <TitleWrapper {...(itemProps as any)} className="flex-1 min-w-0">
            <h1
              className={cn(
                "font-serif font-bold text-foreground tracking-tight leading-tight",
                styles.title
              )}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className={cn(
                  "text-muted-foreground mt-1.5",
                  styles.subtitle
                )}
              >
                {subtitle}
              </p>
            )}
          </TitleWrapper>

          {/* Actions */}
          {actions && (
            <ActionsWrapper
              {...(itemProps as any)}
              className={cn(
                "flex items-center gap-2 shrink-0",
                centered && "justify-center"
              )}
            >
              {actions}
            </ActionsWrapper>
          )}
        </div>

        {/* Additional Content */}
        {children && (
          <TitleWrapper {...(itemProps as any)} className="mt-4">
            {children}
          </TitleWrapper>
        )}
      </div>
    </Wrapper>
  );
};

export default PageHeader;
