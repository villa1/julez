import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type MandatoryPageType = 
  | 'about-us'
  | 'cookie-policy'
  | 'return-policy'
  | 'privacy-policy'
  | 'terms-conditions'
  | 'shipping-policy'
  | 'faq'
  | 'contact'
  | 'custom';

export interface MandatoryPage {
  id: string;
  slug: string;
  page_type: MandatoryPageType;
  title: string;
  subtitle: string | null;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  is_required: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type MandatoryPageInsert = Omit<MandatoryPage, 'id' | 'created_at' | 'updated_at'>;
export type MandatoryPageUpdate = Partial<MandatoryPageInsert> & { id: string };

// Fetch all mandatory pages (admin)
export const useMandatoryPages = () => {
  return useQuery({
    queryKey: ['mandatory-pages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mandatory_pages')
        .select('*')
        .order('sort_order');
      
      if (error) throw error;
      return data as MandatoryPage[];
    },
  });
};

// Fetch single mandatory page by slug (public)
export const useMandatoryPageBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['mandatory-page', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mandatory_pages')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      
      if (error) throw error;
      return data as MandatoryPage | null;
    },
    enabled: !!slug,
  });
};

// Fetch published mandatory pages (for footer/navigation)
export const usePublishedMandatoryPages = () => {
  return useQuery({
    queryKey: ['mandatory-pages-published'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mandatory_pages')
        .select('id, slug, title, page_type')
        .eq('is_published', true)
        .order('sort_order');
      
      if (error) throw error;
      return data as Pick<MandatoryPage, 'id' | 'slug' | 'title' | 'page_type'>[];
    },
  });
};

// Create mandatory page
export const useCreateMandatoryPage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (newPage: MandatoryPageInsert) => {
      const { data, error } = await supabase
        .from('mandatory_pages')
        .insert([newPage])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages'] });
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages-published'] });
      toast.success('Halaman berhasil ditambahkan');
    },
    onError: (error: any) => {
      console.error('Error creating mandatory page:', error);
      if (error.code === '23505') {
        toast.error('Slug sudah digunakan, gunakan slug yang berbeda');
      } else {
        toast.error('Gagal menambahkan halaman');
      }
    },
  });
};

// Update mandatory page
export const useUpdateMandatoryPage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: MandatoryPageUpdate) => {
      const { data, error } = await supabase
        .from('mandatory_pages')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages'] });
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages-published'] });
      queryClient.invalidateQueries({ queryKey: ['mandatory-page'] });
      toast.success('Halaman berhasil diperbarui');
    },
    onError: (error: any) => {
      console.error('Error updating mandatory page:', error);
      if (error.code === '23505') {
        toast.error('Slug sudah digunakan, gunakan slug yang berbeda');
      } else {
        toast.error('Gagal memperbarui halaman');
      }
    },
  });
};

// Delete mandatory page
export const useDeleteMandatoryPage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('mandatory_pages')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages'] });
      queryClient.invalidateQueries({ queryKey: ['mandatory-pages-published'] });
      toast.success('Halaman berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting mandatory page:', error);
      toast.error('Gagal menghapus halaman');
    },
  });
};

// Page type labels for UI
export const PAGE_TYPE_LABELS: Record<MandatoryPageType, string> = {
  'about-us': 'About Us',
  'cookie-policy': 'Kebijakan Cookie',
  'return-policy': 'Kebijakan Pengembalian',
  'privacy-policy': 'Kebijakan Privasi',
  'terms-conditions': 'Syarat & Ketentuan',
  'shipping-policy': 'Kebijakan Pengiriman',
  'faq': 'FAQ',
  'contact': 'Kontak',
  'custom': 'Halaman Kustom',
};

export const PAGE_TYPES = Object.keys(PAGE_TYPE_LABELS) as MandatoryPageType[];
