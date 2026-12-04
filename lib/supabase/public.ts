import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  url.startsWith('https://') && !url.includes('placeholder') && key.length > 20;

/**
 * Cookie-less Supabase client for public read-only queries inside unstable_cache.
 */
export function createPublicClient() {
  if (!isSupabaseConfigured) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
