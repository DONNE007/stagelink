import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Calendar, Briefcase, Globe, Bookmark, BookmarkCheck, Send, Wallet, Users, Clock, FileText, Check, Flag, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { OFFER_SELECT } from '../../lib/data'
import { Card, Logo, Badge, Button, Modal, Textarea, Spinner, Empty, Progress, StatusBadge, Select, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, MODES, ago, computeMatch, fmtDate, money, scoreTone } from '../../lib/utils'

export default function OfferDetail({ publicView }) {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()
  const { profile, extra } = useAuth()
  const isStudent = profile?.role === 'etudiant'
  const [o, setO] = useState(undefined)
  const [app, setApp] = useState(null)
  const [fav, setFav] = useState(false)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [motivation, setMotivation] = useState('')
  const [sending, setSending] = useState(false)
  const [report, setReport] = useState(false)
  const [reason, setReason] = useState('Offre frauduleuse (frais demandés)')

  useEffect(() => {
    supabase.from('offers').select(OFFER_SELECT + ',company_full:companies(description,website)').eq('id', id).maybeSingle().then(({ data }) => setO(data))
    supabase.rpc('increment_offer_views', { p_id: id })
  }, [id])
  useEffect(() => {
    if (!isStudent) return
    supabase.from('applications').select('*').eq('offer_id', id).eq('student_id', profile.id).maybeSingle().then(({ data }) => setApp(data))
    supabase.from('favorites').select('offer_id').eq('offer_id', id).eq('student_id', profile.id).maybeSingle().then(({ data }) => setFav(!!data))
  }, [id, isStudent, profile?.id])
  useEffect(() => { if (sp.get('postuler') && isStudent && o) setOpen(true) }, [sp, isStudent, o])

  if (o === undefined) return <Spinner />
  if (!o) return <div className="max-w-3xl mx-auto py-16 px-5"><Card><Empty icon={AlertTriangle} title="Offre introuvable" text="Cette offre a peut-être été supprimée." action={<Link to="/" className="link">Retour</Link>} /></Card></div>

  const m = isStudent ? computeMatch({ ...extra, city: profile.city }, o) : null
  const closed = o.status !== 'active' || (o.deadline && new Date(o.deadline) < new Date(new Date().toDateString()))

  const apply = async () => {
    if (motivation.trim().length < 20) return toast('Votre lettre de motivation doit faire au moins 20 caractères.', 'error')
    setSending(true)
    const { data, error } = await supabase.from('applications').insert({ offer_id: o.id, student_id: profile.id, motivation, score: m.total }).select().single()
    setSending(false)
    if (error) return toast(error.code === '23505' ? 'Vous avez déjà postulé à cette offre.' : "La candidature n'a pas pu être envoyée.", 'error')
    setApp(data); setOpen(false); setDone(true)
  }
  const toggleFav = async () => {
    if (fav) await supabase.from('favorites').delete().eq('student_id', profile.id).eq('offer_id', o.id)
    else await supabase.from('favorites').insert({ student_id: profile.id, offer_id: o.id })
    setFav(!fav); toast(fav ? 'Retiré des favoris' : 'Ajouté aux favoris')
  }
  const sendReport = async () => {
    const { error } = await supabase.from('reports').insert({ reporter_id: profile.id, target_type: 'offre', target_id: o.id, target_label: `Offre « ${o.title} »`, reason, severity: reason.includes('frauduleuse') ? 'haute' : 'moyenne' })
    setReport(false)
    toast(error ? "Le signalement n'a pas pu être envoyé." : "Merci, l'équipe StageLink va examiner cette offre.", error ? 'error' : 'success')
  }

  const body = (
    <>
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h1 className="text-[28px] md:text-[30px] font-bold">{o.title}</h1>
          <p className="text-ink-500">{o.company?.name} · {o.city} · Publié {ago(o.created_at)}</p>
          <button onClick={() => nav(-1)} className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour aux résultats</button>
        </div>
        {!publicView && <BellButton />}
      </div>
      <div className="grid lg:grid-cols-[1fr_340px] gap-6 mt-6">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Logo name={o.company?.name} size={56} />
              <div className="flex-1"><div className="text-xl font-bold">{o.title}</div><div className="text-sm text-ink-500">{o.company?.name} · {o.company?.sector}</div>{m?.total >= 85 && <Badge tone="green" className="mt-2">Recommandé</Badge>}</div>
              {isStudent && <button onClick={toggleFav} className="text-brand">{fav ? <BookmarkCheck className="w-6 h-6 fill-brand-50" /> : <Bookmark className="w-6 h-6" />}</button>}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-600 mt-5">
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{o.city}</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{o.duration_months} mois</span>
              <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" />{o.stage_type}</span>
              <span className="flex items-center gap-1.5"><Globe className="w-4 h-4" />{MODES[o.mode]}</span>
            </div>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-3">Description du stage</h3>
            <p className="text-[15px] text-ink-600 leading-relaxed whitespace-pre-line">{o.description}</p>
            {!!o.missions?.length && <><h4 className="font-bold mt-5 mb-2">Missions principales</h4><ul className="space-y-2">{o.missions.map((x) => <li key={x} className="flex gap-2.5 text-[15px] text-ink-600"><span className="w-1.5 h-1.5 rounded-full bg-brand mt-2.5 shrink-0" />{x}</li>)}</ul></>}
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-3">Profil recherché</h3>
            <p className="text-[15px] text-ink-600 leading-relaxed whitespace-pre-line">{o.profile || '—'}</p>
            <h4 className="font-bold mt-5 mb-2">Compétences requises</h4>
            <div className="flex flex-wrap gap-2">{(o.skills || []).map((s) => <span key={s} className="px-2.5 py-1 rounded-md border border-line text-sm text-ink-600">{s}</span>)}</div>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-2">À propos de l'entreprise</h3>
            <p className="text-[15px] text-ink-600">{o.company_full?.description || '—'}</p>
            {o.company_full?.website && <a href={o.company_full.website} target="_blank" rel="noreferrer" className="link text-sm mt-3 inline-flex items-center gap-1.5"><Globe className="w-4 h-4" />Site web : {o.company_full.website.replace(/^https?:\/\//, '')}</a>}
          </Card>
        </div>
        <div className="space-y-5">
          {m && (
            <Card className="p-6 bg-brand-50/60">
              <div className="font-bold">Compatibilité de profil</div>
              <div className="flex flex-col items-center my-4">
                <div className="w-28 h-28 rounded-full flex items-center justify-center text-2xl font-bold border-[6px]" style={{ borderColor: scoreTone(m.total), color: scoreTone(m.total) }}>{m.total}%</div>
                <div className="font-semibold mt-2" style={{ color: scoreTone(m.total) }}>{m.total >= 85 ? 'Excellent match' : m.total >= 65 ? 'Bon match' : 'Match partiel'}</div>
              </div>
              {[['Compétences', m.skills], ['Filière', m.domain], ['Niveau', m.level], ['Localisation', m.loc]].map(([l, v]) => (
                <div key={l} className="flex items-center gap-3 text-xs py-1"><span className="w-24 text-ink-600">{l}</span><div className="flex-1"><Progress value={v} color={scoreTone(v)} /></div><b className="w-9 text-right">{v}%</b></div>
              ))}
            </Card>
          )}
          <Card className="p-6">
            {[[Wallet, 'Indemnité', o.paid ? `${money(o.salary)} / mois` : 'Non rémunéré'], [Calendar, 'Date de début', fmtDate(o.start_date)], [Clock, 'Durée', `${o.duration_months} mois`], [Users, 'Postes', `${o.positions} stagiaire${o.positions > 1 ? 's' : ''}`]].map(([I, l, v]) => (
              <div key={l} className="flex items-center justify-between py-2.5 text-sm"><span className="flex items-center gap-2 text-ink-500"><I className="w-4 h-4" />{l}</span><b>{v}</b></div>
            ))}
            {publicView && !profile ? (
              <Link to="/connexion" className="mt-4 h-11 rounded-xl bg-brand text-white font-semibold text-sm flex items-center justify-center">Se connecter pour postuler</Link>
            ) : isStudent ? (
              app ? <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm flex items-center justify-between">Votre candidature <StatusBadge map={APP_STATUS} value={app.status} /></div>
                : <Button className="w-full mt-4" icon={Send} disabled={closed} onClick={() => setOpen(true)}>{closed ? 'Candidatures fermées' : 'Postuler maintenant'}</Button>
            ) : null}
          </Card>
          {o.deadline && <div className="rounded-xl bg-amber-50 text-amber-700 px-4 py-3 text-sm font-semibold flex items-center gap-2"><Clock className="w-4 h-4" />Date limite : {fmtDate(o.deadline)}</div>}
          {isStudent && <button onClick={() => setReport(true)} className="text-xs text-ink-500 hover:text-red-600 flex items-center gap-1.5 mx-auto"><Flag className="w-3.5 h-3.5" />Signaler cette offre</button>}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Postuler maintenant" width={560}
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button><Button loading={sending} onClick={apply}>Envoyer la candidature</Button></>}>
        <p className="text-sm text-ink-500 -mt-2 mb-4">{o.title} · {o.company?.name}</p>
        <label className="label">Lettre de motivation *</label>
        <Textarea value={motivation} onChange={(e) => setMotivation(e.target.value)} placeholder="Expliquez pourquoi vous êtes intéressé par ce stage et ce que vous pouvez apporter…" className="min-h-[150px]" />
        <div className={`mt-4 rounded-xl p-4 flex items-center gap-3 ${extra?.cv_path ? 'bg-blue-50' : 'bg-amber-50'}`}>
          <FileText className={`w-5 h-5 ${extra?.cv_path ? 'text-blue-700' : 'text-amber-700'}`} />
          {extra?.cv_path ? <div><div className="text-sm font-semibold text-blue-700">{extra.cv_name || 'Mon CV.pdf'}</div><div className="text-xs text-blue-700/80">Votre CV et votre profil seront joints automatiquement.</div></div>
            : <div className="text-sm text-amber-700">Vous n'avez pas encore de CV. <Link to="/etudiant/profil" className="font-semibold underline">Ajoutez-le</Link> pour multiplier vos chances.</div>}
        </div>
      </Modal>

      <Modal open={done} onClose={() => setDone(false)} title="">
        <div className="text-center -mt-6">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto"><Check className="w-8 h-8" /></div>
          <h3 className="text-2xl font-bold mt-4">Candidature envoyée !</h3>
          <p className="text-ink-500 mt-1">{o.company?.name} a bien reçu votre candidature.<br />Suivez son statut dans vos candidatures.</p>
          <div className="flex gap-3 justify-center mt-6"><Button onClick={() => nav('/etudiant/candidatures')}>Voir mes candidatures</Button><Button variant="outline" onClick={() => nav('/etudiant/recherche')}>Continuer</Button></div>
        </div>
      </Modal>

      <Modal open={report} onClose={() => setReport(false)} title="Signaler cette offre" icon={Flag} tone="red"
        footer={<><Button variant="outline" onClick={() => setReport(false)}>Annuler</Button><Button variant="danger" onClick={sendReport}>Envoyer</Button></>}>
        <label className="label">Motif</label>
        <Select value={reason} onChange={(e) => setReason(e.target.value)} options={['Offre frauduleuse (frais demandés)', 'Stage non rémunéré abusif', 'Informations trompeuses', 'Contenu inapproprié', 'Autre']} />
      </Modal>
    </>
  )
  return publicView ? <div className="max-w-[1180px] mx-auto px-5 md:px-10 py-10">{body}</div> : body
}
