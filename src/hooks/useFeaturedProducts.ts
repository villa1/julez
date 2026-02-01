import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { usePageSectionContent } from './useDynamicContent';

export interface FeaturedProduct {
  id: string;
  name: string;
  scientific_name: string | null;
  image_url: string | null;
  price: number | null;
  stock: number | null;
  variety_name: string | null;
}

type DisplayMode = 'featured' | 'random' | 'latest';

interface ProductsSectionSettings {
  display_count: number;
  display_mode: DisplayMode;
}

// Fisher-Yates shuffle algorithm
const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const useFeaturedProducts = () => {
  // Fetch section settings from page_content
  const { data: sectionContent } = usePageSectionContent('home', 'products');
  
  // Support legacy show_featured_only field for backward compatibility
  const legacyMode = (sectionContent?.content as any)?.show_featured_only;
  const displayMode: DisplayMode = (sectionContent?.content as any)?.display_mode || 
    (legacyMode === true ? 'featured' : legacyMode === false ? 'latest' : 'featured');
  
  const settings: ProductsSectionSettings = {
    display_count: (sectionContent?.content as any)?.display_count || 4,
    display_mode: displayMode,
  };

  return useQuery({
    queryKey: ['featured-products', settings.display_count, settings.display_mode],
    queryFn: async () => {
      // For random mode, fetch more products to shuffle from
      const fetchLimit = settings.display_mode === 'random' 
        ? Math.max(settings.display_count * 3, 20) 
        : settings.display_count;

      let query = supabase
        .from('plants')
        .select(`
          id,
          name,
          scientific_name,
          image_url,
          price,
          stock,
          varieties:variety_id (name)
        `)
        .order('created_at', { ascending: false })
        .limit(fetchLimit);

      // Only filter by featured for 'featured' mode
      if (settings.display_mode === 'featured') {
        query = query.eq('is_featured', true);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching featured products:', error);
        throw error;
      }

      // Transform data to flatten variety name
      let products = (data || []).map(plant => ({
        id: plant.id,
        name: plant.name,
        scientific_name: plant.scientific_name,
        image_url: plant.image_url,
        price: plant.price,
        stock: plant.stock,
        variety_name: (plant.varieties as any)?.name || null,
      })) as FeaturedProduct[];

      // Shuffle and slice for random mode
      if (settings.display_mode === 'random') {
        products = shuffleArray(products).slice(0, settings.display_count);
      }

      return products;
    },
    // Reduce stale time to ensure fresher data
    staleTime: settings.display_mode === 'random' ? 1000 * 30 : 1000 * 60,
    // Refetch on window focus to catch admin updates
    refetchOnWindowFocus: true,
  });
};

export const useProductsSectionContent = () => {
  return usePageSectionContent('home', 'products');
};
