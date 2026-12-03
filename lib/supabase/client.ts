'use client'

import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

// No-op client used when Supabase env vars are missing (e.g. during Vercel build
// where .env files are not committed). Prevents URL-validation crashes during SSR.
function createNoopClient(): SupabaseClient {
  const dummy = {
    from: () => {
      throw new Error('Supabase is not configured (missing NEXT_PUBLIC_SUPABASE_URL/ANON_KEY)')
    },
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithPassword: async () => ({ data: {}, error: new Error('Supabase not configured') }),
      signOut: async () => ({ error: null }),
    },
    channel: () => { throw new Error('Supabase is not configured') },
    removeChannel: () => { throw new Error('Supabase is not configured') },
    storage: { from: () => { throw new Error('Supabase is not configured') } },
    rpc: () => { throw new Error('Supabase is not configured') },
  }
  return dummy as unknown as SupabaseClient
}

export function createSupabaseBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    return createNoopClient()
  }
  return createBrowserClient(url, anonKey)
}
