-- Add icon column to varieties table for custom category icons
ALTER TABLE public.varieties 
ADD COLUMN IF NOT EXISTS icon text DEFAULT 'leaf';

-- Add comment for documentation
COMMENT ON COLUMN public.varieties.icon IS 'Lucide icon name for category display (e.g., leaf, palmtree, flower-2)';