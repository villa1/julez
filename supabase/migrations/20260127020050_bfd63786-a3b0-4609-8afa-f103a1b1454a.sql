-- ============================================
-- FASE 1: ENUM TYPES & IDENTITY COLUMNS
-- PDP Data Structure Migration
-- ============================================

-- 1.1 Create ENUM types for plant attributes
CREATE TYPE stock_status_type AS ENUM ('available', 'limited', 'preorder', 'sold_out');
CREATE TYPE growth_rate_type AS ENUM ('slow', 'moderate', 'fast');
CREATE TYPE lifespan_type AS ENUM ('annual', 'perennial', 'biennial');
CREATE TYPE care_difficulty_type AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE light_requirement_type AS ENUM ('low', 'bright_indirect', 'full_sun', 'partial_shade');
CREATE TYPE watering_amount_type AS ENUM ('light', 'moderate', 'heavy');
CREATE TYPE humidity_level_type AS ENUM ('low', 'medium', 'high');
CREATE TYPE shipping_risk_type AS ENUM ('low', 'medium', 'high');

-- 1.2 Add identity columns to plants table
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS local_name TEXT;
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS sku TEXT;
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS batch_number TEXT;
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS tags TEXT[];

-- 1.3 Add pricing columns
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS wholesale_price NUMERIC(10,2);
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS min_order_qty INTEGER DEFAULT 1;
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS stock_status stock_status_type DEFAULT 'available';
ALTER TABLE public.plants ADD COLUMN IF NOT EXISTS availability_note TEXT;

-- 1.4 Add comments for documentation
COMMENT ON COLUMN public.plants.local_name IS 'Local/regional name of the plant';
COMMENT ON COLUMN public.plants.sku IS 'Stock Keeping Unit for inventory';
COMMENT ON COLUMN public.plants.batch_number IS 'Batch/lot number for tracking';
COMMENT ON COLUMN public.plants.tags IS 'Array of searchable tags';
COMMENT ON COLUMN public.plants.wholesale_price IS 'Wholesale price for bulk orders';
COMMENT ON COLUMN public.plants.min_order_qty IS 'Minimum order quantity';
COMMENT ON COLUMN public.plants.stock_status IS 'Current stock availability status';
COMMENT ON COLUMN public.plants.availability_note IS 'Additional availability information';

-- 1.5 Create index for SKU lookups
CREATE INDEX IF NOT EXISTS idx_plants_sku ON public.plants(sku);
CREATE INDEX IF NOT EXISTS idx_plants_stock_status ON public.plants(stock_status);
CREATE INDEX IF NOT EXISTS idx_plants_tags ON public.plants USING GIN(tags);