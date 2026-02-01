-- Create enum for main categories
CREATE TYPE public.article_category AS ENUM ('portfolio', 'knowledge');

-- Create enum for article types
CREATE TYPE public.article_type AS ENUM (
  -- Portfolio types
  'logistics',      -- Logistik (pengiriman, packing)
  'b2b_supply',     -- B2B & Grosir Supply
  'facility',       -- Fasilitas
  -- Knowledge types  
  'care',           -- Perawatan (how-to)
  'business',       -- Bisnis (journal)
  'faq'             -- FAQ
);

-- Create articles table
CREATE TABLE public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT,
  featured_image TEXT,
  category article_category NOT NULL,
  article_type article_type NOT NULL,
  is_published BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  author_name TEXT,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create index for faster queries
CREATE INDEX idx_articles_category ON public.articles(category);
CREATE INDEX idx_articles_type ON public.articles(article_type);
CREATE INDEX idx_articles_published ON public.articles(is_published);
CREATE INDEX idx_articles_slug ON public.articles(slug);

-- Enable RLS
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone can view published articles
CREATE POLICY "Anyone can view published articles"
ON public.articles
FOR SELECT
USING (is_published = true);

-- Admins can manage all articles
CREATE POLICY "Admins can manage articles"
ON public.articles
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_articles_updated_at
BEFORE UPDATE ON public.articles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create article_images table for gallery
CREATE TABLE public.article_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID REFERENCES public.articles(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on article_images
ALTER TABLE public.article_images ENABLE ROW LEVEL SECURITY;

-- RLS for article_images
CREATE POLICY "Anyone can view article images"
ON public.article_images
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage article images"
ON public.article_images
FOR ALL
USING (has_role(auth.uid(), 'admin'));