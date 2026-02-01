import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

export type PageContent = Tables<'page_content'>;
export type PageContentInsert = TablesInsert<'page_content'>;
export type PageContentUpdate = TablesUpdate<'page_content'>;

export const usePageContents = (pageSlug?: string) => {
  return useQuery({
    queryKey: ['page-contents', pageSlug],
    queryFn: async () => {
      let query = supabase
        .from('page_content')
        .select('*')
        .order('sort_order');
      
      if (pageSlug) {
        query = query.eq('page_slug', pageSlug);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return data;
    },
  });
};

export const useUpdatePageContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: PageContentUpdate & { id: string }) => {
      const { error } = await supabase
        .from('page_content')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-contents'] });
      queryClient.invalidateQueries({ queryKey: ['page-section-content'] });
      queryClient.invalidateQueries({ queryKey: ['all-page-content'] });
      toast.success('Konten halaman berhasil diperbarui');
    },
    onError: (error) => {
      console.error('Error updating page content:', error);
      toast.error('Gagal memperbarui konten halaman');
    },
  });
};

export const useCreatePageContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (newContent: PageContentInsert) => {
      const { error } = await supabase
        .from('page_content')
        .insert([newContent]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-contents'] });
      queryClient.invalidateQueries({ queryKey: ['page-section-content'] });
      queryClient.invalidateQueries({ queryKey: ['all-page-content'] });
      toast.success('Konten halaman berhasil ditambahkan');
    },
    onError: (error) => {
      console.error('Error creating page content:', error);
      toast.error('Gagal menambahkan konten halaman');
    },
  });
};

export const useDeletePageContent = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('page_content')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page-contents'] });
      queryClient.invalidateQueries({ queryKey: ['page-section-content'] });
      queryClient.invalidateQueries({ queryKey: ['all-page-content'] });
      toast.success('Konten halaman berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting page content:', error);
      toast.error('Gagal menghapus konten halaman');
    },
  });
};
