import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, LogOut } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { Card, CardHeader, Field, Input, Button, Toggle, PageHeader, StatusBadge, Tabs, useToast } from '../../components/ui'
import { BellButton } from '../../components/Layouts'
import { ACCOUNT_STATUS, ROLE_LABEL, fmtDate } from '../../lib/utils'

export default function Settings() {
  const { profile, user, signOut, refresh } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [tab, setTab] = useState('securite')
  const [pw, setPw] = useState({ a: '', b: '' })
  const [saving, setSaving] = useState(false)
  const [prefs, setPrefs] = useState({ notif_email: profile.notif_email, notif_messages: profile.notif_messages, notif_statut: profile.notif_statut })

  const changePw = async () => {
    if (pw.a.length < 6) return toast('Le mot de passe doit contenir au moins 6 caractères.', 'error')
    if (pw.a !== pw.b) return toast('Les deux mots de passe ne correspondent pas.', 'error')
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password: pw.a })
    setSaving(false)
    if (error) return toast(error.message, 'error')
    setPw({ a: '', b: '' }); toast('Mot de passe mis à jour')
  }
  const savePrefs = async () => {
    const { error } = await supabase.from('profiles').update(prefs).eq('id', profile.id)
    if (error) return toast("L'enregistrement a échoué.", 'error')
    await refresh(); toast('Préférences enregistrées')
  }
  const out = async () => { await signOut(); nav('/connexion') }

  const security = (
    <Card className="p-6">
      <CardHeader title="Changer de mot de passe" subtitle="Mettez à jour votre mot de passe régulièrement." />
      <div className="space-y-4 max-w-md">
        <Field label="Nouveau mot de passe"><Input icon={Lock} type="password" placeholder="Au moins 6 caractères" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} /></Field>
        <Field label="Confirmer le nouveau mot de passe"><Input icon={Lock} type="password" placeholder="Répétez le mot de passe" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} /></Field>
        <Button loading={saving} onClick={changePw}>Mettre à jour le mot de passe</Button>
      </div>
    </Card>
  )
  const notifs = (
    <Card className="p-6">
      <CardHeader title="Préférences de notifications" subtitle="Choisissez ce qui vous est signalé." />
      {[['notif_email', 'Alertes email', "Un email dès qu'une action importante vous concerne."], ['notif_messages', 'Messages directs', "Être averti d'un nouveau message dans la messagerie."], ['notif_statut', 'Mises à jour de statut', 'Changements de statut, validations et rappels.']].map(([k, t, d]) => (
        <div key={k} className="flex items-center justify-between py-4 border-b border-line last:border-0">
          <div><div className="font-semibold text-sm">{t}</div><div className="text-xs text-ink-500">{d}</div></div>
          <Toggle checked={prefs[k]} onChange={(v) => setPrefs({ ...prefs, [k]: v })} />
        </div>
      ))}
      <Button className="mt-5" onClick={savePrefs}>Enregistrer les préférences</Button>
    </Card>
  )
  const account = (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="p-6">
        <CardHeader title="Informations du compte" subtitle="Votre identifiant et votre session actuelle." />
        {[['Adresse email', user.email], ['Rôle assigné', ROLE_LABEL[profile.role]], ['Statut', <StatusBadge key="s" map={ACCOUNT_STATUS} value={profile.status} />], ['Membre depuis', fmtDate(profile.created_at)]].map(([l, v]) => <div key={l} className="flex justify-between py-3 text-sm border-b border-line last:border-0"><span className="text-ink-500">{l}</span><b>{v}</b></div>)}
      </Card>
      <Card className="p-6 border-red-200">
        <div className="text-lg font-bold text-red-600">Zone sensible</div>
        <p className="text-sm text-ink-500 mt-1 mb-5">Vous pouvez vous déconnecter de votre session sur cet appareil en toute sécurité. Pour supprimer votre compte, écrivez à contact@stagelink.bj.</p>
        <Button variant="danger" icon={LogOut} onClick={out}>Se déconnecter</Button>
      </Card>
    </div>
  )
  return (
    <>
      <PageHeader title="Paramètres" subtitle="Gérez la sécurité, les notifications et votre compte" actions={<BellButton />} />
      <div className="mb-5"><Tabs value={tab} onChange={setTab} tabs={[{ value: 'securite', label: 'Sécurité' }, { value: 'notifications', label: 'Notifications' }, { value: 'compte', label: 'Compte' }]} /></div>
      {tab === 'securite' ? <div className="grid lg:grid-cols-2 gap-6">{security}{notifs}</div> : tab === 'notifications' ? notifs : account}
      {tab === 'securite' && <div className="mt-6">{account}</div>}
    </>
  )
}
