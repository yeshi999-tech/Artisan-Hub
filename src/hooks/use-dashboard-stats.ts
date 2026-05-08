import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabase';
import { useUser } from './use-user';

export function useDashboardStats() {
  const { data: user } = useUser();

  return useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: async () => {
      // 1. Get total product count
      const { count: productCount, error: countError } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('artisan_id', user?.id);

      if (countError) throw countError;

      // 2. Get total inventory value (Sum of price * stock)
      const { data: products, error: sumError } = await supabase
        .from('products')
        .select('price, stock')
        .eq('artisan_id', user?.id);

      if (sumError) throw sumError;

      const totalValue = products.reduce((acc, p) => acc + (p.price * (p.stock || 1)), 0);

      return {
        productCount: productCount || 0,
        totalValue: totalValue.toFixed(2),
        activeSales: 0, // Placeholder for future orders table
      };
    },
    enabled: !!user?.id,
  });
}
