import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.warn('Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
}

// Never put a service_role key in this file. This client is intentionally safe
// for browser use and relies on Supabase RLS for authorization.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export function logSupabaseError(operation, error) {
  if (process.env.NODE_ENV !== 'production') {
    const message = error?.message || String(error)
    console.error(`[Supabase] ${operation} failed: ${message}`, error)
  }
}
