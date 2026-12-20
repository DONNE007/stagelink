import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, BookOpen, Video, Download, Users, Clock, ArrowRight, MessageSquare, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Tabs, Spinner, Empty, PageHeader } from '../../components/ui'
import { cx } from '../../lib/utils'

const TYPES = [
  { value: 'all', label: 'Tout' }, { value: 'article', label: 'Articles' }, { value: 'video', label: 'Vidéos' },
  { value: 'ebook', label: 'E-books' }, { value: 'webinaire', label: 'Webinaires' },
]
const ICON = { article: BookOpen, video: Video, ebook: Download, webinaire: Users }
const TINT = ['#0B6E5B', '#2563EB', '#D97706', '#7C3AED', '#16A34A', '#DC2626']

export default function Academy({ inApp }) {
  const [items, setItems] = useState(null)
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  useEffect(() => { supabase.from('resources').select('*').order('created_at', { ascending: false }).then(({ data }) => setItems(data || [])) }, [])
  const list = useMemo(() => (items || []).filter((r) => (type === 'all' || r.type === type) && (!q || (r.title + ' ' + (r.description || '') + ' ' + (r.category || '')).toLowerCase().includes(q.toLowerCase()))), [items, q, type])

  const grid = (
    <>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[['article', 'Articles', 'Guides écrits sur la préparation', '#0B6E5B'], ['video', 'Vidéos', 'Personal branding en vidéo', '#DC2626'], ['ebook', 'E-books', 'Guides complets à télécharger', '#2563EB'], ['webinaire', 'Webinaires', 'Sessions live avec des DRH', '#D97706']].map(([k, t, d, c]) => {
          const I = ICON[k]
          return (
            <button key={k} onClick={() => setType(k)} className={cx('card p-5 flex items-center gap-4 text-left hover:border-brand transition', type === k && 'border-brand ring-2 ring-brand/10')}>
              <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: c + '18', color: c }}><I className="w-5 h-5" /></span>
              <div><div className="font-bold">{t}</div><div className="text-xs text-ink-500">{d}</div></div>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold">{type === 'all' ? 'Toutes les ressources' : TYPES.find((t) => t.value === type).label}</h2>
        <Tabs tabs={TYPES} value={type} onChange={setType} />
      </div>
      {!items ? <Spinner /> : !list.length ? <div className="card"><Empty title="Aucune ressource" text="Essayez une autre recherche ou une autre catégorie." /></div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((r, i) => {
            const I = ICON[r.type] || BookOpen
            const c = TINT[i % TINT.length]
            const Wrap = r.url ? 'a' : 'div'
            return (
              <Wrap key={r.id} {...(r.url ? { href: r.url, target: '_blank', rel: 'noreferrer' } : {})} className="card overflow-hidden flex flex-col hover:shadow-lg transition group">
                <div className="h-36 flex items-center justify-center" style={{ background: c + '18', color: c }}><I className="w-10 h-10" /></div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="self-start text-[11px] font-bold px-2.5 py-0.5 rounded-full" style={{ background: c + '18', color: c }}>{r.category || 'Ressource'}</span>
                  <h3 className="font-bold text-[16px] mt-3 leading-snug">{r.title}</h3>
                  {r.description && <p className="text-sm text-ink-500 mt-1.5 line-clamp-2">{r.description}</p>}
                  <div className="flex items-center justify-between mt-auto pt-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{r.type === 'webinaire' ? `${r.minutes} min de live` : `${r.minutes} min`} · {r.level}</span>
                    <span className="text-brand font-semibold flex items-center gap-1">{r.url ? <>Ouvrir <ExternalLink className="w-3.5 h-3.5" /></> : 'Bientôt'}</span>
                  </div>
                </div>
              </Wrap>
            )
          })}
        </div>
      )}
      <div className="card p-6 mt-10 flex flex-col md:flex-row md:items-center gap-5">
        <span className="w-12 h-12 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><MessageSquare className="w-5 h-5" /></span>
        <div className="flex-1"><div className="font-bold text-lg">Besoin d'aide immédiate ?</div><div className="text-sm text-ink-500">Notre équipe répond à vos questions sur les stages et les conventions.</div></div>
        <Link to="/contact" className="h-11 px-5 rounded-xl bg-brand text-white font-semibold text-sm flex items-center gap-2">Nous écrire <ArrowRight className="w-4 h-4" /></Link>
      </div>
    </>
  )

  if (inApp) return (<><PageHeader title="Academy" subtitle="Ressources pour réussir votre stage et votre carrière" actions={<div className="w-72"><SearchBox q={q} setQ={setQ} /></div>} />{grid}</>)

  return (
    <div>
      <section className="bg-brand relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10" />
        <div className="absolute -left-20 -bottom-28 w-72 h-72 rounded-full bg-sun/20" />
        <div className="relative max-w-3xl mx-auto px-5 py-16 text-center">
          <div className="text-xs font-bold text-sun tracking-widest">STAGELINK ACADEMY</div>
          <h1 className="text-[34px] md:text-[44px] font-bold text-white mt-3">Devenez votre meilleure version</h1>
          <p className="text-white/80 mt-2">Accès gratuit à nos ressources pour réussir votre stage et votre carrière</p>
          <div className="max-w-xl mx-auto mt-8"><SearchBox q={q} setQ={setQ} /></div>
        </div>
      </section>
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12">{grid}</div>
    </div>
  )
}

const SearchBox = ({ q, setQ }) => (
  <div className="relative">
    <Search className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" />
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un article, vidéo, guide…" className="input pl-11 h-12" />
  </div>
)
