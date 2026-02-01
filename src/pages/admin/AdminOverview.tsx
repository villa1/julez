import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { 
  Leaf, 
  Users, 
  FolderTree, 
  TrendingUp, 
  Tags,
  Layout,
  FileText,
  Globe,
  ArrowRight,
  Activity,
  Clock,
  BarChart3,
  Settings,
  Sparkles,
  Package
} from 'lucide-react';

interface DashboardStats {
  totalPlants: number;
  totalVarieties: number;
  totalSpecies: number;
  totalCustomers: number;
}

interface RecentActivity {
  id: string;
  type: 'plant' | 'variety' | 'species' | 'customer';
  name: string;
  action: string;
  time: string;
}

const AdminOverview = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPlants: 0,
    totalVarieties: 0,
    totalSpecies: 0,
    totalCustomers: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plantsResult, varietiesResult, speciesResult, customersResult] = await Promise.all([
          supabase.from('plants' as any).select('*', { count: 'exact', head: true }),
          supabase.from('varieties' as any).select('*', { count: 'exact', head: true }),
          supabase.from('species' as any).select('*', { count: 'exact', head: true }),
          supabase.from('customer_profiles' as any).select('*', { count: 'exact', head: true }),
        ]);

        setStats({
          totalPlants: plantsResult.count || 0,
          totalVarieties: varietiesResult.count || 0,
          totalSpecies: speciesResult.count || 0,
          totalCustomers: customersResult.count || 0,
        });

        const { data: recentPlants } = await (supabase
          .from('plants' as any)
          .select('id, name, created_at')
          .order('created_at', { ascending: false })
          .limit(5) as any);

        if (recentPlants) {
          setRecentActivity(
            recentPlants.map((plant: any) => ({
              id: plant.id,
              type: 'plant' as const,
              name: plant.name,
              action: 'ditambahkan',
              time: new Date(plant.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              }),
            }))
          );
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: 'Total Tanaman',
      value: stats.totalPlants,
      icon: Leaf,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-500/10',
      link: '/admin/plants',
    },
    {
      title: 'Varieties',
      value: stats.totalVarieties,
      icon: FolderTree,
      color: 'text-blue-600',
      bgColor: 'bg-blue-500/10',
      link: '/admin/varieties',
    },
    {
      title: 'Species',
      value: stats.totalSpecies,
      icon: Tags,
      color: 'text-amber-600',
      bgColor: 'bg-amber-500/10',
      link: '/admin/species',
    },
    {
      title: 'Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'text-rose-600',
      bgColor: 'bg-rose-500/10',
      link: '/admin/customers',
    },
  ];

  // Organized by sections matching sidebar
  const managementSections = [
    {
      title: 'Manajemen Produk',
      description: 'Kelola katalog tanaman Anda',
      color: 'text-emerald-600',
      bgColor: 'from-emerald-500/10 to-emerald-500/5',
      borderColor: 'border-emerald-200',
      items: [
        { title: 'Tanaman', description: 'Data tanaman', icon: Leaf, link: '/admin/plants' },
        { title: 'Varieties', description: 'Kategori varietas', icon: FolderTree, link: '/admin/varieties' },
        { title: 'Species', description: 'Jenis spesies', icon: Tags, link: '/admin/species' },
      ]
    },
    {
      title: 'Pengaturan Halaman',
      description: 'Konten setiap halaman',
      color: 'text-blue-600',
      bgColor: 'from-blue-500/10 to-blue-500/5',
      borderColor: 'border-blue-200',
      items: [
        { title: 'Hero Sections', description: 'Banner halaman', icon: Layout, link: '/admin/hero-sections' },
        { title: 'Konten Halaman', description: 'Section dinamis', icon: FileText, link: '/admin/page-content' },
        { title: 'Editor Konten', description: 'Visual editor', icon: Sparkles, link: '/admin/content-editor' },
      ]
    },
    {
      title: 'Pengaturan Global',
      description: 'Konfigurasi seluruh website',
      color: 'text-amber-600',
      bgColor: 'from-amber-500/10 to-amber-500/5',
      borderColor: 'border-amber-200',
      items: [
        { title: 'Website Settings', description: 'Logo, kontak, sosmed', icon: Globe, link: '/admin/site-settings' },
      ]
    },
    {
      title: 'Statistik & Pengguna',
      description: 'Data analitik dan pengguna',
      color: 'text-violet-600',
      bgColor: 'from-violet-500/10 to-violet-500/5',
      borderColor: 'border-violet-200',
      items: [
        { title: 'Statistik', description: 'Data & analitik', icon: BarChart3, link: '/admin/statistics' },
        { title: 'Customers', description: 'Pelanggan terdaftar', icon: Users, link: '/admin/customers' },
        { title: 'Pengaturan Akun', description: 'Profil & preferensi', icon: Settings, link: '/admin/settings' },
      ]
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-serif font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Selamat datang di Admin Panel Sikas Collection</p>
        </div>
        <Button asChild variant="outline" className="gap-2 self-start">
          <Link to="/" target="_blank">
            <Globe className="w-4 h-4" />
            Lihat Website
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Link key={stat.title} to={stat.link}>
            <Card className="border-border/50 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer h-full">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold text-foreground">
                      {isLoading ? '...' : stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Management Sections Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {managementSections.map((section) => (
          <Card key={section.title} className={`border-border/50 overflow-hidden`}>
            <CardHeader className={`bg-gradient-to-r ${section.bgColor} border-b border-border/30 pb-4`}>
              <CardTitle className={`text-base font-semibold ${section.color}`}>
                {section.title}
              </CardTitle>
              <CardDescription className="text-sm">
                {section.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {section.items.map((item) => (
                  <Link
                    key={item.title}
                    to={item.link}
                    className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors group"
                  >
                    <div className={`w-10 h-10 rounded-lg ${section.bgColor.replace('to-', 'to-transparent ')} flex items-center justify-center`}>
                      <item.icon className={`w-5 h-5 ${section.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {item.description}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Aktivitas Terbaru
          </CardTitle>
          <CardDescription>
            Perubahan terbaru pada katalog tanaman
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">Belum ada aktivitas</p>
              <p className="text-sm mt-1">Tambahkan tanaman pertama Anda</p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/admin/plants">
                  <Leaf className="w-4 h-4 mr-2" />
                  Tambah Tanaman
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <Leaf className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{activity.name}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverview;
