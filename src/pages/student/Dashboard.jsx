import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, FileText, Clock, TrendingUp, CheckCircle2, ArrowRight, MapPin, Bell } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { fetchOffers, profileCompletion } from '../../lib/data'
import { Card, CardHeader, Stat, Logo, StatusBadge, ScoreRing, Progress, Spinner, Empty, PageHeader, Badge } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, ago, computeMatch } from '../../lib/utils'

export default function StudentDashboard() {
  const { profile, extra } = useAuth()
  const [apps, setApps] = useState(null)
  const [notifs, setNotifs] = useState([])
  const [reco, setReco] = useState([])
  useEffect(() => {
    if (!profile) return
    supabase.from('applications').select('*, offer:offers(id,title,company:companies(name))').eq('student_id', profile.id).order('created_at', { ascending: false }).then(({ data }) => setApps(data || []))
    supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(4).then(({ data }) => setNotifs(data || []))
  }, [profile])
  useEffect(() => {
    if (!extra || !apps) return
    const applied = new Set(apps.map((a) => a.offer_id))
    fetchOffers().then((o) => setReco(o.filter((x) => !applied.has(x.id)).map((x) => ({ ...x, match: computeMatch({ ...extra, city: profile.city }, x).total })).sort((a, b) => b.match - a.match).slice(0, 3)))
  }, [extra, apps, profile])

  if (!apps) return <Spinner />
  const pct = profileCompletion(profile, extra)
  const count = (s) => apps.filter((a) => s.includes(a.status)).length
  const first = profile.full_name.split(' ')[0]

  return (
    <>
      <PageHeader title={`Bienvenue, ${first} !`} subtitle="Voici un aperçu de votre activité sur StageLink."
        actions={<><BellButton /><Link to="/etudiant/recherche" className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><Search className="w-4 h-4" />Rechercher des stages</Link></>} />
      {pct < 100 && (
        <div className="rounded-2xl bg-sun-50 border border-sun/40 p-5 mb-6 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <div className="font-bold">Complétez votre profil</div>
            <div className="text-sm text-ink-600">Ajoutez votre CV et au moins 3 compétences : un profil complet est 3× plus consulté par les recruteurs.</div>
            <div className="flex items-center gap-3 mt-3"><div className="flex-1 max-w-md"><Progress value={pct} /></div><b className="text-sm text-brand">{pct} %</b></div>
          </div>
          <Link to="/etudiant/profil" className="h-10 px-4 rounded-xl bg-white border border-line text-sm font-semibold flex items-center">Compléter mon profil</Link>
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={FileText} label="Candidatures" value={apps.length} />
        <Stat icon={Clock} label="En attente" value={count(['nouvelle', 'en_examen'])} tone="#D97706" />
        <Stat icon={TrendingUp} label="Entretiens" value={count(['entretien'])} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Acceptées" value={count(['acceptee'])} tone="#16A34A" />
      </div>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mb-6">
        <Card className="p-6">
          <CardHeader title="Candidatures récentes" subtitle="Suivez l'avancement de vos candidatures" action={<Link to="/etudiant/candidatures" className="text-sm font-semibold text-brand flex items-center gap-1">Voir tout <ArrowRight className="w-4 h-4" /></Link>} />
          {!apps.length ? <Empty title="Aucune candidature" text="Trouvez une offre qui vous correspond et postulez en un clic." action={<Link to="/etudiant/recherche" className="link text-sm">Rechercher des stages</Link>} /> : (
            <div className="divide-y divide-line">
              {apps.slice(0, 4).map((a) => (
                <Link to={`/etudiant/offres/${a.offer_id}`} key={a.id} className="flex items-center gap-4 py-3.5 hover:bg-slate-50 -mx-2 px-2 rounded-lg">
                  <Logo name={a.offer?.company?.name} size={42} />
                  <div className="flex-1 min-w-0"><div className="font-semibold truncate">{a.offer?.title}</div><div className="text-xs text-ink-500">{a.offer?.company?.name} · {ago(a.created_at)}</div></div>
                  <StatusBadge map={APP_STATUS} value={a.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6">
          <CardHeader title="Notifications" subtitle="Restez informé" action={<Link to="/notifications" className="text-sm font-semibold text-brand">Tout voir</Link>} />
          {!notifs.length ? <Empty icon={Bell} title="Rien de nouveau" /> : (
            <div className="space-y-4">
              {notifs.map((n) => (
                <Link key={n.id} to={n.link || '/notifications'} className="flex gap-3">
                  <span className="w-9 h-9 rounded-lg bg-brand-50 text-brand flex items-center justify-center shrink-0"><Bell className="w-4 h-4" /></span>
                  <div className="min-w-0"><div className="text-sm font-semibold flex items-center gap-2">{n.title}{!n.read && <Badge tone="brand">Nouveau</Badge>}</div><div className="text-xs text-ink-500 line-clamp-2">{n.body}</div></div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
      <h2 className="text-xl font-bold">Offres recommandées pour vous</h2>
      <p className="text-sm text-ink-500 mb-4">Classées par score de compatibilité avec votre profil</p>
      <div className="grid md:grid-cols-3 gap-5">
        {reco.map((o) => (
          <Link key={o.id} to={`/etudiant/offres/${o.id}`} className="card p-5 hover:shadow-lg transition">
            <div className="flex items-start justify-between gap-3">
              <div><div className="font-bold">{o.title}</div><div className="text-sm text-ink-500">{o.company?.name}</div></div>
              <ScoreRing value={o.match} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ink-500 mt-3"><MapPin className="w-3.5 h-3.5" />{o.city}</div>
            <Badge tone="brand" className="mt-3">Stage {o.duration_months} mois</Badge>
          </Link>
        ))}
        {!reco.length && <Card className="md:col-span-3"><Empty title="Pas encore de recommandation" text="De nouvelles offres arrivent chaque semaine." /></Card>}
      </div>
    </>
  )
}
