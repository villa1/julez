import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  Loader2, 
  X, 
  Filter, 
  ImageIcon, 
  Images,
  FolderTree,
  CheckSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import { useVarieties } from '@/hooks/useVarieties';
import { Plant, PlantWithImages } from '@/types/admin';
import { cn } from '@/lib/utils';

/**
 * AdminPlants - Plant management list page
 * 
 * Refactored to use full-page form for add/edit operations
 * instead of popup dialogs for better UX.
 */
const AdminPlants = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const varietyFilter = searchParams.get('variety');
  const speciesFilter = searchParams.get('species');
  
  const [plants, setPlants] = useState<PlantWithImages[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Batch selection state
  const [selectedPlants, setSelectedPlants] = useState<Set<string>>(new Set());
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);
  const [batchVarietyId, setBatchVarietyId] = useState('');
  const [batchSpeciesId, setBatchSpeciesId] = useState('');
  const [isBatchSaving, setIsBatchSaving] = useState(false);
  
  const { varieties } = useVarieties(false, true);
  const activeVariety = varieties.find(v => v.id === varietyFilter);
  const activeSpecies = activeVariety?.species?.find(s => s.id === speciesFilter);
  const batchVarietySpecies = varieties.find(v => v.id === batchVarietyId)?.species || [];

  const fetchPlants = async () => {
    try {
      setIsLoading(true);
      let query = supabase
        .from('plants')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (varietyFilter) {
        query = query.eq('variety_id', varietyFilter);
      }
      
      if (speciesFilter) {
        query = query.eq('species_id', speciesFilter);
      }

      const { data: plantsData, error } = await query;
      if (error) throw error;

      // Fetch image counts and primary images for each plant
      const plantIds = (plantsData || []).map(p => p.id);
      
      if (plantIds.length > 0) {
        const { data: imagesData } = await supabase
          .from('plant_images')
          .select('plant_id, image_url, is_primary')
          .in('plant_id', plantIds);

        const imageMap = new Map<string, { count: number; primary?: string }>();
        
        (imagesData || []).forEach((img: any) => {
          const existing = imageMap.get(img.plant_id) || { count: 0 };
          existing.count++;
          if (img.is_primary) {
            existing.primary = img.image_url;
          }
          imageMap.set(img.plant_id, existing);
        });

        const plantsWithImages: PlantWithImages[] = (plantsData || []).map(plant => ({
          ...plant,
          primaryImage: imageMap.get(plant.id)?.primary || plant.image_url,
          imageCount: imageMap.get(plant.id)?.count || 0
        }));

        setPlants(plantsWithImages);
      } else {
        setPlants([]);
      }
    } catch (error) {
      console.error('Error fetching plants:', error);
      toast.error('Gagal memuat data tanaman');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
    setSelectedPlants(new Set());
  }, [varietyFilter, speciesFilter]);
  
  const clearFilters = () => {
    setSearchParams({});
  };

  const handleEdit = (plantId: string) => {
    navigate(`/admin/plants/${plantId}`);
  };

  const handleAddNew = () => {
    const params = new URLSearchParams();
    if (varietyFilter) params.set('variety', varietyFilter);
    if (speciesFilter) params.set('species', speciesFilter);
    const queryString = params.toString();
    navigate(`/admin/plants/new${queryString ? `?${queryString}` : ''}`);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus tanaman ini?')) return;

    try {
      const { error } = await supabase.from('plants').delete().eq('id', id);
      if (error) throw error;
      toast.success('Tanaman berhasil dihapus');
      fetchPlants();
    } catch (error: any) {
      console.error('Error deleting plant:', error);
      toast.error(error.message || 'Gagal menghapus tanaman');
    }
  };

  // Batch selection handlers
  const toggleSelectAll = () => {
    if (selectedPlants.size === filteredPlants.length) {
      setSelectedPlants(new Set());
    } else {
      setSelectedPlants(new Set(filteredPlants.map(p => p.id)));
    }
  };

  const toggleSelectPlant = (plantId: string) => {
    const newSelected = new Set(selectedPlants);
    if (newSelected.has(plantId)) {
      newSelected.delete(plantId);
    } else {
      newSelected.add(plantId);
    }
    setSelectedPlants(newSelected);
  };

  const openBatchDialog = () => {
    setBatchVarietyId('');
    setBatchSpeciesId('');
    setIsBatchDialogOpen(true);
  };

  const handleBatchAssign = async () => {
    if (selectedPlants.size === 0) {
      toast.error('Pilih minimal satu tanaman');
      return;
    }

    setIsBatchSaving(true);

    try {
      const updateData: { variety_id: string | null; species_id: string | null } = {
        variety_id: batchVarietyId && batchVarietyId !== '__none__' ? batchVarietyId : null,
        species_id: batchSpeciesId && batchSpeciesId !== '__none__' ? batchSpeciesId : null,
      };

      const { error } = await supabase
        .from('plants')
        .update(updateData)
        .in('id', Array.from(selectedPlants));

      if (error) throw error;

      toast.success(`${selectedPlants.size} tanaman berhasil diperbarui`);
      setIsBatchDialogOpen(false);
      setSelectedPlants(new Set());
      fetchPlants();
    } catch (error: any) {
      console.error('Error batch updating plants:', error);
      toast.error(error.message || 'Gagal memperbarui tanaman');
    } finally {
      setIsBatchSaving(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedPlants.size === 0) return;
    
    if (!confirm(`Apakah Anda yakin ingin menghapus ${selectedPlants.size} tanaman?`)) return;

    try {
      const { error } = await supabase
        .from('plants')
        .delete()
        .in('id', Array.from(selectedPlants));

      if (error) throw error;

      toast.success(`${selectedPlants.size} tanaman berhasil dihapus`);
      setSelectedPlants(new Set());
      fetchPlants();
    } catch (error: any) {
      console.error('Error batch deleting plants:', error);
      toast.error(error.message || 'Gagal menghapus tanaman');
    }
  };

  const filteredPlants = plants.filter(
    (plant) =>
      plant.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plant.scientific_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isAllSelected = filteredPlants.length > 0 && selectedPlants.size === filteredPlants.length;
  const isSomeSelected = selectedPlants.size > 0 && selectedPlants.size < filteredPlants.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">
            Manajemen Tanaman
          </h1>
          <p className="text-muted-foreground">
            {activeSpecies 
              ? `Menampilkan: ${activeVariety?.name} → ${activeSpecies.name}`
              : activeVariety 
                ? `Menampilkan kategori: ${activeVariety.name}` 
                : 'Kelola katalog tanaman Anda'}
          </p>
        </div>
        <Button onClick={handleAddNew} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Tanaman
        </Button>
      </div>

      {/* Batch Assign Dialog */}
      <Dialog open={isBatchDialogOpen} onOpenChange={setIsBatchDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-primary" />
              Assign Kategori
            </DialogTitle>
            <DialogDescription>
              Assign {selectedPlants.size} tanaman ke kategori yang dipilih
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select
                value={batchVarietyId}
                onValueChange={(value) => {
                  setBatchVarietyId(value);
                  setBatchSpeciesId('');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">
                    <span className="text-muted-foreground">— Hapus kategori —</span>
                  </SelectItem>
                  {varieties.map((variety) => (
                    <SelectItem key={variety.id} value={variety.id}>
                      {variety.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {batchVarietySpecies.length > 0 && (
              <div className="space-y-2">
                <Label>Subkategori (Species)</Label>
                <Select
                  value={batchSpeciesId}
                  onValueChange={setBatchSpeciesId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih subkategori (opsional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">
                      <span className="text-muted-foreground">— Tidak ada —</span>
                    </SelectItem>
                    {batchVarietySpecies.map((sp) => (
                      <SelectItem key={sp.id} value={sp.id}>
                        {sp.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Tanaman yang akan diupdate:</p>
              <p>
                {Array.from(selectedPlants).slice(0, 3).map(id => 
                  plants.find(p => p.id === id)?.name
                ).join(', ')}
                {selectedPlants.size > 3 && ` dan ${selectedPlants.size - 3} lainnya`}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsBatchDialogOpen(false)} disabled={isBatchSaving}>
              Batal
            </Button>
            <Button onClick={handleBatchAssign} disabled={isBatchSaving} className="bg-primary hover:bg-primary/90">
              {isBatchSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Terapkan ke {selectedPlants.size} Tanaman
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="border-border/50">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cari tanaman..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {(activeVariety || activeSpecies) && (
                <Badge variant="secondary" className="flex items-center gap-1.5 py-1.5 px-3">
                  <Filter className="w-3.5 h-3.5" />
                  {activeSpecies 
                    ? `${activeVariety?.name} → ${activeSpecies.name}` 
                    : activeVariety?.name}
                  <button 
                    onClick={clearFilters}
                    className="ml-1 hover:bg-muted rounded-full p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </Badge>
              )}
            </div>
          </div>
          
          {/* Batch action bar */}
          {selectedPlants.size > 0 && (
            <div className="flex items-center gap-3 mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
              <CheckSquare className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">
                {selectedPlants.size} tanaman dipilih
              </span>
              <div className="flex-1" />
              <Button 
                size="sm" 
                variant="outline"
                onClick={openBatchDialog}
                className="gap-2"
              >
                <FolderTree className="w-4 h-4" />
                Assign Kategori
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleBatchDelete}
                className="gap-2 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
                Hapus
              </Button>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={() => setSelectedPlants(new Set())}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filteredPlants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'Tidak ada tanaman yang cocok' : 'Belum ada data tanaman'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox 
                        checked={isAllSelected}
                        ref={(el) => {
                          if (el) {
                            (el as HTMLButtonElement & { indeterminate?: boolean }).indeterminate = isSomeSelected;
                          }
                        }}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Pilih semua"
                      />
                    </TableHead>
                    <TableHead className="w-16">Foto</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Nama Ilmiah</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                    <TableHead className="text-right">Stok</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlants.map((plant) => (
                    <TableRow 
                      key={plant.id}
                      className={cn(
                        selectedPlants.has(plant.id) && "bg-primary/5",
                        "cursor-pointer hover:bg-muted/50"
                      )}
                      onClick={() => handleEdit(plant.id)}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          checked={selectedPlants.has(plant.id)}
                          onCheckedChange={() => toggleSelectPlant(plant.id)}
                          aria-label={`Pilih ${plant.name}`}
                        />
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted">
                          {plant.primaryImage ? (
                            <img
                              src={plant.primaryImage}
                              alt={plant.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                          {plant.imageCount > 1 && (
                            <div className="absolute bottom-0 right-0 bg-black/60 text-white text-[10px] px-1 rounded-tl flex items-center gap-0.5">
                              <Images className="w-2.5 h-2.5" />
                              {plant.imageCount}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{plant.name}</TableCell>
                      <TableCell className="text-muted-foreground italic">
                        {plant.scientific_name || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {plant.price ? `Rp ${plant.price.toLocaleString('id-ID')}` : '-'}
                      </TableCell>
                      <TableCell className="text-right">{plant.stock ?? 0}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(plant.id)}
                            className="h-8 w-8"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(plant.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPlants;
