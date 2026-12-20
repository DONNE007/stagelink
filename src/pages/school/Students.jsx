import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Users, Briefcase, Search as SearchIcon, Download, BadgeCheck } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { loadSchoolData, placedIds } from '../../lib/school'
import { Card, Stat, Avatar, Badge, Spinner, Empty, PageHeader, Select, Button, Pagination, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { LEVELS } from '../../lib/utils'

const PER = 10
export function downloadCsv(name, rows) {
  const csv = rows.map((r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  a.download = name; a.click()
}

export default function SchoolStudents() {
  const { profile } = useAuth()
  const toast = useToast()
  const [sp] = useSearchParams()
  const [d, setD] = useState(null)
  const [q, setQ] = useState('')
  const [st, setSt] = useState(sp.get('filtre') === 'attente' ? 'attente' : '')
  const [lvl, setLvl] = useState('')
  const [page, setPage] = useState(1)
  const load = () => loadSchoolData(profile.id).then(setD)
  useEffect(() => { load() }, []) // eslint-disable-line
  const rows = useMemo(() => {
    if (!d) return []
    const placed = placedIds(d.convs)
    return d.students.map((s) => {
      const conv = d.convs.find((c) => c.student_id === s.id && c.status === 'signee')
      return { ...s, placed: placed.has(s.id), company: conv?.company?.name }
    }).filter((s) => (!q || s.profile.full_name.toLowerCase().includes(q.toLowerCase())) && (!lvl || s.niveau === lvl) &&
      (!st || (st === 'stage' ? s.placed : st === 'recherche' ? !s.placed : !s.school_verified)))
  }, [d, q, st, lvl])
  if (!d) return <Spinner />
  const placed = placedIds(d.convs)
  const verify = async (s, ok) => {
    const { error } = await supabase.rpc('school_verify_student', { p_student: s.id, p_ok: ok })
    if (error) return toast(error.message, 'error')
    toast(ok ? `Statut de ${s.profile.full_name} certifié` : 'Certification retirée'); load()
  }
  const exportCsv = () => downloadCsv('etudiants.csv', [['Nom', 'Email', 'Filière', 'Niveau', 'Statut', 'Entreprise', 'Vérifié'], ...rows.map((s) => [s.profile.full_name, s.profile.email, s.filiere, s.niveau, s.placed ? 'En stage' : 'En recherche', s.company || '', s.school_verified ? 'Oui' : 'Non'])])

  return (
    <>
      <PageHeader title="Étudiants" subtitle="Gérez et suivez vos étudiants" actions={<><BellButton /><Button icon={Download} onClick={exportCsv}>Exporter</Button></>} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <Stat icon={Users} label="Total étudiants" value={d.students.length} />
        <Stat icon={Briefcase} label="En stage" value={placed.size} tone="#2563EB" />
        <Stat icon={SearchIcon} label="En recherche" value={d.students.length - placed.size} tone="#D97706" />
      </div>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><SearchIcon className="w-4 h-4 text-ink-400 absolute left-4 top-1/2 -translate-y-1/2" /><input className="input pl-11" placeholder="Rechercher un étudiant…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></div>
        <Select className="md:w-48" value={st} onChange={(e) => { setSt(e.target.value); setPage(1) }} placeholder="Tous" options={[{ value: 'stage', label: 'En stage' }, { value: 'recherche', label: 'En recherche' }, { value: 'attente', label: 'À vérifier' }]} />
        <Select className="md:w-48" value={lvl} onChange={(e) => { setLvl(e.target.value); setPage(1) }} placeholder="Tous niveaux" options={LEVELS} />
      </div>
      <Card className="overflow-hidden">
        {!rows.length ? <Empty icon={Users} title="Aucun étudiant" text="Les étudiants qui choisissent votre établissement à l'inscription apparaissent ici." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Étudiant</th><th className="px-3">Filière</th><th className="px-3">Niveau</th><th className="px-3">Statut</th><th className="px-3">Entreprise</th><th className="px-6 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.slice((page - 1) * PER, page * PER).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3"><div className="flex items-center gap-3"><Avatar name={s.profile.full_name} size={34} /><div><div className="font-semibold flex items-center gap-1.5">{s.profile.full_name}{s.school_verified && <BadgeCheck className="w-4 h-4 text-brand" />}</div><div className="text-xs text-ink-500">{s.profile.email}</div></div></div></td>
                    <td className="px-3 text-ink-600">{s.filiere || '—'}</td><td className="px-3 text-ink-600">{s.niveau || '—'}</td>
                    <td className="px-3">{s.placed ? <Badge tone="green">En stage</Badge> : <Badge tone="amber">En recherche</Badge>}</td>
                    <td className="px-3 text-ink-600">{s.company || '—'}</td>
                    <td className="px-6"><div className="flex justify-end gap-2">
                      {!s.school_verified && <Button size="sm" onClick={() => verify(s, true)}>Certifier</Button>}
                      <Link to={`/ecole/etudiants/${s.id}`} className="h-9 px-3 rounded-xl border border-line text-[13px] font-semibold flex items-center">Voir</Link>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="flex justify-between items-center mt-4"><span className="text-sm text-ink-500">Affichage de {rows.length ? (page - 1) * PER + 1 : 0} à {Math.min(page * PER, rows.length)} sur {rows.length}</span><Pagination page={page} pages={Math.ceil(rows.length / PER)} onChange={setPage} /></div>
    </>
  )
}
