import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabase';

export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      // 1. Use getUser() for secure, verified user data from the server
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) return null;

      // 2. Fetch the profile using maybeSingle() to avoid 406/PGRST116 errors
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      // 3. Merge metadata (Priority: App Metadata > Database Profile)
      return { 
        ...user, 
        profile: {
          ...profile,
          // Extract role from secure JWT metadata if it exists
          role: user.app_metadata?.role || profile?.role || null
        }
      };
    },
    // Optional: Refresh data when the window is refocused
    refetchOnWindowFocus: true,
  });
}
