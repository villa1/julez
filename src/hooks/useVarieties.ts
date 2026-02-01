import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Species {
  id: string;
  name: string;
  description: string | null;
  variety_id: string | null;
  plant_count?: number;
}

export interface Variety {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  created_at: string;
  updated_at: string;
  plant_count?: number;
  species?: Species[];
}

export const useVarieties = (includeCount: boolean = false, includeSpecies: boolean = false) => {
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchVarieties = async () => {
    try {
      setIsLoading(true);
      
      // Fetch varieties
      const { data: varietiesData, error: varietiesError } = await supabase
        .from('varieties')
        .select('*')
        .order('name');

      if (varietiesError) throw varietiesError;

      let varietiesResult = varietiesData || [];

      if (includeCount || includeSpecies) {
        // Fetch all plants for counts
        const { data: plantsData, error: plantsError } = await supabase
          .from('plants')
          .select('variety_id, species_id');

        if (plantsError) throw plantsError;

        // Count plants per variety
        const varietyCountMap = new Map<string, number>();
        const speciesCountMap = new Map<string, number>();
        
        plantsData?.forEach(plant => {
          if (plant.variety_id) {
            varietyCountMap.set(plant.variety_id, (varietyCountMap.get(plant.variety_id) || 0) + 1);
          }
          if (plant.species_id) {
            speciesCountMap.set(plant.species_id, (speciesCountMap.get(plant.species_id) || 0) + 1);
          }
        });

        // Fetch species if needed
        let speciesData: Species[] = [];
        if (includeSpecies) {
          const { data: speciesResult, error: speciesError } = await supabase
            .from('species')
            .select('*')
            .order('name');

          if (speciesError) throw speciesError;
          speciesData = (speciesResult || []).map(sp => ({
            ...sp,
            plant_count: speciesCountMap.get(sp.id) || 0
          }));
        }

        // Merge counts and species with varieties
        varietiesResult = varietiesData.map(variety => ({
          ...variety,
          plant_count: varietyCountMap.get(variety.id) || 0,
          species: includeSpecies 
            ? speciesData.filter(sp => sp.variety_id === variety.id)
            : undefined
        }));
      }

      setVarieties(varietiesResult);
    } catch (err) {
      console.error('Error fetching varieties:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch varieties'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVarieties();
  }, [includeCount, includeSpecies]);

  return { varieties, isLoading, error, refetch: fetchVarieties };
};
