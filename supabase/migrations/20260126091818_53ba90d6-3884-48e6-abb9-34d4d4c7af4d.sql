-- Create enum for mandatory page types
CREATE TYPE public.mandatory_page_type AS ENUM (
  'about-us',
  'cookie-policy',
  'return-policy',
  'privacy-policy',
  'terms-conditions',
  'shipping-policy',
  'faq',
  'contact',
  'custom'
);

-- Create mandatory_pages table
CREATE TABLE public.mandatory_pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  page_type mandatory_page_type NOT NULL DEFAULT 'custom',
  title TEXT NOT NULL,
  subtitle TEXT,
  content TEXT,
  meta_title TEXT,
  meta_description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_required BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.mandatory_pages ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Admins can manage mandatory pages"
ON public.mandatory_pages
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create policy for public read access (only published pages)
CREATE POLICY "Anyone can view published mandatory pages"
ON public.mandatory_pages
FOR SELECT
USING (is_published = true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_mandatory_pages_updated_at
BEFORE UPDATE ON public.mandatory_pages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default mandatory pages
INSERT INTO public.mandatory_pages (slug, page_type, title, is_required, sort_order) VALUES
  ('about-us', 'about-us', 'Tentang Kami', true, 1),
  ('privacy-policy', 'privacy-policy', 'Kebijakan Privasi', true, 2),
  ('terms-conditions', 'terms-conditions', 'Syarat & Ketentuan', true, 3),
  ('cookie-policy', 'cookie-policy', 'Kebijakan Cookie', true, 4),
  ('return-policy', 'return-policy', 'Kebijakan Pengembalian', false, 5),
  ('shipping-policy', 'shipping-policy', 'Kebijakan Pengiriman', false, 6);

-- Create index for faster lookups
CREATE INDEX idx_mandatory_pages_slug ON public.mandatory_pages(slug);
CREATE INDEX idx_mandatory_pages_page_type ON public.mandatory_pages(page_type);
CREATE INDEX idx_mandatory_pages_is_published ON public.mandatory_pages(is_published);