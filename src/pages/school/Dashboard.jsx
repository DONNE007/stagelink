import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Briefcase, Building2, FileCheck2, ArrowRight, Stamp, Download } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { loadSchoolData, placedIds, lastMonths, monthKey } from '../../lib/school'
import { conventionPdf } from '../../lib/pdf'
import { Card, CardHeader, Stat, Avatar, Spinner, Empty, PageHeader, Progress, BarChart, Button, Confirm, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { Circuit } from '../shared/Conventions'
import { ago } from '../../lib/utils'

export default function SchoolDashboard() {
  const { profile, extra } = useAuth()
  const toast = useToast()
  const [d, setD] = useState(null)
  const [act, setAct] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = () => loadSchoolData(profile.id).then(setD)
  useEffect(() => { load() }, []) // eslint-disable-line
  if (!d) return <Spinner />
  const placed = placedIds(d.convs)
  const rate = d.students.length ? Math.round((placed.size / d.students.length) * 100) : 0
  const active = d.convs.filter((c) => c.status === 'signee' && new Date(c.end_date) >= new Date())
  const partners = new Set(d.convs.map((c) => c.company_id)).size
  const byFil = {}
  d.students.forEach((s) => { const k = s.filiere || 'Non renseignée'; byFil[k] = byFil[k] || { t: 0, p: 0 }; byFil[k].t++; if (placed.has(s.id)) byFil[k].p++ })
  const months = lastMonths(6).map((m) => ({ label: m.label, value: d.convs.filter((c) => c.signed_student_at && monthKey(c.signed_student_at) === m.key).length }))
  const toVisa = d.convs.filter((c) => c.status === 'attente_ecole')
  const pending = d.students.filter((s) => !s.school_verified).length
  const doVisa = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('sign_convention', { p_id: act.id })
    setBusy(false); setAct(null)
    if (error) return toast(error.message, 'error')
    toast("Convention visée. L'étudiant peut maintenant signer."); load()
  }

  return (
    <>
      <PageHeader title={`Tableau de bord · ${extra?.name || profile.full_name}`} subtitle="Suivez le placement et les stages de vos étudiants." actions={<><BellButton /><Link to="/ecole/rapports" className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><Download className="w-4 h-4" />Rapports</Link></>} />
      {pending > 0 && <div className="mb-6 rounded-xl bg-amber-50 text-amber-800 text-sm px-4 py-3 flex items-center justify-between gap-3">{pending} étudiant(s) attendent la certification de leur statut.<Link to="/ecole/etudiants?filtre=attente" className="font-semibold underline">Vérifier</Link></div>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Users} label="Étudiants inscrits" value={d.students.length} />
        <Stat icon={Briefcase} label="Stages en cours" value={active.length} tone="#2563EB" />
        <Stat icon={Building2} label="Entreprises partenaires" value={partners} tone="#D97706" />
        <Stat icon={FileCheck2} label="Conventions signées" value={d.convs.filter((c) => c.status === 'signee').length} tone="#16A34A" />
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6">
          <CardHeader title="Taux de placement" subtitle="Étudiants ayant une convention signée" />
          <div className="text-[52px] font-display font-bold text-brand leading-none">{rate} %</div>
          <div className="my-4"><Progress value={rate} /></div>
          <div className="flex justify-between text-sm mb-5"><b>{placed.size} en stage</b><span className="text-ink-500">{d.students.length - placed.size} en recherche</span></div>
          <div className="space-y-2.5">
            {Object.entries(byFil).slice(0, 5).map(([k, v]) => (
              <div key={k} className="flex items-center gap-3 text-xs"><span className="w-40 truncate text-ink-600">{k}</span><div className="flex-1"><Progress value={(v.p / v.t) * 100} /></div><b className="w-9 text-right">{Math.round((v.p / v.t) * 100)}%</b></div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <CardHeader title="Placements par mois" subtitle="Conventions signées sur les 6 derniers mois" />
          <BarChart data={months} />
        </Card>
      </div>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <Card className="p-6">
          <CardHeader title="Conventions en attente de visa" subtitle="Circuit : Entreprise → École → Étudiant" action={<Link to="/ecole/conventions" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} />
          {!toVisa.length ? <Empty icon={Stamp} title="Aucune convention à viser" /> : (
            <div className="divide-y divide-line">
              {toVisa.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center gap-4 py-3">
                  <div className="flex-1 min-w-0"><div className="font-semibold">{c.student?.full_name}</div><div className="text-xs text-ink-500 truncate">{c.company?.name} · {c.offer?.title}</div></div>
                  <Circuit c={c} />
                  <Button size="sm" onClick={() => setAct(c)}>Viser</Button>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6">
          <CardHeader title="Placements récents" subtitle="Derniers stages obtenus" />
          {!d.convs.filter((c) => c.status === 'signee').length ? <Empty title="Pas encore de placement" /> : (
            <div className="space-y-4">
              {d.convs.filter((c) => c.status === 'signee').slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center gap-3"><Avatar name={c.student?.full_name} size={36} /><div className="flex-1"><div className="text-sm font-semibold">{c.student?.full_name}</div><div className="text-xs text-ink-500">{c.company?.name}</div></div><span className="text-xs text-ink-500">{ago(c.signed_student_at)}</span></div>
              ))}
            </div>
          )}
        </Card>
      </div>
      <Confirm open={!!act} onClose={() => setAct(null)} onConfirm={doVisa} loading={busy} icon={Stamp} title="Viser la convention" confirmLabel="Viser"
        text={`Vous allez apposer le visa de l'établissement sur la convention de stage de ${act?.student?.full_name} chez ${act?.company?.name}.`} />
    </>
  )
}
