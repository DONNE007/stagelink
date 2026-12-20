import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, Briefcase, Users, Clock, Eye, ArrowRight, PenLine, Download, Sparkles } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, CardHeader, Stat, StatusBadge, ScoreRing, Avatar, Spinner, Empty, PageHeader, Progress, Button, Confirm, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CONV_SELECT, conventionPdf, normConv } from '../../lib/pdf'
import { APP_STATUS, OFFER_STATUS, fmtDate, num } from '../../lib/utils'

export const APP_SELECT = '*, offer:offers(id,title,company_id), student:students(id,filiere,niveau,skills,cv_path,cv_name,school_verified,school:schools(name),profile:profiles(id,full_name,email,phone,city))'

export default function CompanyDashboard() {
  const { profile, extra } = useAuth()
  const toast = useToast()
  const [d, setD] = useState(null)
  const [sign, setSign] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = async () => {
    const [{ data: offers }, { data: apps }, { data: convs }] = await Promise.all([
      supabase.from('offers').select('*').eq('company_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('applications').select(APP_SELECT).order('score', { ascending: false }),
      supabase.from('conventions').select(CONV_SELECT).eq('company_id', profile.id).eq('status', 'a_signer'),
    ])
    setD({ offers: offers || [], apps: apps || [], convs: (convs || []).map(normConv) })
  }
  useEffect(() => { load() }, []) // eslint-disable-line
  if (!d) return <Spinner />
  const weekAgo = Date.now() - 7 * 864e5
  const per = (id) => d.apps.filter((a) => a.offer_id === id)
  const doSign = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('sign_convention', { p_id: sign.id })
    setBusy(false); setSign(null)
    if (error) return toast(error.message, 'error')
    toast("Convention signée. L'école a été prévenue."); load()
  }

  return (
    <>
      <PageHeader title={`Bonjour, ${extra?.name || profile.full_name}`} subtitle="Gérez vos offres de stage et vos candidatures."
        actions={<><BellButton /><Link to="/entreprise/offres/nouvelle" className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><PlusCircle className="w-4 h-4" />Publier une offre</Link></>} />
      {profile.status !== 'verifie' && <div className="mb-6 rounded-xl bg-amber-50 text-amber-800 text-sm px-4 py-3">Votre compte est en cours de vérification par l'équipe StageLink. Vos offres sont déjà visibles ; le badge « Entreprise vérifiée » apparaîtra après validation.</div>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Briefcase} label="Offres actives" value={d.offers.filter((o) => o.status === 'active').length} />
        <Stat icon={Users} label="Candidatures reçues" value={d.apps.length} tone="#2563EB" badge={d.apps.filter((a) => new Date(a.created_at) > weekAgo).length ? `+${d.apps.filter((a) => new Date(a.created_at) > weekAgo).length} cette sem.` : null} />
        <Stat icon={Clock} label="À traiter" value={d.apps.filter((a) => a.status === 'nouvelle').length} tone="#D97706" />
        <Stat icon={Eye} label="Vues totales" value={num(d.offers.reduce((s, o) => s + o.views, 0))} tone="#7C3AED" />
      </div>
      <Card className="mb-6 overflow-hidden">
        <div className="p-6 pb-2"><CardHeader title="Mes offres de stage" subtitle="Vos offres et leurs performances" action={<Link to="/entreprise/offres" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} /></div>
        {!d.offers.length ? <Empty title="Aucune offre publiée" text="Publiez votre première offre pour recevoir des candidatures." action={<Link to="/entreprise/offres/nouvelle" className="link text-sm">Publier une offre</Link>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Offre</th><th className="px-3">Statut</th><th className="px-3">Candidatures</th><th className="px-3">Vues</th><th className="px-3">Date limite</th><th className="px-6">Match moyen</th></tr></thead>
              <tbody className="divide-y divide-line">
                {d.offers.slice(0, 5).map((o) => {
                  const a = per(o.id); const avg = a.length ? Math.round(a.reduce((s, x) => s + x.score, 0) / a.length) : null
                  return (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="px-6 py-3.5"><Link to={`/entreprise/offres/${o.id}`} className="font-semibold hover:text-brand">{o.title}</Link><div className="text-xs text-ink-500">{o.domain} · {o.city}</div></td>
                      <td className="px-3"><StatusBadge map={OFFER_STATUS} value={o.status} /></td>
                      <td className="px-3 font-bold">{a.length}</td><td className="px-3 text-ink-600">{num(o.views)}</td>
                      <td className="px-3 text-ink-600">{fmtDate(o.deadline)}</td>
                      <td className="px-6">{avg !== null ? <div className="flex items-center gap-2 w-32"><div className="flex-1"><Progress value={avg} /></div><b className="text-brand text-xs">{avg}%</b></div> : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        <Card className="p-6">
          <CardHeader title="Candidatures récentes" subtitle="Classées par score de compatibilité" action={<Link to="/entreprise/candidatures" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} />
          {!d.apps.length ? <Empty title="Aucune candidature" /> : (
            <div className="divide-y divide-line">
              {d.apps.filter((a) => a.status !== 'retiree').slice(0, 5).map((a) => (
                <Link to={`/entreprise/candidatures?id=${a.id}`} key={a.id} className="flex items-center gap-4 py-3">
                  <Avatar name={a.student?.profile?.full_name} size={40} />
                  <div className="flex-1 min-w-0"><div className="font-semibold">{a.student?.profile?.full_name}</div><div className="text-xs text-ink-500 truncate">{a.student?.niveau} {a.student?.filiere} · {a.student?.school?.name || '—'} → {a.offer?.title}</div></div>
                  <ScoreRing value={a.score} size={42} /><StatusBadge map={APP_STATUS} value={a.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6">
          <CardHeader title="Conventions à signer" subtitle="Étape 1 du circuit tripartite" />
          {!d.convs.length ? <Empty title="Rien à signer" text="Les conventions apparaissent quand vous acceptez une candidature." /> : (
            <div className="space-y-3">
              {d.convs.map((c) => (
                <div key={c.id} className="rounded-xl border border-line p-4">
                  <div className="font-semibold">{c.student?.full_name}</div><div className="text-xs text-ink-500">{c.offer?.title}</div>
                  <div className="flex gap-2 mt-3"><Button size="sm" icon={PenLine} onClick={() => setSign(c)}>Signer</Button><Button size="sm" variant="ghost" icon={Download} onClick={() => conventionPdf(c)}>Aperçu PDF</Button></div>
                </div>
              ))}
            </div>
          )}
          {!extra?.description && <div className="mt-4 rounded-xl bg-sun-50 p-4 text-sm flex gap-2"><Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" /><span>Complétez votre <Link to="/entreprise/profil" className="font-semibold underline">profil entreprise</Link> pour rassurer les candidats.</span></div>}
        </Card>
      </div>
      <Confirm open={!!sign} onClose={() => setSign(null)} onConfirm={doSign} loading={busy} icon={PenLine} title="Signer la convention" confirmLabel="Signer"
        text={`Vous allez signer électroniquement la convention de stage de ${sign?.student?.full_name} (${sign?.offer?.title}). Elle sera ensuite transmise à l'école pour visa. Cette action est définitive.`} />
    </>
  )
}
