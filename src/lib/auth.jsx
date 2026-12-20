import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [extra, setExtra] = useState(null) // ligne students / companies / schools
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState(false)
  const [unread, setUnread] = useState({ notifs: 0, messages: 0 })

  const loadProfile = useCallback(async (uid) => {
    if (!uid) { setProfile(null); setExtra(null); setChecked(true); return }
    setChecked(false)
    const { data: p } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
    setProfile(p)
    if (p?.role === 'etudiant') {
      const { data } = await supabase.from('students').select('*, school:schools(id,name)').eq('id', uid).maybeSingle()
      setExtra(data)
    } else if (p?.role === 'entreprise') {
      const { data } = await supabase.from('companies').select('*').eq('id', uid).maybeSingle()
      setExtra(data)
    } else if (p?.role === 'ecole') {
      const { data } = await supabase.from('schools').select('*').eq('id', uid).maybeSingle()
      setExtra(data)
    } else setExtra(null)
    setChecked(true)
  }, [])

  const loadUnread = useCallback(async (uid) => {
    if (!uid) return
    const [{ count: n }, { count: m }] = await Promise.all([
      supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).eq('read', false),
      supabase.from('messages').select('id', { count: 'exact', head: true }).eq('receiver_id', uid).is('read_at', null),
    ])
    setUnread({ notifs: n || 0, messages: m || 0 })
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadProfile(data.session?.user?.id)
      loadUnread(data.session?.user?.id)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      setTimeout(() => { loadProfile(s?.user?.id); loadUnread(s?.user?.id) }, 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadProfile, loadUnread])

  // temps réel : nouvelles notifications / messages
  useEffect(() => {
    const uid = session?.user?.id
    if (!uid) return
    const ch = supabase
      .channel('me-' + uid)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` }, () => loadUnread(uid))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `receiver_id=eq.${uid}` }, () => loadUnread(uid))
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [session?.user?.id, loadUnread])

  const value = {
    session, user: session?.user || null, profile, extra, loading, unread, checked,
    refresh: () => loadProfile(session?.user?.id),
    refreshUnread: () => loadUnread(session?.user?.id),
    signOut: async () => { await supabase.auth.signOut(); setProfile(null); setExtra(null) },
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
