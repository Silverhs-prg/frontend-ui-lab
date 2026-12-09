import { createClient } from '@supabase/supabase-js'

export function getSupabaseServerClient() {
  const { supabaseUrl, supabaseSecretKey } = useRuntimeConfig()

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error('Missing NUXT_SUPABASE_URL or NUXT_SUPABASE_SECRET_KEY')
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
