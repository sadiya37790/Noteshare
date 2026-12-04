import { createBrowserClient } from '@supabase/ssr';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const isConfigured = url.startsWith('https://') && !url.includes('placeholder') && key.length > 20;

export function createClient() {
  if (!isConfigured) {
    // Return a minimal stub so components don't crash during development
    // before env vars are set up. Remove this once you configure Supabase.
    return {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        getUser: async () => ({ data: { user: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        signInWithOAuth: async () => ({ error: null }),
        signOut: async () => ({}),
      },
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }), single: async () => ({ data: null, error: null }), order: () => ({ limit: () => ({ range: async () => ({ data: [], error: null }) }), range: async () => ({ data: [], error: null }) }) }) }),
        insert: async () => ({ error: null }),
        delete: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
      }),
      storage: {
        from: () => ({
          upload: async () => ({ error: null }),
          getPublicUrl: () => ({ data: { publicUrl: '' } }),
          remove: async () => ({ error: null }),
          list: async () => ({ data: [], error: null }),
        }),
      },
      rpc: async () => ({ error: null }),
    } as unknown as ReturnType<typeof createBrowserClient>;
  }
  return createBrowserClient(url, key);
}
