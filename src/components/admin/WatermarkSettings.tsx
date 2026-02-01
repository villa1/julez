import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { watermarkColors } from '@/hooks/useWatermarkSettings';
import { 
  Droplet, 
  Type, 
  Settings2, 
  ImageIcon, 
  ChevronDown, 
  ChevronUp,
  Move,
  Maximize2,
  Eye,
  Upload,
  X,
  Loader2,
  Palette,
  Square,
  Check,
  Sparkles
} from 'lucide-react';
import WatermarkPreview from './WatermarkPreview';
import WatermarkTestUpload from './WatermarkTestUpload';
import GradientColorPicker from './GradientColorPicker';

interface WatermarkSettingsProps {
  getSettingValue: (key: string) => string;
  handleChange: (key: string, value: string) => void;
}

type WatermarkPosition = 'bottom-right' | 'bottom-left' | 'center' | 'top-right' | 'top-left';
type WatermarkFont = 'serif' | 'sans' | 'script' | 'display' | 'mono';
type WatermarkType = 'text' | 'logo';
type WatermarkColorMode = 'solid' | 'gradient';
type GradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

const positionLabels: Record<WatermarkPosition, string> = {
  'bottom-right': 'Kanan Bawah',
  'bottom-left': 'Kiri Bawah',
  'center': 'Tengah',
  'top-right': 'Kanan Atas',
  'top-left': 'Kiri Atas',
};

const fontLabels: Record<WatermarkFont, { name: string; family: string }> = {
  'serif': { name: 'Serif (Elegan)', family: '"Playfair Display", Georgia, serif' },
  'sans': { name: 'Sans-serif (Modern)', family: '"Inter", system-ui, sans-serif' },
  'script': { name: 'Script (Dekoratif)', family: '"Brush Script MT", cursive' },
  'display': { name: 'Display (Bold)', family: '"Impact", "Haettenschweiler", sans-serif' },
  'mono': { name: 'Monospace (Teknis)', family: '"Courier New", monospace' },
};

