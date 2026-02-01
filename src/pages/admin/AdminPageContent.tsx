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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePageContents, useUpdatePageContent, PageContent } from '@/hooks/usePageContent';
import { 
  FileText, 
  Save,
  Eye,
  EyeOff,
  Home,
  ShoppingBag,
  Briefcase,
  Info
} from 'lucide-react';

const AdminPageContent = () => {
  const { data: pageContents, isLoading } = usePageContents();
  const updatePageContent = useUpdatePageContent();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<PageContent>>({});

  const pageIcons: Record<string, React.ReactNode> = {
    home: <Home className="w-4 h-4" />,
    products: <ShoppingBag className="w-4 h-4" />,
    portfolio: <Briefcase className="w-4 h-4" />,
    about: <Info className="w-4 h-4" />,
  };

  const pages = [...new Set(pageContents?.map(c => c.page_slug) || [])];

  const handleEdit = (content: PageContent) => {
    setEditingId(content.id);
    setFormData({
      title: content.title || '',
      subtitle: content.subtitle || '',
      content: content.content,
      is_active: content.is_active,
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({});
  };

  const handleSave = async (id: string) => {
    await updatePageContent.mutateAsync({ id, ...formData });
    setEditingId(null);
    setFormData({});
  };

  const handleToggleActive = async (content: PageContent) => {
    await updatePageContent.mutateAsync({ 
      id: content.id, 
      is_active: !content.is_active 
    });
  };

  const getContentsByPage = (pageSlug: string) => {
    return pageContents?.filter(c => c.page_slug === pageSlug) || [];
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-serif font-semibold text-foreground">Konten Halaman</h1>
        <p className="text-muted-foreground">Kelola konten dinamis untuk setiap halaman</p>
      </div>

      <Tabs defaultValue="home" className="space-y-6">
        <TabsList className="bg-muted/50">
          {pages.map((page) => (
            <TabsTrigger key={page} value={page} className="data-[state=active]:bg-background gap-2">
              {pageIcons[page]}
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </TabsTrigger>
          ))}
        </TabsList>

        {pages.map((page) => (
          <TabsContent key={page} value={page} className="space-y-4">
            {getContentsByPage(page).length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="py-12 text-center">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Belum ada konten untuk halaman ini</p>
                </CardContent>
              </Card>
            ) : (
              getContentsByPage(page).map((content) => (
                <Card key={content.id} className="border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {content.section_key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                            <Badge variant={content.is_active ? 'default' : 'secondary'}>
                              {content.is_active ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                          </CardTitle>
                          <CardDescription>Section: {content.section_key}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleActive(content)}
                          title={content.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                          {content.is_active ? (
                            <Eye className="w-4 h-4 text-primary" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </Button>
                        {editingId !== content.id && (
                          <Button variant="outline" size="sm" onClick={() => handleEdit(content)}>
                            Edit
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {editingId === content.id ? (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Judul</Label>
                            <Input
                              value={formData.title || ''}
                              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                              placeholder="Judul section"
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
                          <Label>Konten (JSON)</Label>
                          <Textarea
                            value={typeof formData.content === 'string' ? formData.content : JSON.stringify(formData.content, null, 2)}
                            onChange={(e) => {
                              try {
                                setFormData({ ...formData, content: JSON.parse(e.target.value) });
                              } catch {
                                setFormData({ ...formData, content: e.target.value });
                              }
                            }}
                            placeholder='{"items": []}'
                            rows={6}
                            className="font-mono text-sm"
                          />
                          <p className="text-xs text-muted-foreground">
                            Format JSON untuk konten dinamis
                          </p>
                        </div>

                        <Separator />

                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={handleCancel}>
                            Batal
                          </Button>
                          <Button 
                            onClick={() => handleSave(content.id)}
                            disabled={updatePageContent.isPending}
                            className="bg-primary hover:bg-primary/90"
                          >
                            <Save className="w-4 h-4 mr-2" />
                            Simpan
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sm">
                        {content.title && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-muted-foreground w-20">Judul:</span>
                            <span className="text-foreground">{content.title}</span>
                          </div>
                        )}
                        {content.subtitle && (
                          <div className="flex items-start gap-2">
                            <span className="font-medium text-muted-foreground w-20">Subtitle:</span>
                            <span className="text-foreground">{content.subtitle}</span>
                          </div>
                        )}
                        <div className="flex items-start gap-2">
                          <span className="font-medium text-muted-foreground w-20">Konten:</span>
                          <code className="text-xs bg-muted px-2 py-1 rounded text-foreground">
                            {JSON.stringify(content.content).slice(0, 100)}...
                          </code>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default AdminPageContent;
