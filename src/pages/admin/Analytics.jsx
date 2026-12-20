import { useEffect, useState } from 'react'
import { GraduationCap, Building2, Briefcase, TrendingUp, Download } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, Stat, Spinner, PageHeader, Button, LineChart, BarChart, Donut, Progress, Logo } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { lastMonths, monthKey } from '../../lib/school'
import { num } from '../../lib/utils'
import { downloadCsv } from '../school/Students'

const COLORS = ['#0B6E5B', '#2563EB', '#D97706', '#7C3AED', '#DC2626', '#0891B2']

export default function Analytics() {
  const [d, setD] = useState(null)
  useEffect(() => {
    Promise.all([
      supabase.from('students').select('id,niveau,school_id,profile:profiles(created_at)'),
      supabase.from('companies').select('id,name'),
      supabase.from('schools').select('id,name'),
      supabase.from('offers').select('id,domain,company_id,status'),
      supabase.from('applications').select('created_at,status'),
      supabase.from('conventions').select('company_id,school_id,status'),
    ]).then(([s, c, sc, o, a, cv]) => setD({ students: s.data || [], companies: c.data || [], schools: sc.data || [], offers: o.data || [], apps: a.data || [], convs: cv.data || [] }))
  }, [])
  if (!d) return <Spinner />
  const signed = d.convs.filter((c) => c.status === 'signee')
  const rate = d.students.length ? Math.round((signed.length / d.students.length) * 100) : 0
  let cum = 0
  const ms = lastMonths(6)
  const before = d.students.filter((s) => s.profile && new Date(s.profile.created_at) < new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1)).length
  cum = before
  const growth = ms.map((m) => { cum += d.students.filter((s) => s.profile && monthKey(s.profile.created_at) === m.key).length; return { label: m.label, value: cum } })
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => ({ label: l, value: d.apps.filter((a) => { const x = new Date(a.created_at); return (x.getDay() + 6) % 7 === i && Date.now() - x < 7 * 864e5 }).length }))
  const dom = {}; d.offers.forEach((o) => { dom[o.domain || 'Autre'] = (dom[o.domain || 'Autre'] || 0) + 1 })
  const domains = Object.entries(dom).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const lv = {}; d.students.forEach((s) => { lv[s.niveau || 'Non renseigné'] = (lv[s.niveau || 'Non renseigné'] || 0) + 1 })
  const top = (arr, key, names) => Object.entries(arr.reduce((a, c) => ({ ...a, [c[key]]: (a[c[key]] || 0) + 1 }), {})).map(([id, n]) => ({ name: names.find((x) => x.id === id)?.name || '—', n })).sort((a, b) => b.n - a.n).slice(0, 5)
  return (
    <>
      <PageHeader title="Analytics" subtitle="Vue d'ensemble de la plateforme StageLink" actions={<><BellButton /><Button icon={Download} onClick={() => downloadCsv('analytics.csv', [['Indicateur', 'Valeur'], ['Étudiants', d.students.length], ['Entreprises', d.companies.length], ['Écoles', d.schools.length], ['Offres', d.offers.length], ['Candidatures', d.apps.length], ['Conventions signées', signed.length], ['Taux de placement', rate + '%']])}>Exporter</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={GraduationCap} label="Total étudiants" value={num(d.students.length)} />
        <Stat icon={Building2} label="Total entreprises" value={num(d.companies.length)} tone="#2563EB" />
        <Stat icon={Briefcase} label="Offres publiées" value={num(d.offers.length)} tone="#D97706" />
        <Stat icon={TrendingUp} label="Taux de placement" value={`${rate} %`} tone="#16A34A" />
      </div>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 mb-6">
        <Card className="p-6"><CardHeader title="Croissance des utilisateurs" subtitle="Évolution du nombre d'étudiants inscrits" /><LineChart data={growth} /></Card>
        <Card className="p-6"><CardHeader title="Candidatures par jour" subtitle="7 derniers jours" /><BarChart data={days} highlightLast={false} /></Card>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6"><CardHeader title="Secteurs les plus demandés" subtitle="Répartition des offres par domaine" />
          <div className="space-y-3">{domains.map(([k, v], i) => <div key={k} className="flex items-center gap-3 text-sm"><span className="w-40 truncate text-ink-600">{k}</span><div className="flex-1"><Progress value={(v / d.offers.length) * 100} color={COLORS[i]} /></div><b className="w-10 text-right">{Math.round((v / d.offers.length) * 100)} %</b></div>)}</div>
        </Card>
        <Card className="p-6"><CardHeader title="Distribution par niveau d'études" subtitle="Répartition des étudiants" /><Donut data={Object.entries(lv).map(([label, value], i) => ({ label, value, color: COLORS[i % COLORS.length] }))} /></Card>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        {[['Top entreprises', 'Les plus actives (stagiaires recrutés)', top(signed, 'company_id', d.companies), 'recrutés'], ['Top écoles', 'Les plus performantes (étudiants placés)', top(signed.filter((c) => c.school_id), 'school_id', d.schools), 'placés']].map(([t, s, rows, unit]) => (
          <Card key={t} className="p-6"><CardHeader title={t} subtitle={s} />
            {!rows.length ? <p className="text-sm text-ink-500">Pas encore de données.</p> : rows.map((r, i) => <div key={r.name} className="flex items-center gap-3 py-2.5"><span className="w-5 text-ink-500 text-sm">{i + 1}</span><Logo name={r.name} size={32} /><span className="flex-1 text-sm font-semibold">{r.name}</span><b className="text-brand text-sm">{r.n} {unit}</b></div>)}
          </Card>
        ))}
      </div>
    </>
  )
}
