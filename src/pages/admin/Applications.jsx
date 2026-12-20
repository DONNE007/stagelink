import { useEffect, useMemo, useState } from 'react'
import { FileText, Clock, TrendingUp, CheckCircle2, Search as SearchIcon, Download } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, Stat, Avatar, ScoreRing, StatusBadge, Spinner, Empty, PageHeader, Select, Button, Pagination } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, fmtDate, num } from '../../lib/utils'
import { downloadCsv } from '../school/Students'

const PER = 12
export default function AdminApplications() {
  const [list, setList] = useState(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  useEffect(() => { supabase.from('applications').select('*, offer:offers(title,company:companies(name)), student:students(school:schools(name),profile:profiles(full_name))').order('created_at', { ascending: false }).then(({ data }) => setList(data || [])) }, [])
  const rows = useMemo(() => (list || []).filter((a) => (!status || a.status === status) && (!q || `${a.student?.profile?.full_name} ${a.offer?.title} ${a.offer?.company?.name}`.toLowerCase().includes(q.toLowerCase()))), [list, q, status])
  if (!list) return <Spinner />
  const by = (s) => list.filter((a) => s.includes(a.status)).length
  return (
    <>
      <PageHeader title="Candidatures" subtitle="Suivi de toutes les candidatures de la plateforme" actions={<><BellButton /><Button icon={Download} onClick={() => downloadCsv('candidatures.csv', [['Étudiant', 'École', 'Offre', 'Entreprise', 'Match', 'Statut', 'Date'], ...rows.map((a) => [a.student?.profile?.full_name, a.student?.school?.name, a.offer?.title, a.offer?.company?.name, a.score, a.status, a.created_at.slice(0, 10)])])}>Exporter</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={FileText} label="Total" value={num(list.length)} />
        <Stat icon={Clock} label="En attente" value={by(['nouvelle', 'en_examen'])} tone="#D97706" />
        <Stat icon={TrendingUp} label="Entretiens" value={by(['entretien'])} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Acceptées" value={by(['acceptee'])} tone="#16A34A" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher un étudiant, une offre…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></div>
        <Select className="md:w-52" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="Tous les statuts" options={Object.entries(APP_STATUS).map(([k, v]) => ({ value: k, label: v.label }))} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty title="Aucune candidature" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Étudiant</th><th className="px-3">Offre</th><th className="px-3">Entreprise</th><th className="px-3">Match</th><th className="px-3">Statut</th><th className="px-6">Date</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.slice((page - 1) * PER, page * PER).map((a) => (
                  <tr key={a.id}>
                    <td className="px-6 py-3"><div className="flex items-center gap-3"><Avatar name={a.student?.profile?.full_name} size={34} /><div><div className="font-semibold">{a.student?.profile?.full_name}</div><div className="text-xs text-ink-500">{a.student?.school?.name || '—'}</div></div></div></td>
                    <td className="px-3 text-ink-600">{a.offer?.title}</td><td className="px-3 text-ink-600">{a.offer?.company?.name}</td>
                    <td className="px-3"><ScoreRing value={a.score} size={38} /></td>
                    <td className="px-3"><StatusBadge map={APP_STATUS} value={a.status} /></td><td className="px-6 text-ink-600">{fmtDate(a.created_at)}</td>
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
