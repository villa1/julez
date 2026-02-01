import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type ArticleCategory = 'portfolio' | 'knowledge';
export type ArticleType = 'logistics' | 'b2b_supply' | 'facility' | 'care' | 'business' | 'faq';

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image: string | null;
  category: ArticleCategory;
  article_type: ArticleType;
  is_published: boolean;
  is_featured: boolean;
  published_at: string | null;
  author_name: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface ArticleInsert {
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  featured_image?: string | null;
  category: ArticleCategory;
  article_type: ArticleType;
  is_published?: boolean;
  is_featured?: boolean;
  published_at?: string | null;
  author_name?: string | null;
}

export interface ArticleUpdate extends Partial<ArticleInsert> {
  id: string;
}

// Category and type mappings for display
export const ARTICLE_CATEGORIES: Record<ArticleCategory, string> = {
  portfolio: 'Portfolio',
  knowledge: 'Knowledge',
};

export const PORTFOLIO_TYPES: Record<string, { label: string; description: string }> = {
  logistics: { 
    label: 'Logistik', 
    description: 'Laporan pengiriman, protokol packing premium' 
  },
  b2b_supply: { 
    label: 'B2B & Grosir Supply', 
    description: 'Suplai skala besar untuk proyek komersial' 
  },
  facility: { 
    label: 'Fasilitas', 
    description: 'Showcase fasilitas dan lahan budidaya' 
  },
};

export const KNOWLEDGE_TYPES: Record<string, { label: string; description: string }> = {
  care: { 
    label: 'Perawatan', 
    description: 'Artikel how-to perawatan tanaman' 
  },
  business: { 
    label: 'Bisnis', 
    description: 'Artikel jurnal fokus bisnis' 
  },
  faq: { 
    label: 'FAQ', 
    description: 'Pertanyaan yang sering ditanyakan' 
  },
};

export const getArticleTypeLabel = (type: ArticleType): string => {
  return PORTFOLIO_TYPES[type]?.label || KNOWLEDGE_TYPES[type]?.label || type;
};

export const getArticleTypesForCategory = (category: ArticleCategory) => {
  return category === 'portfolio' ? PORTFOLIO_TYPES : KNOWLEDGE_TYPES;
};

// Fetch all articles (admin)
export const useArticles = (category?: ArticleCategory) => {
  return useQuery({
    queryKey: ['articles', category],
    queryFn: async () => {
      let query = supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false });

      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Article[];
    },
  });
};

// Fetch published articles (public)
export const usePublishedArticles = (category?: ArticleCategory, type?: ArticleType) => {
  return useQuery({
    queryKey: ['published-articles', category, type],
    queryFn: async () => {
      let query = supabase
        .from('articles')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (category) {
        query = query.eq('category', category);
      }

      if (type) {
        query = query.eq('article_type', type);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Article[];
    },
  });
};

// Fetch single article by slug
export const useArticleBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['article', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (error) throw error;
      return data as Article | null;
    },
    enabled: !!slug,
  });
};

// Fetch single article by ID
export const useArticleById = (id: string) => {
  return useQuery({
    queryKey: ['article-by-id', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data as Article | null;
    },
    enabled: !!id,
  });
};

// Create article mutation
export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (article: ArticleInsert) => {
      const { data, error } = await supabase
        .from('articles')
        .insert(article)
        .select()
        .single();

      if (error) throw error;
      return data as Article;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success('Artikel berhasil dibuat');
    },
    onError: (error: Error) => {
      toast.error(`Gagal membuat artikel: ${error.message}`);
    },
  });
};

// Update article mutation
export const useUpdateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: ArticleUpdate) => {
      const { data, error } = await supabase
        .from('articles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Article;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      queryClient.invalidateQueries({ queryKey: ['article', data.slug] });
      queryClient.invalidateQueries({ queryKey: ['article-by-id', data.id] });
      toast.success('Artikel berhasil diperbarui');
    },
    onError: (error: Error) => {
      toast.error(`Gagal memperbarui artikel: ${error.message}`);
    },
  });
};

// Delete article mutation
export const useDeleteArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('articles').delete().eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success('Artikel berhasil dihapus');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menghapus artikel: ${error.message}`);
    },
  });
};

// Toggle publish status
export const useTogglePublish = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_published }: { id: string; is_published: boolean }) => {
      const { data, error } = await supabase
        .from('articles')
        .update({
          is_published,
          published_at: is_published ? new Date().toISOString() : null,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Article;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success(data.is_published ? 'Artikel dipublikasikan' : 'Artikel disembunyikan');
    },
    onError: (error: Error) => {
      toast.error(`Gagal mengubah status: ${error.message}`);
    },
  });
};

// Generate slug from title
export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};
