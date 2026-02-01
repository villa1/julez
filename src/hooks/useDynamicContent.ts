import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface HeroContent {
  id: string;
  page_slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  button_text: string | null;
  button_link: string | null;
  image_url: string | null;
  background_color: string | null;
  is_active: boolean;
}

export interface PageSectionContent {
  id: string;
  page_slug: string;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  content: any;
  sort_order: number;
  is_active: boolean;
}

// Hook untuk mengambil hero section berdasarkan page slug
export const useHeroContent = (pageSlug: string) => {
  return useQuery({
    queryKey: ['hero-content', pageSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
        .eq('page_slug', pageSlug)
        .eq('is_active', true)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching hero content:', error);
        throw error;
      }
      return data as HeroContent | null;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook untuk mengambil page content berdasarkan page slug dan section key
export const usePageSectionContent = (pageSlug: string, sectionKey: string) => {
  return useQuery({
    queryKey: ['page-section-content', pageSlug, sectionKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('*')
        .eq('page_slug', pageSlug)
        .eq('section_key', sectionKey)
        .eq('is_active', true)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching page section content:', error);
        throw error;
      }
      return data as PageSectionContent | null;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook untuk mengambil semua page content berdasarkan page slug
export const useAllPageContent = (pageSlug: string) => {
  return useQuery({
    queryKey: ['all-page-content', pageSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('*')
        .eq('page_slug', pageSlug)
        .eq('is_active', true)
        .order('sort_order');
      
      if (error) {
        console.error('Error fetching all page content:', error);
        throw error;
      }
      return data as PageSectionContent[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Utility function untuk mendapatkan icon component berdasarkan nama
export const getIconByName = (iconName: string) => {
  const icons: Record<string, string> = {
    'Leaf': 'Leaf',
    'Truck': 'Truck',
    'Users': 'Users',
    'Shield': 'Shield',
    'Award': 'Award',
    'Clock': 'Clock',
    'Heart': 'Heart',
    'Star': 'Star',
    'Check': 'Check',
    'Sprout': 'Sprout',
  };
  return icons[iconName] || 'Leaf';
};
