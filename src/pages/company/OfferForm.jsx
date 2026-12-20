import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send, Sparkles, Calendar } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, CardHeader, Field, Input, Select, Textarea, Button, Logo, Badge, Spinner, PageHeader, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES, DOMAINS, LEVELS, MODES, toList } from '../../lib/utils'

const EMPTY = { title: '', domain: '', city: '', mode: 'hybride', duration_months: '', start_date: '', positions: '', description: '', profile: '', missions: '', skills: '', niveau: 'Licence 3', paid: true, salary: '', deadline: '', stage_type: 'Stage professionnel' }

export default function OfferForm({ edit }) {
  const { id } = useParams()
  const { profile, extra } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [f, setF] = useState(edit ? null : EMPTY)
  const [saving, setSaving] = useState('')
  useEffect(() => {
    if (!edit) return
    supabase.from('offers').select('*').eq('id', id).single().then(({ data }) => setF({ ...EMPTY, ...data, missions: (data.missions || []).join('\n'), skills: (data.skills || []).join(', '), salary: data.salary ?? '', start_date: data.start_date || '', deadline: data.deadline || '' }))
  }, [edit, id])
  if (!f) return <Spinner />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (status) => {
    if (status !== 'brouillon') {
      const miss = [['title', 'Titre'], ['domain', 'Domaine'], ['city', 'Ville'], ['duration_months', 'Durée'], ['start_date', 'Date de début'], ['positions', 'Nombre de postes'], ['description', 'Description'], ['profile', 'Profil recherché'], ['deadline', 'Date limite']].filter(([k]) => !f[k])
      if (miss.length) return toast(`Champs manquants : ${miss.map((m) => m[1]).join(', ')}`, 'error')
      if (!toList(f.skills).length) return toast('Ajoutez au moins une compétence.', 'error')
    } else if (!f.title) return toast("Donnez au moins un titre à l'offre.", 'error')
    setSaving(status)
    const row = {
      title: f.title, domain: f.domain || null, city: f.city || null, mode: f.mode, stage_type: f.stage_type, niveau: f.niveau,
      duration_months: f.duration_months ? +f.duration_months : null, start_date: f.start_date || null, positions: f.positions ? +f.positions : 1,
      description: f.description, profile: f.profile, missions: f.missions.split('\n').map((x) => x.trim()).filter(Boolean), skills: toList(f.skills),
      paid: f.paid, salary: f.paid && f.salary ? +f.salary : null, deadline: f.deadline || null, status,
    }
    const res = edit ? await supabase.from('offers').update(row).eq('id', id).select().single() : await supabase.from('offers').insert({ ...row, company_id: profile.id }).select().single()
    setSaving('')
    if (res.error) return toast("L'enregistrement a échoué : " + res.error.message, 'error')
    toast(status === 'brouillon' ? 'Brouillon enregistré' : edit ? 'Modifications enregistrées' : 'Offre publiée !')
    nav(`/entreprise/offres/${res.data.id}`)
  }

  const name = extra?.name || profile.full_name
  return (
    <>
      <PageHeader title={edit ? "Modifier l'offre de stage" : 'Publier une offre de stage'} subtitle={edit ? 'Mettez à jour les informations de votre offre' : 'Remplissez les informations pour créer votre offre'}
        back={<Link to="/entreprise/offres" className="text-sm font-semibold text-brand flex items-center gap-1.5 mt-3"><ArrowLeft className="w-4 h-4" />Retour à mes offres</Link>} actions={<BellButton />} />
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Informations générales" subtitle="Détails principaux de l'offre" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Titre du poste *" className="sm:col-span-2"><Input value={f.title} onChange={set('title')} placeholder="Ex : Développeur Web Frontend" /></Field>
              <Field label="Domaine *"><Select value={f.domain} onChange={set('domain')} placeholder="Sélectionnez un domaine" options={DOMAINS} /></Field>
              <Field label="Ville *"><Select value={f.city} onChange={set('city')} placeholder="Sélectionnez une ville" options={CITIES} /></Field>
            </div>
            <div className="label mt-4">Type de stage *</div>
            <div className="flex gap-6">{Object.entries(MODES).map(([k, l]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="radio" name="mode" checked={f.mode === k} onChange={() => setF({ ...f, mode: k })} className="accent-[#0B6E5B]" />{l}</label>)}</div>
            <div className="grid sm:grid-cols-3 gap-4 mt-4">
              <Field label="Durée *"><Select value={f.duration_months} onChange={set('duration_months')} placeholder="Choisir" options={[1, 2, 3, 4, 5, 6, 9, 12].map((n) => ({ value: n, label: `${n} mois` }))} /></Field>
              <Field label="Date de début *"><Input icon={Calendar} type="date" value={f.start_date} onChange={set('start_date')} /></Field>
              <Field label="Nombre de postes *"><Input type="number" min="1" value={f.positions} onChange={set('positions')} placeholder="Ex : 2" /></Field>
              <Field label="Catégorie"><Select value={f.stage_type} onChange={set('stage_type')} options={['Stage professionnel', 'Stage académique', 'Alternance']} /></Field>
              <Field label="Niveau minimum"><Select value={f.niveau} onChange={set('niveau')} options={LEVELS} /></Field>
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Description du stage" subtitle="Décrivez les missions et responsabilités" />
            <div className="space-y-4">
              <Field label="Description *"><Textarea value={f.description} onChange={set('description')} placeholder="Décrivez les missions principales, l'environnement de travail…" /></Field>
              <Field label="Missions principales" hint="Une mission par ligne"><Textarea value={f.missions} onChange={set('missions')} className="min-h-[90px]" placeholder={'Développer de nouvelles fonctionnalités\nParticiper aux revues de code'} /></Field>
              <Field label="Profil recherché *"><Textarea value={f.profile} onChange={set('profile')} className="min-h-[90px]" placeholder="Niveau d'études, qualités attendues…" /></Field>
              <Field label="Compétences techniques *" hint="Séparez par des virgules : elles servent au calcul de compatibilité"><Input value={f.skills} onChange={set('skills')} placeholder="Ex : React, Python, Excel" /></Field>
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Rémunération" subtitle="Indiquez si le stage est rémunéré" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.paid} onChange={(e) => setF({ ...f, paid: e.target.checked })} className="w-4 h-4 accent-[#0B6E5B]" />Ce stage est rémunéré</label>
            {f.paid && <Field label="Montant mensuel (FCFA)" className="mt-4 max-w-xs"><Input type="number" value={f.salary} onChange={set('salary')} placeholder="Ex : 50 000" /></Field>}
          </Card>
          <Card className="p-6">
            <CardHeader title="Publication" />
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Field label="Date limite de candidature *" className="flex-1"><Input icon={Calendar} type="date" value={f.deadline} onChange={set('deadline')} /></Field>
              {edit ? <>
                <Button variant="outline" onClick={() => nav(-1)}>Annuler</Button>
                {f.status === 'active' && <Button variant="outline" loading={saving === 'cloturee'} onClick={() => submit('cloturee')}>Clôturer</Button>}
                <Button loading={saving === 'active'} onClick={() => submit(f.status === 'brouillon' || f.status === 'cloturee' ? 'active' : f.status)}>{f.status === 'brouillon' ? 'Publier' : f.status === 'cloturee' ? 'Rouvrir' : 'Enregistrer les modifications'}</Button>
              </> : <>
                <Button variant="outline" loading={saving === 'brouillon'} onClick={() => submit('brouillon')}>Enregistrer en brouillon</Button>
                <Button icon={Send} loading={saving === 'active'} onClick={() => submit('active')}>Publier l'offre</Button>
              </>}
            </div>
          </Card>
        </div>
        <div className="space-y-5">
          <div className="rounded-2xl bg-sun-50 border border-sun/40 p-5">
            <div className="font-bold flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-600" />Conseils</div>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">{['Soyez précis sur les missions', 'Mentionnez les technologies utilisées', "Indiquez les perspectives d'embauche", "Décrivez l'équipe et l'ambiance"].map((x) => <li key={x}>• {x}</li>)}</ul>
          </div>
          <Card className="p-5 lg:sticky lg:top-6">
            <div className="font-bold mb-3">Aperçu de l'offre</div>
            <div className="rounded-xl border border-line p-4">
              <div className="flex items-center gap-3"><Logo name={name} size={38} /><div><div className="font-semibold text-sm">{f.title || 'Titre du poste'}</div><div className="text-xs text-ink-500">{name} · {f.city || 'Ville'}</div></div></div>
              <div className="flex gap-1.5 mt-3"><Badge tone="brand">{MODES[f.mode]}</Badge>{f.duration_months && <Badge tone="blue">{f.duration_months} mois</Badge>}{f.paid && <Badge tone="amber">Rémunéré</Badge>}</div>
              <div className="flex flex-wrap gap-1 mt-3">{toList(f.skills).slice(0, 6).map((s) => <span key={s} className="text-[11px] px-1.5 py-0.5 rounded border border-line">{s}</span>)}</div>
              <div className="text-xs text-ink-500 mt-3">Visible par les étudiants après publication</div>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
