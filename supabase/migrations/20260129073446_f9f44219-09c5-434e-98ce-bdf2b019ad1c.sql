-- Add teaser_text column to plants table for marketing hook text
ALTER TABLE public.plants 
ADD COLUMN teaser_text TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.plants.teaser_text IS 'Short marketing teaser/hook text (50-150 chars) for PDP display';