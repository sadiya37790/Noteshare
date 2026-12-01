import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const isConfigured = url.startsWith('https://') && !url.includes('placeholder') && key.length > 20;

// A minimal no-op stub returned when Supabase isn't configured yet.
// Replace env vars with real values and this branch is never reached.
function makeStubClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
    },
    from: (_table: string) => ({
      select: (_cols?: string) => ({
        eq: (_col: string, _val: unknown) => ({
          single: async () => ({ data: null, error: null }),
          maybeSingle: async () => ({ data: null, error: null }),
          order: (_col2: string, _opts?: object) => ({
            range: async (_from: number, _to: number) => ({ data: [], error: null, count: 0 }),
          }),
        }),
        ilike: (_col: string, _val: string) => ({
          order: (_col2: string, _opts?: object) => ({
            range: async (_from: number, _to: number) => ({ data: [], error: null, count: 0 }),
          }),
        }),
        textSearch: (_col: string, _val: string) => ({
          order: (_col2: string, _opts?: object) => ({
            range: async (_from: number, _to: number) => ({ data: [], error: null, count: 0 }),
          }),
        }),
        order: (_col: string, _opts?: object) => ({
          range: async (_from: number, _to: number) => ({ data: [], error: null, count: 0 }),
        }),
      }),
      insert: async (_data: unknown) => ({ data: null, error: null }),
      delete: () => ({
        eq: (_col: string, _val: unknown) => ({
          eq: async (_col2: string, _val2: unknown) => ({ data: null, error: null }),
        }),
      }),
    }),
    storage: {
      from: (_bucket: string) => ({
        list: async (_path?: string, _opts?: object) => ({ data: [], error: null }),
        remove: async (_paths: string[]) => ({ data: null, error: null }),
      }),
    },
    rpc: async (_fn: string, _args?: object) => ({ data: null, error: null }),
  };
}

export async function createClient() {
  const cookieStore = await cookies();
  if (!isConfigured) {
    return makeStubClient() as unknown as Awaited<ReturnType<typeof _createRealClient>>;
  }
  return _createRealClient(cookieStore);
}

async function _createRealClient(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Suppress: called from Server Component (read-only context).
          // Safe because middleware handles session refresh.
        }
      },
    },
  });
}
