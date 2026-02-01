import { useDeviceType } from '@/hooks/useDeviceType';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';

interface PublicLayoutProps {
  children: React.ReactNode;
}

/**
 * PublicLayout - Wrapper for public pages
 * Handles sidebar-aware content padding on tablet devices
 * Dynamically adjusts based on sidebar collapsed/expanded state
 */
const PublicLayout = ({ children }: PublicLayoutProps) => {
  const { isTablet } = useDeviceType();
  const { isCollapsed } = useSidebarContext();

  return (
    <div 
      className={cn(
        'min-h-screen',
        // Only apply sidebar padding on tablet
        isTablet && 'sidebar-aware-content',
        // Add expanded class when sidebar is expanded
        isTablet && !isCollapsed && 'sidebar-expanded'
      )}
    >
      {children}
    </div>
  );
};

export default PublicLayout;
