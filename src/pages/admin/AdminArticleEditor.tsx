import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Save, Image, Loader2, ImagePlus } from 'lucide-react';
import ArticleImageGallery from '@/components/admin/ArticleImageGallery';
import {
  useArticleById,
  useCreateArticle,
  useUpdateArticle,
  generateSlug,
  PORTFOLIO_TYPES,
  KNOWLEDGE_TYPES,
  type ArticleCategory,
  type ArticleType,
  type ArticleInsert,
} from '@/hooks/useArticles';

const AdminArticleEditor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isNew = id === 'new';

  const [formData, setFormData] = useState<ArticleInsert>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    category: (searchParams.get('category') as ArticleCategory) || 'portfolio',
    article_type: 'logistics',
    is_published: false,
    is_featured: false,
    author_name: '',
  });

  const { data: article, isLoading } = useArticleById(isNew ? '' : id || '');
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();

  const isSaving = createArticle.isPending || updateArticle.isPending;

  // Load article data when editing
  useEffect(() => {
    if (article && !isNew) {
      setFormData({
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt || '',
        content: article.content || '',
        featured_image: article.featured_image || '',
        category: article.category,
        article_type: article.article_type,
        is_published: article.is_published,
        is_featured: article.is_featured,
        author_name: article.author_name || '',
      });
    }
  }, [article, isNew]);

  // Auto-generate slug from title
  const handleTitleChange = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: isNew ? generateSlug(title) : prev.slug,
    }));
  };

  // Update article type when category changes
  const handleCategoryChange = (category: ArticleCategory) => {
    const defaultType = category === 'portfolio' ? 'logistics' : 'care';
    setFormData((prev) => ({
      ...prev,
      category,
      article_type: defaultType as ArticleType,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      return;
    }

    try {
      if (isNew) {
        await createArticle.mutateAsync(formData);
      } else if (id) {
        await updateArticle.mutateAsync({ id, ...formData });
      }
      navigate('/admin/articles?category=' + formData.category);
    } catch (error) {
      // Error handled in mutation
    }
  };

  const currentTypes = formData.category === 'portfolio' ? PORTFOLIO_TYPES : KNOWLEDGE_TYPES;

  if (!isNew && isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-serif font-bold text-foreground">
            {isNew ? 'Artikel Baru' : 'Edit Artikel'}
          </h1>
        </div>
        <Button onClick={handleSubmit} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Simpan
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Konten Artikel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Judul *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Masukkan judul artikel"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug URL</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="url-artikel"
                />
                <p className="text-xs text-muted-foreground">
                  URL: /{formData.category}/{formData.slug || 'url-artikel'}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">Ringkasan</Label>
                <Textarea
                  id="excerpt"
                  value={formData.excerpt || ''}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Ringkasan singkat artikel..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Konten</Label>
                <Textarea
                  id="content"
                  value={formData.content || ''}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tulis konten artikel di sini..."
                  rows={15}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Mendukung format Markdown
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          {/* Category & Type */}
          <Card>
            <CardHeader>
              <CardTitle>Kategori</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Kategori Utama</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => handleCategoryChange(v as ArticleCategory)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portfolio">Portfolio</SelectItem>
                    <SelectItem value="knowledge">Knowledge</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tipe Artikel</Label>
                <Select
                  value={formData.article_type}
                  onValueChange={(v) => setFormData({ ...formData, article_type: v as ArticleType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(currentTypes).map(([key, { label }]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Featured Image */}
          <Card>
            <CardHeader>
              <CardTitle>Gambar Utama</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.featured_image ? (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img
                    src={formData.featured_image}
                    alt="Featured"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-lg bg-muted flex items-center justify-center">
                  <Image className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
              <Input
                placeholder="URL gambar atau pilih dari galeri..."
                value={formData.featured_image || ''}
                onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Unggah gambar di galeri lalu salin URL-nya
              </p>
            </CardContent>
          </Card>

          {/* Article Image Gallery */}
          <ArticleImageGallery 
            articleId={isNew ? null : id || null}
            onSelectImage={(imageUrl) => setFormData({ ...formData, featured_image: imageUrl })}
          />

          {/* Publishing */}
          <Card>
            <CardHeader>
              <CardTitle>Publikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Publikasikan</Label>
                  <p className="text-xs text-muted-foreground">
                    Artikel akan terlihat publik
                  </p>
                </div>
                <Switch
                  checked={formData.is_published}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_published: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Featured</Label>
                  <p className="text-xs text-muted-foreground">
                    Tampilkan di halaman utama
                  </p>
                </div>
                <Switch
                  checked={formData.is_featured}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_featured: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="author">Penulis</Label>
                <Input
                  id="author"
                  value={formData.author_name || ''}
                  onChange={(e) => setFormData({ ...formData, author_name: e.target.value })}
                  placeholder="Nama penulis"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
};

export default AdminArticleEditor;
