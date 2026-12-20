import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Flag, Trash2, Download, Search as SearchIcon, RotateCcw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, StatusBadge, Spinner, Empty, PageHeader, Select, Button, Tabs, Confirm, Pagination, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES, OFFER_STATUS, SECTORS, ago } from '../../lib/utils'
import { downloadCsv } from '../school/Students'

const PER = 10
export default function AdminOffers() {
  const toast = useToast()
  const [list, setList] = useState(null)
  const [counts, setCounts] = useState({})
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const [city, setCity] = useState('')
  const [sector, setSector] = useState('')
  const [del, setDel] = useState(null)
  const [page, setPage] = useState(1)
  const load = async () => {
    const { data } = await supabase.from('offers').select('*, company:companies(name,sector)').order('created_at', { ascending: false })
    setList(data || [])
    const { data: a } = await supabase.from('applications').select('offer_id')
    const c = {}; (a || []).forEach((x) => { c[x.offer_id] = (c[x.offer_id] || 0) + 1 }); setCounts(c)
  }
  useEffect(() => { load() }, [])
  const rows = useMemo(() => (list || []).filter((o) => (tab === 'all' || o.status === tab) && (!q || `${o.title} ${o.company?.name}`.toLowerCase().includes(q.toLowerCase())) && (!city || o.city === city) && (!sector || o.company?.sector === sector)), [list, tab, q, city, sector])
  if (!list) return <Spinner />
  const by = (s) => list.filter((o) => o.status === s).length
  const setStatus = async (o, s) => { const { error } = await supabase.from('offers').update({ status: s }).eq('id', o.id); if (error) return toast(error.message, 'error'); toast(s === 'signalee' ? 'Offre suspendue (signalée)' : 'Offre réactivée'); load() }
  const doDelete = async () => { await supabase.from('offers').delete().eq('id', del.id); setDel(null); toast('Offre supprimée'); load() }
  return (
    <>
      <PageHeader title="Offres de stage" subtitle="Toutes les offres publiées sur la plateforme" actions={<><BellButton /><Button icon={Download} onClick={() => downloadCsv('offres.csv', [['Offre', 'Entreprise', 'Ville', 'Candidatures', 'Statut'], ...rows.map((o) => [o.title, o.company?.name, o.city, counts[o.id] || 0, o.status])])}>Exporter</Button></>} />
      <div className="mb-5"><Tabs value={tab} onChange={(v) => { setTab(v); setPage(1) }} tabs={[{ value: 'all', label: 'Toutes', count: list.length }, { value: 'active', label: 'Actives', count: by('active') }, { value: 'signalee', label: 'Signalées', count: by('signalee') }, { value: 'cloturee', label: 'Clôturées', count: by('cloturee') }, { value: 'brouillon', label: 'Brouillons', count: by('brouillon') }]} /></div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher une offre ou une entreprise…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="md:w-48" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Tous les secteurs" options={SECTORS} />
        <Select className="md:w-44" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Toutes les villes" options={CITIES} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty title="Aucune offre" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Offre</th><th className="px-3">Entreprise</th><th className="px-3">Ville</th><th className="px-3">Candidatures</th><th className="px-3">Statut</th><th className="px-6 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.slice((page - 1) * PER, page * PER).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3"><div className="font-semibold">{o.title}</div><div className="text-xs text-ink-500">Publiée {ago(o.created_at)}</div></td>
                    <td className="px-3 text-ink-600">{o.company?.name}</td><td className="px-3 text-ink-600">{o.city}</td><td className="px-3 font-bold">{counts[o.id] || 0}</td>
                    <td className="px-3"><StatusBadge map={OFFER_STATUS} value={o.status} /></td>
                    <td className="px-6"><div className="flex justify-end gap-2">
                      <Link to={`/offres/${o.id}`} target="_blank" title="Voir" className="w-9 h-9 rounded-lg border border-line flex items-center justify-center hover:bg-white"><Eye className="w-4 h-4" /></Link>
                      {o.status === 'signalee' ? <button title="Réactiver" onClick={() => setStatus(o, 'active')} className="w-9 h-9 rounded-lg border border-line flex items-center justify-center text-emerald-600"><RotateCcw className="w-4 h-4" /></button>
                        : <button title="Suspendre (signaler)" onClick={() => setStatus(o, 'signalee')} className="w-9 h-9 rounded-lg border border-line flex items-center justify-center text-amber-600"><Flag className="w-4 h-4" /></button>}
                      <button title="Supprimer" onClick={() => setDel(o)} className="w-9 h-9 rounded-lg border border-line flex items-center justify-center text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="flex justify-between items-center mt-4"><span className="text-sm text-ink-500">Affichage de {rows.length ? (page - 1) * PER + 1 : 0} à {Math.min(page * PER, rows.length)} sur {rows.length}</span><Pagination page={page} pages={Math.ceil(rows.length / PER)} onChange={setPage} /></div>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={doDelete} danger icon={Trash2} title="Supprimer l'offre ?" confirmLabel="Supprimer" text={`L'offre « ${del?.title} » et ses ${counts[del?.id] || 0} candidatures seront supprimées. Cette action est irréversible.`} />
    </>
  )
}
