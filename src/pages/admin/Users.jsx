import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Users, Clock, GraduationCap, Building2, Search as SearchIcon, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, Stat, Avatar, Badge, StatusBadge, Spinner, Empty, PageHeader, Select, Button, Pagination, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ACCOUNT_STATUS, ROLE_LABEL, ROLE_TONE, fmtDate, num } from '../../lib/utils'
import { adminSetStatus } from './Dashboard'

const PER = 10
export default function AdminUsers() {
  const toast = useToast()
  const [sp] = useSearchParams()
  const [list, setList] = useState(null)
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState(sp.get('statut') || '')
  const [page, setPage] = useState(1)
  const load = () => supabase.from('profiles').select('*, student:students(filiere, school:schools(name)), company:companies(sector)').neq('role', 'admin').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const rows = useMemo(() => (list || []).filter((p) => (!q || `${p.full_name} ${p.email}`.toLowerCase().includes(q.toLowerCase())) && (!role || p.role === role) && (!status || p.status === status)), [list, q, role, status])
  if (!list) return <Spinner />
  const set = async (p, s) => { const { error } = await adminSetStatus(p.id, s); if (error) return toast(error.message, 'error'); toast('Statut mis à jour'); load() }
  const detail = (p) => p.role === 'etudiant' ? `${p.student?.filiere || '—'} · ${p.student?.school?.name || '—'}` : p.role === 'entreprise' ? `${p.company?.sector || '—'} · ${p.city || '—'}` : `${p.city || '—'}`
  return (
    <>
      <PageHeader title="Gestion des utilisateurs" subtitle="Visualisez, validez et gérez tous les comptes inscrits sur StageLink" actions={<><BellButton /><Button icon={RefreshCw} onClick={load}>Actualiser</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Users} label="Total utilisateurs" value={num(list.length)} />
        <Stat icon={Clock} label="En attente de validation" value={list.filter((p) => p.status === 'en_attente').length} tone="#D97706" />
        <Stat icon={GraduationCap} label="Étudiants inscrits" value={list.filter((p) => p.role === 'etudiant').length} tone="#2563EB" />
        <Stat icon={Building2} label="Entreprises recruteuses" value={list.filter((p) => p.role === 'entreprise').length} tone="#16A34A" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher par nom, email…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></div>
        <Select className="md:w-44" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }} placeholder="Tous les rôles" options={['etudiant', 'entreprise', 'ecole'].map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
        <Select className="md:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="Tous les statuts" options={Object.entries(ACCOUNT_STATUS).map(([k, v]) => ({ value: k, label: v.label }))} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty icon={Users} title="Aucun utilisateur" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Utilisateur</th><th className="px-3">Rôle</th><th className="px-3">Détails</th><th className="px-3">Statut</th><th className="px-3">Inscription</th><th className="px-6 text-right">Action rapide</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.slice((page - 1) * PER, page * PER).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3"><Link to={`/admin/utilisateurs/${p.id}`} className="flex items-center gap-3"><Avatar name={p.full_name} size={34} /><div><div className="font-semibold hover:text-brand">{p.full_name}</div><div className="text-xs text-ink-500">{p.email}</div></div></Link></td>
                    <td className="px-3"><Badge tone={ROLE_TONE[p.role]}>{ROLE_LABEL[p.role]}</Badge></td>
                    <td className="px-3 text-ink-600">{detail(p)}</td>
                    <td className="px-3"><StatusBadge map={ACCOUNT_STATUS} value={p.status} /></td>
                    <td className="px-3 text-ink-600">{fmtDate(p.created_at)}</td>
                    <td className="px-6 text-right">
                      {p.status === 'en_attente' ? <Button size="sm" onClick={() => set(p, 'verifie')}>Valider</Button>
                        : p.status === 'suspendu' ? <Button size="sm" variant="outline" onClick={() => set(p, 'verifie')}>Réactiver</Button>
                          : <Button size="sm" variant="outline" onClick={() => set(p, 'suspendu')}>Suspendre</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="flex justify-between items-center mt-4"><span className="text-sm text-ink-500">Affichage de {rows.length ? (page - 1) * PER + 1 : 0} à {Math.min(page * PER, rows.length)} sur {rows.length}</span><Pagination page={page} pages={Math.ceil(rows.length / PER)} onChange={setPage} /></div>
    </>
  )
}
