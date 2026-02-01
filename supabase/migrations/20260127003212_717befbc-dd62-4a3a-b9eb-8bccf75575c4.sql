-- Create storage bucket for watermark logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('watermark-logos', 'watermark-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Create policy for public read access
CREATE POLICY "Watermark logos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'watermark-logos');

-- Create policy for admin upload
CREATE POLICY "Admins can upload watermark logos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'watermark-logos' 
  AND public.has_role(auth.uid(), 'admin')
);

-- Create policy for admin update
CREATE POLICY "Admins can update watermark logos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'watermark-logos' 
  AND public.has_role(auth.uid(), 'admin')
);

-- Create policy for admin delete
CREATE POLICY "Admins can delete watermark logos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'watermark-logos' 
  AND public.has_role(auth.uid(), 'admin')
);