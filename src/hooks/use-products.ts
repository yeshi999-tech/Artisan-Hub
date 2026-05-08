import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabase';
import { useUser } from './use-user';

export function useArtisanProducts() {
  const { data: user } = useUser();

  return useQuery({
    queryKey: ['products', 'artisan', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('artisan_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id, // Only run once user ID is available
  });
}
