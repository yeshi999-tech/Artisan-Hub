import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Temporary log to debug
console.log("URL:", supabaseUrl); 

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase keys in .env file");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
