import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PlusCircle, Search, Eye, Pencil, Trash2, Briefcase } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, StatusBadge, Spinner, Empty, PageHeader, Tabs, Confirm, Pagination, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { OFFER_STATUS, fmtDate, num } from '../../lib/utils'

const PER = 8
export default function CompanyOffers() {
  const { profile } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [offers, setOffers] = useState(null)
  const [counts, setCounts] = useState({})
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const [del, setDel] = useState(null)
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState(1)
  const load = async () => {
    const { data } = await supabase.from('offers').select('*').eq('company_id', profile.id).order('created_at', { ascending: false })
    setOffers(data || [])
    const { data: a } = await supabase.from('applications').select('offer_id')
    const c = {}; (a || []).forEach((x) => { c[x.offer_id] = (c[x.offer_id] || 0) + 1 }); setCounts(c)
  }
  useEffect(() => { load() }, []) // eslint-disable-line
  if (!offers) return <Spinner />
  const by = (s) => offers.filter((o) => o.status === s)
  const list = offers.filter((o) => (tab === 'all' || o.status === tab) && (!q || o.title.toLowerCase().includes(q.toLowerCase())))
  const doDelete = async () => {
    setBusy(true)
    const { error } = await supabase.from('offers').delete().eq('id', del.id)
    setBusy(false); setDel(null)
    if (error) return toast('Suppression impossible.', 'error')
    toast('Offre supprimée'); load()
  }
  return (
    <>
      <PageHeader title="Mes offres de stage" subtitle="Gérez vos offres et suivez les candidatures"
        actions={<><BellButton /><Link to="/entreprise/offres/nouvelle" className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><PlusCircle className="w-4 h-4" />Nouvelle offre</Link></>} />
      <div className="relative mb-5"><Search className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher une offre…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></div>
      <div className="mb-5"><Tabs value={tab} onChange={(v) => { setTab(v); setPage(1) }} tabs={[{ value: 'all', label: 'Toutes', count: offers.length }, { value: 'active', label: 'Actives', count: by('active').length }, { value: 'cloturee', label: 'Clôturées', count: by('cloturee').length }, { value: 'brouillon', label: 'Brouillons', count: by('brouillon').length }]} /></div>
      <Card className="overflow-hidden">
        {!list.length ? <Empty icon={Briefcase} title="Aucune offre" action={<Link to="/entreprise/offres/nouvelle" className="link text-sm">Publier une offre</Link>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Offre</th><th className="px-3">Candidatures</th><th className="px-3">Vues</th><th className="px-3">Statut</th><th className="px-3">Date limite</th><th className="px-6 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {list.slice((page - 1) * PER, page * PER).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4"><Link to={`/entreprise/offres/${o.id}`} className="font-semibold hover:text-brand">{o.title}</Link><div className="text-xs text-ink-500">{o.domain} · {o.city}</div></td>
                    <td className="px-3 font-bold">{counts[o.id] || 0}</td><td className="px-3 text-ink-600">{num(o.views)}</td>
                    <td className="px-3"><StatusBadge map={OFFER_STATUS} value={o.status} /></td><td className="px-3 text-ink-600">{fmtDate(o.deadline)}</td>
                    <td className="px-6"><div className="flex justify-end gap-2">
                      <button title="Voir" onClick={() => nav(`/entreprise/offres/${o.id}`)} className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-white"><Eye className="w-4 h-4" /></button>
                      <button title="Modifier" onClick={() => nav(`/entreprise/offres/${o.id}/modifier`)} className="w-8 h-8 rounded-lg border border-line flex items-center justify-center hover:bg-white"><Pencil className="w-4 h-4" /></button>
                      <button title="Supprimer" onClick={() => setDel(o)} className="w-8 h-8 rounded-lg border border-line flex items-center justify-center text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="flex justify-between items-center mt-4"><span className="text-sm text-ink-500">Affichage de {list.length ? (page - 1) * PER + 1 : 0} à {Math.min(page * PER, list.length)} sur {list.length}</span><Pagination page={page} pages={Math.ceil(list.length / PER)} onChange={setPage} /></div>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={doDelete} loading={busy} danger icon={Trash2} title="Supprimer l'offre ?" confirmLabel="Supprimer"
        text={`L'offre « ${del?.title} » et ses ${counts[del?.id] || 0} candidatures seront supprimées. Cette action est irréversible.`} />
    </>
  )
}
