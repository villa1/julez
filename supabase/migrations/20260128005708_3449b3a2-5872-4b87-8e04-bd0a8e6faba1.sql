-- =============================================
-- PHASE 4: Shipping & Handling
-- =============================================

-- Add shipping & handling columns
ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS shipping_risk shipping_risk_type DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS packaging_notes TEXT DEFAULT NULL;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS is_fragile BOOLEAN DEFAULT false;

ALTER TABLE public.plants 
ADD COLUMN IF NOT EXISTS requires_heat_pack BOOLEAN DEFAULT false;

-- Add index for shipping risk filtering
CREATE INDEX IF NOT EXISTS idx_plants_shipping_risk ON public.plants(shipping_risk);

-- Add comments for documentation
COMMENT ON COLUMN public.plants.shipping_risk IS 'Shipping risk level: low, medium, high';
COMMENT ON COLUMN public.plants.packaging_notes IS 'Special packaging instructions for shipping';
COMMENT ON COLUMN public.plants.is_fragile IS 'Whether plant requires fragile handling';
COMMENT ON COLUMN public.plants.requires_heat_pack IS 'Whether plant needs heat pack for cold weather shipping';