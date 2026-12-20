import { useEffect, useState } from 'react'
import { Flag, Clock, CheckCircle2, Ban, Mail } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, Stat, Badge, Spinner, Empty, PageHeader, Button, Tabs, Confirm, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ago, cx } from '../../lib/utils'
import { adminSetStatus } from './Dashboard'

const SEV = { haute: ['Haute', 'red'], moyenne: ['Moyenne', 'amber'], basse: ['Basse', 'gray'] }

export default function Moderation() {
  const toast = useToast()
  const [list, setList] = useState(null)
  const [contacts, setContacts] = useState([])
  const [tab, setTab] = useState('ouvert')
  const [ban, setBan] = useState(null)
  const load = () => {
    supabase.from('reports').select('*, reporter:profiles(full_name)').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(20).then(({ data }) => setContacts(data || []))
  }
  useEffect(load, [])
  if (!list) return <Spinner />
  const n = (s) => list.filter((r) => r.status === s).length
  const set = async (r, status) => { await supabase.from('reports').update({ status }).eq('id', r.id); toast(status === 'resolu' ? 'Signalement résolu' : 'Signalement en cours d\'examen'); load() }
  const doBan = async () => {
    const r = ban; setBan(null)
    if (r.target_type === 'offre' && r.target_id) {
      await supabase.from('offers').update({ status: 'signalee' }).eq('id', r.target_id)
    } else if (r.target_id) {
      const { error } = await adminSetStatus(r.target_id, 'suspendu'); if (error) return toast(error.message, 'error')
    }
    await supabase.from('reports').update({ status: 'resolu' }).eq('id', r.id)
    toast(r.target_type === 'offre' ? 'Offre suspendue' : 'Compte suspendu'); load()
  }
  const shown = tab === 'contact' ? [] : list.filter((r) => r.status === tab)
  return (
    <>
      <PageHeader title="Modération" subtitle="Gérer les signalements et le contenu inapproprié" actions={<BellButton />} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <Stat icon={Flag} label="Signalements ouverts" value={n('ouvert')} tone="#DC2626" />
        <Stat icon={Clock} label="En cours d'examen" value={n('en_cours')} tone="#D97706" />
        <Stat icon={CheckCircle2} label="Résolus" value={n('resolu')} tone="#16A34A" />
        <Stat icon={Mail} label="Messages de contact" value={contacts.length} tone="#2563EB" />
      </div>
      <div className="mb-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: 'ouvert', label: 'Ouverts', count: n('ouvert') }, { value: 'en_cours', label: 'En cours', count: n('en_cours') }, { value: 'resolu', label: 'Résolus', count: n('resolu') }, { value: 'contact', label: 'Formulaire de contact', count: contacts.length }]} /></div>
      {tab === 'contact' ? (
        !contacts.length ? <Card><Empty icon={Mail} title="Aucun message" /></Card> : (
          <div className="space-y-3">{contacts.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2"><b>{c.subject || 'Sans objet'}</b><Badge tone="blue">{c.kind}</Badge><span className="text-xs text-ink-500 ml-auto">{ago(c.created_at)}</span></div>
              <div className="text-sm text-ink-500 mt-1">{c.name} · <a className="link" href={`mailto:${c.email}`}>{c.email}</a>{c.phone && ` · ${c.phone}`}</div>
              <p className="text-sm text-ink-600 mt-3 whitespace-pre-line">{c.body}</p>
            </Card>
          ))}</div>
        )
      ) : !shown.length ? <Card><Empty icon={CheckCircle2} title="Rien à traiter" text="Aucun signalement dans cet onglet." /></Card> : (
        <div className="space-y-3">
          {shown.map((r) => (
            <Card key={r.id} className="p-5 flex flex-col md:flex-row md:items-center gap-4">
              <span className={cx('w-11 h-11 rounded-xl flex items-center justify-center', r.severity === 'haute' ? 'bg-red-50 text-red-600' : r.severity === 'moyenne' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-ink-500')}><Flag className="w-5 h-5" /></span>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap"><b>{r.target_label}</b><Badge tone={SEV[r.severity][1]}>{SEV[r.severity][0]}</Badge></div>
                <div className="text-sm text-ink-500">{r.reason}{r.reporter?.full_name && ` · signalé par ${r.reporter.full_name}`}</div>
                <div className="text-xs text-ink-400 mt-0.5">{ago(r.created_at)}</div>
              </div>
              {r.status !== 'resolu' && (
                <div className="flex gap-2">
                  {r.target_id && <Button size="sm" variant="danger-outline" icon={Ban} onClick={() => setBan(r)}>{r.target_type === 'offre' ? 'Suspendre' : 'Bannir'}</Button>}
                  <Button size="sm" variant="outline" onClick={() => set(r, 'resolu')}>Ignorer</Button>
                  {r.status === 'ouvert' && <Button size="sm" onClick={() => set(r, 'en_cours')}>Examiner</Button>}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
      <Confirm open={!!ban} onClose={() => setBan(null)} onConfirm={doBan} danger icon={Ban} confirmLabel="Confirmer" title={ban?.target_type === 'offre' ? "Suspendre l'offre ?" : 'Suspendre le compte ?'}
        text={ban?.target_type === 'offre' ? `${ban?.target_label} ne sera plus visible par les étudiants.` : `${ban?.target_label} sera suspendu et ne pourra plus se connecter.`} />
    </>
  )
}