const WatermarkSettings = ({ getSettingValue, handleChange }: WatermarkSettingsProps) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const opacityValue = parseFloat(getSettingValue('watermark_opacity')) || 0.7;
  const diagonalOpacity = parseFloat(getSettingValue('watermark_diagonal_opacity')) || 0.15;
  const diagonalEnabled = getSettingValue('watermark_diagonal_enabled') === 'true';
  const position = (getSettingValue('watermark_position') || 'bottom-right') as WatermarkPosition;
  const size = getSettingValue('watermark_size') || 'medium';
  const font = (getSettingValue('watermark_font') || 'serif') as WatermarkFont;
  const watermarkType = (getSettingValue('watermark_type') || 'text') as WatermarkType;
  const logoUrl = getSettingValue('watermark_logo_url') || '';
  
  // Color mode and values
  const colorMode = (getSettingValue('watermark_color_mode') || 'solid') as WatermarkColorMode;
  const color = getSettingValue('watermark_color') || '#FFFFFF';
  const gradientColor1 = getSettingValue('watermark_gradient_color1') || '#3B82F6';
  const gradientColor2 = getSettingValue('watermark_gradient_color2') || '#EC4899';
  const gradientDirection = (getSettingValue('watermark_gradient_direction') || 'horizontal') as GradientDirection;
  
  // Border settings
  const borderEnabled = getSettingValue('watermark_border_enabled') === 'true';
  const borderColor = getSettingValue('watermark_border_color') || '#000000';
  const borderWidth = parseFloat(getSettingValue('watermark_border_width')) || 2;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 2MB');
      return;
    }

    setIsUploading(true);

    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `watermark-logo-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('watermark-logos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('watermark-logos')
        .getPublicUrl(filePath);

      handleChange('watermark_logo_url', publicUrl);
      toast.success('Logo berhasil diunggah');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Gagal mengunggah logo. Pastikan Anda login sebagai admin.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveLogo = async () => {
    const currentUrl = getSettingValue('watermark_logo_url');
    
    if (currentUrl && currentUrl.includes('watermark-logos')) {
      try {
        // Extract filename from URL
        const urlParts = currentUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];
        
        await supabase.storage
          .from('watermark-logos')
          .remove([fileName]);
      } catch (error) {
        console.error('Error removing old logo:', error);
      }
    }
    
    handleChange('watermark_logo_url', '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Watermark Type Selection */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Droplet className="w-5 h-5 text-primary" />
            Jenis Watermark
          </CardTitle>
          <CardDescription>
            Pilih antara watermark teks atau logo/gambar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={watermarkType}
            onValueChange={(value) => handleChange('watermark_type', value)}
            className="grid grid-cols-2 gap-4"
          >
            <div className="relative">
              <RadioGroupItem
                value="text"
                id="type-text"
                className="peer sr-only"
              />
              <Label
                htmlFor="type-text"
                className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
              >
                <Type className="w-8 h-8 mb-2 text-primary" />
                <span className="font-medium">Teks</span>
                <span className="text-xs text-muted-foreground mt-1">Gunakan teks kustom</span>
              </Label>
            </div>
            <div className="relative">
              <RadioGroupItem
                value="logo"
                id="type-logo"
                className="peer sr-only"
              />
              <Label
                htmlFor="type-logo"
                className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
              >
                <ImageIcon className="w-8 h-8 mb-2 text-primary" />
                <span className="font-medium">Logo</span>
                <span className="text-xs text-muted-foreground mt-1">Gunakan gambar/logo</span>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Basic Settings Card */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            {watermarkType === 'text' ? (
              <Type className="w-5 h-5 text-primary" />
            ) : (
              <ImageIcon className="w-5 h-5 text-primary" />
            )}
            Pengaturan {watermarkType === 'text' ? 'Teks' : 'Logo'}
          </CardTitle>
          <CardDescription>
            Konfigurasi {watermarkType === 'text' ? 'teks watermark' : 'gambar logo'} untuk gambar yang diunduh
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {watermarkType === 'text' ? (
            <>
              {/* Watermark Text */}
              <div className="space-y-2">
                <Label htmlFor="watermark_text" className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-muted-foreground" />
                  Teks Watermark
                </Label>
                <Input
                  id="watermark_text"
                  value={getSettingValue('watermark_text')}
                  onChange={(e) => handleChange('watermark_text', e.target.value)}
                  placeholder="Masukkan teks watermark"
                />
                <p className="text-xs text-muted-foreground">
                  Teks ini akan muncul pada gambar yang diunduh
                </p>
              </div>

              {/* Font Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-muted-foreground" />
                  Jenis Font
                </Label>
                <RadioGroup
                  value={font}
                  onValueChange={(value) => handleChange('watermark_font', value)}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {(Object.entries(fontLabels) as [WatermarkFont, { name: string; family: string }][]).map(([value, { name, family }]) => (
                    <div key={value} className="relative">
                      <RadioGroupItem
                        value={value}
                        id={`font-${value}`}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={`font-${value}`}
                        className="flex flex-col rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                      >
                        <span 
                          className="text-lg leading-tight"
                          style={{ fontFamily: family }}
                        >
                          {getSettingValue('watermark_text') || 'Preview'}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">{name}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </>
          ) : (
            /* Logo Upload */
            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-muted-foreground" />
                Upload Logo ke Cloud
              </Label>
              
              {logoUrl ? (
                <div className="relative inline-block">
                  <div className="border rounded-lg p-4 bg-muted/30">
                    <img 
                      src={logoUrl} 
                      alt="Logo watermark" 
                      className="max-h-24 max-w-48 object-contain"
                    />
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={handleRemoveLogo}
                    disabled={isUploading}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ) : (
                <div 
                  className={`border-2 border-dashed border-muted rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors ${isUploading ? 'pointer-events-none opacity-60' : ''}`}
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                >
                  {isUploading ? (
                    <Loader2 className="w-8 h-8 mx-auto text-primary animate-spin mb-2" />
                  ) : (
                    <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  )}
                  <p className="text-sm text-muted-foreground">
                    {isUploading ? 'Mengunggah...' : 'Klik untuk upload logo'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG atau SVG dengan background transparan (maks 2MB)
                  </p>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                disabled={isUploading}
              />
              
              <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                💡 Logo akan disimpan secara permanen di cloud storage
              </p>
            </div>
          )}

          {/* Position Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Move className="w-4 h-4 text-muted-foreground" />
              Posisi Watermark
            </Label>
            <RadioGroup
              value={position}
              onValueChange={(value) => handleChange('watermark_position', value)}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3"
            >
              {(Object.entries(positionLabels) as [WatermarkPosition, string][]).map(([value, label]) => (
                <div key={value} className="relative">
                  <RadioGroupItem
                    value={value}
                    id={`position-${value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`position-${value}`}
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                  >
                    <PositionPreview position={value} />
                    <span className="text-xs font-medium mt-2">{label}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Download Quality */}
          <div className="space-y-2">
            <Label htmlFor="watermark_quality" className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-muted-foreground" />
              Kualitas Download
            </Label>
            <Select
              value={getSettingValue('watermark_quality') || 'high'}
              onValueChange={(value) => handleChange('watermark_quality', value)}
            >
              <SelectTrigger id="watermark_quality">
                <SelectValue placeholder="Pilih kualitas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Rendah (~60% - File kecil)</SelectItem>
                <SelectItem value="medium">Sedang (~80% - Seimbang)</SelectItem>
                <SelectItem value="high">Tinggi (~92% - Kualitas terbaik)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Color & Border Settings */}
      <Collapsible open={colorOpen} onOpenChange={setColorOpen}>
        <Card className="border-border/50">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Palette className="w-5 h-5 text-primary" />
                    Warna & Border
                  </CardTitle>
                  <CardDescription>
                    Kustomisasi warna solid atau gradien untuk watermark
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="px-2">
                  {colorOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="space-y-6 pt-0">
              {/* Color Mode Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-muted-foreground" />
                  Mode Warna
                </Label>
                <RadioGroup
                  value={colorMode}
                  onValueChange={(value) => handleChange('watermark_color_mode', value)}
                  className="grid grid-cols-2 gap-4"
                >
                  <div className="relative">
                    <RadioGroupItem
                      value="solid"
                      id="color-solid"
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor="color-solid"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary mb-2" />
                      <span className="font-medium">Solid</span>
                      <span className="text-xs text-muted-foreground mt-1">Warna tunggal</span>
                    </Label>
                  </div>
                  <div className="relative">
                    <RadioGroupItem
                      value="gradient"
                      id="color-gradient"
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor="color-gradient"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                    >
                      <div className="w-8 h-8 rounded-full mb-2" style={{ background: 'linear-gradient(135deg, #3B82F6, #EC4899)' }} />
                      <span className="font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Gradien
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">Efek profesional</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Solid Color Selection */}
              {colorMode === 'solid' && (
                <div className="space-y-3 rounded-lg border p-4">
                  <Label className="text-sm font-medium">Pilih Warna Solid</Label>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {watermarkColors.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => handleChange('watermark_color', c.value)}
                        className={`relative w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                          color === c.value 
                            ? 'border-primary ring-2 ring-primary/30' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={c.name}
                      >
                        {color === c.value && (
                          <Check 
                            className="absolute inset-0 m-auto w-4 h-4" 
                            style={{ color: c.value === '#FFFFFF' || c.value === '#EAB308' ? '#000' : '#FFF' }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={color}
                      onChange={(e) => handleChange('watermark_color', e.target.value)}
                      className="w-12 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      value={color}
                      onChange={(e) => handleChange('watermark_color', e.target.value)}
                      placeholder="#FFFFFF"
                      className="flex-1 font-mono text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Gradient Color Selection */}
              {colorMode === 'gradient' && (
                <div className="rounded-lg border p-4">
                  <GradientColorPicker
                    color1={gradientColor1}
                    color2={gradientColor2}
                    direction={gradientDirection}
                    onColor1Change={(value) => handleChange('watermark_gradient_color1', value)}
                    onColor2Change={(value) => handleChange('watermark_gradient_color2', value)}
                    onDirectionChange={(value) => handleChange('watermark_gradient_direction', value)}
                  />
                </div>
              )}

              {/* Border/Outline Settings */}
              <div className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="watermark_border" className="text-base flex items-center gap-2">
                      <Square className="w-4 h-4" />
                      Border/Outline
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Tambahkan outline untuk kontras lebih baik
                    </p>
                  </div>
                  <Switch
                    id="watermark_border"
                    checked={borderEnabled}
                    onCheckedChange={(checked) => handleChange('watermark_border_enabled', String(checked))}
                  />
                </div>
                
                {borderEnabled && (
                  <div className="space-y-4 pt-2 border-t">
                    {/* Border Color */}
                    <div className="space-y-2">
                      <Label className="text-sm">Warna Border</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="color"
                          value={borderColor}
                          onChange={(e) => handleChange('watermark_border_color', e.target.value)}
                          className="w-12 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={borderColor}
                          onChange={(e) => handleChange('watermark_border_color', e.target.value)}
                          placeholder="#000000"
                          className="flex-1 font-mono text-sm"
                        />
                      </div>
                    </div>
                    
                    {/* Border Width */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Ketebalan Border</Label>
                        <span className="text-sm font-medium text-muted-foreground">
                          {borderWidth}px
                        </span>
                      </div>
                      <Slider
                        value={[borderWidth]}
                        onValueChange={([value]) => handleChange('watermark_border_width', String(value))}
                        min={1}
                        max={5}
                        step={0.5}
                        className="w-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Advanced Settings Collapsible */}
      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <Card className="border-border/50">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-primary" />
                    Pengaturan Lanjutan
                  </CardTitle>
                  <CardDescription>
                    Kustomisasi transparansi, ukuran, dan efek watermark
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="px-2">
                  {advancedOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="space-y-6 pt-0">
              {/* Watermark Size */}
              <div className="space-y-2">
                <Label htmlFor="watermark_size" className="flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-muted-foreground" />
                  Ukuran Watermark
                </Label>
                <Select
                  value={size}
                  onValueChange={(value) => handleChange('watermark_size', value)}
                >
                  <SelectTrigger id="watermark_size">
                    <SelectValue placeholder="Pilih ukuran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Kecil</SelectItem>
                    <SelectItem value="medium">Sedang</SelectItem>
                    <SelectItem value="large">Besar</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Ukuran relatif terhadap dimensi gambar
                </p>
              </div>

              {/* Main Watermark Opacity */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="watermark_opacity" className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-muted-foreground" />
                    Transparansi Watermark Utama
                  </Label>
                  <span className="text-sm font-medium text-muted-foreground">
                    {Math.round(opacityValue * 100)}%
                  </span>
                </div>
                <Slider
                  id="watermark_opacity"
                  value={[opacityValue * 100]}
                  onValueChange={([value]) => handleChange('watermark_opacity', String(value / 100))}
                  min={10}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Seberapa terlihat watermark utama pada gambar
                </p>
              </div>

              {/* Diagonal Watermark Section */}
              <div className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="watermark_diagonal" className="text-base">
                      Watermark Diagonal
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Tampilkan watermark besar diagonal di tengah gambar
                    </p>
                  </div>
                  <Switch
                    id="watermark_diagonal"
                    checked={diagonalEnabled}
                    onCheckedChange={(checked) => handleChange('watermark_diagonal_enabled', String(checked))}
                  />
                </div>
                
                {diagonalEnabled && (
                  <div className="space-y-3 pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="diagonal_opacity" className="text-sm">
                        Transparansi Diagonal
                      </Label>
                      <span className="text-sm font-medium text-muted-foreground">
                        {Math.round(diagonalOpacity * 100)}%
                      </span>
                    </div>
                    <Slider
                      id="diagonal_opacity"
                      value={[diagonalOpacity * 100]}
                      onValueChange={([value]) => handleChange('watermark_diagonal_opacity', String(value / 100))}
                      min={5}
                      max={50}
                      step={5}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Live Preview Card */}
      <WatermarkPreview
        watermarkType={watermarkType}
        text={getSettingValue('watermark_text') || 'Indo Cipanas Flora'}
        logoUrl={logoUrl}
        font={font}
        position={position}
        size={size}
        opacity={opacityValue}
        diagonalEnabled={diagonalEnabled}
        diagonalOpacity={diagonalOpacity}
        quality={getSettingValue('watermark_quality') || 'high'}
        colorMode={colorMode}
        color={color}
        gradientColor1={gradientColor1}
        gradientColor2={gradientColor2}
        gradientDirection={gradientDirection}
        borderEnabled={borderEnabled}
        borderColor={borderColor}
        borderWidth={borderWidth}
      />

      {/* Test Upload Section */}
      <Collapsible open={testOpen} onOpenChange={setTestOpen}>
        <Card className="border-border/50 border-dashed">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Upload className="w-5 h-5 text-primary" />
                    Test Watermark
                  </CardTitle>
                  <CardDescription>
                    Upload gambar untuk menguji tampilan watermark
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="px-2">
                  {testOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <WatermarkTestUpload
                watermarkType={watermarkType}
                text={getSettingValue('watermark_text') || 'Indo Cipanas Flora'}
                logoUrl={logoUrl}
                font={font}
                position={position}
                size={size}
                opacity={opacityValue}
                diagonalEnabled={diagonalEnabled}
                diagonalOpacity={diagonalOpacity}
                color={color}
                borderEnabled={borderEnabled}
                borderColor={borderColor}
                borderWidth={borderWidth}
                quality={getSettingValue('watermark_quality') || 'high'}
              />
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

// Helper component for position preview icons
const PositionPreview = ({ position }: { position: WatermarkPosition }) => {
  const dotClasses = "w-2 h-2 rounded-full bg-primary";
  const positions: Record<WatermarkPosition, string> = {
    'bottom-right': 'bottom-1 right-1',
    'bottom-left': 'bottom-1 left-1',
    'center': 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    'top-right': 'top-1 right-1',
    'top-left': 'top-1 left-1',
  };
  
  return (
    <div className="w-10 h-8 border-2 border-muted-foreground/30 rounded relative bg-muted/50">
      <div className={`absolute ${dotClasses} ${positions[position]}`} />
    </div>
  );
};

export default WatermarkSettings;