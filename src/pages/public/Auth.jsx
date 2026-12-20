import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { Mail, Lock, GraduationCap, Building2, Award, Info, Check, Phone, MapPin } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { BrandLogo } from '../../components/Layouts'
import { Button, Field, Input, Select, useToast } from '../../components/ui'
import { cx, ROLE_HOME, LEVELS, SECTORS, CITIES } from '../../lib/utils'

function Side({ title, accent, text, quote }) {
  return (
    <div className="hidden lg:flex w-[44%] max-w-[640px] bg-brand relative overflow-hidden flex-col p-14 text-white">
      <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/10" />
      <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-emerald-400/20" />
      <BrandLogo light className="relative" />
      <div className="relative my-auto">
        <h1 className="text-[44px] font-extrabold leading-[1.1]">{title}<br /><span className="text-sun">{accent}</span></h1>
        <p className="mt-5 text-white/80 text-[16px] max-w-md">{text}</p>
        {quote || (
          <ul className="mt-8 space-y-4">
            {['Inscription gratuite', "Comptes vérifiés par l'équipe", 'Données protégées (APDP Bénin)'].map((x) => (
              <li key={x} className="flex items-center gap-3 text-[15px]"><span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center"><Check className="w-3.5 h-3.5" /></span>{x}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function Login() {
  const { profile, loading: authLoading } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetMode, setResetMode] = useState(false)

  if (!authLoading && profile) return <Navigate to={ROLE_HOME[profile.role]} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    if (resetMode) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + import.meta.env.BASE_URL + 'parametres' })
      setLoading(false)
      if (error) return setError(error.message)
      toast('Un e-mail de réinitialisation vous a été envoyé.')
      return setResetMode(false)
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setLoading(false); return setError(error.message.includes('Invalid') ? 'E-mail ou mot de passe incorrect.' : error.message) }
    const { data: p } = await supabase.from('profiles').select('role,status').eq('id', data.user.id).single()
    setLoading(false)
    if (p?.status === 'suspendu') { await supabase.auth.signOut(); return setError('Ce compte est suspendu. Contactez contact@stagelink.bj.') }
    nav(ROLE_HOME[p?.role] || '/')
  }
  const google = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + import.meta.env.BASE_URL + 'mon-espace' } })
    if (error) setError("La connexion Google n'est pas encore activée. Utilisez votre e-mail.")
  }

  return (
    <div className="min-h-full flex">
      <Side title="Votre stage idéal" accent="commence ici." text="Rejoignez les étudiants, entreprises et écoles qui utilisent StageLink au Bénin."
        quote={<div className="mt-10 rounded-2xl bg-white/10 p-6 max-w-md"><p className="text-[15px]">« J'ai trouvé mon stage chez MTN en deux semaines, et la convention a été signée en ligne. »</p><div className="flex items-center gap-3 mt-4"><span className="w-10 h-10 rounded-full bg-sun text-ink font-bold flex items-center justify-center text-sm">AK</span><div><div className="font-semibold text-sm">Aïcha K.</div><div className="text-xs text-white/70">L3 Génie logiciel · IFRI</div></div></div></div>} />
      <div className="flex-1 flex items-center justify-center p-6 bg-page">
        <form onSubmit={submit} className="w-full max-w-[440px]">
          <div className="lg:hidden mb-8"><BrandLogo /></div>
          <h2 className="text-[32px] font-bold">{resetMode ? 'Mot de passe oublié' : 'Connexion'}</h2>
          <p className="text-ink-500 mt-1">{resetMode ? 'Recevez un lien pour choisir un nouveau mot de passe.' : 'Entrez vos identifiants pour accéder à votre compte.'}</p>
          {!resetMode && (
            <>
              <button type="button" onClick={google} className="mt-7 w-full h-12 rounded-xl bg-white border border-line flex items-center justify-center gap-3 font-semibold text-sm hover:bg-slate-50">
                <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
                Continuer avec Google
              </button>
              <div className="flex items-center gap-3 my-6 text-xs text-ink-400"><div className="flex-1 h-px bg-line" />ou<div className="flex-1 h-px bg-line" /></div>
            </>
          )}
          <div className="space-y-4 mt-6">
            <Field label="Email"><Input icon={Mail} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" /></Field>
            {!resetMode && (
              <Field label={<span className="flex justify-between">Mot de passe<button type="button" onClick={() => setResetMode(true)} className="text-xs text-brand font-semibold">Mot de passe oublié ?</button></span>}>
                <Input icon={Lock} type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </Field>
            )}
          </div>
          {error && <div className="mt-4 text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</div>}
          <Button className="w-full mt-6" size="lg" loading={loading}>{resetMode ? 'Envoyer le lien' : 'Se connecter'}</Button>
          <p className="text-center text-sm text-ink-500 mt-5">
            {resetMode ? <button type="button" onClick={() => setResetMode(false)} className="link">Retour à la connexion</button> : <>Pas encore de compte ? <Link to="/inscription" className="link">S'inscrire</Link></>}
          </p>
        </form>
      </div>
    </div>
  )
}

const ROLES = [
  { key: 'etudiant', label: 'Étudiant', icon: GraduationCap, side: 'Trouvez un stage adapté à votre profil grâce au matching par compétences.' },
  { key: 'entreprise', label: 'Entreprise', icon: Building2, side: 'Publiez vos offres et recevez des candidatures classées par compatibilité.' },
  { key: 'ecole', label: 'École', icon: Award, side: 'Suivez le placement de vos étudiants et validez les conventions en ligne.' },
]

export function Register() {
  const params = useParams()
  const [role, setRole] = useState(ROLES.some((r) => r.key === params.role) ? params.role : 'etudiant')
  const [f, setF] = useState({})
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [accept, setAccept] = useState(false)
  const nav = useNavigate()
  const toast = useToast()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  useEffect(() => { supabase.from('schools').select('id,name,filieres').order('name').then(({ data }) => setSchools(data || [])) }, [])
  const school = schools.find((s) => s.id === f.school_id)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.password !== f.password2) return setError('Les deux mots de passe ne correspondent pas.')
    if ((f.password || '').length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères.')
    if (!accept) return setError("Vous devez accepter les conditions d'utilisation.")
    setLoading(true)
    const full_name = role === 'etudiant' ? `${(f.first || '').trim()} ${(f.last || '').trim()}`.trim() : (f.name || '').trim()
    const meta = { role, full_name, phone: f.phone || null, city: f.city || null }
    if (role === 'etudiant') Object.assign(meta, { school_id: f.school_id || '', filiere: f.filiere || '', niveau: f.niveau || '' })
    if (role === 'entreprise') Object.assign(meta, { sector: f.sector || '' })
    if (role === 'ecole') Object.assign(meta, { school_type: f.school_type || '', address: f.address || '' })
    const { data, error } = await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: meta, emailRedirectTo: window.location.origin + import.meta.env.BASE_URL + 'mon-espace' } })
    setLoading(false)
    if (error) return setError(error.message.includes('registered') ? 'Un compte existe déjà avec cet e-mail.' : error.message)
    if (!data.session) { toast('Compte créé ! Confirmez votre e-mail puis connectez-vous.'); return nav('/connexion') }
    toast('Bienvenue sur StageLink !')
    nav(ROLE_HOME[role])
  }

  const r = ROLES.find((x) => x.key === role)
  return (
    <div className="min-h-full flex">
      <Side title="Rejoignez" accent="StageLink." text={r.side} />
      <div className="flex-1 flex justify-center p-6 md:p-12 bg-page overflow-y-auto">
        <form onSubmit={submit} className="w-full max-w-[520px] my-auto">
          <div className="lg:hidden mb-8"><BrandLogo /></div>
          <h2 className="text-[32px] font-bold">Créer un compte</h2>
          <p className="text-ink-500 mt-1">Choisissez votre profil et commencez votre aventure</p>
          <div className="grid grid-cols-3 gap-3 mt-7">
            {ROLES.map(({ key, label, icon: I }) => (
              <button type="button" key={key} onClick={() => setRole(key)}
                className={cx('h-[84px] rounded-xl border-2 flex flex-col items-center justify-center gap-2 text-sm font-semibold transition', role === key ? 'border-brand bg-brand-50 text-brand' : 'border-line bg-white text-ink hover:border-slate-300')}>
                <I className="w-5 h-5" />{label}
              </button>
            ))}
          </div>
          <div className={cx('mt-5 rounded-xl px-4 py-3 text-[13px] flex gap-3', role === 'ecole' ? 'bg-amber-50 text-amber-700' : role === 'entreprise' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700')}>
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            {role === 'etudiant' && 'Choisissez votre école : elle pourra certifier votre statut d’étudiant. Si elle n’est pas encore inscrite, laissez le champ vide.'}
            {role === 'entreprise' && 'Inscrivez votre entreprise et commencez à publier des offres de stage. Votre compte sera vérifié par notre équipe.'}
            {role === 'ecole' && 'En vous inscrivant, les étudiants de votre établissement pourront vous sélectionner lors de leur inscription.'}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            {role === 'etudiant' ? (
              <>
                <Field label="Prénom *"><Input required value={f.first || ''} onChange={set('first')} /></Field>
                <Field label="Nom *"><Input required value={f.last || ''} onChange={set('last')} /></Field>
                <Field label="Email *" className="col-span-2"><Input icon={Mail} type="email" required value={f.email || ''} onChange={set('email')} /></Field>
                <Field label="École / Université" className="col-span-2" hint="Indiquez l'établissement où vous poursuivez vos études.">
                  <Select value={f.school_id || ''} onChange={set('school_id')} placeholder="Sélectionnez votre établissement" options={schools.map((s) => ({ value: s.id, label: s.name }))} />
                </Field>
                <Field label="Filière *">
                  {school?.filieres?.length ? <Select required value={f.filiere || ''} onChange={set('filiere')} placeholder="Choisir" options={school.filieres} /> : <Input required value={f.filiere || ''} onChange={set('filiere')} placeholder="Ex : Génie logiciel" />}
                </Field>
                <Field label="Niveau *"><Select required value={f.niveau || ''} onChange={set('niveau')} placeholder="Choisir" options={LEVELS} /></Field>
                <Field label="Ville"><Select value={f.city || ''} onChange={set('city')} placeholder="Choisir" options={CITIES} /></Field>
                <Field label="Téléphone"><Input icon={Phone} value={f.phone || ''} onChange={set('phone')} placeholder="+229 …" /></Field>
              </>
            ) : role === 'entreprise' ? (
              <>
                <Field label="Nom de l'entreprise *" className="col-span-2"><Input icon={Building2} required value={f.name || ''} onChange={set('name')} /></Field>
                <Field label="Secteur d'activité *"><Select required value={f.sector || ''} onChange={set('sector')} placeholder="Choisir" options={SECTORS} /></Field>
                <Field label="Ville *"><Select required value={f.city || ''} onChange={set('city')} placeholder="Choisir" options={CITIES} /></Field>
                <Field label="Email de contact RH *" className="col-span-2"><Input icon={Mail} type="email" required value={f.email || ''} onChange={set('email')} /></Field>
                <Field label="Téléphone" className="col-span-2"><Input icon={Phone} value={f.phone || ''} onChange={set('phone')} placeholder="+229 …" /></Field>
              </>
            ) : (
              <>
                <Field label="Nom de l'établissement *" className="col-span-2"><Input icon={Award} required value={f.name || ''} onChange={set('name')} placeholder="Ex : IFRI — UAC" /></Field>
                <Field label="Type d'établissement *"><Select required value={f.school_type || ''} onChange={set('school_type')} placeholder="Choisir" options={['Université publique', 'Université privée', 'École polytechnique', 'École de commerce', 'Institut privé', 'Lycée technique']} /></Field>
                <Field label="Ville *"><Select required value={f.city || ''} onChange={set('city')} placeholder="Choisir" options={CITIES} /></Field>
                <Field label="Email *"><Input icon={Mail} type="email" required value={f.email || ''} onChange={set('email')} /></Field>
                <Field label="Téléphone"><Input icon={Phone} value={f.phone || ''} onChange={set('phone')} /></Field>
                <Field label="Adresse du campus" className="col-span-2"><Input icon={MapPin} value={f.address || ''} onChange={set('address')} /></Field>
              </>
            )}
            <Field label="Mot de passe *" hint="Min. 6 caractères"><Input icon={Lock} type="password" required value={f.password || ''} onChange={set('password')} /></Field>
            <Field label="Confirmer le mot de passe *"><Input icon={Lock} type="password" required value={f.password2 || ''} onChange={set('password2')} /></Field>
          </div>
          <label className="flex items-center gap-2.5 mt-5 text-sm text-ink-600">
            <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="w-4 h-4 accent-[#0B6E5B]" />
            J'accepte les <Link to="/mentions-legales" className="link">conditions d'utilisation</Link> et la <Link to="/confidentialite" className="link">politique de confidentialité</Link>
          </label>
          {error && <div className="mt-4 text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</div>}
          <Button className="w-full mt-6" size="lg" loading={loading}>Créer mon compte</Button>
          <p className="text-center text-sm text-ink-500 mt-5">Déjà inscrit ? <Link to="/connexion" className="link">Se connecter</Link></p>
        </form>
      </div>
    </div>
  )
}
