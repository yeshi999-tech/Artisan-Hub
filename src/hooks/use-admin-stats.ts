import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabase';

// src/hooks/useAdminStats.ts
export function useAdminStats() {
  return useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [
        { count: users }, 
        { count: products }, 
        { data: orders }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount, status')
      ]);

      const totalRevenue = orders?.reduce((acc, curr) => acc + (curr.total_amount || 0), 0) || 0;
      const pendingOrders = orders?.filter(o => o.status === 'pending').length || 0;

      return {
        totalUsers: users || 0,
        totalProducts: products || 0,
        totalRevenue: totalRevenue.toFixed(2),
        pendingOrders
      };
    },
  });
}

