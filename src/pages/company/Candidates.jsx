import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Users, Clock, Eye, CheckCircle2, FileText, Download, MessageSquare, X, Check, CalendarClock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { openCv, sendMessage } from '../../lib/data'
import { Card, Avatar, ScoreRing, StatusBadge, Stat, Spinner, Empty, PageHeader, Button, Select, Tabs, Confirm, Modal, Textarea, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, cx, fmtDate } from '../../lib/utils'
import { APP_SELECT } from './Dashboard'

export default function Candidates() {
  const [sp, setSp] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()
  const [apps, setApps] = useState(null)
  const [offers, setOffers] = useState([])
  const [q, setQ] = useState('')
  const [offer, setOffer] = useState(sp.get('offre') || '')
  const [status, setStatus] = useState('')
  const [sel, setSel] = useState(sp.get('id'))
  const [tab, setTab] = useState('profil')
  const [act, setAct] = useState(null) // {type, app}
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('applications').select(APP_SELECT).order('score', { ascending: false })
    setApps(data || [])
    const { data: o } = await supabase.from('offers').select('id,title')
    setOffers(o || [])
  }
  useEffect(() => { load() }, [])
  const list = useMemo(() => (apps || []).filter((a) => a.status !== 'retiree' && (!offer || a.offer_id === offer) && (!status || a.status === status) && (!q || (a.student?.profile?.full_name || '').toLowerCase().includes(q.toLowerCase()))), [apps, offer, status, q])
  if (!apps) return <Spinner />
  const cur = list.find((a) => a.id === sel) || list[0]
  const n = (s) => apps.filter((a) => s.includes(a.status)).length

  const change = async (a, newStatus, text) => {
    setBusy(true)
    const { error } = await supabase.from('applications').update({ status: newStatus }).eq('id', a.id)
    if (!error && text) await sendMessage(a.student_id, text)
    setBusy(false); setAct(null); setMsg('')
    if (error) return toast('Action impossible.', 'error')
    toast(newStatus === 'acceptee' ? 'Candidature acceptée. La convention a été générée.' : newStatus === 'refusee' ? 'Candidature refusée' : newStatus === 'entretien' ? 'Entretien proposé au candidat' : 'Statut mis à jour')
    load()
  }
  const select = (a) => { setSel(a.id); setTab('profil'); if (a.status === 'nouvelle') change(a, 'en_examen') }

  return (
    <>
      <PageHeader title="Candidatures" subtitle="Gérez les candidatures reçues pour vos offres" actions={<BellButton />} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Users} label="Total" value={apps.filter((a) => a.status !== 'retiree').length} />
        <Stat icon={Clock} label="Nouvelles" value={n(['nouvelle'])} tone="#D97706" />
        <Stat icon={Eye} label="En cours d'examen" value={n(['en_examen', 'entretien'])} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Acceptées" value={n(['acceptee'])} tone="#16A34A" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><Search className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher un candidat…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="md:w-60" value={offer} onChange={(e) => { setOffer(e.target.value); setSp({}) }} placeholder="Toutes les offres" options={offers.map((o) => ({ value: o.id, label: o.title }))} />
        <Select className="md:w-48" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Tous les statuts" options={Object.entries(APP_STATUS).filter(([k]) => k !== 'retiree').map(([k, v]) => ({ value: k, label: v.label }))} />
      </div>
      {!list.length ? <Card><Empty icon={Users} title="Aucune candidature" text="Les candidatures à vos offres apparaîtront ici." /></Card> : (
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
          <Card className="overflow-hidden divide-y divide-line">
            {list.map((a) => (
              <button key={a.id} onClick={() => select(a)} className={cx('w-full flex items-center gap-4 px-5 py-4 text-left transition', cur?.id === a.id ? 'bg-brand-50/70 border-l-4 border-brand' : 'hover:bg-slate-50 border-l-4 border-transparent')}>
                <Avatar name={a.student?.profile?.full_name} size={42} />
                <div className="flex-1 min-w-0"><div className="font-semibold">{a.student?.profile?.full_name}</div><div className="text-xs text-ink-500 truncate">{a.student?.niveau} {a.student?.filiere} · {a.student?.school?.name || '—'} → {a.offer?.title}</div></div>
                <ScoreRing value={a.score} size={40} /><StatusBadge map={APP_STATUS} value={a.status} />
              </button>
            ))}
          </Card>
          {cur && (
            <Card className="p-6 lg:sticky lg:top-6">
              <div className="text-center">
                <Avatar name={cur.student?.profile?.full_name} size={72} className="mx-auto" />
                <div className="text-xl font-bold mt-3">{cur.student?.profile?.full_name}</div>
                <div className="text-sm text-ink-500">{cur.student?.niveau} {cur.student?.filiere} · {cur.offer?.title}</div>
                <div className="flex justify-center gap-2 mt-2"><Badge tone="green">{cur.score} % de compatibilité</Badge>{cur.student?.school_verified && <Badge tone="brand">Statut vérifié</Badge>}</div>
              </div>
              <div className="flex justify-center mt-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: 'profil', label: 'Profil' }, { value: 'motivation', label: 'Motivation' }, { value: 'documents', label: 'Documents' }]} /></div>
              <div className="mt-5 min-h-[180px]">
                {tab === 'profil' && <>
                  {[['École', cur.student?.school?.name || '—'], ['Niveau', cur.student?.niveau], ['Email', cur.student?.profile?.email], ['Téléphone', cur.student?.profile?.phone || '—'], ['Ville', cur.student?.profile?.city || '—'], ['Candidature', fmtDate(cur.created_at)]].map(([l, v]) => <div key={l} className="flex justify-between py-2 border-b border-line text-sm"><span className="text-ink-500">{l}</span><b className="text-right">{v}</b></div>)}
                  <div className="text-sm font-semibold mt-4 mb-2">Compétences</div>
                  <div className="flex flex-wrap gap-1.5">{(cur.student?.skills || []).map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-md border border-line">{s}</span>)}</div>
                </>}
                {tab === 'motivation' && <p className="text-sm text-ink-600 leading-relaxed whitespace-pre-line">{cur.motivation || 'Aucune lettre de motivation.'}</p>}
                {tab === 'documents' && (cur.student?.cv_path ? (
                  <button onClick={() => openCv(cur.student.cv_path)} className="w-full rounded-xl border border-line p-4 flex items-center gap-3 hover:bg-slate-50">
                    <FileText className="w-5 h-5 text-red-600" /><span className="flex-1 text-left text-sm font-semibold">{cur.student.cv_name || 'CV.pdf'}</span><Download className="w-4 h-4" />
                  </button>) : <p className="text-sm text-ink-500">Le candidat n'a pas encore déposé de CV.</p>)}
              </div>
              {['nouvelle', 'en_examen', 'entretien'].includes(cur.status) ? (
                <div className="grid grid-cols-3 gap-2 mt-5">
                  <Button variant="danger-outline" icon={X} onClick={() => setAct({ type: 'refuse', app: cur })}>Refuser</Button>
                  {cur.status !== 'entretien' ? <Button variant="outline" icon={CalendarClock} onClick={() => { setMsg(`Bonjour ${cur.student?.profile?.full_name?.split(' ')[0]}, votre candidature au poste de ${cur.offer?.title} nous intéresse. Seriez-vous disponible pour un entretien ? Proposez-nous vos créneaux.`); setAct({ type: 'interview', app: cur }) }}>Entretien</Button>
                    : <Button variant="outline" icon={MessageSquare} onClick={() => nav(`/messages?u=${cur.student_id}`)}>Contacter</Button>}
                  <Button icon={Check} onClick={() => setAct({ type: 'accept', app: cur })}>Accepter</Button>
                </div>
              ) : <Button variant="outline" icon={MessageSquare} className="w-full mt-5" onClick={() => nav(`/messages?u=${cur.student_id}`)}>Contacter</Button>}
              {['nouvelle', 'en_examen', 'entretien'].includes(cur.status) && <p className="text-xs text-ink-500 text-center mt-3">L'acceptation génère automatiquement la convention.</p>}
            </Card>
          )}
        </div>
      )}
      <Confirm open={act?.type === 'accept'} onClose={() => setAct(null)} loading={busy} icon={Check} title="Accepter la candidature ?" confirmLabel="Accepter"
        onConfirm={() => change(act.app, 'acceptee')} text={`${act?.app?.student?.profile?.full_name} sera informé(e) et la convention de stage sera générée. Vous pourrez la signer dans l'onglet Conventions.`} />
      <Confirm open={act?.type === 'refuse'} onClose={() => setAct(null)} loading={busy} danger icon={X} title="Refuser la candidature ?" confirmLabel="Refuser"
        onConfirm={() => change(act.app, 'refusee')} text={`${act?.app?.student?.profile?.full_name} sera informé(e) que sa candidature n'est pas retenue.`} />
      <Modal open={act?.type === 'interview'} onClose={() => setAct(null)} title="Proposer un entretien" icon={CalendarClock}
        footer={<><Button variant="outline" onClick={() => setAct(null)}>Annuler</Button><Button loading={busy} onClick={() => change(act.app, 'entretien', msg)}>Envoyer</Button></>}>
        <p className="text-sm text-ink-500 mb-3">Ce message sera envoyé au candidat dans la messagerie.</p>
        <Textarea value={msg} onChange={(e) => setMsg(e.target.value)} />
      </Modal>
    </>
  )
}
