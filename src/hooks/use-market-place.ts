import { useQuery } from "@tanstack/react-query";
import { supabase } from "../services/supabase";

export function useMarketplace(category: string, searchTerm: string, page: number, pageSize: number) {
    return useQuery({
        queryKey: ['marketplace', category, searchTerm, page],
        queryFn: async () => {
            const from = (page - 1) * pageSize;
            const to = from + pageSize - 1;

            let query = supabase
                .from('products')
                .select('*, profiles(full_name, avatar_url)', { count: 'exact' });

            if (category !== 'all') query = query.eq('category', category);
            if (searchTerm) query = query.ilike('title', `%${searchTerm}%`);

            // Apply range for pagination
            const { data, count, error } = await query
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) throw error;
            return { products: data, count };
        }
    });
}
