import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCheck, Users, FileCheck2, MessageSquare, Bell, ShieldCheck, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, Badge, Spinner, Empty, PageHeader, Button, Tabs, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ago, cx } from '../../lib/utils'

const ICON = { candidature: [Users, '#2563EB'], convention: [FileCheck2, '#D97706'], message: [MessageSquare, '#7C3AED'], systeme: [ShieldCheck, '#0B6E5B'] }

export default function Notifications() {
  const { profile, refreshUnread } = useAuth()
  const toast = useToast()
  const [list, setList] = useState(null)
  const [tab, setTab] = useState('all')
  const load = () => supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(200).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, []) // eslint-disable-line
  if (!list) return <Spinner />
  const markAll = async () => { await supabase.from('notifications').update({ read: true }).eq('user_id', profile.id).eq('read', false); toast('Toutes les notifications sont lues'); load(); refreshUnread() }
  const mark = async (n) => { if (n.read) return; await supabase.from('notifications').update({ read: true }).eq('id', n.id); load(); refreshUnread() }
  const remove = async (n) => { await supabase.from('notifications').delete().eq('id', n.id); load(); refreshUnread() }
  const shown = list.filter((n) => tab === 'all' || (tab === 'unread' ? !n.read : n.type === tab))
  return (
    <>
      <PageHeader title="Notifications" subtitle="Restez informé de toute l'activité de votre compte" actions={<><BellButton /><Button icon={CheckCheck} onClick={markAll}>Tout marquer comme lu</Button></>} />
      <div className="mb-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: 'all', label: 'Toutes' }, { value: 'unread', label: 'Non lues', count: list.filter((n) => !n.read).length }, { value: 'candidature', label: 'Candidatures' }, { value: 'convention', label: 'Conventions' }, { value: 'message', label: 'Messages' }, { value: 'systeme', label: 'Système' }]} /></div>
      {!shown.length ? <Card><Empty icon={Bell} title="Aucune notification" text="Vous êtes à jour !" /></Card> : (
        <div className="space-y-3">
          {shown.map((n) => {
            const [I, c] = ICON[n.type] || ICON.systeme
            return (
              <Card key={n.id} className={cx('p-5 flex gap-4 items-start', !n.read && 'border-l-4 border-l-brand')}>
                <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: c + '18', color: c }}><I className="w-5 h-5" /></span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><b>{n.title}</b>{!n.read && <Badge tone="brand">Nouveau</Badge>}</div>
                  <div className="text-sm text-ink-500 mt-0.5">{n.body}</div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="text-xs text-ink-400">{ago(n.created_at)}</span>
                  <div className="flex gap-3 text-xs font-semibold">
                    {!n.read && <button onClick={() => mark(n)} className="text-ink-500 hover:text-ink">Marquer comme lu</button>}
                    {n.link && <Link to={n.link} onClick={() => mark(n)} className="text-brand">Voir les détails →</Link>}
                    <button onClick={() => remove(n)} className="text-ink-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
