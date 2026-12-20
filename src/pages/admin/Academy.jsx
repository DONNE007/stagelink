import { useEffect, useState } from 'react'
import { Plus, Trash2, BookOpen, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, Field, Input, Select, Textarea, Button, Badge, Spinner, Empty, PageHeader, Confirm, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ago } from '../../lib/utils'

const TYPE = { article: 'Article', video: 'Vidéo', ebook: 'E-book', webinaire: 'Webinaire' }
const EMPTY = { title: '', description: '', category: 'Entretien', type: 'article', url: '', level: 'Débutant', minutes: 5 }

export default function AdminAcademy() {
  const toast = useToast()
  const [list, setList] = useState(null)
  const [f, setF] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [del, setDel] = useState(null)
  const load = () => supabase.from('resources').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  useEffect(() => { load() }, [])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const create = async () => {
    if (!f.title || !f.description) return toast('Titre et description sont obligatoires.', 'error')
    setSaving(true)
    const { error } = await supabase.from('resources').insert({ ...f, minutes: +f.minutes || 5, url: f.url || null })
    setSaving(false)
    if (error) return toast(error.message, 'error')
    setF(EMPTY); toast('Ressource publiée dans l\'Academy'); load()
  }
  const doDelete = async () => { await supabase.from('resources').delete().eq('id', del.id); setDel(null); toast('Ressource supprimée'); load() }
  return (
    <>
      <PageHeader title="Academy" subtitle="Publiez des articles, vidéos, e-books et webinaires pour les étudiants" actions={<BellButton />} />
      <div className="grid lg:grid-cols-[1fr_380px] gap-6">
        <Card className="p-6">
          <CardHeader title="Créer une ressource Academy" subtitle="Articles, vidéos, webinaires, e-books" />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Titre *" className="sm:col-span-2"><Input value={f.title} onChange={set('title')} placeholder="Ex : Comment préparer votre entretien" /></Field>
            <Field label="Description *" className="sm:col-span-2"><Textarea value={f.description} onChange={set('description')} placeholder="Décrivez la ressource…" /></Field>
            <Field label="Catégorie"><Select value={f.category} onChange={set('category')} options={['CV & Candidature', 'Entretien', 'Marché', 'Personal branding', 'Juridique', 'Webinaire', 'Témoignages']} /></Field>
            <Field label="Type"><Select value={f.type} onChange={set('type')} options={Object.entries(TYPE).map(([value, label]) => ({ value, label }))} /></Field>
            <Field label="URL" hint="Lien vers l'article, la vidéo ou le fichier"><Input value={f.url} onChange={set('url')} placeholder="https://…" /></Field>
            <Field label="Niveau"><Select value={f.level} onChange={set('level')} options={['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux']} /></Field>
            <Field label="Durée (minutes)"><Input type="number" value={f.minutes} onChange={set('minutes')} /></Field>
          </div>
          <Button className="mt-6" icon={Plus} loading={saving} onClick={create}>Créer la ressource</Button>
        </Card>
        <Card className="p-6">
          <CardHeader title="Ressources publiées" subtitle={list ? `${list.length} ressource(s)` : ''} />
          {!list ? <Spinner /> : !list.length ? <Empty icon={BookOpen} title="Aucune ressource" /> : (
            <div className="space-y-3 max-h-[620px] overflow-y-auto scrollbar-thin pr-1">
              {list.map((r) => (
                <div key={r.id} className="rounded-xl border border-line p-3.5 flex gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{r.title}</div>
                    <div className="flex gap-1.5 mt-1.5 items-center"><Badge tone="brand">{TYPE[r.type]}</Badge><span className="text-xs text-ink-500">{ago(r.created_at)}</span></div>
                  </div>
                  {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="text-ink-400 hover:text-brand"><ExternalLink className="w-4 h-4" /></a>}
                  <button onClick={() => setDel(r)} className="text-ink-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={doDelete} danger icon={Trash2} title="Supprimer la ressource ?" confirmLabel="Supprimer" text={`« ${del?.title} » ne sera plus visible dans l'Academy.`} />
    </>
  )
}
