import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  homeHref?: string;
  homeLabel?: string;
  className?: string;
  variant?: "default" | "compact" | "admin";
  /** Enable Schema.org structured data for SEO */
  enableSchemaOrg?: boolean;
}

/**
 * Centralized Breadcrumbs Component with Accessibility & SEO Optimization
 * 
 * Features:
 * - Semantic HTML5 (nav, ol, li elements)
 * - ARIA labels for screen readers
 * - Schema.org BreadcrumbList structured data for SEO
 * - Consistent UI across all pages
 * - Multiple variants for different contexts
 * - Responsive design built-in
 */
const Breadcrumbs = ({
  items,
  showHome = true,
  homeHref = "/",
  homeLabel = "Beranda",
  className,
  variant = "default",
  enableSchemaOrg = true,
}: BreadcrumbsProps) => {
  const location = useLocation();
  const { data: siteSettings } = useSiteSettings();
  
  // Get base URL for structured data
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  // Variant-specific styles
  const variantStyles = {
    default: {
      nav: "flex items-center text-sm text-muted-foreground overflow-x-auto scrollbar-hide py-1",
      list: "flex items-center gap-1.5 list-none m-0 p-0",
      listItem: "flex items-center gap-1.5 shrink-0",
      link: "hover:text-foreground transition-colors flex items-center gap-1 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded",
      separator: "w-3.5 h-3.5 shrink-0 text-muted-foreground/50",
      separatorWrapper: "flex items-center",
      current: "text-foreground font-medium truncate max-w-[200px]",
    },
    compact: {
      nav: "flex items-center text-xs text-muted-foreground overflow-x-auto scrollbar-hide",
      list: "flex items-center gap-1 list-none m-0 p-0",
      listItem: "flex items-center gap-1 shrink-0",
      link: "hover:text-foreground transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded",
      separator: "w-3 h-3 shrink-0 text-muted-foreground/40",
      separatorWrapper: "flex items-center",
      current: "text-foreground font-medium truncate max-w-[150px]",
    },
    admin: {
      nav: "flex items-center text-sm text-muted-foreground",
      list: "flex items-center list-none m-0 p-0",
      listItem: "flex items-center shrink-0",
      link: "hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded px-1",
      separator: "mx-2 text-muted-foreground/50",
      separatorWrapper: "",
      current: "text-foreground font-medium",
    },
  };

  const styles = variantStyles[variant];

  // Build full breadcrumb list
  const allItems: BreadcrumbItem[] = showHome
    ? [{ label: homeLabel, href: homeHref, icon: variant === "default" ? <Home className="w-4 h-4" aria-hidden="true" /> : undefined }, ...items]
    : items;

  // Generate Schema.org BreadcrumbList structured data
  const schemaOrgData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": allItems.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      "item": item.href ? `${baseUrl}${item.href}` : undefined,
    })),
  };

  return (
    <>
      {/* Schema.org Structured Data for SEO */}
      {enableSchemaOrg && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgData) }}
        />
      )}

      {/* Semantic Navigation with ARIA */}
      <nav 
        className={cn(styles.nav, className)} 
        aria-label="Breadcrumb navigation"
        role="navigation"
      >
        <ol 
          className={styles.list}
          itemScope 
          itemType="https://schema.org/BreadcrumbList"
        >
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;
            const isActive = item.href === location.pathname;
            const position = index + 1;

            return (
              <li 
                key={index} 
                className={styles.listItem}
                itemScope
                itemProp="itemListElement"
                itemType="https://schema.org/ListItem"
              >
                {/* Separator (not for first item) */}
                {index > 0 && (
                  <span 
                    className={styles.separatorWrapper} 
                    aria-hidden="true"
                    role="presentation"
                  >
                    {variant === "admin" ? (
                      <span className={styles.separator}>/</span>
                    ) : (
                      <ChevronRight className={styles.separator} />
                    )}
                  </span>
                )}

                {/* Breadcrumb Item */}
                {isLast || !item.href ? (
                  // Current page (not a link)
                  <span 
                    className={styles.current} 
                    title={item.label}
                    aria-current="page"
                    itemProp="name"
                  >
                    {item.icon && <span aria-hidden="true">{item.icon}</span>}
                    {item.label}
                  </span>
                ) : (
                  // Navigable link
                  <Link
                    to={item.href}
                    className={cn(styles.link, isActive && "text-foreground")}
                    title={`Navigate to ${item.label}`}
                    itemProp="item"
                    aria-label={`Go to ${item.label}`}
                  >
                    {item.icon && <span aria-hidden="true">{item.icon}</span>}
                    <span 
                      className={variant === "default" && index === 0 ? "hidden sm:inline" : ""}
                      itemProp="name"
                    >
                      {item.label}
                    </span>
                  </Link>
                )}

                {/* Schema.org position metadata */}
                <meta itemProp="position" content={String(position)} />
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

export default Breadcrumbs;

/**
 * Hook to generate breadcrumb items from current path
 * Useful for automatic breadcrumb generation
 */
export const useBreadcrumbsFromPath = () => {
  const location = useLocation();
  
  const pathSegments = location.pathname
    .split('/')
    .filter(segment => segment.length > 0);
  
  const items: BreadcrumbItem[] = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
    
    return { label, href };
  });
  
  return items;
};

/**
 * Predefined breadcrumb configurations for common pages
 */
export const breadcrumbConfigs = {
  admin: {
    dashboard: [{ label: "Admin", href: "/admin" }, { label: "Dashboard" }],
    plants: [{ label: "Admin", href: "/admin" }, { label: "Tanaman" }],
    articles: [{ label: "Admin", href: "/admin" }, { label: "Artikel" }],
    settings: [{ label: "Admin", href: "/admin" }, { label: "Pengaturan Situs" }],
    categories: [{ label: "Admin", href: "/admin" }, { label: "Kategori" }],
    varieties: [{ label: "Admin", href: "/admin" }, { label: "Varietas" }],
    species: [{ label: "Admin", href: "/admin" }, { label: "Spesies" }],
    customers: [{ label: "Admin", href: "/admin" }, { label: "Pelanggan" }],
    heroSections: [{ label: "Admin", href: "/admin" }, { label: "Hero Sections" }],
  },
  public: {
    products: [{ label: "Produk" }],
    portfolio: [{ label: "Portofolio" }],
    knowledge: [{ label: "Pengetahuan" }],
  },
} as const;
