import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Mail, Phone, MapPin, GraduationCap, FileText, Download, BadgeCheck } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { openCv } from '../../lib/data'
import { CONV_SELECT, conventionPdf, normConv } from '../../lib/pdf'
import { Card, CardHeader, Avatar, Badge, StatusBadge, Spinner, PageHeader, Button, Progress, Empty, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { APP_STATUS, CONV_STATUS, fmtDate } from '../../lib/utils'
import { profileCompletion } from '../../lib/data'
import { internshipProgress } from '../../lib/school'

export default function StudentFile() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const [s, setS] = useState(null)
  const [apps, setApps] = useState([])
  const [convs, setConvs] = useState([])
  const load = () => {
    supabase.from('students').select('*, profile:profiles(*)').eq('id', id).single().then(({ data }) => setS(data))
    supabase.from('applications').select('*, offer:offers(title,company:companies(name))').eq('student_id', id).order('created_at', { ascending: false }).then(({ data }) => setApps(data || []))
    supabase.from('conventions').select(CONV_SELECT).eq('student_id', id).then(({ data }) => setConvs((data || []).map(normConv)))
  }
  useEffect(load, [id])
  if (!s) return <Spinner />
  const conv = convs.find((c) => c.status === 'signee') || convs[0]
  const verify = async (ok) => {
    const { error } = await supabase.rpc('school_verify_student', { p_student: id, p_ok: ok })
    if (error) return toast(error.message, 'error')
    toast(ok ? 'Statut certifié' : 'Certification retirée'); load()
  }
  return (
    <>
      <PageHeader title="Fiche étudiant" subtitle="Profil, stage et documents de l'étudiant" back={<Link to="/ecole/etudiants" className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour aux étudiants</Link>}
        actions={<><BellButton /><Button icon={MessageSquare} onClick={() => nav(`/messages?u=${id}`)}>Contacter</Button></>} />
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-6">
          <Card className="p-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar name={s.profile.full_name} size={76} />
            <div className="flex-1">
              <div className="text-2xl font-bold">{s.profile.full_name}</div>
              <div className="text-sm text-ink-500">{s.niveau} {s.filiere}</div>
              <div className="flex gap-2 mt-2 flex-wrap">{conv?.status === 'signee' ? <Badge tone="green">En stage</Badge> : <Badge tone="amber">En recherche</Badge>}<Badge tone="brand">Profil complété à {profileCompletion(s.profile, s)} %</Badge>{s.school_verified && <Badge tone="green"><BadgeCheck className="w-3.5 h-3.5" />Certifié</Badge>}</div>
            </div>
            <Button variant={s.school_verified ? 'outline' : 'primary'} onClick={() => verify(!s.school_verified)}>{s.school_verified ? 'Retirer la certification' : 'Certifier le statut'}</Button>
          </Card>
          <Card className="p-6">
            <CardHeader title="Informations personnelles" />
            <div className="grid sm:grid-cols-2 gap-4">
              {[[Mail, 'Email', s.profile.email], [Phone, 'Téléphone', s.profile.phone || '—'], [MapPin, 'Ville', s.profile.city || '—'], [GraduationCap, 'Niveau', `${s.niveau || '—'} · ${s.filiere || '—'}`]].map(([I, l, v]) => (
                <div key={l} className="flex gap-3"><span className="w-10 h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><I className="w-4 h-4" /></span><div><div className="text-xs text-ink-500">{l}</div><div className="font-semibold text-sm">{v}</div></div></div>
              ))}
            </div>
            {s.bio && <p className="text-sm text-ink-600 mt-5">{s.bio}</p>}
          </Card>
          <Card className="p-6">
            <CardHeader title="Compétences" />
            <div className="flex flex-wrap gap-2">{(s.skills || []).map((k) => <span key={k} className="px-2.5 py-1 rounded-md border border-line text-sm">{k}</span>)}{!s.skills?.length && <span className="text-sm text-ink-400">Aucune compétence renseignée.</span>}</div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Candidatures envoyées" subtitle={`${apps.length} candidature(s)`} />
            {!apps.length ? <p className="text-sm text-ink-500">Aucune candidature pour le moment.</p> : (
              <div className="divide-y divide-line">{apps.map((a) => <div key={a.id} className="flex justify-between items-center py-3"><div><div className="font-semibold text-sm">{a.offer?.title}</div><div className="text-xs text-ink-500">{a.offer?.company?.name} · {fmtDate(a.created_at)}</div></div><StatusBadge map={APP_STATUS} value={a.status} /></div>)}</div>
            )}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHeader title="Stage" />
            {conv ? (
              <>
                <div className="font-semibold">{conv.offer?.title}</div><div className="text-sm text-ink-500">{conv.company?.name}</div>
                <div className="mt-3"><StatusBadge map={CONV_STATUS} value={conv.status} /></div>
                <div className="text-xs text-ink-500 mt-3">{fmtDate(conv.start_date)} → {fmtDate(conv.end_date)}</div>
                {conv.status === 'signee' && <div className="mt-3"><Progress value={internshipProgress(conv)} /></div>}
                <Button size="sm" variant="outline" icon={Download} className="mt-4" onClick={() => conventionPdf(conv)}>Convention PDF</Button>
              </>
            ) : <div className="rounded-xl bg-sun-50 p-4 text-sm"><b>Pas encore de stage</b><div className="text-ink-600 mt-1">L'étudiant est en recherche de stage.</div></div>}
          </Card>
          <Card className="p-6">
            <CardHeader title="Documents" />
            {s.cv_path ? <button onClick={() => openCv(s.cv_path)} className="w-full flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-slate-50"><FileText className="w-5 h-5 text-red-600" /><span className="flex-1 text-left text-sm font-semibold">{s.cv_name || 'CV.pdf'}</span><Download className="w-4 h-4" /></button> : <Empty icon={FileText} title="Aucun document" />}
          </Card>
          <Card className="p-6">
            <CardHeader title="Suivi pédagogique" />
            <div className="text-xs text-ink-500">Tuteur académique</div><div className="font-semibold text-sm">{conv?.academic_tutor || 'Non désigné'}</div>
            <div className="text-xs text-ink-500 mt-3">Inscrit sur StageLink</div><div className="font-semibold text-sm">{fmtDate(s.profile.created_at)}</div>
          </Card>
        </div>
      </div>
    </>
  )
}
