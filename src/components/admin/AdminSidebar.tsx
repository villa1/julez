import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Leaf,
  FolderTree,
  X,
  Layout,
  FileText,
  Sparkles,
  Globe,
  BarChart3,
  Settings,
  Users,
  Briefcase,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Dashboard - Overview
const dashboardItem = { 
  icon: LayoutDashboard, 
  label: 'Dashboard', 
  path: '/admin',
  description: 'Ringkasan & statistik'
};

// Product Management - static items
const productMenuItems = [
  { icon: Leaf, label: 'Semua Tanaman', path: '/admin/plants', description: 'Kelola data tanaman' },
  { icon: FolderTree, label: 'Kelola Kategori', path: '/admin/categories', description: 'Kategori & subkategori' },
];

// Article Management
const articleMenuItems = [
  { icon: Briefcase, label: 'Portfolio', path: '/admin/articles?category=portfolio', description: 'Logistik, B2B, Fasilitas' },
  { icon: BookOpen, label: 'Knowledge', path: '/admin/articles?category=knowledge', description: 'Perawatan, Bisnis, FAQ' },
];

// Page Settings - per-page content
const pageSettingsItems = [
  { icon: Layout, label: 'Hero Sections', path: '/admin/hero-sections', description: 'Banner halaman' },
  { icon: FileText, label: 'Konten Halaman', path: '/admin/page-content', description: 'Section dinamis' },
  { icon: Sparkles, label: 'Editor Konten', path: '/admin/content-editor', description: 'Visual editor' },
  { icon: FileText, label: 'Halaman Wajib', path: '/admin/mandatory-pages', description: 'Kebijakan & legal' },
];

// Global Settings - site-wide
const globalSettingsItems = [
  { icon: Globe, label: 'Pengaturan Website', path: '/admin/site-settings', description: 'Logo, kontak, sosmed' },
];

// Statistics
const statisticsItems = [
  { icon: BarChart3, label: 'Statistik', path: '/admin/statistics', description: 'Data & analitik' },
];

// User Management
const userMenuItems = [
  { icon: Users, label: 'Customers', path: '/admin/customers', description: 'Pelanggan terdaftar' },
  { icon: Settings, label: 'Pengaturan Akun', path: '/admin/settings', description: 'Profil & preferensi' },
];

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  description?: string;
}

interface MenuSectionProps {
  title: string;
  items: MenuItem[];
  currentPath: string;
  currentSearch: string;
  onClose?: () => void;
  color?: string;
}

const MenuSection = ({ title, items, currentPath, currentSearch, onClose, color = 'text-primary' }: MenuSectionProps) => (
  <div className="space-y-1">
    <p className={cn("px-4 text-xs font-semibold uppercase tracking-wider", color)}>
      {title}
    </p>
    {items.map((item) => {
      // Parse item path to separate pathname and search params
      const [itemPathname, itemSearch] = item.path.split('?');
      
      // Check if active: match pathname and optionally search params
      const isActive = itemSearch 
        ? (currentPath === itemPathname && currentSearch.includes(itemSearch))
        : (currentPath === item.path || (item.path !== '/admin' && currentPath.startsWith(item.path)));
      
      return (
        <Link
          key={item.path}
          to={item.path}
          onClick={onClose}
          className={cn(
            'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
            isActive
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
          )}
        >
          <item.icon className="w-5 h-5 flex-shrink-0" />
          <span>{item.label}</span>
        </Link>
      );
    })}
  </div>
);

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const AdminSidebar = ({ isOpen = false, onClose }: AdminSidebarProps) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const currentSearch = location.search;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-72 bg-card border-r border-border transition-transform duration-300 ease-in-out shadow-lg",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0 lg:z-40 lg:shadow-none"
        )}
      >
        {/* Header with Logo and Close button */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-serif font-semibold text-foreground">Sikas Admin</h1>
              <p className="text-xs text-muted-foreground">Management Panel</p>
            </div>
          </div>
          
          {/* Close button - only visible on mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden hover:bg-muted"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-4rem)] pb-24">
          {/* Dashboard - Single Item */}
          <div className="space-y-1">
            <Link
              to={dashboardItem.path}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                currentPath === dashboardItem.path
                  ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md'
                  : 'text-foreground hover:bg-muted/80 border border-border/50'
              )}
            >
              <div className={cn(
                "w-9 h-9 rounded-lg flex items-center justify-center",
                currentPath === dashboardItem.path 
                  ? "bg-primary-foreground/20" 
                  : "bg-primary/10"
              )}>
                <dashboardItem.icon className={cn(
                  "w-5 h-5",
                  currentPath === dashboardItem.path ? "text-primary-foreground" : "text-primary"
                )} />
              </div>
              <div>
                <span className="block">{dashboardItem.label}</span>
                <span className={cn(
                  "text-xs",
                  currentPath === dashboardItem.path ? "text-primary-foreground/80" : "text-muted-foreground"
                )}>
                  {dashboardItem.description}
                </span>
              </div>
            </Link>
          </div>

          <div className="h-px bg-border" />

          {/* Product Management */}
          <MenuSection 
            title="Manajemen Produk" 
            items={productMenuItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-emerald-600"
          />

          {/* Article Management */}
          <MenuSection 
            title="Manajemen Artikel" 
            items={articleMenuItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-indigo-600"
          />

          {/* Page Settings */}
          <MenuSection 
            title="Pengaturan Halaman" 
            items={pageSettingsItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-blue-600"
          />

          {/* Global Settings */}
          <MenuSection 
            title="Pengaturan Global" 
            items={globalSettingsItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-amber-600"
          />

          {/* Statistics */}
          <MenuSection 
            title="Statistik & Data" 
            items={statisticsItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-violet-600"
          />

          {/* User Management */}
          <MenuSection 
            title="Pengguna" 
            items={userMenuItems} 
            currentPath={currentPath}
            currentSearch={currentSearch}
            onClose={onClose}
            color="text-rose-600"
          />
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;
