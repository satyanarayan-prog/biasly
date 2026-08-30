import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Handle both NEXT_SUPABASE_PUBLIC_ANON_KEY (from .env.local) and NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseAnonKey = process.env.NEXT_SUPABASE_PUBLIC_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error('Missing env.NEXT_PUBLIC_SUPABASE_URL');
}

if (!supabaseAnonKey) {
  throw new Error('Missing env.NEXT_SUPABASE_PUBLIC_ANON_KEY or env.NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

// 1. Public client for normal data reading (respects RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 2. Admin client for pipeline writes, scraping orchestration, and service role bypass
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey || '', // Fallback to empty string for safe client build, throw at access time on server if missing
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

// Helper to get admin client with validation
export function getSupabaseAdmin() {
  if (!supabaseServiceKey) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY environment variable is not defined. Secure server-only operations require this key.'
    );
  }
  return supabaseAdmin;
}

