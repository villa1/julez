import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  Loader2, 
  ChevronRight,
  FolderTree,
  Tags,
  Leaf,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  plant_count?: number;
}

interface Variety {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  plant_count?: number;
  species?: Species[];
}

type FormMode = 'variety' | 'species';

const AdminCategories = () => {
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedVarieties, setExpandedVarieties] = useState<Set<string>>(new Set());
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('variety');
  const [editingItem, setEditingItem] = useState<Variety | Species | null>(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    variety_id: '' 
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch varieties
      const { data: varietiesData, error: varietiesError } = await supabase
        .from('varieties')
        .select('*')
        .order('name');

      if (varietiesError) throw varietiesError;

      // Fetch species
      const { data: speciesData, error: speciesError } = await supabase
        .from('species')
        .select('*')
        .order('name');

      if (speciesError) throw speciesError;

      // Fetch plant counts
      const { data: plantsData, error: plantsError } = await supabase
        .from('plants')
        .select('variety_id, species_id');

      if (plantsError) throw plantsError;

      // Count plants per variety and species
      const varietyCountMap = new Map<string, number>();
      const speciesCountMap = new Map<string, number>();
      
      plantsData?.forEach(plant => {
        if (plant.variety_id) {
          varietyCountMap.set(plant.variety_id, (varietyCountMap.get(plant.variety_id) || 0) + 1);
        }
        if (plant.species_id) {
          speciesCountMap.set(plant.species_id, (speciesCountMap.get(plant.species_id) || 0) + 1);
        }
      });

      // Map species with counts
      const speciesWithCount = (speciesData || []).map(sp => ({
        ...sp,
        plant_count: speciesCountMap.get(sp.id) || 0
      }));

      // Merge varieties with species and counts
      const varietiesResult = (varietiesData || []).map(variety => ({
        ...variety,
        plant_count: varietyCountMap.get(variety.id) || 0,
        species: speciesWithCount.filter(sp => sp.variety_id === variety.id)
      }));

      setVarieties(varietiesResult);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Gagal memuat data kategori');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleVarietyExpanded = (varietyId: string) => {
    setExpandedVarieties(prev => {
      const newSet = new Set(prev);
      if (newSet.has(varietyId)) {
        newSet.delete(varietyId);
      } else {
        newSet.add(varietyId);
      }
      return newSet;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nama wajib diisi');
      return;
    }

    try {
      if (formMode === 'variety') {
        const varietyData = {
          name: formData.name.trim(),
          description: formData.description.trim() || null,
        };

        if (editingItem) {
          const { error } = await supabase
            .from('varieties')
            .update(varietyData)
            .eq('id', editingItem.id);

          if (error) throw error;
          toast.success('Kategori berhasil diperbarui');
        } else {
          const { error } = await supabase.from('varieties').insert([varietyData]);
          if (error) throw error;
          toast.success('Kategori berhasil ditambahkan');
        }
      } else {
        // Species
        if (!formData.variety_id) {
          toast.error('Pilih kategori induk');
          return;
        }

        const speciesData = {
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          variety_id: formData.variety_id,
        };

        if (editingItem) {
          const { error } = await supabase
            .from('species')
            .update(speciesData)
            .eq('id', editingItem.id);

          if (error) throw error;
          toast.success('Subkategori berhasil diperbarui');
        } else {
          const { error } = await supabase.from('species').insert([speciesData]);
          if (error) throw error;
          toast.success('Subkategori berhasil ditambahkan');
        }
      }

      closeDialog();
      fetchData();
    } catch (error: any) {
      console.error('Error saving:', error);
      toast.error(error.message || 'Gagal menyimpan data');
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({ name: '', description: '', variety_id: '' });
  };

  const openAddVariety = () => {
    setFormMode('variety');
    setEditingItem(null);
    setFormData({ name: '', description: '', variety_id: '' });
    setIsDialogOpen(true);
  };

  const openAddSpecies = (varietyId?: string) => {
    setFormMode('species');
    setEditingItem(null);
    setFormData({ name: '', description: '', variety_id: varietyId || '' });
    setIsDialogOpen(true);
  };

  const openEditVariety = (variety: Variety) => {
    setFormMode('variety');
    setEditingItem(variety);
    setFormData({
      name: variety.name,
      description: variety.description || '',
      variety_id: '',
    });
    setIsDialogOpen(true);
  };

  const openEditSpecies = (species: Species) => {
    setFormMode('species');
    setEditingItem(species);
    setFormData({
      name: species.name,
      description: species.description || '',
      variety_id: species.variety_id || '',
    });
    setIsDialogOpen(true);
  };

  const handleDeleteVariety = async (id: string) => {
    const variety = varieties.find(v => v.id === id);
    if (variety?.species && variety.species.length > 0) {
      toast.error('Hapus semua subkategori terlebih dahulu');
      return;
    }
    
    if (!confirm('Apakah Anda yakin ingin menghapus kategori ini?')) return;

    try {
      const { error } = await supabase.from('varieties').delete().eq('id', id);
      if (error) throw error;
      toast.success('Kategori berhasil dihapus');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting variety:', error);
      toast.error(error.message || 'Gagal menghapus kategori');
    }
  };

  const handleDeleteSpecies = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus subkategori ini?')) return;

    try {
      const { error } = await supabase.from('species').delete().eq('id', id);
      if (error) throw error;
      toast.success('Subkategori berhasil dihapus');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting species:', error);
      toast.error(error.message || 'Gagal menghapus subkategori');
    }
  };

  const filteredVarieties = varieties.filter(v =>
    v.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.species?.some(sp => sp.name?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalSpecies = varieties.reduce((acc, v) => acc + (v.species?.length || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Manajemen Kategori</h1>
          <p className="text-muted-foreground">Kelola kategori dan subkategori tanaman</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => openAddSpecies()}>
            <Tags className="w-4 h-4 mr-2" />
            Tambah Subkategori
          </Button>
          <Button onClick={openAddVariety} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Kategori
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FolderTree className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{varieties.length}</p>
              <p className="text-xs text-muted-foreground">Kategori</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <Tags className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{totalSpecies}</p>
              <p className="text-xs text-muted-foreground">Subkategori</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="border-border/50">
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari kategori atau subkategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filteredVarieties.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'Tidak ada data yang cocok' : 'Belum ada kategori'}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredVarieties.map((variety) => {
                const isExpanded = expandedVarieties.has(variety.id);
                const hasSpecies = variety.species && variety.species.length > 0;
                
                return (
                  <div key={variety.id} className="border border-border rounded-lg overflow-hidden">
                    {/* Variety Row */}
                    <div className="flex items-center gap-3 p-4 bg-card hover:bg-muted/30 transition-colors">
                      {hasSpecies ? (
                        <button 
                          onClick={() => toggleVarietyExpanded(variety.id)}
                          className="p-1 hover:bg-muted rounded"
                        >
                          <ChevronRight className={cn(
                            "w-4 h-4 text-muted-foreground transition-transform",
                            isExpanded && "rotate-90"
                          )} />
                        </button>
                      ) : (
                        <div className="w-6" />
                      )}
                      
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FolderTree className="w-4 h-4 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{variety.name}</span>
                          <Badge variant="secondary" className="text-xs">
                            {variety.plant_count} tanaman
                          </Badge>
                          {hasSpecies && (
                            <Badge variant="outline" className="text-xs">
                              {variety.species!.length} subkategori
                            </Badge>
                          )}
                        </div>
                        {variety.description && (
                          <p className="text-sm text-muted-foreground truncate">{variety.description}</p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openAddSpecies(variety.id)}
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Sub
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEditVariety(variety)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteVariety(variety.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Species List */}
                    {hasSpecies && isExpanded && (
                      <div className="border-t border-border bg-muted/20">
                        {variety.species!.map((species, idx) => (
                          <div 
                            key={species.id}
                            className={cn(
                              "flex items-center gap-3 p-3 pl-14 hover:bg-muted/40 transition-colors",
                              idx < variety.species!.length - 1 && "border-b border-border/50"
                            )}
                          >
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                              <Tags className="w-3.5 h-3.5 text-emerald-600" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-foreground text-sm">{species.name}</span>
                                <Badge variant="secondary" className="text-xs">
                                  {species.plant_count} tanaman
                                </Badge>
                              </div>
                              {species.description && (
                                <p className="text-xs text-muted-foreground truncate">{species.description}</p>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditSpecies(species)}>
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteSpecies(species.id)}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingItem 
                ? `Edit ${formMode === 'variety' ? 'Kategori' : 'Subkategori'}`
                : `Tambah ${formMode === 'variety' ? 'Kategori' : 'Subkategori'} Baru`
              }
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={formMode === 'variety' ? 'Contoh: Aroid, Bonsai' : 'Contoh: Monstera, Philodendron'}
              />
            </div>
            
            {formMode === 'species' && (
              <div className="space-y-2">
                <Label htmlFor="variety">Kategori Induk *</Label>
                <Select
                  value={formData.variety_id}
                  onValueChange={(value) => setFormData({ ...formData, variety_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {varieties.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Deskripsi singkat..."
                rows={3}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Batal
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                {editingItem ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCategories;
