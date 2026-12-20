import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Calendar, BookmarkCheck, Bookmark } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, Logo, Badge, Spinner, Empty, PageHeader, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { MODES } from '../../lib/utils'

export default function Favorites() {
  const { profile } = useAuth()
  const toast = useToast()
  const [list, setList] = useState(null)
  const load = () => supabase.from('favorites').select('created_at, offer:offers(id,title,city,mode,duration_months,status,company:companies(name))').eq('student_id', profile.id).order('created_at', { ascending: false }).then(({ data }) => setList((data || []).filter((x) => x.offer)))
  useEffect(() => { load() }, []) // eslint-disable-line
  const remove = async (id) => { await supabase.from('favorites').delete().eq('student_id', profile.id).eq('offer_id', id); toast('Retiré des favoris'); load() }
  return (
    <>
      <PageHeader title="Stages favoris" subtitle="Retrouvez les offres que vous avez sauvegardées." actions={<BellButton />} />
      {!list ? <Spinner /> : !list.length ? <Card><Empty icon={Bookmark} title="Aucun favori" text="Cliquez sur l'icône signet d'une offre pour la retrouver ici." action={<Link to="/etudiant/recherche" className="link text-sm">Rechercher des stages</Link>} /></Card> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map(({ offer: o }) => (
            <Card key={o.id} className="p-5 flex flex-col">
              <div className="flex justify-between"><Logo name={o.company?.name} /><button onClick={() => remove(o.id)} className="text-brand" title="Retirer"><BookmarkCheck className="w-5 h-5 fill-brand-50" /></button></div>
              <div className="font-bold mt-4">{o.title}</div>
              <div className="text-sm text-ink-500">{o.company?.name}</div>
              <div className="flex gap-4 text-xs text-ink-500 mt-3"><span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{o.city}</span><span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{o.duration_months} mois</span></div>
              <div className="flex gap-1.5 mt-3"><Badge tone="brand">{MODES[o.mode]}</Badge>{o.status !== 'active' && <Badge tone="gray">Clôturée</Badge>}</div>
              <Link to={`/etudiant/offres/${o.id}`} className="mt-5 h-10 rounded-xl bg-brand text-white text-sm font-semibold flex items-center justify-center">Voir l'offre</Link>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
