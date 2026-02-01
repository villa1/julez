-- Add "products" section to page_content for homepage
INSERT INTO public.page_content (page_slug, section_key, title, subtitle, content, sort_order, is_active)
VALUES (
  'home', 
  'products', 
  'Produk Utama', 
  'Koleksi tanaman unggulan dengan kualitas terbaik untuk proyek Anda',
  '{"display_count": 4, "show_featured_only": true}'::jsonb,
  4,
  true
)
ON CONFLICT (page_slug, section_key) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  updated_at = now();