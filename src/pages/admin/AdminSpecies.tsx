import { useEffect, useState } from 'react';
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
import { Plus, Search, Pencil, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  created_at: string;
}

interface Variety {
  id: string;
  name: string;
}

const AdminSpecies = () => {
  const [species, setSpecies] = useState<Species[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSpecies, setEditingSpecies] = useState<Species | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', variety_id: '' });

  const fetchData = async () => {
    try {
      const [speciesResult, varietiesResult] = await Promise.all([
        supabase.from('species' as any).select('*').order('name'),
        supabase.from('varieties' as any).select('id, name').order('name'),
      ]) as any;

      if (speciesResult.error) throw speciesResult.error;
      if (varietiesResult.error) throw varietiesResult.error;

      setSpecies(speciesResult.data || []);
      setVarieties(varietiesResult.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Gagal memuat data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nama species wajib diisi');
      return;
    }

    try {
      const speciesData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        variety_id: formData.variety_id || null,
      };

      if (editingSpecies) {
        const { error } = await (supabase
          .from('species' as any)
          .update(speciesData as any)
          .eq('id', editingSpecies.id) as any);

        if (error) throw error;
        toast.success('Species berhasil diperbarui');
      } else {
        const { error } = await (supabase.from('species' as any).insert([speciesData]) as any);
        if (error) throw error;
        toast.success('Species berhasil ditambahkan');
      }

      setIsDialogOpen(false);
      setEditingSpecies(null);
      setFormData({ name: '', description: '', variety_id: '' });
      fetchData();
    } catch (error: any) {
      console.error('Error saving species:', error);
      toast.error(error.message || 'Gagal menyimpan species');
    }
  };

  const handleEdit = (sp: Species) => {
    setEditingSpecies(sp);
    setFormData({
      name: sp.name || '',
      description: sp.description || '',
      variety_id: sp.variety_id || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus species ini?')) return;

    try {
      const { error } = await (supabase.from('species' as any).delete().eq('id', id) as any);
      if (error) throw error;
      toast.success('Species berhasil dihapus');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting species:', error);
      toast.error(error.message || 'Gagal menghapus species');
    }
  };

  const getVarietyName = (varietyId: string | null) => {
    if (!varietyId) return '-';
    return varieties.find((v) => v.id === varietyId)?.name || '-';
  };

  const filteredSpecies = species.filter((s) =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Manajemen Species</h1>
          <p className="text-muted-foreground">Kelola sub-kategori tanaman</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingSpecies(null);
                setFormData({ name: '', description: '', variety_id: '' });
              }}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Species
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingSpecies ? 'Edit Species' : 'Tambah Species Baru'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Species *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Monstera, Philodendron"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="variety">Variety</Label>
                <Select
                  value={formData.variety_id}
                  onValueChange={(value) => setFormData({ ...formData, variety_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih variety" />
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
              <div className="space-y-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Deskripsi species..."
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90">
                  {editingSpecies ? 'Simpan Perubahan' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari species..."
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
          ) : filteredSpecies.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'Tidak ada species yang cocok' : 'Belum ada data species'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Variety</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSpecies.map((sp) => (
                    <TableRow key={sp.id}>
                      <TableCell className="font-medium">{sp.name}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                          {getVarietyName(sp.variety_id)}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[250px] truncate">
                        {sp.description || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(sp)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(sp.id)}
                            className="text-destructive hover:text-destructive"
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

export default AdminSpecies;
