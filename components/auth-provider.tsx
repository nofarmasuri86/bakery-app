'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js'
import { getBrowserClient } from '@/lib/supabase/browser'

type AuthContextValue = {
  user: User | null
  isAdmin: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextValue>({ user: null, isAdmin: false, loading: true })

async function fetchIsAdmin(userId: string): Promise<boolean> {
  const { data } = await getBrowserClient()
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()
  return data?.role === 'admin'
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = getBrowserClient()

    async function init() {
      const { data: { session } } = await supabase.auth.getSession()
      const sessionUser = session?.user ?? null
      setUser(sessionUser)
      setIsAdmin(sessionUser ? await fetchIsAdmin(sessionUser.id) : false)
      setLoading(false)
    }
    void init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event: AuthChangeEvent, session: Session | null) => {
      const sessionUser = session?.user ?? null
      setUser(sessionUser)
      setIsAdmin(sessionUser ? await fetchIsAdmin(sessionUser.id) : false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
