-- =============================================
-- PHASE 2: Physical & Growth Characteristics
-- =============================================

-- Add physical_specs JSONB column for flexible physical measurements
-- Structure: { height_min, height_max, height_unit, spread_min, spread_max, spread_unit, pot_size, weight_approx }
ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS physical_specs JSONB DEFAULT NULL;

-- Add growth characteristic columns using ENUMs created in Phase 1
ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS growth_rate growth_rate_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS lifespan lifespan_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS mature_size_description TEXT DEFAULT NULL;

-- Add index on growth_rate for filtering
CREATE INDEX IF NOT EXISTS idx_plants_growth_rate ON public.plants(growth_rate);

-- Add GIN index on physical_specs for JSONB queries
CREATE INDEX IF NOT EXISTS idx_plants_physical_specs ON public.plants USING GIN(physical_specs);

-- Add comment for documentation
COMMENT ON COLUMN public.plants.physical_specs IS 'JSONB containing physical measurements: height_min, height_max, height_unit (cm/m), spread_min, spread_max, spread_unit, pot_size, weight_approx';
COMMENT ON COLUMN public.plants.growth_rate IS 'Plant growth rate: slow, moderate, fast';
COMMENT ON COLUMN public.plants.lifespan IS 'Plant lifespan type: annual, perennial, biennial';
COMMENT ON COLUMN public.plants.mature_size_description IS 'Human-readable description of mature plant size';