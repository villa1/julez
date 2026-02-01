import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { 
  ChevronDown, 
  ChevronUp, 
  Type, 
  ImageIcon, 
  Move,
  Eye,
  Palette,
  Settings2
} from 'lucide-react';
import type { 
  WatermarkSettings, 
  WatermarkPosition, 
  WatermarkFont,
  WatermarkColorMode,
  GradientDirection 
} from '@/hooks/useWatermarkSettings';
import { fontFamilies, watermarkColors, gradientPresets } from '@/hooks/useWatermarkSettings';

interface InlineWatermarkEditorProps {
  settings: WatermarkSettings;
  onSettingsChange: (key: keyof WatermarkSettings, value: any) => void;
  previewFile: File | null;
}

const positionLabels: Record<WatermarkPosition, string> = {
  'bottom-right': 'Kanan Bawah',
  'bottom-left': 'Kiri Bawah',
  'center': 'Tengah',
  'top-right': 'Kanan Atas',
  'top-left': 'Kiri Atas',
};

const fontLabels: Record<WatermarkFont, string> = {
  'serif': 'Serif',
  'sans': 'Sans-serif',
  'script': 'Script',
  'display': 'Display',
  'mono': 'Monospace',
};

const InlineWatermarkEditor = ({
  settings,
  onSettingsChange,
  previewFile
}: InlineWatermarkEditorProps) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [watermarkedPreview, setWatermarkedPreview] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate preview when file or settings change
  useEffect(() => {
    if (previewFile) {
      const url = URL.createObjectURL(previewFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [previewFile]);

  // Apply watermark to preview
  useEffect(() => {
    if (!previewUrl) {
      setWatermarkedPreview(null);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Use smaller dimensions for preview
      const maxDim = 400;
      let width = img.width;
      let height = img.height;
      
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = (height / width) * maxDim;
          width = maxDim;
        } else {
          width = (width / height) * maxDim;
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      // Apply diagonal watermark
      if (settings.diagonalEnabled) {
        ctx.save();
        ctx.globalAlpha = settings.diagonalOpacity;
        ctx.translate(width / 2, height / 2);
        ctx.rotate(-30 * Math.PI / 180);
        
        if (settings.type === 'text') {
          const fontSize = Math.max(12, Math.min(width, height) * 0.08);
          ctx.font = `bold ${fontSize}px ${fontFamilies[settings.font]}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          if (settings.borderEnabled) {
            ctx.strokeStyle = settings.borderColor;
            ctx.lineWidth = settings.borderWidth;
            ctx.strokeText(settings.text, 0, 0);
          }
          
          ctx.fillStyle = settings.colorMode === 'gradient' 
            ? settings.gradientColor1 
            : settings.color;
          ctx.fillText(settings.text, 0, 0);
        }
        ctx.restore();
      }

      // Apply position watermark
      ctx.save();
      ctx.globalAlpha = settings.opacity;
      
      const padding = Math.min(width, height) * 0.03;
      let x = width - padding;
      let y = height - padding;
      
      switch (settings.position) {
        case 'bottom-right':
          x = width - padding;
          y = height - padding;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          break;
        case 'bottom-left':
          x = padding;
          y = height - padding;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          break;
        case 'top-right':
          x = width - padding;
          y = padding;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          break;
        case 'top-left':
          x = padding;
          y = padding;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          break;
        case 'center':
          x = width / 2;
          y = height / 2;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          break;
      }

      if (settings.type === 'text') {
        const fontSize = Math.max(10, Math.min(width, height) * 0.03);
        ctx.font = `bold ${fontSize}px ${fontFamilies[settings.font]}`;
        
        if (settings.borderEnabled) {
          ctx.strokeStyle = settings.borderColor;
          ctx.lineWidth = settings.borderWidth * (fontSize / 20);
          ctx.strokeText(settings.text, x, y);
        }
        
        ctx.fillStyle = settings.colorMode === 'gradient' 
          ? settings.gradientColor1 
          : settings.color;
        ctx.fillText(settings.text, x, y);
      }
      
      ctx.restore();

      setWatermarkedPreview(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.src = previewUrl;
  }, [previewUrl, settings]);

  return (
    <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            Edit Pengaturan Watermark
          </span>
          {settingsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>
      </CollapsibleTrigger>
      
      <CollapsibleContent className="mt-3">
        <Card className="border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Eye className="w-4 h-4 text-primary" />
              Preview & Pengaturan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Live Preview */}
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden border">
              {watermarkedPreview ? (
                <img 
                  src={watermarkedPreview} 
                  alt="Watermark Preview" 
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">Tambahkan gambar untuk melihat preview</p>
                  </div>
                </div>
              )}
            </div>

            {/* Watermark Type */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={settings.type === 'text' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onSettingsChange('type', 'text')}
                className="gap-2"
              >
                <Type className="w-4 h-4" />
                Teks
              </Button>
              <Button
                type="button"
                variant={settings.type === 'logo' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onSettingsChange('type', 'logo')}
                className="gap-2"
              >
                <ImageIcon className="w-4 h-4" />
                Logo
              </Button>
            </div>

            {/* Text Settings */}
            {settings.type === 'text' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">Teks Watermark</Label>
                  <Input
                    value={settings.text}
                    onChange={(e) => onSettingsChange('text', e.target.value)}
                    placeholder="Teks watermark"
                    className="h-8 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Font</Label>
                  <Select
                    value={settings.font}
                    onValueChange={(value) => onSettingsChange('font', value)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(fontLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Position */}
            <div className="space-y-1">
              <Label className="text-xs flex items-center gap-1">
                <Move className="w-3 h-3" />
                Posisi
              </Label>
              <Select
                value={settings.position}
                onValueChange={(value) => onSettingsChange('position', value)}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(positionLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Size */}
            <div className="space-y-1">
              <Label className="text-xs">Ukuran</Label>
              <Select
                value={settings.size}
                onValueChange={(value) => onSettingsChange('size', value)}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Kecil</SelectItem>
                  <SelectItem value="medium">Sedang</SelectItem>
                  <SelectItem value="large">Besar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Opacity */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-xs">Opacity</Label>
                <span className="text-xs text-muted-foreground">
                  {Math.round(settings.opacity * 100)}%
                </span>
              </div>
              <Slider
                value={[settings.opacity]}
                onValueChange={([value]) => onSettingsChange('opacity', value)}
                min={0.1}
                max={1}
                step={0.05}
                className="h-4"
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <Palette className="w-3 h-3" />
                Warna
              </Label>
              <div className="flex gap-1 flex-wrap">
                {watermarkColors.slice(0, 6).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => onSettingsChange('color', c.value)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      settings.color === c.value 
                        ? 'border-primary scale-110' 
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Diagonal Toggle */}
            <div className="flex items-center justify-between">
              <Label className="text-xs">Watermark Diagonal</Label>
              <Switch
                checked={settings.diagonalEnabled}
                onCheckedChange={(checked) => onSettingsChange('diagonalEnabled', checked)}
              />
            </div>

            {settings.diagonalEnabled && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-xs">Opacity Diagonal</Label>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(settings.diagonalOpacity * 100)}%
                  </span>
                </div>
                <Slider
                  value={[settings.diagonalOpacity]}
                  onValueChange={([value]) => onSettingsChange('diagonalOpacity', value)}
                  min={0.05}
                  max={0.5}
                  step={0.05}
                  className="h-4"
                />
              </div>
            )}

            {/* Border Toggle */}
            <div className="flex items-center justify-between">
              <Label className="text-xs">Border/Outline</Label>
              <Switch
                checked={settings.borderEnabled}
                onCheckedChange={(checked) => onSettingsChange('borderEnabled', checked)}
              />
            </div>
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default InlineWatermarkEditor;
