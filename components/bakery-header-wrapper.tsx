import { getUserRole } from '@/lib/supabase/auth'
import { BakeryHeader } from './bakery-header'

export async function BakeryHeaderWrapper() {
  const role = await getUserRole()
  return <BakeryHeader isAdmin={role === 'admin'} />
}
