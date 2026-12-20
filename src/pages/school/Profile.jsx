import { useEffect, useState } from 'react'
import { Pencil, Award, MapPin, Globe, Phone, Mail, Plus, BadgeCheck } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, CardHeader, Field, Input, Select, Textarea, Button, Chip, PageHeader, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES } from '../../lib/utils'

export default function SchoolProfile() {
  const { profile, extra, refresh } = useAuth()
  const toast = useToast()
  const [f, setF] = useState(null)
  const [fil, setFil] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (extra && !f) setF({ ...extra, city: profile.city || '', filieres: extra.filieres || [] }) }, [extra, f, profile])
  if (!f) return null
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const addFil = () => { const x = fil.trim(); if (x && !f.filieres.includes(x)) setF({ ...f, filieres: [...f.filieres, x] }); setFil('') }
  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('schools').update({ name: f.name, type: f.type, address: f.address, description: f.description, website: f.website, contact_email: f.contact_email, phone: f.phone, responsable: f.responsable, filieres: f.filieres }).eq('id', profile.id)
    await supabase.from('profiles').update({ full_name: f.name, city: f.city, phone: f.phone }).eq('id', profile.id)
    setSaving(false)
    if (error) return toast("L'enregistrement a échoué.", 'error')
    await refresh(); toast('Profil enregistré')
  }
  return (
    <>
      <PageHeader title="Profil de l'établissement" subtitle="Gérez les détails et coordonnées de votre université ou école" actions={<><BellButton /><Button icon={Pencil} loading={saving} onClick={save}>Enregistrer</Button></>} />
      <Card className="overflow-hidden mb-6">
        <div className="h-32 bg-brand relative"><div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" /></div>
        <div className="px-6 pb-6 flex items-end gap-5 -mt-10">
          <div className="w-24 h-24 rounded-2xl bg-white border border-line shadow flex items-center justify-center text-amber-600"><Award className="w-10 h-10" /></div>
          <div className="pb-1"><div className="text-2xl font-bold flex items-center gap-3 flex-wrap">{f.name}{profile.status === 'verifie' && <Badge tone="green"><BadgeCheck className="w-3.5 h-3.5" />Établissement vérifié</Badge>}</div><div className="text-sm text-ink-500">{f.type} · {f.city}</div></div>
        </div>
      </Card>
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Informations générales" subtitle="Présentation institutionnelle de votre établissement" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom de l'établissement"><Input value={f.name} onChange={set('name')} /></Field>
              <Field label="Type d'établissement"><Select value={f.type || ''} onChange={set('type')} options={['Université publique', 'Université privée', 'École polytechnique', 'École de commerce', 'Institut privé', 'Lycée technique']} /></Field>
              <Field label="Responsable des stages"><Input value={f.responsable || ''} onChange={set('responsable')} placeholder="Ex : Dr. S. Houessou" /></Field>
              <Field label="Ville"><Select value={f.city} onChange={set('city')} options={CITIES} placeholder="Choisir" /></Field>
              <Field label="Présentation institutionnelle" className="sm:col-span-2"><Textarea value={f.description || ''} onChange={set('description')} /></Field>
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Coordonnées académiques" subtitle="Moyens de contact pour les étudiants et recruteurs" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Adresse du campus"><Input icon={MapPin} value={f.address || ''} onChange={set('address')} /></Field>
              <Field label="Site web officiel"><Input icon={Globe} value={f.website || ''} onChange={set('website')} /></Field>
              <Field label="Téléphone / Secrétariat"><Input icon={Phone} value={f.phone || ''} onChange={set('phone')} /></Field>
              <Field label="Email de contact"><Input icon={Mail} value={f.contact_email || ''} onChange={set('contact_email')} /></Field>
            </div>
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHeader title="Filières rattachées" subtitle="Proposées aux étudiants à l'inscription" />
            <div className="flex gap-2"><Input value={fil} onChange={(e) => setFil(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFil())} placeholder="Nouvelle filière" /><Button icon={Plus} onClick={addFil} /></div>
            <div className="flex flex-wrap gap-2 mt-4">{f.filieres.map((x) => <Chip key={x} onRemove={() => setF({ ...f, filieres: f.filieres.filter((y) => y !== x) })}>{x}</Chip>)}</div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Statut" />
            <div className="flex justify-between py-2 text-sm"><span className="text-ink-500">Conventionnement</span>{profile.status === 'verifie' ? <Badge tone="green">Actif</Badge> : <Badge tone="amber">En attente</Badge>}</div>
            <div className="flex justify-between py-2 text-sm"><span className="text-ink-500">Filières</span><b>{f.filieres.length}</b></div>
          </Card>
        </div>
      </div>
    </>
  )
}
