import { useEffect, useRef, useState } from 'react'
import { Mail, Phone, Plus, Eye, Upload, CheckCircle2, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { profileCompletion, openCv } from '../../lib/data'
import { Card, CardHeader, Field, Input, Select, Textarea, Button, Chip, Avatar, Progress, PageHeader, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES, LEVELS } from '../../lib/utils'

export default function StudentProfile() {
  const { profile, extra, refresh } = useAuth()
  const toast = useToast()
  const [schools, setSchools] = useState([])
  const [f, setF] = useState(null)
  const [skill, setSkill] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()
  useEffect(() => { supabase.from('schools').select('id,name,filieres').order('name').then(({ data }) => setSchools(data || [])) }, [])
  useEffect(() => {
    if (profile && extra && !f) {
      const [first, ...rest] = (profile.full_name || '').split(' ')
      setF({ first, last: rest.join(' '), phone: profile.phone || '', city: profile.city || '', school_id: extra.school_id || '', filiere: extra.filiere || '', niveau: extra.niveau || '', bio: extra.bio || '', skills: extra.skills || [] })
    }
  }, [profile, extra, f])
  if (!f) return null
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const school = schools.find((s) => s.id === f.school_id)
  const addSkill = () => { const s = skill.trim(); if (s && !f.skills.includes(s)) setF({ ...f, skills: [...f.skills, s] }); setSkill('') }

  const save = async () => {
    setSaving(true)
    const e1 = (await supabase.from('profiles').update({ full_name: `${f.first} ${f.last}`.trim(), phone: f.phone, city: f.city }).eq('id', profile.id)).error
    const schoolChanged = f.school_id !== (extra.school_id || '')
    const e2 = (await supabase.from('students').update({ school_id: f.school_id || null, filiere: f.filiere, niveau: f.niveau, bio: f.bio, skills: f.skills, ...(schoolChanged ? { school_verified: false } : {}) }).eq('id', profile.id)).error
    setSaving(false)
    if (e1 || e2) return toast("L'enregistrement a échoué.", 'error')
    await refresh(); toast('Profil enregistré')
  }
  const upload = async (file) => {
    if (!file) return
    if (file.type !== 'application/pdf') return toast('Format PDF uniquement.', 'error')
    if (file.size > 5 * 1024 * 1024) return toast('Le fichier dépasse 5 Mo.', 'error')
    setUploading(true)
    const path = `${profile.id}/cv.pdf`
    const { error } = await supabase.storage.from('cv').upload(path, file, { upsert: true, contentType: 'application/pdf' })
    if (!error) await supabase.from('students').update({ cv_path: path, cv_name: file.name }).eq('id', profile.id)
    setUploading(false)
    if (error) return toast("L'envoi du CV a échoué.", 'error')
    await refresh(); toast('CV enregistré')
  }
  const pct = profileCompletion(profile, extra)

  return (
    <>
      <PageHeader title="Mon profil" subtitle="Gérez vos informations personnelles, académiques et professionnelles" actions={<BellButton />} />
      <Card className="p-6 mb-6 flex flex-col md:flex-row md:items-center gap-5">
        <Avatar name={profile.full_name} size={72} />
        <div className="flex-1">
          <div className="text-2xl font-bold">{profile.full_name}</div>
          <div className="text-sm text-ink-500">{extra.niveau} {extra.filiere} · {extra.school?.name || 'Aucun établissement'}</div>
          <div className="mt-2">{extra.school_verified ? <Badge tone="green"><CheckCircle2 className="w-3.5 h-3.5" />Vérifié par l'école</Badge> : <Badge tone="amber"><Clock className="w-3.5 h-3.5" />En attente de vérification par l'école</Badge>}</div>
        </div>
        <div className="w-full md:w-56"><div className="text-sm font-semibold text-brand mb-2">Profil complété à {pct} %</div><Progress value={pct} /></div>
      </Card>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6">
          <CardHeader title="Informations personnelles" subtitle="Vos coordonnées de contact direct" />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Prénom"><Input value={f.first} onChange={set('first')} /></Field>
            <Field label="Nom"><Input value={f.last} onChange={set('last')} /></Field>
            <Field label="Email" className="col-span-2" hint="L'email principal est lié à votre compte de connexion."><Input icon={Mail} value={profile.email} disabled /></Field>
            <Field label="Téléphone"><Input icon={Phone} value={f.phone} onChange={set('phone')} placeholder="+229 …" /></Field>
            <Field label="Ville de résidence"><Select value={f.city} onChange={set('city')} placeholder="Choisir" options={CITIES} /></Field>
          </div>
        </Card>
        <Card className="p-6">
          <CardHeader title="Formation académique" subtitle="Votre parcours d'études supérieures" />
          <div className="space-y-4">
            <Field label="Établissement / Université" hint={f.school_id !== (extra.school_id || '') ? "Changer d'établissement réinitialise la vérification." : undefined}>
              <Select value={f.school_id} onChange={set('school_id')} placeholder="Choisir" options={schools.map((s) => ({ value: s.id, label: s.name }))} />
            </Field>
            <Field label="Filière / Domaine">{school?.filieres?.length ? <Select value={f.filiere} onChange={set('filiere')} placeholder="Choisir" options={[...new Set([...(school.filieres || []), f.filiere].filter(Boolean))]} /> : <Input value={f.filiere} onChange={set('filiere')} />}</Field>
            <Field label="Niveau actuel"><Select value={f.niveau} onChange={set('niveau')} options={LEVELS} /></Field>
          </div>
        </Card>
      </div>
      <Card className="p-6 mb-6">
        <CardHeader title="À propos" subtitle="Présentez-vous brièvement aux entreprises et recruteurs" />
        <Textarea value={f.bio} onChange={set('bio')} placeholder="Ex : Étudiant en L3, passionné par le développement mobile…" />
      </Card>
      <Card className="p-6 mb-6">
        <CardHeader title="Compétences" subtitle="Elles servent à calculer votre score de compatibilité avec chaque offre." />
        <div className="flex gap-3">
          <Input value={skill} onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} placeholder="Ex : JavaScript, Comptabilité, Python, Photoshop…" />
          <Button icon={Plus} onClick={addSkill}>Ajouter</Button>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">{f.skills.map((s) => <Chip key={s} onRemove={() => setF({ ...f, skills: f.skills.filter((x) => x !== s) })}>{s}</Chip>)}{!f.skills.length && <span className="text-sm text-ink-400">Aucune compétence pour l'instant.</span>}</div>
      </Card>
      <Card className="p-6 mb-6">
        <CardHeader title="Curriculum Vitae (CV)" subtitle="Téléchargez votre CV au format PDF (taille maximale : 5 Mo)" />
        <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => upload(e.target.files[0])} />
        {extra.cv_path ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 flex flex-col md:flex-row md:items-center gap-4">
            <span className="w-11 h-12 rounded-lg bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">PDF</span>
            <div className="flex-1"><div className="font-semibold">{extra.cv_name || 'CV.pdf'}</div><div className="text-xs text-emerald-700">CV enregistré et actif</div></div>
            <Button size="sm" variant="outline" icon={Eye} onClick={() => openCv(extra.cv_path)}>Consulter</Button>
            <Button size="sm" variant="outline" icon={Upload} loading={uploading} onClick={() => fileRef.current.click()}>Remplacer</Button>
          </div>
        ) : (
          <button onClick={() => fileRef.current.click()} className="w-full rounded-xl border-2 border-dashed border-line p-8 text-center hover:border-brand transition">
            <Upload className="w-6 h-6 text-brand mx-auto" />
            <div className="font-semibold mt-2">{uploading ? 'Envoi en cours…' : 'Cliquez pour ajouter votre CV'}</div>
            <div className="text-xs text-ink-500">Format PDF uniquement, max 5 Mo</div>
          </button>
        )}
      </Card>
      <div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setF(null)}>Annuler</Button><Button loading={saving} onClick={save}>Enregistrer les modifications</Button></div>
    </>
  )
}
