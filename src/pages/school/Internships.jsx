import { useEffect, useMemo, useState } from 'react'
import { Briefcase, Clock, Building2, CheckCircle2, Search as SearchIcon, Download } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { loadSchoolData, internshipProgress } from '../../lib/school'
import { Card, Stat, Avatar, Badge, Spinner, Empty, PageHeader, Select, Button, Progress } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { fmtMonth } from '../../lib/utils'
import { downloadCsv } from './Students'

export default function Internships() {
  const { profile } = useAuth()
  const [d, setD] = useState(null)
  const [q, setQ] = useState('')
  const [fil, setFil] = useState('')
  const [st, setSt] = useState('')
  useEffect(() => { loadSchoolData(profile.id).then(setD) }, [profile.id])
  const rows = useMemo(() => {
    if (!d) return []
    return d.convs.filter((c) => c.status === 'signee').map((c) => {
      const p = internshipProgress(c); const stu = d.students.find((s) => s.id === c.student_id)
      return { ...c, p, filiere: stu?.filiere, state: p >= 100 ? 'termine' : p <= 0 ? 'a_venir' : 'en_cours' }
    }).filter((c) => (!q || `${c.student?.full_name} ${c.company?.name}`.toLowerCase().includes(q.toLowerCase())) && (!fil || c.filiere === fil) && (!st || c.state === st))
  }, [d, q, fil, st])
  if (!d) return <Spinner />
  const all = d.convs.filter((c) => c.status === 'signee')
  const inMonth = all.filter((c) => { const e = new Date(c.end_date), n = new Date(); return e.getMonth() === n.getMonth() && e.getFullYear() === n.getFullYear() }).length
  const STATE = { en_cours: ['En cours', 'blue'], a_venir: ['À venir', 'amber'], termine: ['Terminé', 'gray'] }
  return (
    <>
      <PageHeader title="Stages en cours" subtitle="Suivez les stages de vos étudiants" actions={<><BellButton /><Button icon={Download} onClick={() => downloadCsv('stages.csv', [['Étudiant', 'Entreprise', 'Poste', 'Début', 'Fin', 'Avancement'], ...rows.map((c) => [c.student?.full_name, c.company?.name, c.offer?.title, c.start_date, c.end_date, c.p + '%'])])}>Exporter</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Briefcase} label="Stages en cours" value={all.filter((c) => { const p = internshipProgress(c); return p > 0 && p < 100 }).length} />
        <Stat icon={Clock} label="Se terminent ce mois" value={inMonth} tone="#D97706" />
        <Stat icon={Building2} label="Entreprises d'accueil" value={new Set(all.map((c) => c.company_id)).size} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Stages terminés" value={all.filter((c) => internshipProgress(c) >= 100).length} tone="#16A34A" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher un stage ou un étudiant…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="md:w-56" value={fil} onChange={(e) => setFil(e.target.value)} placeholder="Toutes les filières" options={[...new Set(d.students.map((s) => s.filiere).filter(Boolean))]} />
        <Select className="md:w-48" value={st} onChange={(e) => setSt(e.target.value)} placeholder="Tous les statuts" options={Object.entries(STATE).map(([k, v]) => ({ value: k, label: v[0] }))} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty icon={Briefcase} title="Aucun stage" text="Les stages apparaissent ici une fois la convention signée par les trois parties." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Étudiant</th><th className="px-3">Entreprise / Poste</th><th className="px-3">Période</th><th className="px-3 w-48">Avancement</th><th className="px-6">Statut</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-3"><div className="flex items-center gap-3"><Avatar name={c.student?.full_name} size={34} /><div><div className="font-semibold">{c.student?.full_name}</div><div className="text-xs text-ink-500">{c.filiere}</div></div></div></td>
                    <td className="px-3"><div className="font-semibold">{c.company?.name}</div><div className="text-xs text-ink-500">{c.offer?.title}</div></td>
                    <td className="px-3 text-ink-600">{fmtMonth(c.start_date)} → {fmtMonth(c.end_date)}</td>
                    <td className="px-3"><div className="flex items-center gap-2"><div className="flex-1"><Progress value={c.p} /></div><b className="text-xs w-9">{c.p}%</b></div></td>
                    <td className="px-6"><Badge tone={STATE[c.state][1]}>{STATE[c.state][0]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
