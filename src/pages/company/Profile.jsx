import { useEffect, useState } from 'react'
import { Pencil, MapPin, Globe, Phone, Mail, BadgeCheck, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, CardHeader, Field, Input, Select, Textarea, Button, PageHeader, Badge, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES, SECTORS, fmtMonth, initials, colorFor } from '../../lib/utils'

export default function CompanyProfile() {
  const { profile, extra, refresh } = useAuth()
  const toast = useToast()
  const [f, setF] = useState(null)
  const [stats, setStats] = useState(null)
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (extra && !f) setF({ ...extra, city: profile.city || '', phone: extra.phone || profile.phone || '' }) }, [extra, f, profile])
  useEffect(() => {
    Promise.all([
      supabase.from('offers').select('id', { count: 'exact', head: true }).eq('company_id', profile.id),
      supabase.from('conventions').select('id', { count: 'exact', head: true }).eq('company_id', profile.id).eq('status', 'signee'),
      supabase.from('applications').select('status'),
    ]).then(([o, c, a]) => {
      const all = a.data || []
      setStats({ offers: o.count || 0, interns: c.count || 0, rate: all.length ? Math.round((all.filter((x) => !['nouvelle'].includes(x.status)).length / all.length) * 100) : 0 })
    })
  }, [profile.id])
  if (!f) return null
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('companies').update({ name: f.name, sector: f.sector, size: f.size, founded: f.founded ? +f.founded : null, description: f.description, website: f.website, contact_email: f.contact_email, phone: f.phone }).eq('id', profile.id)
    await supabase.from('profiles').update({ full_name: f.name, city: f.city, phone: f.phone }).eq('id', profile.id)
    setSaving(false)
    if (error) return toast("L'enregistrement a échoué.", 'error')
    await refresh(); toast('Profil entreprise enregistré')
  }
  return (
    <>
      <PageHeader title="Profil entreprise" subtitle="Gérez la présentation et les coordonnées de votre entreprise" actions={<><BellButton /><Button icon={Pencil} loading={saving} onClick={save}>Enregistrer</Button></>} />
      <Card className="overflow-hidden mb-6">
        <div className="h-32 bg-brand relative"><div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" /></div>
        <div className="px-6 pb-6 flex items-end gap-5 -mt-10">
          <div className="w-24 h-24 rounded-2xl bg-white border border-line shadow flex items-center justify-center text-3xl font-bold" style={{ color: colorFor(f.name) }}>{initials(f.name)}</div>
          <div className="pb-1 flex-1"><div className="text-2xl font-bold flex items-center gap-3 flex-wrap">{f.name}{profile.status === 'verifie' ? <Badge tone="green"><BadgeCheck className="w-3.5 h-3.5" />Entreprise vérifiée</Badge> : <Badge tone="amber"><Clock className="w-3.5 h-3.5" />Vérification en cours</Badge>}</div><div className="text-sm text-ink-500">{f.sector || 'Secteur'} · {f.city || 'Ville'}</div></div>
        </div>
      </Card>
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <CardHeader title="Informations générales" subtitle="Détails principaux de votre entreprise" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom de l'entreprise"><Input value={f.name} onChange={set('name')} /></Field>
              <Field label="Secteur d'activité"><Select value={f.sector || ''} onChange={set('sector')} placeholder="Choisir" options={SECTORS} /></Field>
              <Field label="Taille de l'entreprise"><Select value={f.size || ''} onChange={set('size')} placeholder="Choisir" options={['1 – 10 employés', '10 – 50 employés', '50 – 200 employés', '200 – 500 employés', 'Plus de 500 employés']} /></Field>
              <Field label="Année de création"><Input type="number" value={f.founded || ''} onChange={set('founded')} /></Field>
              <Field label="Description de l'entreprise" className="sm:col-span-2"><Textarea value={f.description || ''} onChange={set('description')} placeholder="Présentez votre activité, vos équipes et ce que vous offrez aux stagiaires." /></Field>
            </div>
          </Card>
          <Card className="p-6">
            <CardHeader title="Coordonnées & contact" subtitle="Comment les candidats et partenaires peuvent vous joindre" />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Ville"><Select value={f.city} onChange={set('city')} placeholder="Choisir" options={CITIES} /></Field>
              <Field label="Site web"><Input icon={Globe} value={f.website || ''} onChange={set('website')} placeholder="https://…" /></Field>
              <Field label="Téléphone"><Input icon={Phone} value={f.phone || ''} onChange={set('phone')} /></Field>
              <Field label="Email de contact"><Input icon={Mail} value={f.contact_email || ''} onChange={set('contact_email')} /></Field>
            </div>
          </Card>
          <div className="flex justify-end"><Button loading={saving} onClick={save}>Enregistrer les modifications</Button></div>
        </div>
        <div className="space-y-5">
          <Card className="p-6">
            <CardHeader title="Statut de l'entreprise" />
            {[['Vérification', profile.status === 'verifie' ? <Badge tone="green">Vérifiée</Badge> : <Badge tone="amber">En attente</Badge>], ['Type de compte', 'Recruteur'], ['Membre depuis', fmtMonth(profile.created_at)]].map(([l, v]) => <div key={l} className="flex justify-between py-2.5 text-sm"><span className="text-ink-500">{l}</span><b>{v}</b></div>)}
          </Card>
          <Card className="p-6">
            <CardHeader title="Chiffres clés" />
            {[['Offres publiées', stats?.offers], ['Stagiaires accueillis', stats?.interns], ['Taux de réponse', stats ? `${stats.rate} %` : '—']].map(([l, v]) => <div key={l} className="flex justify-between py-2.5 text-sm"><span className="text-ink-500">{l}</span><b className="text-brand">{v ?? '—'}</b></div>)}
          </Card>
        </div>
      </div>
    </>
  )
}
