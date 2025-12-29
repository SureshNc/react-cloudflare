import { createClient } from "@supabase/supabase-js";

// Replace these with your actual Supabase project URL and anon key
const supabaseUrl = "https://axyrhyupijndvxhwlnfd.supabase.co";
const supabaseAnonKey = "sb_publishable_xITKWhy7U0IZ1XEF-Acz-w_tcPStxUE";

// Configure Supabase client with auth options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Automatically detect the redirect URL (works for both development and production)
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
