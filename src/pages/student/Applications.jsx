import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Calendar, PenLine, Download, FileText, CheckCircle2, Info } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, Logo, StatusBadge, Stat, Tabs, Spinner, Empty, PageHeader, Button, Confirm, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CONV_SELECT, conventionPdf, normConv } from '../../lib/pdf'
import { APP_STATUS, CONV_STATUS, fmtDate } from '../../lib/utils'
import { FileText as FT, Clock, TrendingUp } from 'lucide-react'

export default function MyApplications() {
  const { profile } = useAuth()
  const toast = useToast()
  const [apps, setApps] = useState(null)
  const [convs, setConvs] = useState({})
  const [tab, setTab] = useState('all')
  const [withdraw, setWithdraw] = useState(null)
  const [sign, setSign] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('applications').select('*, offer:offers(id,title,city,company:companies(name))').eq('student_id', profile.id).order('created_at', { ascending: false })
    setApps(data || [])
    const { data: c } = await supabase.from('conventions').select(CONV_SELECT).eq('student_id', profile.id)
    setConvs(Object.fromEntries((c || []).map((x) => [x.application_id, normConv(x)])))
  }
  useEffect(() => { load() }, []) // eslint-disable-line

  if (!apps) return <Spinner />
  const by = (s) => apps.filter((a) => s.includes(a.status))
  const tabs = [
    { value: 'all', label: 'Toutes', count: apps.length }, { value: 'wait', label: 'En attente', count: by(['nouvelle']).length },
    { value: 'en_examen', label: 'En examen', count: by(['en_examen']).length }, { value: 'entretien', label: 'Entretien', count: by(['entretien']).length },
    { value: 'acceptee', label: 'Acceptées', count: by(['acceptee']).length }, { value: 'refusee', label: 'Refusées', count: by(['refusee', 'retiree']).length },
  ]
  const list = tab === 'all' ? apps : tab === 'wait' ? by(['nouvelle']) : tab === 'refusee' ? by(['refusee', 'retiree']) : by([tab])

  const doWithdraw = async () => {
    setBusy(true)
    const { error } = await supabase.from('applications').update({ status: 'retiree' }).eq('id', withdraw.id)
    setBusy(false); setWithdraw(null)
    if (error) return toast("Impossible de retirer la candidature.", 'error')
    toast('Candidature retirée'); load()
  }
  const doSign = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('sign_convention', { p_id: sign.id })
    setBusy(false); setSign(null)
    if (error) return toast(error.message, 'error')
    toast('Convention signée ! Votre stage est confirmé.'); load()
  }

  return (
    <>
      <PageHeader title="Mes candidatures" subtitle="Suivez l'avancement de vos candidatures"
        actions={<><BellButton /><Link to="/etudiant/recherche" className="h-11 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center gap-2"><Search className="w-4 h-4" />Rechercher des stages</Link></>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={FT} label="Total" value={apps.length} />
        <Stat icon={Clock} label="En attente" value={by(['nouvelle', 'en_examen']).length} tone="#D97706" />
        <Stat icon={TrendingUp} label="Entretiens" value={by(['entretien']).length} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Acceptées" value={by(['acceptee']).length} tone="#16A34A" />
      </div>
      <div className="mb-5"><Tabs tabs={tabs} value={tab} onChange={setTab} /></div>
      {!list.length ? <Card><Empty title="Aucune candidature ici" text="Vos candidatures apparaîtront dans cet onglet." action={<Link to="/etudiant/recherche" className="link text-sm">Trouver une offre</Link>} /></Card> : (
        <div className="space-y-4">
          {list.map((a) => {
            const c = convs[a.id]
            return (
              <Card key={a.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <Logo name={a.offer?.company?.name} size={46} />
                  <div className="flex-1 min-w-0"><div className="font-bold">{a.offer?.title}</div><div className="text-sm text-ink-500">{a.offer?.company?.name} · {a.offer?.city}</div></div>
                  <span className="text-xs text-ink-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Envoyée le {fmtDate(a.created_at)}</span>
                  <StatusBadge map={APP_STATUS} value={a.status} />
                  <div className="flex gap-2">
                    {['nouvelle', 'en_examen'].includes(a.status) && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setWithdraw(a)}>Retirer</Button>}
                    <Link to={`/etudiant/offres/${a.offer_id}`} className="h-9 px-3 rounded-xl border border-line text-[13px] font-semibold flex items-center">Voir l'offre</Link>
                  </div>
                </div>
                {a.status === 'entretien' && <div className="mt-4 rounded-xl bg-blue-50 text-blue-700 text-sm px-4 py-2.5 flex items-center gap-2"><Info className="w-4 h-4" />Un entretien vous est proposé. Consultez vos <Link to="/messages" className="font-semibold underline">messages</Link> pour les détails.</div>}
                {a.status === 'acceptee' && (
                  <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 flex flex-col md:flex-row md:items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <div className="flex-1 text-sm text-emerald-800">
                      Félicitations ! Votre candidature a été acceptée.{' '}
                      {c ? <>Convention : <Badge tone={CONV_STATUS[c.status].tone}>{c.status === 'attente_etudiant' ? 'À signer par vous' : CONV_STATUS[c.status].label}</Badge></> : 'La convention sera bientôt disponible.'}
                    </div>
                    {c && <Button size="sm" variant="outline" icon={Download} onClick={() => conventionPdf(c)}>PDF</Button>}
                    {c?.status === 'attente_etudiant' && <Button size="sm" icon={PenLine} onClick={() => setSign(c)}>Signer la convention</Button>}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
      <Confirm open={!!withdraw} onClose={() => setWithdraw(null)} onConfirm={doWithdraw} loading={busy} danger title="Retirer la candidature ?"
        text={`Votre candidature « ${withdraw?.offer?.title} » sera retirée. L'entreprise ne pourra plus la traiter.`} confirmLabel="Retirer" />
      <Confirm open={!!sign} onClose={() => setSign(null)} onConfirm={doSign} loading={busy} icon={PenLine} title="Signer la convention"
        text={`Vous allez signer électroniquement votre convention de stage chez ${sign?.company?.name} (${sign?.offer?.title}). Elle a déjà été signée par l'entreprise et visée par votre école. Cette action est définitive.`} confirmLabel="Signer" />
    </>
  )
}
