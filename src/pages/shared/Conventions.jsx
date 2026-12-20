import { useEffect, useState } from 'react'
import { PenLine, Stamp, Clock, CheckCircle2, Download, FileCheck2, Pencil } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { CONV_SELECT, conventionPdf, normConv } from '../../lib/pdf'
import { Card, Avatar, StatusBadge, Stat, Tabs, Spinner, Empty, PageHeader, Button, Confirm, Modal, Field, Input, CardHeader, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { CONV_STATUS, fmtDate, money, cx } from '../../lib/utils'

export function Circuit({ c }) {
  const steps = [c.signed_company_at, c.visa_school_at, c.signed_student_at]
  const cur = steps.findIndex((x) => !x)
  return (
    <div className="flex items-center w-28">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center flex-1 last:flex-none">
          <span className={cx('w-4 h-4 rounded-full shrink-0 flex items-center justify-center', s ? 'bg-emerald-500' : i === cur ? 'bg-amber-500' : 'border-2 border-slate-300 bg-white')}>{s && <CheckCircle2 className="w-3 h-3 text-white" />}</span>
          {i < 2 && <span className={cx('h-0.5 flex-1', s ? 'bg-emerald-500' : 'bg-slate-200')} />}
        </div>
      ))}
    </div>
  )
}

