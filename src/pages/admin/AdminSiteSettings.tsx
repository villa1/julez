import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useSiteSettings, useBatchUpdateSiteSettings } from '@/hooks/useSiteSettings';
import WatermarkSettings from '@/components/admin/WatermarkSettings';
import { 
  Globe, 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  Facebook, 
  Youtube,
  Save,
  Settings2,
  MessageCircle,
  Droplet
} from 'lucide-react';

const AdminSiteSettings = () => {
  const { data, isLoading } = useSiteSettings();
  const updateSettings = useBatchUpdateSiteSettings();
  
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize form data when settings load
  const getSettingValue = (key: string): string => {
    if (formData[key] !== undefined) return formData[key];
    if (data?.settings?.[key] !== undefined) {
      const value = data.settings[key];
      return typeof value === 'string' ? value : JSON.stringify(value);
    }
    return '';
  };

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    await updateSettings.mutateAsync(formData);
    setHasChanges(false);
    setFormData({});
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Pengaturan Website</h1>
          <p className="text-muted-foreground">Kelola informasi dan konfigurasi website</p>
        </div>
        {hasChanges && (
          <Button 
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="bg-primary hover:bg-primary/90"
          >
            <Save className="w-4 h-4 mr-2" />
            {updateSettings.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
          </Button>
        )}
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-muted/50 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="general" className="data-[state=active]:bg-background">
            <Settings2 className="w-4 h-4 mr-2" />
            Umum
          </TabsTrigger>
          <TabsTrigger value="contact" className="data-[state=active]:bg-background">
            <Phone className="w-4 h-4 mr-2" />
            Kontak
          </TabsTrigger>
          <TabsTrigger value="social" className="data-[state=active]:bg-background">
            <Globe className="w-4 h-4 mr-2" />
            Media Sosial
          </TabsTrigger>
          <TabsTrigger value="watermark" className="data-[state=active]:bg-background">
            <Droplet className="w-4 h-4 mr-2" />
            Watermark
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-primary" />
                Informasi Website
              </CardTitle>
              <CardDescription>Pengaturan dasar website Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="site_name">Nama Website</Label>
                  <Input
                    id="site_name"
                    value={getSettingValue('site_name')}
                    onChange={(e) => handleChange('site_name', e.target.value)}
                    placeholder="Nama website Anda"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="site_tagline">Tagline</Label>
                  <Input
                    id="site_tagline"
                    value={getSettingValue('site_tagline')}
                    onChange={(e) => handleChange('site_tagline', e.target.value)}
                    placeholder="Tagline website"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="footer_text">Teks Footer</Label>
                <Input
                  id="footer_text"
                  value={getSettingValue('footer_text')}
                  onChange={(e) => handleChange('footer_text', e.target.value)}
                  placeholder="Teks yang ditampilkan di footer"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo_url">URL Logo</Label>
                <Input
                  id="logo_url"
                  value={getSettingValue('logo_url')}
                  onChange={(e) => handleChange('logo_url', e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
                <p className="text-xs text-muted-foreground">
                  URL gambar logo website (format: PNG, JPG, atau SVG)
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Settings */}
        <TabsContent value="contact" className="space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Phone className="w-5 h-5 text-primary" />
                Informasi Kontak
              </CardTitle>
              <CardDescription>Detail kontak yang ditampilkan di website</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact_email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    Email
                  </Label>
                  <Input
                    id="contact_email"
                    type="email"
                    value={getSettingValue('contact_email')}
                    onChange={(e) => handleChange('contact_email', e.target.value)}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    Telepon
                  </Label>
                  <Input
                    id="contact_phone"
                    value={getSettingValue('contact_phone')}
                    onChange={(e) => handleChange('contact_phone', e.target.value)}
                    placeholder="+62 xxx xxxx xxxx"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact_whatsapp" className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-muted-foreground" />
                  WhatsApp
                </Label>
                <Input
                  id="contact_whatsapp"
                  value={getSettingValue('contact_whatsapp')}
                  onChange={(e) => handleChange('contact_whatsapp', e.target.value)}
                  placeholder="+62 xxx xxxx xxxx"
                />
                <p className="text-xs text-muted-foreground">
                  Nomor WhatsApp untuk tombol chat
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="contact_address" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  Alamat
                </Label>
                <Textarea
                  id="contact_address"
                  value={getSettingValue('contact_address')}
                  onChange={(e) => handleChange('contact_address', e.target.value)}
                  placeholder="Alamat lengkap bisnis Anda"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Settings */}
        <TabsContent value="social" className="space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                Media Sosial
              </CardTitle>
              <CardDescription>Link ke akun media sosial Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="social_instagram" className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-pink-500" />
                  Instagram
                </Label>
                <Input
                  id="social_instagram"
                  value={getSettingValue('social_instagram')}
                  onChange={(e) => handleChange('social_instagram', e.target.value)}
                  placeholder="https://instagram.com/username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="social_facebook" className="flex items-center gap-2">
                  <Facebook className="w-4 h-4 text-blue-600" />
                  Facebook
                </Label>
                <Input
                  id="social_facebook"
                  value={getSettingValue('social_facebook')}
                  onChange={(e) => handleChange('social_facebook', e.target.value)}
                  placeholder="https://facebook.com/pagename"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="social_youtube" className="flex items-center gap-2">
                  <Youtube className="w-4 h-4 text-red-600" />
                  YouTube
                </Label>
                <Input
                  id="social_youtube"
                  value={getSettingValue('social_youtube')}
                  onChange={(e) => handleChange('social_youtube', e.target.value)}
                  placeholder="https://youtube.com/@channel"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Watermark Settings */}
        <TabsContent value="watermark" className="space-y-6">
          <WatermarkSettings 
            getSettingValue={getSettingValue}
            handleChange={handleChange}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSiteSettings;
