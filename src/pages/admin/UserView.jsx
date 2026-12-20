import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, User, GraduationCap, Calendar, ShieldCheck, Check, Ban, MessageSquare } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, StatusBadge, Spinner, PageHeader, Button, Confirm, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ACCOUNT_STATUS, APP_STATUS, ROLE_LABEL, ago, fmtDate } from '../../lib/utils'
import { adminSetStatus } from './Dashboard'

export default function AdminUserView() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [p, setP] = useState(null)
  const [extra, setExtra] = useState(null)
  const [activity, setActivity] = useState([])
  const [confirm, setConfirm] = useState(null)
  const load = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
    setP(data)
    if (data.role === 'etudiant') {
      const { data: s } = await supabase.from('students').select('*, school:schools(name)').eq('id', id).single(); setExtra(s)
      const { data: a } = await supabase.from('applications').select('created_at,status,offer:offers(title,company:companies(name))').eq('student_id', id).order('created_at', { ascending: false }).limit(6)
      setActivity((a || []).map((x) => ({ t: `A postulé à « ${x.offer?.title} » — ${x.offer?.company?.name}`, d: x.created_at, s: x.status })))
    } else if (data.role === 'entreprise') {
      const { data: c } = await supabase.from('companies').select('*').eq('id', id).single(); setExtra(c)
      const { data: o } = await supabase.from('offers').select('title,created_at,status').eq('company_id', id).order('created_at', { ascending: false }).limit(6)
      setActivity((o || []).map((x) => ({ t: `A publié l'offre « ${x.title} »`, d: x.created_at })))
    } else if (data.role === 'ecole') {
      const { data: s } = await supabase.from('schools').select('*').eq('id', id).single(); setExtra(s)
      const { count } = await supabase.from('students').select('id', { count: 'exact', head: true }).eq('school_id', id)
      setActivity([{ t: `${count || 0} étudiant(s) rattaché(s) à l'établissement`, d: data.created_at }])
    }
  }
  useEffect(() => { load() }, [id]) // eslint-disable-line
  if (!p) return <Spinner />
  const doSet = async (s) => { const { error } = await adminSetStatus(id, s); setConfirm(null); if (error) return toast(error.message, 'error'); toast('Statut mis à jour'); load() }
  return (
    <>
      <PageHeader title={extra?.name || p.full_name} subtitle={`Compte ${ROLE_LABEL[p.role].toLowerCase()} · inscrit le ${fmtDate(p.created_at)}`} back={<Link to="/admin/utilisateurs" className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour aux utilisateurs</Link>}
        actions={<><BellButton />{p.status !== 'verifie' && <Button icon={Check} onClick={() => doSet('verifie')}>Valider le compte</Button>}</>} />
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Informations du compte" />
            <div className="space-y-4">
              {[[Mail, 'Email', p.email], [User, 'Rôle', ROLE_LABEL[p.role]], ...(p.role === 'etudiant' ? [[GraduationCap, 'Établissement', `${extra?.school?.name || '—'} · ${extra?.filiere || ''} ${extra?.niveau || ''}`]] : p.role === 'entreprise' ? [[GraduationCap, 'Secteur', extra?.sector || '—']] : [[GraduationCap, 'Type', extra?.type || '—']]), [Calendar, 'Inscription', fmtDate(p.created_at)]].map(([I, l, v]) => (
                <div key={l} className="flex gap-3"><span className="w-10 h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><I className="w-4 h-4" /></span><div><div className="text-xs text-ink-500">{l}</div><div className="font-semibold text-sm">{v}</div></div></div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Activité récente" />
            {!activity.length ? <p className="text-sm text-ink-500">Aucune activité.</p> : activity.map((a, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-line last:border-0 text-sm"><span className="w-2 h-2 rounded-full bg-brand" /><span className="flex-1">{a.t}</span>{a.s && <StatusBadge map={APP_STATUS} value={a.s} />}<span className="text-xs text-ink-500">{ago(a.d)}</span></div>
            ))}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <div className="font-bold flex items-center gap-2 mb-3"><ShieldCheck className="w-4 h-4 text-brand" />Statut du compte</div>
            <StatusBadge map={ACCOUNT_STATUS} value={p.status} />
            {p.role === 'etudiant' && <div className="flex justify-between text-sm mt-4"><span className="text-ink-500">Établissement confirmé</span>{extra?.school_verified ? <b className="text-emerald-600">Oui</b> : <b className="text-amber-600">Non</b>}</div>}
          </Card>
          <Card className="p-6 space-y-3">
            <div className="font-bold">Actions</div>
            {p.status !== 'verifie' && <Button className="w-full" icon={Check} onClick={() => doSet('verifie')}>Valider le compte</Button>}
            {p.status !== 'suspendu' ? <Button className="w-full" variant="danger-outline" icon={Ban} onClick={() => setConfirm('suspendu')}>Suspendre le compte</Button>
              : <Button className="w-full" variant="outline" onClick={() => doSet('verifie')}>Réactiver le compte</Button>}
            <Button className="w-full" variant="outline" icon={MessageSquare} onClick={() => nav(`/messages?u=${id}`)}>Envoyer un message</Button>
          </Card>
        </div>
      </div>
      <Confirm open={confirm === 'suspendu'} onClose={() => setConfirm(null)} onConfirm={() => doSet('suspendu')} danger icon={Ban} title="Suspendre ce compte ?" confirmLabel="Suspendre"
        text={`${p.full_name} ne pourra plus se connecter tant que le compte est suspendu. Vous pourrez le réactiver à tout moment.`} />
    </>
  )
}
