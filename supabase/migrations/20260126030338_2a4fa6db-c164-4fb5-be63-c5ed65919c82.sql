-- Create site_settings table for general site configuration
CREATE TABLE public.site_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    setting_key TEXT NOT NULL UNIQUE,
    setting_value JSONB NOT NULL DEFAULT '{}',
    setting_type TEXT NOT NULL DEFAULT 'text',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create page_content table for dynamic page sections
CREATE TABLE public.page_content (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    page_slug TEXT NOT NULL,
    section_key TEXT NOT NULL,
    title TEXT,
    subtitle TEXT,
    content JSONB NOT NULL DEFAULT '{}',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(page_slug, section_key)
);

-- Create hero_sections table for managing hero banners
CREATE TABLE public.hero_sections (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    page_slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    button_text TEXT,
    button_link TEXT,
    image_url TEXT,
    background_color TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_sections ENABLE ROW LEVEL SECURITY;

-- RLS Policies for site_settings
CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for page_content
CREATE POLICY "Anyone can view active page content" ON public.page_content FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage page content" ON public.page_content FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for hero_sections
CREATE POLICY "Anyone can view active hero sections" ON public.hero_sections FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage hero sections" ON public.hero_sections FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Add triggers for updated_at
CREATE TRIGGER update_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_page_content_updated_at
    BEFORE UPDATE ON public.page_content
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hero_sections_updated_at
    BEFORE UPDATE ON public.hero_sections
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default site settings
INSERT INTO public.site_settings (setting_key, setting_value, setting_type, description) VALUES
    ('site_name', '"Sikas Collection"', 'text', 'Nama website'),
    ('site_tagline', '"Koleksi Tanaman Hias Premium"', 'text', 'Tagline website'),
    ('contact_email', '"info@sikascollection.com"', 'text', 'Email kontak'),
    ('contact_phone', '"+6281234567890"', 'text', 'Nomor telepon kontak'),
    ('contact_whatsapp', '"+6281234567890"', 'text', 'Nomor WhatsApp'),
    ('contact_address', '"Jl. Raya Tanaman No. 123, Jakarta"', 'text', 'Alamat lengkap'),
    ('social_instagram', '"https://instagram.com/sikascollection"', 'text', 'Link Instagram'),
    ('social_facebook', '"https://facebook.com/sikascollection"', 'text', 'Link Facebook'),
    ('social_youtube', '""', 'text', 'Link YouTube'),
    ('logo_url', '""', 'text', 'URL logo website'),
    ('footer_text', '"© 2024 Sikas Collection. All rights reserved."', 'text', 'Teks footer');

-- Insert default hero sections
INSERT INTO public.hero_sections (page_slug, title, subtitle, description, button_text, button_link) VALUES
    ('home', 'Sikas Collection', 'Koleksi Tanaman Hias Premium', 'Temukan berbagai koleksi tanaman hias berkualitas tinggi untuk mempercantik ruangan Anda', 'Lihat Koleksi', '/produk'),
    ('products', 'Katalog Produk', 'Koleksi Tanaman Kami', 'Jelajahi berbagai pilihan tanaman hias terbaik', NULL, NULL),
    ('portfolio', 'Portfolio', 'Karya Kami', 'Lihat hasil kerja dan proyek yang telah kami selesaikan', NULL, NULL),
    ('about', 'Tentang Kami', 'Sikas Collection', 'Mengenal lebih dekat tentang perjalanan dan visi kami', NULL, NULL);

-- Insert default page content for homepage
INSERT INTO public.page_content (page_slug, section_key, title, subtitle, content, sort_order) VALUES
    ('home', 'features', 'Mengapa Memilih Kami?', 'Keunggulan Sikas Collection', '{"items": [{"icon": "Leaf", "title": "Kualitas Premium", "description": "Tanaman berkualitas tinggi dengan perawatan terbaik"}, {"icon": "Truck", "title": "Pengiriman Aman", "description": "Dikemas dengan hati-hati untuk menjaga kesegaran"}, {"icon": "Users", "title": "Konsultasi Gratis", "description": "Tim ahli siap membantu memilih tanaman yang tepat"}]}', 1),
    ('home', 'stats', 'Pencapaian Kami', NULL, '{"items": [{"value": "1000+", "label": "Tanaman Terjual"}, {"value": "500+", "label": "Pelanggan Puas"}, {"value": "50+", "label": "Jenis Tanaman"}, {"value": "5+", "label": "Tahun Pengalaman"}]}', 2),
    ('home', 'cta', 'Siap Mempercantik Ruangan Anda?', 'Hubungi kami sekarang untuk konsultasi gratis', '{"button_text": "Hubungi Kami", "button_link": "https://wa.me/6281234567890"}', 3);