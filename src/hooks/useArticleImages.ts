import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ArticleImage {
  id: string;
  article_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number | null;
  created_at: string;
}

export interface ArticleImageInsert {
  article_id: string;
  image_url: string;
  caption?: string | null;
  sort_order?: number | null;
}

const BUCKET_NAME = 'article-images';

export const useArticleImages = (articleId: string | null) => {
  const [images, setImages] = useState<ArticleImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchImages = useCallback(async () => {
    if (!articleId) {
      setImages([]);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('article_images')
        .select('*')
        .eq('article_id', articleId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setImages((data || []) as ArticleImage[]);
    } catch (err) {
      console.error('Error fetching article images:', err);
      setError(err instanceof Error ? err : new Error('Gagal mengambil gambar'));
    } finally {
      setIsLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!articleId) {
      toast.error('Simpan artikel terlebih dahulu sebelum mengunggah gambar');
      return null;
    }

    try {
      setIsUploading(true);
      
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${articleId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(uploadData.path);

      const imageUrl = urlData.publicUrl;

      // Save to database
      const nextOrder = images.length;
      const { data: insertData, error: insertError } = await supabase
        .from('article_images')
        .insert({
          article_id: articleId,
          image_url: imageUrl,
          sort_order: nextOrder,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setImages((prev) => [...prev, insertData as ArticleImage]);
      toast.success('Gambar berhasil diunggah');
      return imageUrl;
    } catch (err) {
      console.error('Error uploading image:', err);
      toast.error('Gagal mengunggah gambar');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const deleteImage = async (imageId: string) => {
    try {
      const imageToDelete = images.find((img) => img.id === imageId);
      if (!imageToDelete) return;

      // Extract file path from URL
      const url = new URL(imageToDelete.image_url);
      const pathParts = url.pathname.split('/');
      const bucketIndex = pathParts.findIndex((p) => p === BUCKET_NAME);
      const filePath = pathParts.slice(bucketIndex + 1).join('/');

      // Delete from storage
      if (filePath) {
        await supabase.storage.from(BUCKET_NAME).remove([filePath]);
      }

      // Delete from database
      const { error } = await supabase
        .from('article_images')
        .delete()
        .eq('id', imageId);

      if (error) throw error;

      setImages((prev) => prev.filter((img) => img.id !== imageId));
      toast.success('Gambar berhasil dihapus');
    } catch (err) {
      console.error('Error deleting image:', err);
      toast.error('Gagal menghapus gambar');
    }
  };

  const updateCaption = async (imageId: string, caption: string) => {
    try {
      const { error } = await supabase
        .from('article_images')
        .update({ caption })
        .eq('id', imageId);

      if (error) throw error;

      setImages((prev) =>
        prev.map((img) => (img.id === imageId ? { ...img, caption } : img))
      );
      toast.success('Caption berhasil diperbarui');
    } catch (err) {
      console.error('Error updating caption:', err);
      toast.error('Gagal memperbarui caption');
    }
  };

  const reorderImages = async (reorderedImages: ArticleImage[]) => {
    try {
      const updates = reorderedImages.map((img, index) => ({
        id: img.id,
        sort_order: index,
      }));

      for (const update of updates) {
        await supabase
          .from('article_images')
          .update({ sort_order: update.sort_order })
          .eq('id', update.id);
      }

      setImages(reorderedImages);
    } catch (err) {
      console.error('Error reordering images:', err);
      toast.error('Gagal mengatur ulang urutan gambar');
    }
  };

  return {
    images,
    isLoading,
    isUploading,
    error,
    uploadImage,
    deleteImage,
    updateCaption,
    reorderImages,
    refetch: fetchImages,
  };
};

export default useArticleImages;
