-- Phase 6: Origin & Habitat Information
-- Adds columns to track plant origin and habitat requirements

-- Add origin and habitat columns
ALTER TABLE plants
ADD COLUMN IF NOT EXISTS origin_country TEXT,
ADD COLUMN IF NOT EXISTS native_habitat TEXT,
ADD COLUMN IF NOT EXISTS climate_zone TEXT[];

-- Add index for origin country filtering
CREATE INDEX IF NOT EXISTS idx_plants_origin_country ON plants(origin_country);

-- Add GIN index for climate zone array search
CREATE INDEX IF NOT EXISTS idx_plants_climate_zone ON plants USING GIN(climate_zone);

-- Add helpful comments
COMMENT ON COLUMN plants.origin_country IS 'Country or region of origin';
COMMENT ON COLUMN plants.native_habitat IS 'Natural habitat description';
COMMENT ON COLUMN plants.climate_zone IS 'Array of suitable climate zones';