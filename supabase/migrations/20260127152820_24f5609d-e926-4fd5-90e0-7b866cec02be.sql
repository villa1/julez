-- ============================================
-- Trigger function to sync plants.image_url with plant_images
-- ============================================

CREATE OR REPLACE FUNCTION public.sync_plant_primary_image()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  primary_image_url TEXT;
BEGIN
  -- Handle INSERT: if the new image is primary, update plants.image_url
  IF TG_OP = 'INSERT' THEN
    IF NEW.is_primary = true THEN
      UPDATE plants SET image_url = NEW.image_url WHERE id = NEW.plant_id;
    END IF;
    RETURN NEW;
  END IF;

  -- Handle UPDATE: if is_primary changed to true, update plants.image_url
  IF TG_OP = 'UPDATE' THEN
    IF NEW.is_primary = true AND (OLD.is_primary = false OR OLD.is_primary IS NULL) THEN
      UPDATE plants SET image_url = NEW.image_url WHERE id = NEW.plant_id;
    END IF;
    RETURN NEW;
  END IF;

  -- Handle DELETE: if deleted image was primary, find new primary or set null
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_primary = true THEN
      -- Find the next image by sort_order to become primary
      SELECT image_url INTO primary_image_url
      FROM plant_images
      WHERE plant_id = OLD.plant_id AND id != OLD.id
      ORDER BY sort_order ASC
      LIMIT 1;
      
      -- Update the plant's image_url
      UPDATE plants SET image_url = primary_image_url WHERE id = OLD.plant_id;
      
      -- If there's a next image, set it as primary
      IF primary_image_url IS NOT NULL THEN
        UPDATE plant_images 
        SET is_primary = true 
        WHERE plant_id = OLD.plant_id 
          AND image_url = primary_image_url
          AND id != OLD.id;
      END IF;
    END IF;
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$;

-- Create the trigger on plant_images table
DROP TRIGGER IF EXISTS trigger_sync_plant_primary_image ON plant_images;

CREATE TRIGGER trigger_sync_plant_primary_image
AFTER INSERT OR UPDATE OR DELETE ON plant_images
FOR EACH ROW
EXECUTE FUNCTION public.sync_plant_primary_image();

-- ============================================
-- One-time sync: Update all existing plants with their primary image
-- ============================================

-- Update plants.image_url from plant_images where is_primary = true
UPDATE plants p
SET image_url = pi.image_url
FROM plant_images pi
WHERE pi.plant_id = p.id 
  AND pi.is_primary = true
  AND (p.image_url IS NULL OR p.image_url != pi.image_url);

-- For plants that have images but no primary set, set the first one as primary
UPDATE plant_images
SET is_primary = true
WHERE id IN (
  SELECT DISTINCT ON (plant_id) id
  FROM plant_images
  WHERE plant_id NOT IN (
    SELECT plant_id FROM plant_images WHERE is_primary = true
  )
  ORDER BY plant_id, sort_order ASC
);

-- Now sync those newly set primary images to plants
UPDATE plants p
SET image_url = pi.image_url
FROM plant_images pi
WHERE pi.plant_id = p.id 
  AND pi.is_primary = true
  AND (p.image_url IS NULL OR p.image_url != pi.image_url);