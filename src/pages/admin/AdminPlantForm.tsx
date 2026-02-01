import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Loader2, 
  ArrowLeft, 
  Leaf, 
  Save,
  Info,
  Sun,
  Truck,
  ShieldAlert,
  Globe,
  ImageIcon,
  Package,
  CheckCircle,
  Wand2,
} from 'lucide-react';
import { generateSKU, generateBatchNumber } from '@/lib/skuGenerator';
import { toast } from 'sonner';
import { useVarieties } from '@/hooks/useVarieties';
import { 
  PlantImage, 
  PlantFormData, 
  initialPlantFormData, 
  plantToFormData, 
  formDataToPlant,
  Plant,
} from '@/types/admin';
import PlantImageGallery from '@/components/admin/PlantImageGallery';
import { uploadPlantImages } from '@/lib/imageProcessingService';
import { useWatermarkSettings } from '@/hooks/useWatermarkSettings';

/**
 * AdminPlantForm - Tab-based plant add/edit form
 * 
 * Reorganized with tabbed sections for better UX:
 * - Sticky header with actions
 * - Tab navigation for logical groupings
 * - Better mobile experience
 */
const AdminPlantForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  
  const isEditing = !!id && id !== 'new';
  const defaultVarietyId = searchParams.get('variety') || '';
  const defaultSpeciesId = searchParams.get('species') || '';
  
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState<PlantFormData>({
    ...initialPlantFormData,
    variety_id: defaultVarietyId,
    species_id: defaultSpeciesId,
  });
  const [plantImages, setPlantImages] = useState<PlantImage[]>([]);
  const [pendingUploads, setPendingUploads] = useState<File[]>([]);
  
  const { 
    settings: watermarkSettings, 
    sizeMultiplier, 
    diagonalSizeMultiplier, 
    logoSizeMultiplier, 
    qualityValue 
  } = useWatermarkSettings();
  
  const { varieties } = useVarieties(false, true);
  const selectedVariety = varieties.find(v => v.id === formData.variety_id);
  const speciesList = selectedVariety?.species || [];

  // Auto-generate SKU and Batch Number for new plants
  useEffect(() => {
    if (!isEditing && !formData.sku && !formData.batch_number) {
      const selectedVarietyName = varieties.find(v => v.id === formData.variety_id)?.name;
      setFormData(prev => ({
        ...prev,
        sku: generateSKU(selectedVarietyName),
        batch_number: generateBatchNumber(),
      }));
    }
  }, [isEditing, varieties]);

  // Regenerate SKU when variety changes (only for new plants with auto-generated SKU)
  useEffect(() => {
    if (!isEditing && formData.variety_id && formData.sku?.startsWith('PLT-')) {
      const selectedVarietyName = varieties.find(v => v.id === formData.variety_id)?.name;
      const currentVarietyCode = formData.sku.split('-')[1];
      const newVarietyCode = selectedVarietyName 
        ? (selectedVarietyName.length >= 2 
            ? selectedVarietyName.split(/\s+/).length >= 2
              ? (selectedVarietyName.split(/\s+/)[0][0] + selectedVarietyName.split(/\s+/)[1][0] + selectedVarietyName.split(/\s+/)[1].slice(-1)).toUpperCase().slice(0, 3)
              : (selectedVarietyName[0] + selectedVarietyName[Math.floor(selectedVarietyName.length / 2)] + selectedVarietyName[selectedVarietyName.length - 1]).toUpperCase()
            : 'GEN')
        : 'GEN';
      
      // Only regenerate if variety code changed
      if (currentVarietyCode !== newVarietyCode) {
        setFormData(prev => ({
          ...prev,
          sku: generateSKU(selectedVarietyName),
        }));
      }
    }
  }, [formData.variety_id, varieties, isEditing]);

  useEffect(() => {
    if (isEditing) {
      loadPlant();
    }
  }, [id]);

  const loadPlant = async () => {
    try {
      setIsLoading(true);
      
      const { data: plant, error } = await supabase
        .from('plants')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      if (plant) {
        setFormData(plantToFormData(plant as Plant));
        
        const { data: images } = await supabase
          .from('plant_images')
          .select('*')
          .eq('plant_id', id)
          .order('sort_order', { ascending: true });
        
        setPlantImages((images || []) as PlantImage[]);
      }
    } catch (error) {
      console.error('Error loading plant:', error);
      toast.error('Gagal memuat data tanaman');
      navigate('/admin/plants');
    } finally {
      setIsLoading(false);
    }
  };

  const uploadPendingImages = async (plantId: string, existingImagesCount: number = 0) => {
    if (pendingUploads.length === 0) return;

    const result = await uploadPlantImages(
      plantId,
      pendingUploads.map(file => ({ file })),
      {
        startSortOrder: existingImagesCount,
        setFirstAsPrimary: existingImagesCount === 0,
        enableWatermark: !!watermarkSettings,
        watermarkOptions: watermarkSettings ? {
          settings: watermarkSettings,
          sizeMultiplier,
          diagonalSizeMultiplier,
          logoSizeMultiplier,
          qualityValue
        } : undefined,
        onProgress: (current, total, progress) => {
          console.log(`Uploading ${current}/${total}: ${progress}%`);
        }
      }
    );

    if (result.failedCount > 0) {
      console.error('Some uploads failed:', result.errors);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nama tanaman wajib diisi');
      setActiveTab('basic');
      return;
    }

    setIsSaving(true);

    try {
      // Ensure SKU and Batch Number are never empty
      const selectedVarietyName = varieties.find(v => v.id === formData.variety_id)?.name;
      const finalFormData = {
        ...formData,
        sku: formData.sku?.trim() || generateSKU(selectedVarietyName),
        batch_number: formData.batch_number?.trim() || generateBatchNumber(),
      };

      const plantData = formDataToPlant(finalFormData);

      if (isEditing) {
        const { error } = await supabase
          .from('plants')
          .update(plantData)
          .eq('id', id);

        if (error) throw error;
        toast.success('Tanaman berhasil diperbarui');
      } else {
        const { data: newPlant, error } = await supabase
          .from('plants')
          .insert([plantData])
          .select()
          .single();
        
        if (error) throw error;

        if (pendingUploads.length > 0 && newPlant) {
          await uploadPendingImages(newPlant.id);
          toast.success(`Tanaman dan ${pendingUploads.length} gambar berhasil ditambahkan`);
        } else {
          toast.success('Tanaman berhasil ditambahkan');
        }
      }

      navigate('/admin/plants');
    } catch (error: any) {
      console.error('Error saving plant:', error);
      toast.error(error.message || 'Gagal menyimpan tanaman');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFieldChange = (field: keyof PlantFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'variety_id') {
      setFormData(prev => ({ ...prev, species_id: '' }));
    }
  };

  // Check if section has data
  const hasBasicData = formData.name || formData.scientific_name || formData.description;
  const hasPricingData = formData.price || formData.stock;
  const hasCareData = formData.light_requirement || formData.watering_amount || formData.care_difficulty;
  const hasShippingData = formData.shipping_risk || formData.is_fragile || formData.packaging_notes;
  const hasOriginData = formData.origin_country || formData.native_habitat;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const tabs = [
    { id: 'basic', label: 'Dasar', icon: Info, hasData: hasBasicData },
    { id: 'images', label: 'Foto', icon: ImageIcon, hasData: plantImages.length > 0 || pendingUploads.length > 0 },
    { id: 'pricing', label: 'Harga & Stok', icon: Package, hasData: hasPricingData },
    { id: 'care', label: 'Perawatan', icon: Sun, hasData: hasCareData },
    { id: 'shipping', label: 'Pengiriman', icon: Truck, hasData: hasShippingData },
    { id: 'safety', label: 'Keamanan', icon: ShieldAlert, hasData: formData.is_toxic },
    { id: 'origin', label: 'Asal', icon: Globe, hasData: hasOriginData },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 -mx-4 lg:-mx-8 px-4 lg:px-8 py-4 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/admin/plants')}
              className="shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg lg:text-xl font-serif font-semibold text-foreground flex items-center gap-2 truncate">
                <Leaf className="w-5 h-5 text-primary shrink-0" />
                <span className="truncate">{isEditing ? formData.name || 'Edit Tanaman' : 'Tambah Tanaman'}</span>
              </h1>
              {isEditing && (
                <p className="text-xs text-muted-foreground hidden sm:block">
                  Perbarui informasi tanaman
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <Button 
              type="button" 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/admin/plants')}
              disabled={isSaving}
              className="hidden sm:flex"
            >
              Batal
            </Button>
            <Button 
              type="submit" 
              size="sm"
              disabled={isSaving}
              onClick={handleSubmit}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span className="ml-2 hidden sm:inline">
                {isEditing ? 'Simpan' : 'Tambah'}
              </span>
            </Button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Tab Navigation */}
          <TabsList className="w-full h-auto flex-wrap gap-1 p-1 bg-muted/50">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-1.5 text-xs sm:text-sm px-2 sm:px-3 py-1.5 data-[state=active]:bg-background"
              >
                <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.hasData && (
                  <CheckCircle className="w-3 h-3 text-primary" />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tab: Basic Info */}
          <TabsContent value="basic" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-6">
                {/* Category & Featured - Priority info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="variety">Kategori <span className="text-destructive">*</span></Label>
                    <Select
                      value={formData.variety_id}
                      onValueChange={(value) => handleFieldChange('variety_id', value)}
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        {varieties.map((variety) => (
                          <SelectItem key={variety.id} value={variety.id}>
                            {variety.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {speciesList.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="species">Subkategori</Label>
                      <Select
                        value={formData.species_id}
                        onValueChange={(value) => handleFieldChange('species_id', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih subkategori" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          {speciesList.map((sp) => (
                            <SelectItem key={sp.id} value={sp.id}>
                              {sp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3 p-3 border border-border rounded-lg bg-muted/30">
                    <Switch
                      id="is_featured"
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => handleFieldChange('is_featured', checked)}
                    />
                    <div>
                      <Label htmlFor="is_featured" className="cursor-pointer">Produk Unggulan</Label>
                      <p className="text-xs text-muted-foreground">Tampil di halaman utama</p>
                    </div>
                  </div>
                </div>

                {/* Names Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Identitas</Badge>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Nama Tanaman <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Contoh: Monstera Deliciosa"
                        className="bg-background"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="scientific_name">Nama Ilmiah</Label>
                      <Input
                        id="scientific_name"
                        value={formData.scientific_name}
                        onChange={(e) => handleFieldChange('scientific_name', e.target.value)}
                        placeholder="Contoh: Monstera deliciosa"
                        className="italic bg-background"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="local_name">Nama Lokal</Label>
                      <Input
                        id="local_name"
                        value={formData.local_name}
                        onChange={(e) => handleFieldChange('local_name', e.target.value)}
                        placeholder="Contoh: Janda Bolong"
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    placeholder="Deskripsi lengkap tentang tanaman ini..."
                    rows={4}
                    className="resize-none bg-background"
                  />
                </div>

                {/* Product Codes */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">Kode Produk</Badge>
                    </h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const selectedVarietyName = varieties.find(v => v.id === formData.variety_id)?.name;
                        handleFieldChange('sku', generateSKU(selectedVarietyName));
                        handleFieldChange('batch_number', generateBatchNumber());
                        toast.success('SKU & Batch Number berhasil di-generate');
                      }}
                      className="h-8 gap-1.5"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Auto Generate</span>
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sku" className="flex items-center justify-between">
                        <span>SKU</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const selectedVarietyName = varieties.find(v => v.id === formData.variety_id)?.name;
                            handleFieldChange('sku', generateSKU(selectedVarietyName));
                            toast.success('SKU berhasil di-generate');
                          }}
                          className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Wand2 className="w-3 h-3 mr-1" />
                          Generate
                        </Button>
                      </Label>
                      <Input
                        id="sku"
                        value={formData.sku}
                        onChange={(e) => handleFieldChange('sku', e.target.value.toUpperCase())}
                        placeholder="PLT-XXX-YYMMDD-XXXX"
                        className="bg-background font-mono text-sm"
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Format: PLT-{'{kategori}'}-{'{tanggal}'}-{'{random}'}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="batch_number" className="flex items-center justify-between">
                        <span>Batch Number</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            handleFieldChange('batch_number', generateBatchNumber());
                            toast.success('Batch Number berhasil di-generate');
                          }}
                          className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Wand2 className="w-3 h-3 mr-1" />
                          Generate
                        </Button>
                      </Label>
                      <Input
                        id="batch_number"
                        value={formData.batch_number}
                        onChange={(e) => handleFieldChange('batch_number', e.target.value.toUpperCase())}
                        placeholder="BTH-YYMM-XXXXX"
                        className="bg-background font-mono text-sm"
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Format: BTH-{'{bulan}'}-{'{random}'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Images */}
          <TabsContent value="images" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6">
                <PlantImageGallery
                  plantId={isEditing ? id! : null}
                  images={plantImages}
                  onImagesChange={setPlantImages}
                  isNewPlant={!isEditing}
                  pendingUploads={pendingUploads}
                  onPendingUploadsChange={setPendingUploads}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Pricing & Stock */}
          <TabsContent value="pricing" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-6">
                {/* Pricing */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Harga</Badge>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Harga (Rp)</Label>
                      <Input
                        id="price"
                        type="number"
                        value={formData.price}
                        onChange={(e) => handleFieldChange('price', e.target.value)}
                        placeholder="0"
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="wholesale_price">Harga Grosir</Label>
                      <Input
                        id="wholesale_price"
                        type="number"
                        value={formData.wholesale_price}
                        onChange={(e) => handleFieldChange('wholesale_price', e.target.value)}
                        placeholder="0"
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock">Stok</Label>
                      <Input
                        id="stock"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => handleFieldChange('stock', e.target.value)}
                        placeholder="0"
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="min_order_qty">Min. Order</Label>
                      <Input
                        id="min_order_qty"
                        type="number"
                        value={formData.min_order_qty}
                        onChange={(e) => handleFieldChange('min_order_qty', e.target.value)}
                        placeholder="1"
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>

                {/* Availability */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Ketersediaan</Badge>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stock_status">Status</Label>
                      <Select
                        value={formData.stock_status}
                        onValueChange={(value) => handleFieldChange('stock_status', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="available">Tersedia</SelectItem>
                          <SelectItem value="limited">Terbatas</SelectItem>
                          <SelectItem value="preorder">Pre-order</SelectItem>
                          <SelectItem value="sold_out">Habis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="availability_note">Catatan</Label>
                      <Input
                        id="availability_note"
                        value={formData.availability_note}
                        onChange={(e) => handleFieldChange('availability_note', e.target.value)}
                        placeholder="Contoh: Tersedia minggu depan"
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Care Requirements */}
          <TabsContent value="care" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-6">
                {/* Environment */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Lingkungan</Badge>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="light_requirement">Cahaya</Label>
                      <Select
                        value={formData.light_requirement}
                        onValueChange={(value) => handleFieldChange('light_requirement', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="low">Rendah</SelectItem>
                          <SelectItem value="bright_indirect">Terang Tidak Langsung</SelectItem>
                          <SelectItem value="partial_shade">Teduh Sebagian</SelectItem>
                          <SelectItem value="full_sun">Matahari Penuh</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="humidity">Kelembaban</Label>
                      <Select
                        value={formData.humidity}
                        onValueChange={(value) => handleFieldChange('humidity', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="low">Rendah</SelectItem>
                          <SelectItem value="medium">Sedang</SelectItem>
                          <SelectItem value="high">Tinggi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="watering_amount">Penyiraman</Label>
                      <Select
                        value={formData.watering_amount}
                        onValueChange={(value) => handleFieldChange('watering_amount', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="light">Sedikit</SelectItem>
                          <SelectItem value="moderate">Sedang</SelectItem>
                          <SelectItem value="heavy">Banyak</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="care_difficulty">Kesulitan</Label>
                      <Select
                        value={formData.care_difficulty}
                        onValueChange={(value) => handleFieldChange('care_difficulty', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="beginner">Pemula</SelectItem>
                          <SelectItem value="intermediate">Menengah</SelectItem>
                          <SelectItem value="advanced">Ahli</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Growth */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Pertumbuhan</Badge>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="growth_rate">Kecepatan</Label>
                      <Select
                        value={formData.growth_rate}
                        onValueChange={(value) => handleFieldChange('growth_rate', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="slow">Lambat</SelectItem>
                          <SelectItem value="moderate">Sedang</SelectItem>
                          <SelectItem value="fast">Cepat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lifespan">Masa Hidup</Label>
                      <Select
                        value={formData.lifespan}
                        onValueChange={(value) => handleFieldChange('lifespan', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="annual">Tahunan</SelectItem>
                          <SelectItem value="biennial">Dwi-tahunan</SelectItem>
                          <SelectItem value="perennial">Abadi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mature_size_description">Ukuran Dewasa</Label>
                      <Input
                        id="mature_size_description"
                        value={formData.mature_size_description}
                        onChange={(e) => handleFieldChange('mature_size_description', e.target.value)}
                        placeholder="Contoh: 50-100cm"
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>

                {/* Care Tips */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Tips</Badge>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="watering_frequency">Frekuensi Siram</Label>
                      <Input
                        id="watering_frequency"
                        value={formData.watering_frequency}
                        onChange={(e) => handleFieldChange('watering_frequency', e.target.value)}
                        placeholder="Contoh: 2x seminggu"
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="care_tips">Tips Perawatan</Label>
                      <Textarea
                        id="care_tips"
                        value={formData.care_tips}
                        onChange={(e) => handleFieldChange('care_tips', e.target.value)}
                        placeholder="Tips khusus..."
                        rows={2}
                        className="resize-none bg-background"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Shipping */}
          <TabsContent value="shipping" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="shipping_risk">Risiko Pengiriman</Label>
                      <Select
                        value={formData.shipping_risk}
                        onValueChange={(value) => handleFieldChange('shipping_risk', value)}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Pilih risiko" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="low">Rendah</SelectItem>
                          <SelectItem value="medium">Sedang</SelectItem>
                          <SelectItem value="high">Tinggi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="packaging_notes">Catatan Pengemasan</Label>
                      <Textarea
                        id="packaging_notes"
                        value={formData.packaging_notes}
                        onChange={(e) => handleFieldChange('packaging_notes', e.target.value)}
                        placeholder="Instruksi khusus pengemasan..."
                        rows={3}
                        className="resize-none bg-background"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/30">
                      <div>
                        <Label htmlFor="is_fragile">Mudah Pecah</Label>
                        <p className="text-xs text-muted-foreground">Butuh penanganan ekstra</p>
                      </div>
                      <Switch
                        id="is_fragile"
                        checked={formData.is_fragile}
                        onCheckedChange={(checked) => handleFieldChange('is_fragile', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/30">
                      <div>
                        <Label htmlFor="requires_heat_pack">Perlu Heat Pack</Label>
                        <p className="text-xs text-muted-foreground">Untuk cuaca dingin</p>
                      </div>
                      <Switch
                        id="requires_heat_pack"
                        checked={formData.requires_heat_pack}
                        onCheckedChange={(checked) => handleFieldChange('requires_heat_pack', checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Safety */}
          <TabsContent value="safety" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-destructive/30 rounded-lg bg-destructive/5">
                      <div>
                        <Label htmlFor="is_toxic">Beracun</Label>
                        <p className="text-xs text-muted-foreground">Mengandung zat berbahaya</p>
                      </div>
                      <Switch
                        id="is_toxic"
                        checked={formData.is_toxic}
                        onCheckedChange={(checked) => handleFieldChange('is_toxic', checked)}
                      />
                    </div>
                    
                    {formData.is_toxic && (
                      <div className="space-y-2">
                        <Label htmlFor="toxicity_details">Detail Toxicity</Label>
                        <Textarea
                          id="toxicity_details"
                          value={formData.toxicity_details}
                          onChange={(e) => handleFieldChange('toxicity_details', e.target.value)}
                          placeholder="Jelaskan bagian beracun dan efeknya..."
                          rows={3}
                          className="resize-none bg-background"
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/30">
                      <div>
                        <Label htmlFor="pet_safe">Aman untuk Hewan</Label>
                        <p className="text-xs text-muted-foreground">Tidak berbahaya untuk pet</p>
                      </div>
                      <Switch
                        id="pet_safe"
                        checked={formData.pet_safe}
                        onCheckedChange={(checked) => handleFieldChange('pet_safe', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-muted/30">
                      <div>
                        <Label htmlFor="child_safe">Aman untuk Anak</Label>
                        <p className="text-xs text-muted-foreground">Tidak berbahaya untuk anak</p>
                      </div>
                      <Switch
                        id="child_safe"
                        checked={formData.child_safe}
                        onCheckedChange={(checked) => handleFieldChange('child_safe', checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Origin */}
          <TabsContent value="origin" className="space-y-6 mt-0">
            <Card>
              <CardContent className="p-4 lg:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="origin_country">Negara Asal</Label>
                    <Input
                      id="origin_country"
                      value={formData.origin_country}
                      onChange={(e) => handleFieldChange('origin_country', e.target.value)}
                      placeholder="Contoh: Indonesia, Thailand"
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="native_habitat">Habitat Asli</Label>
                    <Textarea
                      id="native_habitat"
                      value={formData.native_habitat}
                      onChange={(e) => handleFieldChange('native_habitat', e.target.value)}
                      placeholder="Deskripsi habitat asli..."
                      rows={3}
                      className="resize-none bg-background"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  );
};

export default AdminPlantForm;
