import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables, TablesUpdate } from '@/integrations/supabase/types';

export type HeroSection = Tables<'hero_sections'>;
export type HeroSectionUpdate = TablesUpdate<'hero_sections'>;

export const useHeroSections = () => {
  return useQuery({
    queryKey: ['hero-sections'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
        .order('page_slug');
      
      if (error) throw error;
      return data;
    },
  });
};

export const useHeroSection = (pageSlug: string) => {
  return useQuery({
    queryKey: ['hero-section', pageSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
        .eq('page_slug', pageSlug)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
  });
};

export const useUpdateHeroSection = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: HeroSectionUpdate & { id: string }) => {
      const { error } = await supabase
        .from('hero_sections')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero-sections'] });
      queryClient.invalidateQueries({ queryKey: ['hero-section'] });
      queryClient.invalidateQueries({ queryKey: ['hero-content'] });
      toast.success('Hero section berhasil diperbarui');
    },
    onError: (error) => {
      console.error('Error updating hero section:', error);
      toast.error('Gagal memperbarui hero section');
    },
  });
};
