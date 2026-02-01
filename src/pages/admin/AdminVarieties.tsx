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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Search, Pencil, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { IconPicker, getIconByName } from '@/components/admin/IconPicker';

interface Variety {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  created_at: string;
}

const AdminVarieties = () => {
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVariety, setEditingVariety] = useState<Variety | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', icon: 'leaf' });

  const fetchVarieties = async () => {
    try {
      const { data, error } = await supabase
        .from('varieties')
        .select('*')
        .order('name');

      if (error) throw error;
      setVarieties(data || []);
    } catch (error) {
      console.error('Error fetching varieties:', error);
      toast.error('Gagal memuat data varieties');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVarieties();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nama variety wajib diisi');
      return;
    }

    try {
      const varietyData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        icon: formData.icon || 'leaf',
      };

      if (editingVariety) {
        const { error } = await supabase
          .from('varieties')
          .update(varietyData)
          .eq('id', editingVariety.id);

        if (error) throw error;
        toast.success('Variety berhasil diperbarui');
      } else {
        const { error } = await supabase.from('varieties').insert([varietyData]);
        if (error) throw error;
        toast.success('Variety berhasil ditambahkan');
      }

      setIsDialogOpen(false);
      setEditingVariety(null);
      setFormData({ name: '', description: '', icon: 'leaf' });
      fetchVarieties();
    } catch (error: any) {
      console.error('Error saving variety:', error);
      toast.error(error.message || 'Gagal menyimpan variety');
    }
  };

  const handleEdit = (variety: Variety) => {
    setEditingVariety(variety);
    setFormData({
      name: variety.name || '',
      description: variety.description || '',
      icon: variety.icon || 'leaf',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus variety ini?')) return;

    try {
      const { error } = await supabase.from('varieties').delete().eq('id', id);
      if (error) throw error;
      toast.success('Variety berhasil dihapus');
      fetchVarieties();
    } catch (error: any) {
      console.error('Error deleting variety:', error);
      toast.error(error.message || 'Gagal menghapus variety');
    }
  };

  const filteredVarieties = varieties.filter((v) =>
    v.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Manajemen Varieties</h1>
          <p className="text-muted-foreground">Kelola kategori utama tanaman</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingVariety(null);
                setFormData({ name: '', description: '', icon: 'leaf' });
              }}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Variety
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingVariety ? 'Edit Variety' : 'Tambah Variety Baru'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Variety *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Aroid, Bonsai, Palem"
                />
              </div>
              
              <IconPicker
                value={formData.icon}
                onChange={(icon) => setFormData({ ...formData, icon })}
              />
              
              <div className="space-y-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Deskripsi variety..."
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90">
                  {editingVariety ? 'Simpan Perubahan' : 'Tambah'}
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
              placeholder="Cari variety..."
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
              {searchQuery ? 'Tidak ada variety yang cocok' : 'Belum ada data variety'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Ikon</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVarieties.map((variety) => {
                    const IconComponent = getIconByName(variety.icon || 'leaf');
                    return (
                      <TableRow key={variety.id}>
                        <TableCell>
                          <div className="p-2 rounded-lg bg-primary/10 w-fit">
                            <IconComponent className="w-4 h-4 text-primary" />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{variety.name}</TableCell>
                        <TableCell className="text-muted-foreground max-w-[300px] truncate">
                          {variety.description || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(variety)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(variety.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminVarieties;
