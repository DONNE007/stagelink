import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, Send, MessageSquare, Plus, ArrowLeft } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, Avatar, Spinner, Empty, PageHeader, Modal, Badge } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ROLE_LABEL, ROLE_TONE, cx, fmtDate, fmtTime } from '../../lib/utils'

export default function Messages() {
  const { profile, refreshUnread } = useAuth()
  const [sp, setSp] = useSearchParams()
  const [msgs, setMsgs] = useState(null)
  const [people, setPeople] = useState({})
  const [sel, setSel] = useState(sp.get('u'))
  const [q, setQ] = useState('')
  const [text, setText] = useState('')
  const [picker, setPicker] = useState(false)
  const [dir, setDir] = useState([])
  const [dq, setDq] = useState('')
  const endRef = useRef()
  const me = profile.id

  const load = async () => {
    const { data } = await supabase.from('messages').select('*').or(`sender_id.eq.${me},receiver_id.eq.${me}`).order('created_at')
    setMsgs(data || [])
    const ids = [...new Set([...(data || []).flatMap((m) => [m.sender_id, m.receiver_id]), sp.get('u')].filter((x) => x && x !== me))]
    if (ids.length) {
      const { data: p } = await supabase.from('profiles').select('id,full_name,role').in('id', ids)
      setPeople(Object.fromEntries((p || []).map((x) => [x.id, x])))
    }
  }
  useEffect(() => { load() }, []) // eslint-disable-line
  useEffect(() => {
    const ch = supabase.channel('msgs-' + me)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${me}` }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [me]) // eslint-disable-line

  const convos = useMemo(() => {
    const map = {}
    ;(msgs || []).forEach((m) => { const o = m.sender_id === me ? m.receiver_id : m.sender_id; map[o] = map[o] || { id: o, last: null, unread: 0 }; map[o].last = m; if (m.receiver_id === me && !m.read_at) map[o].unread++ })
    if (sel && !map[sel]) map[sel] = { id: sel, last: null, unread: 0 }
    return Object.values(map).sort((a, b) => new Date(b.last?.created_at || Date.now()) - new Date(a.last?.created_at || Date.now()))
  }, [msgs, me, sel])
  const thread = (msgs || []).filter((m) => (m.sender_id === sel && m.receiver_id === me) || (m.sender_id === me && m.receiver_id === sel))

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
    const unread = thread.filter((m) => m.receiver_id === me && !m.read_at).map((m) => m.id)
    if (unread.length) supabase.from('messages').update({ read_at: new Date().toISOString() }).in('id', unread).then(() => { refreshUnread(); setMsgs((x) => x.map((m) => (unread.includes(m.id) ? { ...m, read_at: new Date().toISOString() } : m))) })
  }, [sel, thread.length]) // eslint-disable-line

  const send = async (e) => {
    e.preventDefault()
    const body = text.trim()
    if (!body || !sel) return
    setText('')
    const { data } = await supabase.from('messages').insert({ sender_id: me, receiver_id: sel, body }).select().single()
    if (data) setMsgs((x) => [...x, data])
  }
  const openPicker = async () => {
    setPicker(true)
    const { data } = await supabase.from('profiles').select('id,full_name,role').neq('id', me).order('full_name').limit(300)
    setDir(data || [])
  }
  const choose = (p) => { setPeople((x) => ({ ...x, [p.id]: p })); setSel(p.id); setSp({ u: p.id }); setPicker(false) }

  if (!msgs) return <Spinner />
  const other = people[sel]
  return (
    <>
      <PageHeader title="Messages" subtitle="Échangez avec les étudiants, entreprises et établissements" actions={<BellButton />} />
      <Card className="grid md:grid-cols-[320px_1fr] h-[calc(100vh-210px)] min-h-[520px] overflow-hidden">
        <div className={cx('border-r border-line flex flex-col min-h-0', sel && 'hidden md:flex')}>
          <div className="p-4 flex gap-2">
            <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" /><input className="input h-10 pl-9 text-sm" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <button onClick={openPicker} title="Nouvelle conversation" className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center"><Plus className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-2">
            {!convos.length && <Empty icon={MessageSquare} title="Aucune conversation" text="Démarrez une conversation avec le bouton +." />}
            {convos.filter((c) => !q || (people[c.id]?.full_name || '').toLowerCase().includes(q.toLowerCase())).map((c) => (
              <button key={c.id} onClick={() => { setSel(c.id); setSp({ u: c.id }) }} className={cx('w-full flex items-center gap-3 p-3 rounded-xl text-left', sel === c.id ? 'bg-brand-50' : 'hover:bg-slate-50')}>
                <Avatar name={people[c.id]?.full_name || '?'} size={40} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2"><span className="font-semibold text-sm truncate">{people[c.id]?.full_name || '…'}</span><span className="text-[11px] text-ink-400 shrink-0">{c.last ? fmtTime(c.last.created_at) : ''}</span></div>
                  <div className="flex justify-between gap-2"><span className="text-xs text-ink-500 truncate">{c.last?.body || 'Nouvelle conversation'}</span>{c.unread > 0 && <span className="w-5 h-5 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center shrink-0">{c.unread}</span>}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className={cx('flex flex-col min-h-0', !sel && 'hidden md:flex')}>
          {!sel ? <div className="m-auto"><Empty icon={MessageSquare} title="Sélectionnez une conversation" text="Vos échanges avec les recruteurs, écoles et candidats apparaissent ici." /></div> : (
            <>
              <div className="h-[68px] border-b border-line px-5 flex items-center gap-3">
                <button className="md:hidden" onClick={() => { setSel(null); setSp({}) }}><ArrowLeft className="w-5 h-5" /></button>
                <Avatar name={other?.full_name || '?'} size={40} />
                <div><div className="font-semibold">{other?.full_name || '…'}</div>{other && <Badge tone={ROLE_TONE[other.role]}>{ROLE_LABEL[other.role]}</Badge>}</div>
              </div>
              <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-3 bg-page/50">
                {!thread.length && <p className="text-center text-sm text-ink-500 mt-10">Envoyez le premier message à {other?.full_name}.</p>}
                {thread.map((m, i) => {
                  const mine = m.sender_id === me
                  const day = fmtDate(m.created_at)
                  const showDay = i === 0 || fmtDate(thread[i - 1].created_at) !== day
                  return (
                    <div key={m.id}>
                      {showDay && <div className="text-center text-[11px] font-semibold text-ink-400 my-3">{day}</div>}
                      <div className={cx('flex flex-col', mine ? 'items-end' : 'items-start')}>
                        <div className={cx('max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line', mine ? 'bg-brand text-white rounded-br-md' : 'bg-white border border-line rounded-bl-md')}>{m.body}</div>
                        <span className="text-[10px] text-ink-400 mt-1">{fmtTime(m.created_at)}</span>
                      </div>
                    </div>
                  )
                })}
                <div ref={endRef} />
              </div>
              <form onSubmit={send} className="border-t border-line p-4 flex gap-3">
                <input className="input" placeholder="Écrivez votre message…" value={text} onChange={(e) => setText(e.target.value)} />
                <button className="w-11 h-11 rounded-xl bg-brand text-white flex items-center justify-center shrink-0 disabled:opacity-50" disabled={!text.trim()}><Send className="w-4 h-4" /></button>
              </form>
            </>
          )}
        </div>
      </Card>
      <Modal open={picker} onClose={() => setPicker(false)} title="Nouvelle conversation" width={520}>
        <input className="input mb-4" placeholder="Rechercher un utilisateur…" value={dq} onChange={(e) => setDq(e.target.value)} autoFocus />
        <div className="max-h-[360px] overflow-y-auto scrollbar-thin space-y-1">
          {dir.filter((p) => !dq || p.full_name.toLowerCase().includes(dq.toLowerCase())).slice(0, 60).map((p) => (
            <button key={p.id} onClick={() => choose(p)} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 text-left"><Avatar name={p.full_name} size={36} /><span className="flex-1 font-semibold text-sm">{p.full_name}</span><Badge tone={ROLE_TONE[p.role]}>{ROLE_LABEL[p.role]}</Badge></button>
          ))}
        </div>
      </Modal>
    </>
  )
}
