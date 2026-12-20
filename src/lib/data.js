import { supabase } from './supabase'

export const OFFER_SELECT = '*, company:companies(id,name,sector)'

export async function fetchOffers({ onlyActive = true } = {}) {
  let q = supabase.from('offers').select(OFFER_SELECT).order('created_at', { ascending: false })
  if (onlyActive) q = q.eq('status', 'active')
  const { data } = await q
  return data || []
}

export function profileCompletion(profile, student) {
  const checks = [
    !!profile?.phone, !!profile?.city, !!student?.bio, (student?.skills || []).length >= 3, !!student?.cv_path,
    !!student?.school_id, !!student?.filiere, !!student?.niveau,
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export async function openCv(path) {
  if (!path) return
  const { data, error } = await supabase.storage.from('cv').createSignedUrl(path, 600)
  if (!error) window.open(data.signedUrl, '_blank')
  return error
}

export async function sendMessage(to, body) {
  const { data: { user } } = await supabase.auth.getUser()
  return supabase.from('messages').insert({ sender_id: user.id, receiver_id: to, body })
}
