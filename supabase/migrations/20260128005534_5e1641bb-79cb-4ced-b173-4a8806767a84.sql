-- =============================================
-- PHASE 3: Care Requirements
-- =============================================

-- Add care requirement columns using ENUMs created in Phase 1
ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS light_requirement light_requirement_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS watering_amount watering_amount_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS watering_frequency TEXT DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS humidity humidity_level_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS care_difficulty care_difficulty_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS care_tips TEXT DEFAULT NULL;

-- Add indexes for common filter queries
CREATE INDEX IF NOT EXISTS idx_plants_light_requirement ON public.plants(light_requirement);
CREATE INDEX IF NOT EXISTS idx_plants_care_difficulty ON public.plants(care_difficulty);

-- Add comments for documentation
COMMENT ON COLUMN public.plants.light_requirement IS 'Light needs: low, bright_indirect, full_sun, partial_shade';
COMMENT ON COLUMN public.plants.watering_amount IS 'Watering amount: light, moderate, heavy';
COMMENT ON COLUMN public.plants.watering_frequency IS 'Human-readable watering frequency (e.g., 1-2x per week)';
COMMENT ON COLUMN public.plants.humidity IS 'Humidity preference: low, medium, high';
COMMENT ON COLUMN public.plants.care_difficulty IS 'Care difficulty level: beginner, intermediate, advanced';
COMMENT ON COLUMN public.plants.care_tips IS 'Additional care tips and notes';