import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search as SearchIcon, MapPin, Calendar, Clock, Bookmark, BookmarkCheck, Filter, SearchX } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { fetchOffers } from '../../lib/data'
import { Card, Logo, Badge, Select, Toggle, Spinner, Empty, PageHeader, Pagination, Progress, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CITIES, DOMAINS, LEVELS, MODES, ago, computeMatch, cx, scoreTone } from '../../lib/utils'

const PER = 8

export default function Search() {
  const { profile, extra } = useAuth()
  const toast = useToast()
  const [offers, setOffers] = useState(null)
  const [favs, setFavs] = useState(new Set())
  const [f, setF] = useState({ q: '', domain: '', city: '', modes: [], dur: '', niveau: '', min: 0, paid: false, sort: 'match' })
  const [page, setPage] = useState(1)
  useEffect(() => {
    fetchOffers().then(setOffers)
    supabase.from('favorites').select('offer_id').eq('student_id', profile.id).then(({ data }) => setFavs(new Set((data || []).map((x) => x.offer_id))))
  }, [profile.id])
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setPage(1) }

  const list = useMemo(() => {
    if (!offers) return []
    const me = { ...extra, city: profile.city }
    let l = offers.map((o) => ({ ...o, m: computeMatch(me, o) }))
    const q = f.q.toLowerCase()
    l = l.filter((o) =>
      (!q || `${o.title} ${o.company?.name} ${(o.skills || []).join(' ')}`.toLowerCase().includes(q)) &&
      (!f.domain || o.domain === f.domain) && (!f.city || o.city === f.city) &&
      (!f.modes.length || f.modes.includes(o.mode)) &&
      (!f.dur || (f.dur === '1-2' ? o.duration_months <= 2 : f.dur === '3-6' ? o.duration_months >= 3 && o.duration_months <= 6 : o.duration_months > 6)) &&
      (!f.niveau || o.niveau === f.niveau) && o.m.total >= f.min && (!f.paid || o.paid))
    l.sort((a, b) => (f.sort === 'match' ? b.m.total - a.m.total : new Date(b.created_at) - new Date(a.created_at)))
    return l
  }, [offers, f, extra, profile.city])

  const toggleFav = async (id) => {
    const n = new Set(favs)
    if (n.has(id)) { n.delete(id); await supabase.from('favorites').delete().eq('student_id', profile.id).eq('offer_id', id); toast('Retiré des favoris') }
    else { n.add(id); await supabase.from('favorites').insert({ student_id: profile.id, offer_id: id }); toast('Ajouté aux favoris') }
    setFavs(n)
  }
  const reset = () => { setF({ q: '', domain: '', city: '', modes: [], dur: '', niveau: '', min: 0, paid: false, sort: f.sort }); setPage(1) }

  return (
    <>
      <PageHeader title="Rechercher des stages" subtitle={offers ? `Trouvez le stage idéal parmi ${offers.length} offres disponibles.` : ' '} actions={<BellButton />} />
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher par titre, entreprise ou compétence…" value={f.q} onChange={(e) => set('q', e.target.value)} /></div>
        <Select className="md:w-52" value={f.domain} onChange={(e) => set('domain', e.target.value)} placeholder="Tous les domaines" options={DOMAINS} />
        <Select className="md:w-48" value={f.city} onChange={(e) => set('city', e.target.value)} placeholder="Toutes les villes" options={CITIES} />
      </div>
      <div className="grid lg:grid-cols-[250px_1fr] gap-6">
        <Card className="p-5 h-fit lg:sticky lg:top-6">
          <div className="flex items-center justify-between mb-4"><div className="font-bold flex items-center gap-2"><Filter className="w-4 h-4" />Filtres</div><button onClick={reset} className="text-xs font-semibold text-brand">Réinitialiser</button></div>
          <div className="text-sm font-semibold mb-2">Modalité</div>
          {Object.entries(MODES).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2.5 text-sm text-ink-600 py-1">
              <input type="checkbox" className="w-4 h-4 accent-[#0B6E5B]" checked={f.modes.includes(k)} onChange={(e) => set('modes', e.target.checked ? [...f.modes, k] : f.modes.filter((x) => x !== k))} />{l}
            </label>
          ))}
          <div className="text-sm font-semibold mt-5 mb-2">Durée</div>
          <div className="flex flex-wrap gap-2">
            {[['1-2', '1–2 mois'], ['3-6', '3–6 mois'], ['6+', '6+']].map(([k, l]) => (
              <button key={k} onClick={() => set('dur', f.dur === k ? '' : k)} className={cx('h-8 px-3 rounded-full text-xs font-semibold border', f.dur === k ? 'bg-brand text-white border-brand' : 'border-line')}>{l}</button>
            ))}
          </div>
          <div className="text-sm font-semibold mt-5 mb-2">Niveau d'études</div>
          <Select className="h-10" value={f.niveau} onChange={(e) => set('niveau', e.target.value)} placeholder="Tous" options={LEVELS} />
          <div className="text-sm font-semibold mt-5 mb-2">Compatibilité minimale</div>
          <input type="range" min="0" max="90" step="10" value={f.min} onChange={(e) => set('min', +e.target.value)} className="w-full accent-[#0B6E5B]" />
          <div className="flex justify-between text-xs text-ink-500"><span>0 %</span><b className="text-brand">{f.min} %+</b></div>
          <div className="flex items-center justify-between mt-5 text-sm"><span className="font-semibold">Rémunéré uniquement</span><Toggle checked={f.paid} onChange={(v) => set('paid', v)} /></div>
        </Card>
        <div>
          <div className="flex items-center justify-between mb-4 text-sm">
            <span className="text-ink-500"><b className="text-ink">{list.length} résultats</b> · triés par {f.sort === 'match' ? 'compatibilité' : 'date'}</span>
            <select className="bg-transparent font-semibold outline-none" value={f.sort} onChange={(e) => set('sort', e.target.value)}><option value="match">Trier : Compatibilité</option><option value="recent">Trier : Plus récentes</option></select>
          </div>
          {!offers ? <Spinner /> : !list.length ? <Card><Empty icon={SearchX} title="Aucune offre ne correspond" text="Élargissez vos filtres pour voir plus d'offres." /></Card> : (
            <div className="space-y-4">
              {list.slice((page - 1) * PER, page * PER).map((o) => (
                <Card key={o.id} className="p-5 flex flex-col md:flex-row gap-5">
                  <Logo name={o.company?.name} size={48} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap"><Link to={`/etudiant/offres/${o.id}`} className="font-bold text-[17px] hover:text-brand">{o.title}</Link>{o.m.total >= 85 && <Badge tone="green">Recommandé</Badge>}</div>
                    <div className="text-sm text-ink-500">{o.company?.name}</div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500 mt-3">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{o.city}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{o.duration_months} mois</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Publié {ago(o.created_at)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">{(o.skills || []).slice(0, 5).map((s) => <span key={s} className="px-2 py-0.5 rounded-md border border-line text-xs text-ink-600">{s}</span>)}</div>
                    <div className="flex gap-1.5 mt-3"><Badge tone="brand">{MODES[o.mode]}</Badge>{o.paid && <Badge tone="amber">Rémunéré</Badge>}</div>
                  </div>
                  <div className="md:w-[200px] shrink-0 flex flex-col gap-3">
                    <div className="flex justify-end"><button onClick={() => toggleFav(o.id)} className="text-brand">{favs.has(o.id) ? <BookmarkCheck className="w-5 h-5 fill-brand-50" /> : <Bookmark className="w-5 h-5" />}</button></div>
                    <div className="rounded-xl p-3" style={{ background: scoreTone(o.m.total) + '12' }}>
                      <div className="flex justify-between items-center"><span className="text-xs font-semibold">Compatibilité</span><b className="text-xl" style={{ color: scoreTone(o.m.total) }}>{o.m.total}%</b></div>
                      <div className="my-2"><Progress value={o.m.total} color={scoreTone(o.m.total)} /></div>
                      <div className="text-[11px] text-ink-500">Compétences {o.m.skills}% · Niveau {o.m.level}%</div>
                      <Link to={`/etudiant/offres/${o.id}?postuler=1`} className="mt-2.5 h-9 rounded-lg bg-brand text-white text-xs font-semibold flex items-center justify-center">Postuler</Link>
                    </div>
                  </div>
                </Card>
              ))}
              <div className="flex justify-between items-center pt-2"><span className="text-sm text-ink-500">Affichage de {(page - 1) * PER + 1} à {Math.min(page * PER, list.length)} sur {list.length}</span><Pagination page={page} pages={Math.ceil(list.length / PER)} onChange={setPage} /></div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
