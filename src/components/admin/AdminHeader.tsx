import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, User, Bell, Menu, Leaf, Settings, BarChart3, Globe, Upload } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Breadcrumbs from '@/components/Breadcrumbs';
import { UploadQueueTrigger } from '@/components/upload-queue';

interface AdminHeaderProps {
  onMenuClick?: () => void;
}

const AdminHeader = ({ onMenuClick }: AdminHeaderProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Berhasil keluar');
    navigate('/admin/login');
  };

  const userInitials = user?.email?.slice(0, 2).toUpperCase() || 'AD';

  // Get current page title
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/admin') return 'Dashboard';
    if (path === '/admin/plants') return 'Tanaman';
    if (path === '/admin/varieties') return 'Varieties';
    if (path === '/admin/species') return 'Species';
    if (path === '/admin/customers') return 'Customers';
    if (path === '/admin/hero-sections') return 'Hero Sections';
    if (path === '/admin/page-content') return 'Konten Halaman';
    if (path === '/admin/content-editor') return 'Editor Konten';
    if (path === '/admin/site-settings') return 'Pengaturan Website';
    if (path === '/admin/statistics') return 'Statistik';
    if (path === '/admin/settings') return 'Pengaturan';
    return 'Admin';
  };

  // Quick access items for dropdown
  const quickAccessItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/admin' },
    { icon: Leaf, label: 'Tanaman', path: '/admin/plants' },
    { icon: Globe, label: 'Site Settings', path: '/admin/site-settings' },
    { icon: Settings, label: 'Pengaturan', path: '/admin/settings' },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 lg:h-16 bg-card/95 backdrop-blur-md border-b border-border flex items-center justify-between px-3 lg:px-6">
      {/* Left side - Menu button and title */}
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden h-9 w-9 hover:bg-muted"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Mobile Logo/Brand */}
        <Link to="/admin" className="flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Leaf className="w-4 h-4 text-primary-foreground" />
          </div>
        </Link>

        {/* Page title - visible on mobile */}
        <div className="hidden sm:block lg:hidden">
          <h1 className="text-sm font-medium text-foreground">{getPageTitle()}</h1>
        </div>
      </div>

      {/* Center - Breadcrumb on desktop */}
      <div className="hidden lg:flex items-center flex-1 px-4">
        <Breadcrumbs
          items={location.pathname !== '/admin' ? [{ label: getPageTitle() }] : []}
          showHome={true}
          homeHref="/admin"
          homeLabel="Admin"
          variant="admin"
        />
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Quick Access Dropdown - Mobile only */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-popover">
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Akses Cepat
            </DropdownMenuLabel>
            {quickAccessItems.map((item) => (
              <DropdownMenuItem 
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  location.pathname === item.path && "bg-muted"
                )}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Upload Queue Trigger */}
        <UploadQueueTrigger variant="minimal" />

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
        </Button>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2 h-9">
              <Avatar className="w-7 h-7 lg:w-8 lg:h-8">
                <AvatarFallback className="bg-primary/10 text-primary text-xs lg:text-sm font-medium">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden md:block text-sm font-medium text-foreground max-w-[120px] truncate">
                {user?.email?.split('@')[0]}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-popover">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.email?.split('@')[0]}</p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/admin/settings')}>
              <User className="w-4 h-4 mr-2" />
              Profil & Pengaturan
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/')} className="lg:hidden">
              <Globe className="w-4 h-4 mr-2" />
              Lihat Website
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
              <LogOut className="w-4 h-4 mr-2" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default AdminHeader;
