import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Briefcase, MapPin, Wallet, Calendar, Users, Eye, TrendingUp, Trash2, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, Avatar, ScoreRing, StatusBadge, Spinner, Empty, PageHeader, Button, Toggle, Confirm, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, MODES, fmtDate, money, num } from '../../lib/utils'
import { APP_SELECT } from './Dashboard'

export default function CompanyOfferView() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [o, setO] = useState(null)
  const [apps, setApps] = useState([])
  const [del, setDel] = useState(false)
  const load = () => {
    supabase.from('offers').select('*').eq('id', id).single().then(({ data }) => setO(data))
    supabase.from('applications').select(APP_SELECT).eq('offer_id', id).order('score', { ascending: false }).then(({ data }) => setApps(data || []))
  }
  useEffect(load, [id])
  if (!o) return <Spinner />
  const avg = apps.length ? Math.round(apps.reduce((s, a) => s + a.score, 0) / apps.length) : 0
  const toggleVisible = async (v) => {
    const { error } = await supabase.from('offers').update({ status: v ? 'active' : 'cloturee' }).eq('id', id)
    if (error) return toast('Modification impossible', 'error')
    toast(v ? 'Offre visible par les étudiants' : 'Offre clôturée'); load()
  }
  const doDelete = async () => { await supabase.from('offers').delete().eq('id', id); toast('Offre supprimée'); nav('/entreprise/offres') }

  return (
    <>
      <PageHeader title={o.title} subtitle="Détails de l'offre de stage" back={<Link to="/entreprise/offres" className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour à mes offres</Link>}
        actions={<><BellButton /><Link to={`/entreprise/offres/${id}/modifier`} className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><Pencil className="w-4 h-4" />Modifier</Link></>} />
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Informations de l'offre" />
            <div className="grid sm:grid-cols-2 gap-5">
              {[[Briefcase, 'Type de stage', `${o.stage_type} · ${MODES[o.mode]}`], [Wallet, 'Rémunération', o.paid ? `${money(o.salary)} / mois` : 'Non rémunéré'], [MapPin, 'Localisation', o.city], [Calendar, 'Durée', `${o.duration_months} mois · début ${fmtDate(o.start_date)}`], [Users, 'Postes', `${o.positions} stagiaire(s)`], [Calendar, 'Date limite', fmtDate(o.deadline)]].map(([I, l, v]) => (
                <div key={l} className="flex gap-3"><span className="w-10 h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center shrink-0"><I className="w-4 h-4" /></span><div><div className="text-xs text-ink-500">{l}</div><div className="font-semibold text-sm">{v}</div></div></div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Description" />
            <p className="text-[15px] text-ink-600 leading-relaxed whitespace-pre-line">{o.description || '—'}</p>
            <div className="font-semibold text-sm mt-5 mb-2">Compétences recherchées</div>
            <div className="flex flex-wrap gap-2">{(o.skills || []).map((s) => <span key={s} className="px-2.5 py-1 rounded-md border border-line text-sm">{s}</span>)}</div>
          </Card>
          <Card className="p-6">
            <CardHeader title={`Candidatures reçues (${apps.length})`} subtitle="Gérez les candidatures reçues pour cette offre" action={<Link to={`/entreprise/candidatures?offre=${id}`} className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} />
            {!apps.length ? <Empty title="Pas encore de candidature" /> : (
              <div className="divide-y divide-line">
                {apps.slice(0, 6).map((a) => (
                  <Link to={`/entreprise/candidatures?id=${a.id}`} key={a.id} className="flex items-center gap-4 py-3">
                    <Avatar name={a.student?.profile?.full_name} size={40} />
                    <div className="flex-1"><div className="font-semibold">{a.student?.profile?.full_name}</div><div className="text-xs text-ink-500">{a.student?.niveau} {a.student?.filiere} · {a.student?.school?.name || '—'}</div></div>
                    <ScoreRing value={a.score} size={42} /><StatusBadge map={APP_STATUS} value={a.status} />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHeader title="Statistiques" />
            {[[Eye, 'Vues', num(o.views)], [Users, 'Candidatures', apps.length], [TrendingUp, 'Match moyen', apps.length ? `${avg} %` : '—'], [Calendar, 'Créée le', fmtDate(o.created_at)]].map(([I, l, v]) => (
              <div key={l} className="flex justify-between py-2.5 text-sm"><span className="flex items-center gap-2 text-ink-500"><I className="w-4 h-4" />{l}</span><b>{v}</b></div>
            ))}
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between"><div className="font-bold">Statut de l'offre</div><StatusBadge map={{ active: { label: 'Active', tone: 'green' }, brouillon: { label: 'Brouillon', tone: 'gray' }, cloturee: { label: 'Clôturée', tone: 'gray' }, signalee: { label: 'Signalée', tone: 'red' } }} value={o.status} /></div>
            {o.status !== 'signalee' && <div className="flex items-center justify-between mt-4 text-sm"><span className="text-ink-600">Offre visible par les étudiants</span><Toggle checked={o.status === 'active'} onChange={toggleVisible} /></div>}
            {o.status === 'signalee' && <p className="text-sm text-red-600 mt-3">Cette offre a été suspendue par la modération. Contactez le support.</p>}
            <Button variant="danger-outline" icon={Trash2} className="w-full mt-5" onClick={() => setDel(true)}>Supprimer l'offre</Button>
          </Card>
        </div>
      </div>
      <Confirm open={del} onClose={() => setDel(false)} onConfirm={doDelete} danger icon={Trash2} title="Supprimer l'offre ?" confirmLabel="Supprimer" text={`L'offre « ${o.title} » et ses ${apps.length} candidatures seront supprimées. Cette action est irréversible.`} />
    </>
  )
}
