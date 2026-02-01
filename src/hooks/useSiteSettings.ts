import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: any;
  setting_type: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export const useSiteSettings = () => {
  return useQuery({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('site_settings' as any)
        .select('*')
        .order('setting_key') as any);
      
      if (error) throw error;
      
      // Convert to key-value map
      const settingsMap: Record<string, any> = {};
      (data || []).forEach((setting: SiteSetting) => {
        settingsMap[setting.setting_key] = setting.setting_value;
      });
      
      return { settings: settingsMap, rawSettings: data as SiteSetting[] };
    },
  });
};

export const useUpdateSiteSetting = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const { error } = await (supabase
        .from('site_settings' as any)
        .update({ setting_value: JSON.stringify(value) })
        .eq('setting_key', key) as any);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      toast.success('Pengaturan berhasil disimpan');
    },
    onError: (error) => {
      console.error('Error updating setting:', error);
      toast.error('Gagal menyimpan pengaturan');
    },
  });
};

export const useBatchUpdateSiteSettings = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (settings: Record<string, any>) => {
      const updates = Object.entries(settings).map(([key, value]) => 
        (supabase
          .from('site_settings' as any)
          .update({ setting_value: JSON.stringify(value) })
          .eq('setting_key', key) as any)
      );
      
      const results = await Promise.all(updates);
      const errors = results.filter(r => r.error);
      if (errors.length > 0) throw errors[0].error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      toast.success('Semua pengaturan berhasil disimpan');
    },
    onError: (error) => {
      console.error('Error updating settings:', error);
      toast.error('Gagal menyimpan pengaturan');
    },
  });
};
