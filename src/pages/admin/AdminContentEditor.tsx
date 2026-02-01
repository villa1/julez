import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { usePageContents, useUpdatePageContent, PageContent } from '@/hooks/usePageContent';
import { 
  Save, 
  Eye, 
  Sparkles, 
  Layout, 
  BarChart3, 
  MessageSquare,
  Plus,
  Trash2,
  GripVertical,
  Shield,
  Truck,
  Award,
  Leaf,
  Users,
  Clock,
  Heart,
  Star,
  Check,
  Sprout,
  Package,
  LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

// Icon map for preview
const iconMap: Record<string, LucideIcon> = {
  Shield, Truck, Award, Leaf, Users, Clock, Heart, Star, Check, Sprout,
};

const availableIcons = Object.keys(iconMap);

interface FeatureItem {
  icon: string;
  title: string;
  description: string;
}

interface StatItem {
  value: string;
  label: string;
}

interface CTAContent {
  button_text: string;
  button_link: string;
}

type DisplayMode = 'featured' | 'random' | 'latest';

interface ProductsSettings {
  display_count: number;
  display_mode: DisplayMode;
}

const AdminContentEditor = () => {
  const { data: pageContents, isLoading } = usePageContents('home');
  const updatePageContent = useUpdatePageContent();
  
  const [activeSection, setActiveSection] = useState<string>('features');
  const [featuresData, setFeaturesData] = useState<{ title: string; subtitle: string; items: FeatureItem[] }>({
    title: '',
    subtitle: '',
    items: [],
  });
  const [statsData, setStatsData] = useState<{ title: string; items: StatItem[] }>({
    title: '',
    items: [],
  });
  const [ctaData, setCtaData] = useState<{ title: string; subtitle: string; content: CTAContent }>({
    title: '',
    subtitle: '',
    content: { button_text: '', button_link: '' },
  });
  const [productsData, setProductsData] = useState<{ title: string; subtitle: string; settings: ProductsSettings }>({
    title: '',
    subtitle: '',
    settings: { display_count: 4, display_mode: 'featured' },
  });

  const [hasChanges, setHasChanges] = useState(false);

  // Load data from database
  useEffect(() => {
    if (pageContents) {
      const featuresSection = pageContents.find(c => c.section_key === 'features');
      const statsSection = pageContents.find(c => c.section_key === 'stats');
      const ctaSection = pageContents.find(c => c.section_key === 'cta');
      const productsSection = pageContents.find(c => c.section_key === 'products');

      if (featuresSection) {
        setFeaturesData({
          title: featuresSection.title || '',
          subtitle: featuresSection.subtitle || '',
          items: (featuresSection.content as any)?.items || [],
        });
      }

      if (statsSection) {
        setStatsData({
          title: statsSection.title || '',
          items: (statsSection.content as any)?.items || [],
        });
      }

      if (ctaSection) {
        setCtaData({
          title: ctaSection.title || '',
          subtitle: ctaSection.subtitle || '',
          content: {
            button_text: (ctaSection.content as any)?.button_text || '',
            button_link: (ctaSection.content as any)?.button_link || '',
          },
        });
      }

      if (productsSection) {
        // Support legacy show_featured_only field for backward compatibility
        const legacyMode = (productsSection.content as any)?.show_featured_only;
        const displayMode: DisplayMode = (productsSection.content as any)?.display_mode || 
          (legacyMode === true ? 'featured' : legacyMode === false ? 'latest' : 'featured');
        
        setProductsData({
          title: productsSection.title || '',
          subtitle: productsSection.subtitle || '',
          settings: {
            display_count: (productsSection.content as any)?.display_count || 4,
            display_mode: displayMode,
          },
        });
      }
    }
  }, [pageContents]);

  const getSectionId = (sectionKey: string) => {
    return pageContents?.find(c => c.section_key === sectionKey)?.id;
  };

  const handleSaveFeatures = async () => {
    const id = getSectionId('features');
    if (!id) return;

    await updatePageContent.mutateAsync({
      id,
      title: featuresData.title,
      subtitle: featuresData.subtitle,
      content: { items: featuresData.items as unknown as any[] },
    });
    setHasChanges(false);
    toast.success('Features section berhasil disimpan');
  };

  const handleSaveStats = async () => {
    const id = getSectionId('stats');
    if (!id) return;

    await updatePageContent.mutateAsync({
      id,
      title: statsData.title,
      content: { items: statsData.items as unknown as any[] },
    });
    setHasChanges(false);
    toast.success('Stats section berhasil disimpan');
  };

  const handleSaveCTA = async () => {
    const id = getSectionId('cta');
    if (!id) return;

    await updatePageContent.mutateAsync({
      id,
      title: ctaData.title,
      subtitle: ctaData.subtitle,
      content: ctaData.content as unknown as Record<string, any>,
    });
    setHasChanges(false);
    toast.success('CTA section berhasil disimpan');
  };

  const handleSaveProducts = async () => {
    const id = getSectionId('products');
    if (!id) return;

    await updatePageContent.mutateAsync({
      id,
      title: productsData.title,
      subtitle: productsData.subtitle,
      content: productsData.settings as unknown as Record<string, any>,
    });
    setHasChanges(false);
    toast.success('Products section berhasil disimpan');
  };

  // Feature item handlers
  const addFeatureItem = () => {
    setFeaturesData(prev => ({
      ...prev,
      items: [...prev.items, { icon: 'Leaf', title: '', description: '' }],
    }));
    setHasChanges(true);
  };

  const updateFeatureItem = (index: number, field: keyof FeatureItem, value: string) => {
    setFeaturesData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));
    setHasChanges(true);
  };

  const removeFeatureItem = (index: number) => {
    setFeaturesData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
    setHasChanges(true);
  };

  // Stat item handlers
  const addStatItem = () => {
    setStatsData(prev => ({
      ...prev,
      items: [...prev.items, { value: '', label: '' }],
    }));
    setHasChanges(true);
  };

  const updateStatItem = (index: number, field: keyof StatItem, value: string) => {
    setStatsData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));
    setHasChanges(true);
  };

  const removeStatItem = (index: number) => {
    setStatsData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
    setHasChanges(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Editor Konten</h1>
          <p className="text-muted-foreground">Edit konten section dengan preview langsung</p>
        </div>
        {hasChanges && (
          <Badge variant="outline" className="bg-accent text-accent-foreground border-border">
            Ada perubahan belum disimpan
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Editor
            </CardTitle>
            <CardDescription>Edit konten section yang ingin diubah</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeSection} onValueChange={setActiveSection}>
              <TabsList className="w-full mb-6">
                <TabsTrigger value="features" className="flex-1 gap-2">
                  <Layout className="w-4 h-4" />
                  Features
                </TabsTrigger>
                <TabsTrigger value="products" className="flex-1 gap-2">
                  <Package className="w-4 h-4" />
                  Produk
                </TabsTrigger>
                <TabsTrigger value="stats" className="flex-1 gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Stats
                </TabsTrigger>
                <TabsTrigger value="cta" className="flex-1 gap-2">
                  <MessageSquare className="w-4 h-4" />
                  CTA
                </TabsTrigger>
              </TabsList>

              {/* Features Editor */}
              <TabsContent value="features" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Judul Section</Label>
                    <Input
                      value={featuresData.title}
                      onChange={(e) => {
                        setFeaturesData(prev => ({ ...prev, title: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Mengapa Memilih Kami?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Subtitle</Label>
                    <Input
                      value={featuresData.subtitle}
                      onChange={(e) => {
                        setFeaturesData(prev => ({ ...prev, subtitle: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Keunggulan kami"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Feature Items</Label>
                    <Button variant="outline" size="sm" onClick={addFeatureItem}>
                      <Plus className="w-4 h-4 mr-1" />
                      Tambah
                    </Button>
                  </div>

                  <AnimatePresence>
                    {featuresData.items.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 border rounded-lg space-y-3 bg-muted/30"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <GripVertical className="w-4 h-4" />
                            <span className="text-sm font-medium">Item {index + 1}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => removeFeatureItem(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid gap-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Icon</Label>
                            <select
                              value={item.icon}
                              onChange={(e) => updateFeatureItem(index, 'icon', e.target.value)}
                              className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                            >
                              {availableIcons.map(icon => (
                                <option key={icon} value={icon}>{icon}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Judul</Label>
                            <Input
                              value={item.title}
                              onChange={(e) => updateFeatureItem(index, 'title', e.target.value)}
                              placeholder="Judul fitur"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Deskripsi</Label>
                            <Textarea
                              value={item.description}
                              onChange={(e) => updateFeatureItem(index, 'description', e.target.value)}
                              placeholder="Deskripsi singkat"
                              rows={2}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <Button onClick={handleSaveFeatures} disabled={updatePageContent.isPending} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Features
                </Button>
              </TabsContent>

              {/* Products Editor */}
              <TabsContent value="products" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Judul Section</Label>
                    <Input
                      value={productsData.title}
                      onChange={(e) => {
                        setProductsData(prev => ({ ...prev, title: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Produk Utama"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Subtitle</Label>
                    <Input
                      value={productsData.subtitle}
                      onChange={(e) => {
                        setProductsData(prev => ({ ...prev, subtitle: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Koleksi tanaman unggulan"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label>Pengaturan Tampilan</Label>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Jumlah Produk Ditampilkan</Label>
                      <select
                        value={productsData.settings.display_count}
                        onChange={(e) => {
                          setProductsData(prev => ({
                            ...prev,
                            settings: { ...prev.settings, display_count: parseInt(e.target.value) }
                          }));
                          setHasChanges(true);
                        }}
                        className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                      >
                        <option value={4}>4 Produk</option>
                        <option value={6}>6 Produk</option>
                        <option value={8}>8 Produk</option>
                        <option value={12}>12 Produk</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Mode Tampilan</Label>
                      <select
                        value={productsData.settings.display_mode}
                        onChange={(e) => {
                          setProductsData(prev => ({
                            ...prev,
                            settings: { ...prev.settings, display_mode: e.target.value as DisplayMode }
                          }));
                          setHasChanges(true);
                        }}
                        className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                      >
                        <option value="featured">⭐ Produk Unggulan</option>
                        <option value="random">🎲 Acak (Random)</option>
                        <option value="latest">📅 Terbaru</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 bg-muted/30 rounded-lg text-sm text-muted-foreground space-y-2">
                    <p className="font-medium text-foreground">💡 Mode Tampilan:</p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li><strong>Produk Unggulan:</strong> Tampilkan hanya produk yang ditandai sebagai unggulan</li>
                      <li><strong>Acak (Random):</strong> Tampilkan produk secara acak setiap kali halaman dimuat</li>
                      <li><strong>Terbaru:</strong> Tampilkan produk terbaru berdasarkan waktu ditambahkan</li>
                    </ul>
                    <p className="mt-2 text-xs">Untuk menandai produk sebagai unggulan, edit produk di <strong>Admin &gt; Plants</strong>.</p>
                  </div>
                </div>

                <Button onClick={handleSaveProducts} disabled={updatePageContent.isPending} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Produk Utama
                </Button>
              </TabsContent>

              {/* Stats Editor */}
              <TabsContent value="stats" className="space-y-4">
                <div className="space-y-2">
                  <Label>Judul Section</Label>
                  <Input
                    value={statsData.title}
                    onChange={(e) => {
                      setStatsData(prev => ({ ...prev, title: e.target.value }));
                      setHasChanges(true);
                    }}
                    placeholder="Partner Terpercaya Sejak 2010"
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Stat Items</Label>
                    <Button variant="outline" size="sm" onClick={addStatItem}>
                      <Plus className="w-4 h-4 mr-1" />
                      Tambah
                    </Button>
                  </div>

                  <AnimatePresence>
                    {statsData.items.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 border rounded-lg space-y-3 bg-muted/30"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Stat {index + 1}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => removeStatItem(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Nilai</Label>
                            <Input
                              value={item.value}
                              onChange={(e) => updateStatItem(index, 'value', e.target.value)}
                              placeholder="500+"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Label</Label>
                            <Input
                              value={item.label}
                              onChange={(e) => updateStatItem(index, 'label', e.target.value)}
                              placeholder="Proyek Selesai"
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <Button onClick={handleSaveStats} disabled={updatePageContent.isPending} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Stats
                </Button>
              </TabsContent>

              {/* CTA Editor */}
              <TabsContent value="cta" className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Judul</Label>
                    <Input
                      value={ctaData.title}
                      onChange={(e) => {
                        setCtaData(prev => ({ ...prev, title: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Siap Mempercantik Ruangan Anda?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Subtitle</Label>
                    <Textarea
                      value={ctaData.subtitle}
                      onChange={(e) => {
                        setCtaData(prev => ({ ...prev, subtitle: e.target.value }));
                        setHasChanges(true);
                      }}
                      placeholder="Hubungi kami sekarang untuk konsultasi gratis"
                      rows={2}
                    />
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Teks Tombol</Label>
                      <Input
                        value={ctaData.content.button_text}
                        onChange={(e) => {
                          setCtaData(prev => ({ 
                            ...prev, 
                            content: { ...prev.content, button_text: e.target.value }
                          }));
                          setHasChanges(true);
                        }}
                        placeholder="Hubungi Kami"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Link Tombol</Label>
                      <Input
                        value={ctaData.content.button_link}
                        onChange={(e) => {
                          setCtaData(prev => ({ 
                            ...prev, 
                            content: { ...prev.content, button_link: e.target.value }
                          }));
                          setHasChanges(true);
                        }}
                        placeholder="https://wa.me/..."
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveCTA} disabled={updatePageContent.isPending} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Simpan CTA
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Preview Panel */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Preview Langsung
            </CardTitle>
            <CardDescription>Lihat perubahan secara real-time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg p-4 bg-background min-h-[400px]">
              {activeSection === 'features' && (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    {featuresData.subtitle && (
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {featuresData.subtitle}
                      </p>
                    )}
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      {featuresData.title || 'Judul Section'}
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {featuresData.items.length === 0 ? (
                      <div className="col-span-2 text-center py-8 text-muted-foreground">
                        Belum ada item. Klik "Tambah" untuk menambahkan.
                      </div>
                    ) : (
                      featuresData.items.map((item, index) => {
                        const IconComponent = iconMap[item.icon] || Leaf;
                        return (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-card rounded-lg p-4 border shadow-sm"
                          >
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                              <IconComponent className="w-4 h-4 text-primary" />
                            </div>
                            <h4 className="font-semibold text-sm text-foreground mb-1">
                              {item.title || 'Judul'}
                            </h4>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {item.description || 'Deskripsi'}
                            </p>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {activeSection === 'products' && (
                <div className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      {productsData.title || 'Produk Utama'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {productsData.subtitle || 'Koleksi tanaman unggulan'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Array.from({ length: productsData.settings.display_count }).map((_, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-card rounded-lg border overflow-hidden"
                      >
                        <div className="aspect-square bg-muted flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground/30" />
                        </div>
                        <div className="p-2">
                          <div className="h-2 w-12 bg-muted rounded mb-1" />
                          <div className="h-3 w-full bg-muted rounded mb-1" />
                          <div className="h-3 w-3/4 bg-muted rounded" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="text-center text-xs text-muted-foreground pt-2">
                    Menampilkan {productsData.settings.display_count} produk • 
                    {productsData.settings.display_mode === 'featured' ? ' Unggulan' : 
                     productsData.settings.display_mode === 'random' ? ' Acak' : ' Terbaru'}
                  </div>
                </div>
              )}

              {activeSection === 'stats' && (
                <div className="bg-primary rounded-xl p-6">
                  <h3 className="font-serif text-lg font-bold text-primary-foreground text-center mb-4">
                    {statsData.title || 'Judul Section'}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {statsData.items.length === 0 ? (
                      <div className="col-span-2 text-center py-4 text-primary-foreground/60">
                        Belum ada item statistik
                      </div>
                    ) : (
                      statsData.items.map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-center"
                        >
                          <p className="font-serif text-2xl font-bold text-primary-foreground">
                            {item.value || '0'}
                          </p>
                          <p className="text-xs text-primary-foreground/70">
                            {item.label || 'Label'}
                          </p>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeSection === 'cta' && (
                <div className="bg-primary rounded-xl p-6 text-center">
                  <h3 className="font-serif text-xl font-bold text-primary-foreground mb-2">
                    {ctaData.title || 'Judul CTA'}
                  </h3>
                  <p className="text-sm text-primary-foreground/70 mb-4">
                    {ctaData.subtitle || 'Subtitle CTA'}
                  </p>
                  <Button 
                    className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  >
                    {ctaData.content.button_text || 'Button'}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminContentEditor;
