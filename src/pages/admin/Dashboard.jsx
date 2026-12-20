import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, GraduationCap, Building2, Award, Clock, Briefcase, FileText, RefreshCw, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, Stat, Avatar, Badge, Spinner, Empty, PageHeader, Button, BarChart, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { lastMonths, monthKey } from '../../lib/school'
import { ROLE_LABEL, ROLE_TONE, fmtDate, num } from '../../lib/utils'

export async function adminSetStatus(id, status) { return supabase.rpc('admin_set_status', { p_user: id, p_status: status }) }

export default function AdminDashboard() {
  const toast = useToast()
  const [d, setD] = useState(null)
  const load = async () => {
    const [{ data: profiles }, { count: offersActive }, { data: apps }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('offers').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('applications').select('status'),
    ])
    setD({ profiles: profiles || [], offersActive: offersActive || 0, apps: apps || [] })
  }
  useEffect(() => { load() }, [])
  if (!d) return <Spinner />
  const users = d.profiles.filter((p) => p.role !== 'admin')
  const by = (r) => users.filter((p) => p.role === r).length
  const pending = users.filter((p) => p.status === 'en_attente')
  const months = lastMonths(6).map((m) => ({ label: m.label, value: users.filter((p) => monthKey(p.created_at) === m.key).length }))
  const validate = async (p) => { const { error } = await adminSetStatus(p.id, 'verifie'); if (error) return toast(error.message, 'error'); toast(`${p.full_name} validé`); load() }
  return (
    <>
      <PageHeader title="Tableau de bord administrateur" subtitle="Vue d'ensemble de la plateforme StageLink" actions={<><BellButton /><Button icon={RefreshCw} onClick={() => { setD(null); load() }}>Actualiser</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
        <Stat icon={Users} label="Total utilisateurs" value={num(users.length)} />
        <Stat icon={GraduationCap} label="Étudiants" value={num(by('etudiant'))} tone="#2563EB" />
        <Stat icon={Building2} label="Entreprises" value={num(by('entreprise'))} tone="#16A34A" />
        <Stat icon={Award} label="Écoles" value={num(by('ecole'))} tone="#D97706" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <Stat icon={Clock} label="Candidatures en attente" value={d.apps.filter((a) => a.status === 'nouvelle').length} tone="#D97706" />
        <Stat icon={Briefcase} label="Offres actives" value={d.offersActive} tone="#7C3AED" />
        <Stat icon={FileText} label="Total candidatures" value={num(d.apps.length)} tone="#2563EB" />
      </div>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 mb-6">
        <Card className="p-6"><CardHeader title="Inscriptions par mois" subtitle="Tous rôles confondus" /><BarChart data={months} /></Card>
        <Card className="p-6">
          <CardHeader title="Comptes à valider" action={<Link to="/admin/utilisateurs?statut=en_attente" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} />
          {!pending.length ? <Empty title="Aucun compte en attente" /> : (
            <div className="space-y-3">
              {pending.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <Avatar name={p.full_name} size={36} />
                  <div className="flex-1 min-w-0"><Link to={`/admin/utilisateurs/${p.id}`} className="text-sm font-semibold hover:text-brand truncate block">{p.full_name}</Link><Badge tone={ROLE_TONE[p.role]}>{ROLE_LABEL[p.role]}</Badge></div>
                  <Button size="sm" onClick={() => validate(p)}>Valider</Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="p-6 pb-2"><CardHeader title="Utilisateurs récents" action={<Link to="/admin/utilisateurs" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} /></div>
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Nom</th><th className="px-3">Email</th><th className="px-3">Rôle</th><th className="px-3">Inscrit</th><th className="px-6">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {users.slice(0, 5).map((p) => (
              <tr key={p.id}>
                <td className="px-6 py-3"><div className="flex items-center gap-3"><Avatar name={p.full_name} size={32} /><span className="font-semibold">{p.full_name}</span></div></td>
                <td className="px-3 text-ink-600">{p.email}</td><td className="px-3"><Badge tone={ROLE_TONE[p.role]}>{ROLE_LABEL[p.role]}</Badge></td>
                <td className="px-3 text-ink-600">{fmtDate(p.created_at)}</td>
                <td className="px-6"><Link to={`/admin/utilisateurs/${p.id}`} className="text-brand font-semibold">Gérer →</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