export default function Conventions() {
  const { profile } = useAuth()
  const toast = useToast()
  const isCompany = profile.role === 'entreprise'
  const isStudent = profile.role === 'etudiant'
  const signs = isCompany || isStudent
  const myStep = isCompany ? 'a_signer' : isStudent ? 'attente_etudiant' : 'attente_ecole'
  const actLabel = signs ? 'Signer' : 'Viser'
  const todoLabel = signs ? 'À signer' : 'À viser'
  const waitLabel = isCompany ? 'En attente école / étudiant' : isStudent ? 'En attente entreprise / école' : 'En attente entreprise / étudiant'
  const [list, setList] = useState(null)
  const [tab, setTab] = useState('all')
  const [act, setAct] = useState(null)
  const [edit, setEdit] = useState(null)
  const [sel, setSel] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = async () => {
    const { data } = await supabase.from('conventions').select(CONV_SELECT).order('created_at', { ascending: false })
    setList((data || []).map(normConv))
  }
  useEffect(() => { load() }, [])
  if (!list) return <Spinner />
  const count = (s) => list.filter((c) => s.includes(c.status)).length
  const tabs = [
    { value: 'all', label: 'Toutes', count: list.length },
    { value: myStep, label: todoLabel, count: count([myStep]) },
    { value: 'wait', label: 'En cours', count: list.filter((c) => !['signee', 'refusee', myStep].includes(c.status)).length },
    { value: 'signee', label: 'Signées', count: count(['signee']) },
  ]
  const shown = list.filter((c) => tab === 'all' || (tab === 'wait' ? !['signee', 'refusee', myStep].includes(c.status) : c.status === tab))
  const cur = shown.find((c) => c.id === sel) || shown[0]

  const doSign = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('sign_convention', { p_id: act.id })
    setBusy(false); setAct(null)
    if (error) return toast(error.message, 'error')
    toast(isCompany ? "Convention signée. L'école a été prévenue." : isStudent ? 'Convention signée ! Votre stage est confirmé.' : "Convention visée. L'étudiant peut maintenant signer."); load()
  }
  const saveDetails = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('update_convention_details', { p_id: edit.id, p_company_tutor: edit.company_tutor || null, p_academic_tutor: edit.academic_tutor || null, p_place: edit.place || null, p_start: edit.start_date || null, p_end: edit.end_date || null, p_stipend: edit.stipend ? +edit.stipend : 0 })
    setBusy(false)
    if (error) return toast(error.message, 'error')
    setEdit(null); toast('Convention mise à jour'); load()
  }
  const canEdit = (c) => (isStudent ? false : isCompany ? c.status === 'a_signer' : ['a_signer', 'attente_ecole'].includes(c.status))

  return (
    <>
      <PageHeader title="Conventions de stage" subtitle="Circuit de signature : Entreprise → École → Étudiant" actions={<BellButton />} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <Stat icon={signs ? PenLine : Stamp} label={todoLabel} value={count([myStep])} tone="#D97706" />
        <Stat icon={Clock} label={waitLabel} value={list.filter((c) => !['signee', 'refusee', myStep].includes(c.status)).length} tone="#2563EB" />
        <Stat icon={CheckCircle2} label="Signées" value={count(['signee'])} tone="#16A34A" />
      </div>
      <div className="mb-5"><Tabs tabs={tabs} value={tab} onChange={setTab} /></div>
      <Card className="overflow-hidden mb-6">
        {!shown.length ? <Empty icon={FileCheck2} title="Aucune convention" text={isCompany ? 'Une convention est créée automatiquement quand vous acceptez une candidature.' : isStudent ? "Votre convention apparaîtra ici dès qu'une entreprise acceptera votre candidature." : "Les conventions de vos étudiants apparaîtront ici après signature de l'entreprise."} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-[11px] font-bold text-ink-500 uppercase tracking-wide text-left"><th className="px-6 py-3">Stagiaire</th><th className="px-3">{isCompany ? 'Offre' : 'Entreprise · Poste'}</th><th className="px-3">Circuit entr. → école → étud.</th><th className="px-3">Statut</th><th className="px-6 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-line">
                {shown.map((c) => (
                  <tr key={c.id} onClick={() => setSel(c.id)} className={cx('cursor-pointer', cur?.id === c.id ? 'bg-brand-50/50' : 'hover:bg-slate-50')}>
                    <td className="px-6 py-3.5"><div className="flex items-center gap-3"><Avatar name={c.student?.full_name} size={34} /><div><div className="font-semibold">{c.student?.full_name}</div><div className="text-xs text-ink-500">{c.school?.name || '—'}</div></div></div></td>
                    <td className="px-3 text-ink-600">{isCompany ? c.offer?.title : `${c.company?.name} · ${c.offer?.title}`}</td>
                    <td className="px-3"><Circuit c={c} /></td>
                    <td className="px-3"><StatusBadge map={CONV_STATUS} value={c.status} /></td>
                    <td className="px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      {c.status === myStep ? <Button size="sm" icon={signs ? PenLine : Stamp} onClick={() => setAct(c)}>{actLabel}</Button>
                        : <button onClick={() => conventionPdf(c)} className="text-brand font-semibold text-[13px]">{c.status === 'signee' ? 'Télécharger' : 'Aperçu PDF'}</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {cur && (
        <Card className="p-6">
          <CardHeader title={`Aperçu — Convention de ${cur.student?.full_name}`} subtitle="Générée automatiquement à l'acceptation du stagiaire"
            action={<div className="flex gap-2">{canEdit(cur) && <Button size="sm" variant="outline" icon={Pencil} onClick={() => setEdit({ ...cur })}>Compléter</Button>}<Button size="sm" variant="outline" icon={Download} onClick={() => conventionPdf(cur)}>Ouvrir le PDF</Button></div>} />
          <div className="grid sm:grid-cols-3 gap-5 text-sm">
            {[['Entreprise', `${cur.company?.name}${cur.signed_company_at ? ' · signée le ' + fmtDate(cur.signed_company_at) : ''}`], ['Tuteur entreprise', cur.company_tutor || 'À compléter'], ['Tuteur académique', cur.academic_tutor || 'À compléter'], ['Période', `${fmtDate(cur.start_date)} → ${fmtDate(cur.end_date)}`], ['Indemnité', cur.stipend ? `${money(cur.stipend)} / mois` : 'Non rémunéré'], ['Lieu', cur.place || '—']].map(([l, v]) => (
              <div key={l}><div className="text-xs text-ink-500">{l}</div><div className={cx('font-semibold', v === 'À compléter' && 'text-amber-600')}>{v}</div></div>
            ))}
          </div>
        </Card>
      )}
      <Confirm open={!!act} onClose={() => setAct(null)} onConfirm={doSign} loading={busy} icon={signs ? PenLine : Stamp} confirmLabel={actLabel}
        title={signs ? 'Signer la convention' : 'Viser la convention'}
        text={isStudent ? `Vous allez signer électroniquement votre convention de stage chez ${act?.company?.name} (${act?.offer?.title}). Cette action est définitive.` : isCompany ? `Vous allez signer électroniquement la convention de stage de ${act?.student?.full_name} (${act?.offer?.title}). Cette action est définitive.` : `Vous allez apposer le visa de l'établissement sur la convention de stage de ${act?.student?.full_name} chez ${act?.company?.name}.`} />
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Compléter la convention" icon={Pencil}
        footer={<><Button variant="outline" onClick={() => setEdit(null)}>Annuler</Button><Button loading={busy} onClick={saveDetails}>Enregistrer</Button></>}>
        {edit && (isCompany ? (
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tuteur entreprise" className="col-span-2"><Input value={edit.company_tutor || ''} onChange={(e) => setEdit({ ...edit, company_tutor: e.target.value })} placeholder="Ex : M. Koffi Adjaho" /></Field>
            <Field label="Début"><Input type="date" value={edit.start_date || ''} onChange={(e) => setEdit({ ...edit, start_date: e.target.value })} /></Field>
            <Field label="Fin"><Input type="date" value={edit.end_date || ''} onChange={(e) => setEdit({ ...edit, end_date: e.target.value })} /></Field>
            <Field label="Indemnité mensuelle (FCFA)"><Input type="number" value={edit.stipend || ''} onChange={(e) => setEdit({ ...edit, stipend: e.target.value })} /></Field>
            <Field label="Lieu"><Input value={edit.place || ''} onChange={(e) => setEdit({ ...edit, place: e.target.value })} /></Field>
          </div>
        ) : (
          <Field label="Tuteur académique"><Input value={edit.academic_tutor || ''} onChange={(e) => setEdit({ ...edit, academic_tutor: e.target.value })} placeholder="Ex : Dr. Sènami Houessou" /></Field>
        ))}
      </Modal>
    </>
  )
}
