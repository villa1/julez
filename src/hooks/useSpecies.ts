import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  created_at: string;
  updated_at: string;
  plant_count?: number;
}

export const useSpecies = (varietyId?: string | null, includeCount: boolean = false) => {
  const [species, setSpecies] = useState<Species[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSpecies = async () => {
    try {
      setIsLoading(true);
      
      // Build query
      let query = supabase
        .from('species')
        .select('*')
        .order('name');
      
      // Filter by variety if provided
      if (varietyId) {
        query = query.eq('variety_id', varietyId);
      }

      const { data: speciesData, error: speciesError } = await query;

      if (speciesError) throw speciesError;

      if (includeCount && speciesData) {
        // Fetch plant counts per species
        const { data: plantsData, error: plantsError } = await supabase
          .from('plants')
          .select('species_id');

        if (plantsError) throw plantsError;

        // Count plants per species
        const countMap = new Map<string, number>();
        plantsData?.forEach(plant => {
          if (plant.species_id) {
            countMap.set(plant.species_id, (countMap.get(plant.species_id) || 0) + 1);
          }
        });

        // Merge counts with species
        const speciesWithCount = speciesData.map(sp => ({
          ...sp,
          plant_count: countMap.get(sp.id) || 0
        }));

        setSpecies(speciesWithCount);
      } else {
        setSpecies(speciesData || []);
      }
    } catch (err) {
      console.error('Error fetching species:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch species'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecies();
  }, [varietyId, includeCount]);

  return { species, isLoading, error, refetch: fetchSpecies };
};
