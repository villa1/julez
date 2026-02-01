import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useHeroSections, useUpdateHeroSection, HeroSection } from '@/hooks/useHeroSections';
import { 
  ImageIcon, 
  Save,
  Layout,
  Eye,
  EyeOff,
  ExternalLink
} from 'lucide-react';

const AdminHeroSections = () => {
  const { data: heroSections, isLoading } = useHeroSections();
  const updateHeroSection = useUpdateHeroSection();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<HeroSection>>({});

  const pageLabels: Record<string, string> = {
    home: 'Beranda',
    products: 'Produk',
    portfolio: 'Portfolio',
    about: 'Profile',
  };

  const handleEdit = (hero: HeroSection) => {
    setEditingId(hero.id);
    setFormData({
      title: hero.title,
      subtitle: hero.subtitle || '',
      description: hero.description || '',
      button_text: hero.button_text || '',
      button_link: hero.button_link || '',
      image_url: hero.image_url || '',
      is_active: hero.is_active,
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({});
  };

  const handleSave = async (id: string) => {
    await updateHeroSection.mutateAsync({ id, ...formData });
    setEditingId(null);
    setFormData({});
  };

  const handleToggleActive = async (hero: HeroSection) => {
    await updateHeroSection.mutateAsync({ 
      id: hero.id, 
      is_active: !hero.is_active 
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-serif font-semibold text-foreground">Hero Sections</h1>
        <p className="text-muted-foreground">Kelola banner hero untuk setiap halaman</p>
      </div>

      {/* Hero Sections List */}
      <div className="grid gap-4">
        {heroSections?.map((hero) => (
          <Card key={hero.id} className="border-border/50">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Layout className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {pageLabels[hero.page_slug] || hero.page_slug}
                      <Badge variant={hero.is_active ? 'default' : 'secondary'}>
                        {hero.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </CardTitle>
                    <CardDescription>/{hero.page_slug === 'home' ? '' : hero.page_slug}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggleActive(hero)}
                    title={hero.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  >
                    {hero.is_active ? (
                      <Eye className="w-4 h-4 text-primary" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    )}
                  </Button>
                  {editingId !== hero.id && (
                    <Button variant="outline" size="sm" onClick={() => handleEdit(hero)}>
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {editingId === hero.id ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Judul</Label>
                      <Input
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Judul hero"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Subtitle</Label>
                      <Input
                        value={formData.subtitle || ''}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                        placeholder="Subtitle"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Deskripsi</Label>
                    <Textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Deskripsi singkat"
                      rows={2}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Teks Tombol</Label>
                      <Input
                        value={formData.button_text || ''}
                        onChange={(e) => setFormData({ ...formData, button_text: e.target.value })}
                        placeholder="Contoh: Lihat Produk"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Link Tombol</Label>
                      <Input
                        value={formData.button_link || ''}
                        onChange={(e) => setFormData({ ...formData, button_link: e.target.value })}
                        placeholder="/produk"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-muted-foreground" />
                      URL Gambar Background
                    </Label>
                    <Input
                      value={formData.image_url || ''}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="https://example.com/hero-image.jpg"
                    />
                  </div>

                  <Separator />

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={handleCancel}>
                      Batal
                    </Button>
                    <Button 
                      onClick={() => handleSave(hero.id)}
                      disabled={updateHeroSection.isPending}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Simpan
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="font-medium text-muted-foreground w-20">Judul:</span>
                    <span className="text-foreground">{hero.title}</span>
                  </div>
                  {hero.subtitle && (
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-muted-foreground w-20">Subtitle:</span>
                      <span className="text-foreground">{hero.subtitle}</span>
                    </div>
                  )}
                  {hero.description && (
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-muted-foreground w-20">Deskripsi:</span>
                      <span className="text-foreground line-clamp-2">{hero.description}</span>
                    </div>
                  )}
                  {hero.button_text && (
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-muted-foreground w-20">Tombol:</span>
                      <span className="text-foreground flex items-center gap-1">
                        {hero.button_text}
                        {hero.button_link && (
                          <>
                            <ExternalLink className="w-3 h-3" />
                            <span className="text-muted-foreground">({hero.button_link})</span>
                          </>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminHeroSections;
