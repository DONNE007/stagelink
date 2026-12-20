import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Users, Briefcase, FileCheck2, Send, Mail, Phone, MapPin, Globe } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { loadSchoolData, internshipProgress } from '../../lib/school'
import { Card, CardHeader, Stat, Avatar, Badge, Spinner, PageHeader, Button, Empty } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { fmtDate, fmtMonth } from '../../lib/utils'

export default function PartnerCompany() {
  const { id } = useParams()
  const nav = useNavigate()
  const { profile } = useAuth()
  const [c, setC] = useState(null)
  const [d, setD] = useState(null)
  const [offers, setOffers] = useState([])
  useEffect(() => {
    supabase.from('companies').select('*, profile:profiles(city,phone,status)').eq('id', id).single().then(({ data }) => setC(data))
    supabase.from('offers').select('*').eq('company_id', id).eq('status', 'active').order('deadline').then(({ data }) => setOffers(data || []))
    loadSchoolData(profile.id).then(setD)
  }, [id, profile.id])
  if (!c || !d) return <Spinner />
  const convs = d.convs.filter((x) => x.company_id === id)
  const signed = convs.filter((x) => x.status === 'signee')
  return (
    <>
      <PageHeader title={c.name} subtitle={`Entreprise partenaire · ${c.sector || '—'} · ${c.profile?.city || '—'}`} back={<Link to="/ecole/entreprises" className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour aux entreprises partenaires</Link>}
        actions={<><BellButton /><Button icon={MessageSquare} onClick={() => nav(`/messages?u=${id}`)}>Contacter</Button></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Users} label="Étudiants accueillis" value={new Set(signed.map((x) => x.student_id)).size} />
        <Stat icon={Briefcase} label="Stages en cours" value={signed.filter((x) => { const p = internshipProgress(x); return p > 0 && p < 100 }).length} tone="#2563EB" />
        <Stat icon={FileCheck2} label="Conventions signées" value={signed.length} tone="#16A34A" />
        <Stat icon={Send} label="Candidatures de vos étudiants" value={d.apps.filter((a) => a.offer?.company?.id === id).length} tone="#D97706" />
      </div>
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <Card className="p-6"><CardHeader title="À propos de l'entreprise" /><p className="text-[15px] text-ink-600">{c.description || 'Pas encore de description.'}</p></Card>
          <Card className="overflow-hidden">
            <div className="p-6 pb-2"><CardHeader title="Stagiaires de votre établissement" /></div>
            {!convs.length ? <Empty title="Aucun stagiaire pour l'instant" /> : (
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Stagiaire</th><th className="px-3">Poste / Période</th><th className="px-6">Statut</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {convs.map((x) => {
                    const p = internshipProgress(x)
                    return (
                      <tr key={x.id}>
                        <td className="px-6 py-3"><div className="flex items-center gap-3"><Avatar name={x.student?.full_name} size={32} /><span className="font-semibold">{x.student?.full_name}</span></div></td>
                        <td className="px-3"><div className="font-semibold">{x.offer?.title}</div><div className="text-xs text-ink-500">{fmtMonth(x.start_date)} → {fmtMonth(x.end_date)}</div></td>
                        <td className="px-6">{x.status !== 'signee' ? <Badge tone="amber">Convention en cours</Badge> : p >= 100 ? <Badge tone="gray">Terminé</Badge> : p <= 0 ? <Badge tone="amber">À venir</Badge> : <Badge tone="blue">En cours</Badge>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHeader title="Contact" />
            {[[Mail, 'Email', c.contact_email], [Phone, 'Téléphone', c.phone || c.profile?.phone], [MapPin, 'Ville', c.profile?.city], [Globe, 'Site web', c.website]].map(([I, l, v]) => v ? <div key={l} className="flex gap-3 py-2"><I className="w-4 h-4 text-brand mt-0.5" /><div><div className="text-xs text-ink-500">{l}</div><div className="text-sm font-semibold break-all">{v}</div></div></div> : null)}
          </Card>
          <Card className="p-6">
            <CardHeader title="Offres ouvertes" />
            {!offers.length ? <p className="text-sm text-ink-500">Aucune offre active.</p> : offers.map((o) => <div key={o.id} className="flex justify-between gap-3 py-2 text-sm border-b border-line last:border-0"><span className="font-semibold">{o.title}</span><span className="text-xs text-ink-500 whitespace-nowrap">Clôture {fmtDate(o.deadline)}</span></div>)}
          </Card>
        </div>
      </div>
    </>
  )
}
