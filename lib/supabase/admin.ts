import { createClient } from '@supabase/supabase-js'

export function createAdminClientDirect() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
  )
}
