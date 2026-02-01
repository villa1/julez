import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { PlantImage } from '@/components/admin/PlantImageGallery';

export const usePlantImages = (plantId: string | null) => {
  const [images, setImages] = useState<PlantImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchImages = async () => {
    if (!plantId) {
      setImages([]);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('plant_images')
        .select('*')
        .eq('plant_id', plantId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setImages((data || []) as PlantImage[]);
    } catch (err) {
      console.error('Error fetching plant images:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch images'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [plantId]);

  return { 
    images, 
    setImages, 
    isLoading, 
    error, 
    refetch: fetchImages 
  };
};

export default usePlantImages;
