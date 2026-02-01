import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  ShoppingBag, 
  Briefcase, 
  BookOpen, 
  User,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Phone,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDeviceType } from '@/hooks/useDeviceType';
import { useWebShare } from '@/hooks/useWebShare';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { label: 'Beranda', href: '/', icon: Home },
  { label: 'Produk', href: '/produk', icon: ShoppingBag },
  { label: 'Portofolio', href: '/portofolio', icon: Briefcase },
  { label: 'Knowledge', href: '/knowledge', icon: BookOpen },
  { label: 'Profile', href: '/profile', icon: User },
];

const MainSidebar = () => {
  const location = useLocation();
  const { isTablet } = useDeviceType();
  const { share } = useWebShare();
  const { isCollapsed, setIsCollapsed, toggle } = useSidebarContext();
  const sidebarRef = useRef<HTMLElement>(null);

  // Hide on mobile phones and admin pages
  const isAdminPage = location.pathname.startsWith('/admin');
  
  // Auto-collapse behavior based on device - must be before conditional return
  useEffect(() => {
    // Always start collapsed on tablet
    setIsCollapsed(true);
  }, [isTablet, setIsCollapsed]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        !isCollapsed && 
        sidebarRef.current && 
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setIsCollapsed(true);
      }
    };

    if (!isCollapsed) {
      // Add small delay to avoid triggering on the click that expanded
      const timeoutId = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('click', handleClickOutside);
      };
    }
  }, [isCollapsed, setIsCollapsed]);

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  // Only render on tablet (not mobile phones, not desktop, not admin pages)
  if (!isTablet || isAdminPage) return null;

  const handleShare = async () => {
    await share({
      title: 'Indo Cipanas Flora - Premium Plant Supplier',
      text: 'Temukan koleksi tanaman hias premium dari Cipanas',
      url: window.location.href,
    });
  };

  const handleWhatsApp = () => {
    const phoneNumber = '6281234567890';
    const message = 'Halo, saya tertarik dengan produk tanaman Anda. Mohon informasi lebih lanjut.';
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <>
      {/* Overlay for visual feedback when expanded */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            key="sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[29] bg-black/20 backdrop-blur-[1px] pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

    <motion.aside
      ref={sidebarRef}
      initial={false}
      animate={{ width: isCollapsed ? 56 : 224 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'fixed left-0 top-0 z-30 h-screen',
        'bg-secondary/80 backdrop-blur-sm border-r border-border',
        'flex flex-col',
        'pt-24' // Account for header
      )}
    >
      {/* Toggle Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            className={cn(
              'absolute -right-3 top-28 z-50',
              'w-6 h-6 rounded-full',
              'bg-card border border-border shadow-sm',
              'hover:bg-accent'
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="w-3 h-3" />
            ) : (
              <ChevronLeft className="w-3 h-3" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          {isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
        </TooltipContent>
      </Tooltip>

      {/* Logo - Compact when collapsed, full when expanded */}
      <div className={cn(
        'border-b border-border',
        isCollapsed ? 'px-2 pb-3 flex justify-center' : 'px-4 pb-4'
      )}>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Leaf className="w-4 h-4 text-primary-foreground" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <span className="font-serif font-semibold text-sm text-foreground block truncate">
                  Indo Cipanas Flora
                </span>
                <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
                  Premium Plants
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <li key={item.href}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      to={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-lg transition-all',
                        'h-10',
                        isCollapsed ? 'justify-center px-2' : 'px-3',
                        active
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      )}
                    >
                      <Icon className={cn('w-5 h-5 flex-shrink-0', active && 'scale-110')} />
                      <AnimatePresence>
                        {!isCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            className={cn(
                              'text-sm font-medium whitespace-nowrap overflow-hidden',
                              active && 'font-semibold'
                            )}
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right">
                      {item.label}
                    </TooltipContent>
                  )}
                </Tooltip>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Actions */}
      <div className={cn('p-2 border-t border-border space-y-1', isCollapsed && 'px-1')}>
        {/* Share Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              onClick={handleShare}
              className={cn(
                'w-full h-10 justify-start gap-3',
                isCollapsed && 'justify-center px-0'
              )}
            >
              <Share2 className="w-5 h-5 flex-shrink-0 text-muted-foreground" />
              {!isCollapsed && (
                <span className="text-sm font-medium text-muted-foreground">Bagikan</span>
              )}
            </Button>
          </TooltipTrigger>
          {isCollapsed && (
            <TooltipContent side="right">Bagikan halaman ini</TooltipContent>
          )}
        </Tooltip>

        {/* WhatsApp Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              onClick={handleWhatsApp}
              className={cn(
                'w-full h-10 justify-start gap-3',
                isCollapsed && 'justify-center px-0',
                'text-green-600 hover:text-green-700 hover:bg-green-50'
              )}
            >
              <Phone className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-medium">WhatsApp</span>
              )}
            </Button>
          </TooltipTrigger>
          {isCollapsed && (
            <TooltipContent side="right">Hubungi via WhatsApp</TooltipContent>
          )}
        </Tooltip>
      </div>
    </motion.aside>
    </>
  );
};

export default MainSidebar;
