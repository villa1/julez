import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Leaf, 
  Globe, 
  BarChart3, 
  MoreHorizontal,
  Users,
  Layout,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobilePhone } from '@/hooks/use-mobile-phone';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Primary nav items (always visible)
const primaryNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Tanaman', href: '/admin/plants', icon: Leaf },
  { label: 'Website', href: '/admin/site-settings', icon: Globe },
  { label: 'Statistik', href: '/admin/statistics', icon: BarChart3 },
];

// More menu items
const moreNavItems: NavItem[] = [
  { label: 'Hero Sections', href: '/admin/hero-sections', icon: Layout },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Pengaturan', href: '/admin/settings', icon: Settings },
];

const AdminBottomNav = () => {
  const isMobilePhone = useIsMobilePhone();
  const location = useLocation();

  // Only show on mobile and on admin pages
  const isAdminPage = location.pathname.startsWith('/admin');
  
  if (!isMobilePhone || !isAdminPage) return null;

  const isActive = (href: string) => {
    if (href === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(href);
  };

  const isMoreActive = moreNavItems.some(item => isActive(item.href));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
        }}
        className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
      >
        <nav
          className="bg-card/95 backdrop-blur-md border-t border-border shadow-lg safe-area-bottom"
          aria-label="Admin mobile navigation"
        >
          <div className="flex items-stretch h-14 w-full">
            {/* Primary Nav Items */}
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative",
                    active
                      ? "text-primary"
                      : "text-muted-foreground active:text-foreground"
                  )}
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="flex flex-col items-center"
                  >
                    <Icon className={cn("w-5 h-5", active && "scale-110")} />
                    <span className={cn(
                      "text-[10px] mt-0.5",
                      active ? "font-semibold" : "font-medium"
                    )}>
                      {item.label}
                    </span>
                  </motion.div>
                  
                  {/* Active indicator */}
                  {active && (
                    <motion.span
                      layoutId="adminNavIndicator"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}

            {/* More Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative",
                    isMoreActive
                      ? "text-primary"
                      : "text-muted-foreground active:text-foreground"
                  )}
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="flex flex-col items-center"
                  >
                    <MoreHorizontal className={cn("w-5 h-5", isMoreActive && "scale-110")} />
                    <span className={cn(
                      "text-[10px] mt-0.5",
                      isMoreActive ? "font-semibold" : "font-medium"
                    )}>
                      Lainnya
                    </span>
                  </motion.div>
                  
                  {isMoreActive && (
                    <motion.span
                      layoutId="adminNavIndicator"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                side="top"
                sideOffset={8}
                className="w-48 bg-popover mb-2"
              >
                {moreNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  
                  return (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        to={item.href}
                        className={cn(
                          "flex items-center gap-2 w-full",
                          active && "bg-muted text-primary"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </motion.div>
    </AnimatePresence>
  );
};

export default AdminBottomNav;
