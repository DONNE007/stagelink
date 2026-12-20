import { useEffect, useState } from 'react'
import { TrendingUp, Clock, Wallet, Users, Download, FileText } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { loadSchoolData, placedIds, lastMonths, monthKey } from '../../lib/school'
import { Card, CardHeader, Stat, Spinner, PageHeader, Button, LineChart, Donut } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { downloadCsv } from './Students'
import { num } from '../../lib/utils'

const COLORS = ['#0B6E5B', '#2563EB', '#D97706', '#7C3AED', '#DC2626', '#0891B2']

export default function Reports() {
  const { profile, extra } = useAuth()
  const [d, setD] = useState(null)
  useEffect(() => { loadSchoolData(profile.id).then(setD) }, [profile.id])
  if (!d) return <Spinner />
  const placed = placedIds(d.convs)
  const signed = d.convs.filter((c) => c.status === 'signee')
  const rate = d.students.length ? Math.round((placed.size / d.students.length) * 100) : 0
  const delays = signed.map((c) => { const s = d.students.find((x) => x.id === c.student_id); return s ? (new Date(c.signed_student_at) - new Date(s.profile.created_at)) / 864e5 : null }).filter((x) => x !== null && x >= 0)
  const delay = delays.length ? Math.round(delays.reduce((a, b) => a + b, 0) / delays.length) : 0
  const stip = signed.filter((c) => c.stipend)
  const avgStip = stip.length ? Math.round(stip.reduce((a, c) => a + c.stipend, 0) / stip.length) : 0
  const ms = lastMonths(6)
  let cum = 0
  const evo = ms.map((m) => { cum += signed.filter((c) => monthKey(c.signed_student_at) === m.key).length; return { label: m.label, value: d.students.length ? Math.round((cum / d.students.length) * 100) : 0 } })
  const fil = {}
  signed.forEach((c) => { const s = d.students.find((x) => x.id === c.student_id); const k = s?.filiere || 'Autre'; fil[k] = (fil[k] || 0) + 1 })
  const donut = Object.entries(fil).map(([label, value], i) => ({ label, value, color: COLORS[i % COLORS.length] }))
  const name = (extra?.name || 'ecole').replace(/\s+/g, '_')

  const reports = [
    ['Rapport de placement', 'CSV · étudiants, statut et entreprise', () => downloadCsv(`placement_${name}.csv`, [['Étudiant', 'Filière', 'Niveau', 'Statut', 'Entreprise'], ...d.students.map((s) => { const c = signed.find((x) => x.student_id === s.id); return [s.profile.full_name, s.filiere, s.niveau, c ? 'Placé' : 'En recherche', c?.company?.name || ''] })])],
    ['Bilan des conventions', 'CSV · toutes les conventions et leur étape', () => downloadCsv(`conventions_${name}.csv`, [['Étudiant', 'Entreprise', 'Poste', 'Statut', 'Début', 'Fin', 'Indemnité'], ...d.convs.map((c) => [c.student?.full_name, c.company?.name, c.offer?.title, c.status, c.start_date, c.end_date, c.stipend])])],
    ['Candidatures des étudiants', 'CSV · suivi des candidatures envoyées', () => downloadCsv(`candidatures_${name}.csv`, [['Étudiant', 'Offre', 'Entreprise', 'Score', 'Statut', 'Date'], ...d.apps.map((a) => [d.students.find((s) => s.id === a.student_id)?.profile.full_name, a.offer?.title, a.offer?.company?.name, a.score, a.status, a.created_at.slice(0, 10)])])],
    ['Liste des entreprises partenaires', "CSV · entreprises ayant accueilli vos étudiants", () => downloadCsv(`entreprises_${name}.csv`, [['Entreprise', 'Stagiaires'], ...Object.entries(signed.reduce((a, c) => ({ ...a, [c.company?.name]: (a[c.company?.name] || 0) + 1 }), {}))])],
  ]

  return (
    <>
      <PageHeader title="Rapports" subtitle="Consultez les rapports et statistiques de votre établissement" actions={<><BellButton /><Button icon={Download} onClick={reports[0][2]}>Exporter le rapport</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={TrendingUp} label="Taux de placement" value={`${rate} %`} />
        <Stat icon={Clock} label="Délai moyen de placement" value={`${delay} j`} tone="#2563EB" />
        <Stat icon={Wallet} label="Indemnité moyenne (FCFA)" value={num(avgStip)} tone="#D97706" />
        <Stat icon={Users} label="Étudiants suivis" value={d.students.length} tone="#7C3AED" />
      </div>
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 mb-6">
        <Card className="p-6"><CardHeader title="Évolution du taux de placement" subtitle="Cumul sur les 6 derniers mois (%)" /><LineChart data={evo} /></Card>
        <Card className="p-6"><CardHeader title="Placement par filière" subtitle="Répartition des stages signés" />{donut.length ? <Donut data={donut} /> : <p className="text-sm text-ink-500">Pas encore de stage signé.</p>}</Card>
      </div>
      <Card className="p-6">
        <CardHeader title="Rapports disponibles" subtitle="Générés à la demande à partir de vos données en temps réel" />
        <div className="divide-y divide-line">
          {reports.map(([t, s, fn]) => (
            <div key={t} className="flex items-center gap-4 py-4">
              <span className="w-11 h-11 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><FileText className="w-5 h-5" /></span>
              <div className="flex-1"><div className="font-semibold">{t}</div><div className="text-xs text-ink-500">{s}</div></div>
              <Button size="sm" variant="outline" icon={Download} onClick={fn}>Télécharger</Button>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
