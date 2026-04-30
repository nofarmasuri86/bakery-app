import { createServerClient } from '@supabase/ssr'
import type { NextRequest } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient, createAdminClient } from './server'
import { createAdminClientDirect } from './admin'

// ── Server-component helpers ─────────────────────────────────────────────────

export async function getUserRole(): Promise<'admin' | 'customer' | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const db = await createAdminClient()
  const { data } = await db
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return (data?.role as 'admin' | 'customer') ?? 'customer'
}

/** Redirect to /auth/login if the current user is not an admin. */
export async function requireAdmin() {
  const role = await getUserRole()
  if (role !== 'admin') redirect('/auth/login')
}

// ── API-route helper ─────────────────────────────────────────────────────────

/** Returns true only when the request carries a valid admin session. */
export async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } },
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const db = createAdminClientDirect()
  const { data } = await db.from('profiles').select('role').eq('id', user.id).single()
  return data?.role === 'admin'
}
