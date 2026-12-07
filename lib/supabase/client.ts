'use client'

import { createBrowserClient } from '@supabase/ssr'

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  // Saat static prerendering di server selama `next build`, hindari throw bila env belum terpasang
  if (typeof window === 'undefined' && (!url || !anonKey)) {
    return createBrowserClient(
      url || 'https://placeholder.supabase.co',
      anonKey || 'placeholder-anon-key'
    )
  }

  return createBrowserClient(url, anonKey)
}
