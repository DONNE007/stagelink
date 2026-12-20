import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search as SearchIcon, Building2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { loadSchoolData } from '../../lib/school'
import { Card, Logo, Badge, Spinner, Empty, PageHeader, Select } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { SECTORS } from '../../lib/utils'

export default function SchoolCompanies() {
  const { profile } = useAuth()
  const [d, setD] = useState(null)
  const [companies, setCompanies] = useState([])
  const [offers, setOffers] = useState([])
  const [q, setQ] = useState('')
  const [sector, setSector] = useState('')
  useEffect(() => {
    loadSchoolData(profile.id).then(setD)
    supabase.from('companies').select('*, profile:profiles(city,status)').then(({ data }) => setCompanies(data || []))
    supabase.from('offers').select('id,company_id').eq('status', 'active').then(({ data }) => setOffers(data || []))
  }, [profile.id])
  const list = useMemo(() => {
    if (!d) return []
    return companies.map((c) => ({ ...c, interns: new Set(d.convs.filter((x) => x.company_id === c.id && x.status === 'signee').map((x) => x.student_id)).size, apps: d.apps.filter((a) => a.offer?.company?.id === c.id).length, open: offers.filter((o) => o.company_id === c.id).length }))
      .filter((c) => (!q || c.name.toLowerCase().includes(q.toLowerCase())) && (!sector || c.sector === sector))
      .sort((a, b) => b.interns - a.interns || b.apps - a.apps || b.open - a.open)
  }, [d, companies, offers, q, sector])
  if (!d) return <Spinner />
  return (
    <>
      <PageHeader title="Entreprises partenaires" subtitle="Les entreprises qui accueillent ou recrutent vos étudiants" actions={<BellButton />} />
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher une entreprise…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="md:w-56" value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Tous les secteurs" options={SECTORS} />
      </div>
      {!list.length ? <Card><Empty icon={Building2} title="Aucune entreprise" /></Card> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((c) => (
            <Card key={c.id} className="p-5 flex flex-col">
              <div className="flex justify-between items-start"><Logo name={c.name} />{c.interns > 0 ? <Badge tone="green">Partenaire</Badge> : c.profile?.status === 'verifie' ? <Badge tone="brand">Vérifiée</Badge> : null}</div>
              <div className="font-bold text-lg mt-4">{c.name}</div>
              <div className="text-sm text-ink-500">{c.sector || '—'} · {c.profile?.city || '—'}</div>
              <div className="grid grid-cols-2 gap-3 border-t border-line mt-4 pt-4">
                <div><div className="text-2xl font-bold text-brand">{c.interns}</div><div className="text-xs text-ink-500">stagiaires accueillis</div></div>
                <div><div className="text-2xl font-bold text-blue-600">{c.open}</div><div className="text-xs text-ink-500">offres actives</div></div>
              </div>
              <Link to={`/ecole/entreprises/${c.id}`} className="text-sm font-semibold text-brand mt-4 self-end">Voir le profil →</Link>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
