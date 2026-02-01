import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Loader2, TrendingUp, Package, FolderTree, Tags } from 'lucide-react';

interface VarietyStats {
  name: string;
  count: number;
}

interface SpeciesStats {
  name: string;
  count: number;
}

const COLORS = ['hsl(152, 44%, 22%)', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981'];

const AdminStatistics = () => {
  const [varietyStats, setVarietyStats] = useState<VarietyStats[]>([]);
  const [speciesStats, setSpeciesStats] = useState<SpeciesStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPlants, setTotalPlants] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch plants with varieties
        const { data: plants } = await (supabase
          .from('plants' as any)
          .select('variety_id, species_id') as any);

        // Fetch varieties
        const { data: varieties } = await (supabase
          .from('varieties' as any)
          .select('id, name') as any);

        // Fetch species
        const { data: species } = await (supabase
          .from('species' as any)
          .select('id, name') as any);

        if (plants && varieties) {
          // Count plants per variety
          const varietyCounts = (varieties as any[]).map((v: any) => ({
            name: v.name || 'Unknown',
            count: (plants as any[]).filter((p: any) => p.variety_id === v.id).length,
          })).filter((v) => v.count > 0);
          
          setVarietyStats(varietyCounts);
        }

        if (plants && species) {
          // Count plants per species
          const speciesCounts = (species as any[]).map((s: any) => ({
            name: s.name || 'Unknown',
            count: (plants as any[]).filter((p: any) => p.species_id === s.id).length,
          })).filter((s) => s.count > 0);
          
          setSpeciesStats(speciesCounts);
        }

        setTotalPlants((plants as any[])?.length || 0);
      } catch (error) {
        console.error('Error fetching statistics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-foreground">Statistik</h1>
        <p className="text-muted-foreground">Analisis data katalog tanaman</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tanaman</p>
                <p className="text-2xl font-semibold">{totalPlants}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <FolderTree className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Varieties Aktif</p>
                <p className="text-2xl font-semibold">{varietyStats.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                <Tags className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Species Aktif</p>
                <p className="text-2xl font-semibold">{speciesStats.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Variety Distribution Chart */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Distribusi per Variety</CardTitle>
          </CardHeader>
          <CardContent>
            {varietyStats.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={varietyStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 15%, 88%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(0, 0%, 100%)', 
                        border: '1px solid hsl(150, 15%, 88%)' 
                      }} 
                    />
                    <Bar dataKey="count" fill="hsl(152, 44%, 22%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Belum ada data variety</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Species Distribution Pie Chart */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Distribusi per Species</CardTitle>
          </CardHeader>
          <CardContent>
            {speciesStats.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={speciesStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="name"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {speciesStats.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Belum ada data species</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminStatistics;
