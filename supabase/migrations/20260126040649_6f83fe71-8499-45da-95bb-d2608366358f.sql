-- Create plant_images table for multiple images per plant
CREATE TABLE public.plant_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  plant_id UUID NOT NULL REFERENCES public.plants(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX idx_plant_images_plant_id ON public.plant_images(plant_id);

-- Enable RLS
ALTER TABLE public.plant_images ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Anyone can view plant images"
ON public.plant_images
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage plant images"
ON public.plant_images
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));