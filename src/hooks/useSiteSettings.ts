import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useSiteSettings = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['site-settings-public'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('key, value');
      const map: Record<string, string> = {};
      (data || []).forEach(s => { if (s.value) map[s.key] = s.value; });
      return map;
    },
    staleTime: 5 * 60 * 1000,
  });

  const get = (key: string, fallback = '') => data?.[key] || fallback;

  return { settings: data || {}, get, isLoading };
};
