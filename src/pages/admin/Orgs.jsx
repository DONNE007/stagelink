import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, GraduationCap, ShieldCheck, Clock, Search as SearchIcon, Download, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, Stat, Logo, StatusBadge, Spinner, Empty, PageHeader, Select, Button, Confirm, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ACCOUNT_STATUS, SECTORS } from '../../lib/utils'
import { adminSetStatus } from './Dashboard'
import { downloadCsv } from '../school/Students'

export default function AdminOrgs({ kind }) {
  const toast = useToast()
  const isCo = kind === 'entreprise'
  const [list, setList] = useState(null)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [status, setStatus] = useState('')
  const [del, setDel] = useState(null)
  const load = async () => {
    if (isCo) {
      const [{ data }, { data: offers }] = await Promise.all([supabase.from('companies').select('*, profile:profiles(*)'), supabase.from('offers').select('company_id')])
      setList((data || []).map((c) => ({ ...c, count: (offers || []).filter((o) => o.company_id === c.id).length })))
    } else {
      const [{ data }, { data: st }] = await Promise.all([supabase.from('schools').select('*, profile:profiles(*)'), supabase.from('students').select('school_id')])
      setList((data || []).map((c) => ({ ...c, count: (st || []).filter((s) => s.school_id === c.id).length })))
    }
  }
  useEffect(() => { setList(null); load() }, [kind]) // eslint-disable-line
  const rows = useMemo(() => (list || []).filter((c) => c.profile && (!q || c.name.toLowerCase().includes(q.toLowerCase())) && (!cat || (isCo ? c.sector : c.type) === cat) && (!status || c.profile.status === status)), [list, q, cat, status, isCo])
  if (!list) return <Spinner />
  const set = async (c, s) => { const { error } = await adminSetStatus(c.id, s); if (error) return toast(error.message, 'error'); toast('Statut mis à jour'); load() }
  const doDelete = async () => {
    const { error } = await supabase.from('profiles').delete().eq('id', del.id)
    setDel(null)
    if (error) return toast('Suppression impossible : ' + error.message, 'error')
    toast('Compte supprimé de la plateforme'); load()
  }
  const valid = list.filter((c) => c.profile)
  return (
    <>
      <PageHeader title={isCo ? 'Gestion des entreprises' : 'Gestion des établissements'} subtitle={isCo ? 'Gérer les profils et vérifications des entreprises' : 'Gérer les écoles et universités partenaires'}
        actions={<><BellButton /><Button icon={Download} onClick={() => downloadCsv(isCo ? 'entreprises.csv' : 'etablissements.csv', [['Nom', 'Email', isCo ? 'Secteur' : 'Type', 'Ville', isCo ? 'Offres' : 'Étudiants', 'Statut'], ...rows.map((c) => [c.name, c.profile.email, isCo ? c.sector : c.type, c.profile.city, c.count, c.profile.status])])}>Exporter</Button></>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <Stat icon={isCo ? Building2 : GraduationCap} label="Total" value={valid.length} />
        <Stat icon={ShieldCheck} label="Vérifié(e)s" value={valid.filter((c) => c.profile.status === 'verifie').length} tone="#16A34A" />
        <Stat icon={Clock} label="En attente de vérification" value={valid.filter((c) => c.profile.status === 'en_attente').length} tone="#D97706" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder={isCo ? 'Rechercher une entreprise…' : 'Rechercher un établissement…'} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="md:w-52" value={cat} onChange={(e) => setCat(e.target.value)} placeholder={isCo ? 'Tous les secteurs' : 'Tous les types'} options={isCo ? SECTORS : ['Université publique', 'Université privée', 'École polytechnique', 'École de commerce', 'Institut privé', 'Lycée technique']} />
        <Select className="md:w-44" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Tous les statuts" options={Object.entries(ACCOUNT_STATUS).map(([k, v]) => ({ value: k, label: v.label }))} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty title="Aucun résultat" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">{isCo ? 'Entreprise' : 'Établissement'}</th><th className="px-3">{isCo ? 'Secteur' : 'Type'}</th><th className="px-3">Ville</th><th className="px-3">{isCo ? 'Offres' : 'Étudiants'}</th><th className="px-3">Statut</th><th className="px-6 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3"><Link to={`/admin/utilisateurs/${c.id}`} className="flex items-center gap-3"><Logo name={c.name} size={36} /><div><div className="font-semibold hover:text-brand">{c.name}</div><div className="text-xs text-ink-500">{c.profile.email}</div></div></Link></td>
                    <td className="px-3 text-ink-600">{(isCo ? c.sector : c.type) || '—'}</td><td className="px-3 text-ink-600">{c.profile.city || '—'}</td><td className="px-3 font-bold">{c.count}</td>
                    <td className="px-3"><StatusBadge map={ACCOUNT_STATUS} value={c.profile.status} /></td>
                    <td className="px-6"><div className="flex justify-end gap-2">
                      {c.profile.status === 'en_attente' ? <Button size="sm" onClick={() => set(c, 'verifie')}>Vérifier</Button> : c.profile.status === 'suspendu' ? <Button size="sm" variant="outline" onClick={() => set(c, 'verifie')}>Réactiver</Button> : <Button size="sm" variant="outline" onClick={() => set(c, 'suspendu')}>Suspendre</Button>}
                      <button onClick={() => setDel(c)} className="w-9 h-9 rounded-lg border border-line flex items-center justify-center text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={doDelete} danger icon={Trash2} title="Supprimer ce compte ?" confirmLabel="Supprimer définitivement"
        text={`« ${del?.name} » et toutes ses données (${isCo ? 'offres, candidatures reçues, conventions' : 'rattachements des étudiants'}) seront supprimés de la plateforme. Cette action est irréversible.`} />
    </>
  )
}
