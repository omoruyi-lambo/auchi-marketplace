'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'

const AuthContext = createContext({
  user: null,
  loading: true,
  isAdmin: false,
  signOut: async () => {},
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    const loadProfile = async (currentUser) => {
      if (!currentUser) {
        if (active) setIsAdmin(false)
        return
      }

      // Before the monetization SQL is run, the profiles table may not exist.
      // In that case the user is simply treated as a normal seller.
      const { data } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', currentUser.id)
        .maybeSingle()

      if (active) setIsAdmin(Boolean(data?.is_admin))
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const currentUser = data?.session?.user ?? null
      setUser(currentUser)
      setLoading(false)
      loadProfile(currentUser)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const currentUser = session?.user ?? null
      setUser(currentUser)
      setLoading(false)
      loadProfile(currentUser)
    })

    return () => {
      active = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUser(null)
    setIsAdmin(false)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
