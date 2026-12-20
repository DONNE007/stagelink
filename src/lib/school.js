import { supabase } from './supabase'
import { CONV_SELECT, normConv } from './pdf'

// Charge toutes les données utiles à un établissement
export async function loadSchoolData(schoolId) {
  const [{ data: students }, { data: convs }, { data: apps }] = await Promise.all([
    supabase.from('students').select('*, profile:profiles(id,full_name,email,phone,city,created_at,status)').eq('school_id', schoolId),
    supabase.from('conventions').select(CONV_SELECT).eq('school_id', schoolId).order('created_at', { ascending: false }),
    supabase.from('applications').select('*, offer:offers(id,title,company:companies(id,name))').order('created_at', { ascending: false }),
  ])
  const st = (students || []).filter((s) => s.profile)
  const cv = (convs || []).map(normConv)
  const ids = new Set(st.map((s) => s.id))
  return { students: st, convs: cv, apps: (apps || []).filter((a) => ids.has(a.student_id)) }
}

export const placedIds = (convs) => new Set(convs.filter((c) => c.status === 'signee').map((c) => c.student_id))

export function lastMonths(n = 6) {
  const out = []
  const d = new Date(); d.setDate(1)
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1)
    out.push({ key: `${x.getFullYear()}-${x.getMonth()}`, label: ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'][x.getMonth()] })
  }
  return out
}
export const monthKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}` }

export function internshipProgress(c) {
  const s = new Date(c.start_date).getTime(), e = new Date(c.end_date).getTime(), now = Date.now()
  if (!s || !e || e <= s) return 0
  return Math.max(0, Math.min(100, Math.round(((now - s) / (e - s)) * 100)))
}
