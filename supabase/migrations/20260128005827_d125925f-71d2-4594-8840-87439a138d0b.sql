-- =============================================
-- PHASE 5: Safety & Toxicity
-- =============================================

-- Add safety & toxicity columns
ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS is_toxic BOOLEAN DEFAULT false;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS toxicity_details TEXT DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS pet_safe BOOLEAN DEFAULT true;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS child_safe BOOLEAN DEFAULT true;

-- Add indexes for safety filtering (common filter for pet owners)
CREATE INDEX IF NOT EXISTS idx_plants_pet_safe ON public.plants(pet_safe);
CREATE INDEX IF NOT EXISTS idx_plants_is_toxic ON public.plants(is_toxic);

-- Add comments for documentation
COMMENT ON COLUMN public.plants.is_toxic IS 'Whether plant contains toxic compounds';
COMMENT ON COLUMN public.plants.toxicity_details IS 'Details about toxicity, affected parts, symptoms';
COMMENT ON COLUMN public.plants.pet_safe IS 'Whether plant is safe around pets';
COMMENT ON COLUMN public.plants.child_safe IS 'Whether plant is safe around children';