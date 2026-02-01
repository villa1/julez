-- Create storage bucket for plant images
INSERT INTO storage.buckets (id, name, public)
VALUES ('plant-images', 'plant-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for plant images bucket
CREATE POLICY "Anyone can view plant images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'plant-images');

CREATE POLICY "Admins can upload plant images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'plant-images' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update plant images"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'plant-images' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete plant images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'plant-images' AND has_role(auth.uid(), 'admin'::app_role));

-- Insert sample species under Aroid category
INSERT INTO public.species (name, description, variety_id)
VALUES 
  ('Monstera', 'Tanaman daun berlubang ikonik, termasuk Monstera deliciosa dan Monstera adansonii', '8bb37a13-b427-4302-884d-c5ab2ef793f7'),
  ('Philodendron', 'Genus besar dengan berbagai jenis daun, dari hati hingga jari', '8bb37a13-b427-4302-884d-c5ab2ef793f7'),
  ('Anthurium', 'Tanaman dengan daun mengkilap dan bunga spathe yang cantik', '8bb37a13-b427-4302-884d-c5ab2ef793f7'),
  ('Alocasia', 'Tanaman daun dramatis dengan bentuk panah atau telinga gajah', '8bb37a13-b427-4302-884d-c5ab2ef793f7')
ON CONFLICT DO NOTHING;