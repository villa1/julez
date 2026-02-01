import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  Loader2,
  FileText,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
} from 'lucide-react';
import {
  useMandatoryPages,
  useCreateMandatoryPage,
  useUpdateMandatoryPage,
  useDeleteMandatoryPage,
  PAGE_TYPE_LABELS,
  PAGE_TYPES,
  type MandatoryPage,
  type MandatoryPageType,
} from '@/hooks/useMandatoryPages';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const AdminMandatoryPages = () => {
  const { data: pages, isLoading } = useMandatoryPages();
  const createPage = useCreateMandatoryPage();
  const updatePage = useUpdateMandatoryPage();
  const deletePage = useDeleteMandatoryPage();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<MandatoryPage | null>(null);
  const [deletePageId, setDeletePageId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    slug: '',
    page_type: 'custom' as MandatoryPageType,
    title: '',
    subtitle: '',
    content: '',
    meta_title: '',
    meta_description: '',
    is_published: false,
    is_required: false,
    sort_order: 0,
  });

  const filteredPages = pages?.filter(
    (page) =>
      page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      page.slug.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleOpenDialog = (page?: MandatoryPage) => {
    if (page) {
      setEditingPage(page);
      setFormData({
        slug: page.slug,
        page_type: page.page_type,
        title: page.title,
        subtitle: page.subtitle || '',
        content: page.content || '',
        meta_title: page.meta_title || '',
        meta_description: page.meta_description || '',
        is_published: page.is_published,
        is_required: page.is_required,
        sort_order: page.sort_order,
      });
    } else {
      setEditingPage(null);
      setFormData({
        slug: '',
        page_type: 'custom',
        title: '',
        subtitle: '',
        content: '',
        meta_title: '',
        meta_description: '',
        is_published: false,
        is_required: false,
        sort_order: (pages?.length || 0) + 1,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingPage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.slug.trim()) {
      return;
    }

    const pageData = {
      ...formData,
      slug: formData.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      subtitle: formData.subtitle || null,
      content: formData.content || null,
      meta_title: formData.meta_title || null,
      meta_description: formData.meta_description || null,
    };

    if (editingPage) {
      await updatePage.mutateAsync({ id: editingPage.id, ...pageData });
    } else {
      await createPage.mutateAsync(pageData);
    }
    
    handleCloseDialog();
  };

  const handleTogglePublish = async (page: MandatoryPage) => {
    await updatePage.mutateAsync({
      id: page.id,
      is_published: !page.is_published,
    });
  };

  const handleDelete = async () => {
    if (deletePageId) {
      await deletePage.mutateAsync(deletePageId);
      setDeletePageId(null);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  const isSaving = createPage.isPending || updatePage.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">
            Halaman Wajib
          </h1>
          <p className="text-muted-foreground">
            Kelola halaman statis seperti Kebijakan Privasi, Syarat & Ketentuan, dll.
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Halaman
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari halaman..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pages Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Daftar Halaman
          </CardTitle>
          <CardDescription>
            {filteredPages.length} halaman ditemukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredPages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Belum ada halaman</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Judul</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead>Diperbarui</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPages.map((page) => (
                    <TableRow key={page.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{page.title}</span>
                          {page.is_required && (
                            <Lock className="w-3 h-3 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          /{page.slug}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal">
                          {PAGE_TYPE_LABELS[page.page_type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTogglePublish(page)}
                          className={cn(
                            "gap-1",
                            page.is_published 
                              ? "text-emerald-600 hover:text-emerald-700" 
                              : "text-muted-foreground"
                          )}
                        >
                          {page.is_published ? (
                            <>
                              <Eye className="w-4 h-4" />
                              <span className="hidden sm:inline">Publik</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4" />
                              <span className="hidden sm:inline">Draft</span>
                            </>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {format(new Date(page.updated_at), 'd MMM yyyy', { locale: localeId })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {page.is_published && (
                            <Button
                              variant="ghost"
                              size="icon"
                              asChild
                              className="h-8 w-8"
                            >
                              <a 
                                href={`/page/${page.slug}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(page)}
                            className="h-8 w-8"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          {!page.is_required && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeletePageId(page.id)}
                              className="h-8 w-8 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>
              {editingPage ? 'Edit Halaman' : 'Tambah Halaman Baru'}
            </DialogTitle>
            <DialogDescription>
              {editingPage 
                ? 'Perbarui informasi dan konten halaman'
                : 'Buat halaman statis baru'}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[calc(90vh-100px)]">
            <form onSubmit={handleSubmit} className="space-y-6 p-6 pt-4">
              {/* Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Judul Halaman *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setFormData({ 
                        ...formData, 
                        title,
                        slug: editingPage ? formData.slug : generateSlug(title),
                      });
                    }}
                    placeholder="Contoh: Kebijakan Privasi"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug URL *</Label>
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-muted-foreground">/page/</span>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="kebijakan-privasi"
                      required
                      disabled={editingPage?.is_required}
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="page_type">Tipe Halaman</Label>
                  <Select
                    value={formData.page_type}
                    onValueChange={(value) => setFormData({ ...formData, page_type: value as MandatoryPageType })}
                    disabled={editingPage?.is_required}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {PAGE_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sort_order">Urutan</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    min="0"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">Subjudul</Label>
                <Input
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="Deskripsi singkat halaman"
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Konten</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tulis konten halaman di sini... (mendukung HTML)"
                  rows={10}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Mendukung format HTML untuk styling teks
                </p>
              </div>

              {/* SEO */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-medium text-sm">SEO & Meta Tags</h4>
                
                <div className="space-y-2">
                  <Label htmlFor="meta_title">Meta Title</Label>
                  <Input
                    id="meta_title"
                    value={formData.meta_title}
                    onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                    placeholder="Judul untuk mesin pencari"
                    maxLength={60}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.meta_title.length}/60 karakter
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meta_description">Meta Description</Label>
                  <Textarea
                    id="meta_description"
                    value={formData.meta_description}
                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                    placeholder="Deskripsi untuk mesin pencari"
                    rows={2}
                    maxLength={160}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.meta_description.length}/160 karakter
                  </p>
                </div>
              </div>

              {/* Settings */}
              <div className="flex items-center justify-between border-t pt-4">
                <div className="space-y-0.5">
                  <Label>Publikasikan</Label>
                  <p className="text-xs text-muted-foreground">
                    Halaman akan tampil di website
                  </p>
                </div>
                <Switch
                  checked={formData.is_published}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Batal
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingPage ? 'Simpan Perubahan' : 'Tambah Halaman'}
                </Button>
              </div>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletePageId} onOpenChange={() => setDeletePageId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Halaman?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Halaman akan dihapus secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePage.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminMandatoryPages;
