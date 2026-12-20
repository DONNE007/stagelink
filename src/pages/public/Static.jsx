import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Users, Sparkles, MessageSquare, Award, Mail, Phone, MapPin, Clock, Send, HelpCircle, Search, ArrowLeft, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Button, Field, Input, Textarea, Select, useToast } from '../../components/ui'
import { cx, num } from '../../lib/utils'

const Banner = ({ eyebrow, title, text }) => (
  <section className="bg-brand relative overflow-hidden">
    <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10" />
    <div className="absolute -left-24 -bottom-32 w-80 h-80 rounded-full bg-sun/20" />
    <div className="relative max-w-3xl mx-auto px-5 py-16 text-center">
      <div className="text-xs font-bold text-sun tracking-widest">{eyebrow}</div>
      <h1 className="text-[32px] md:text-[42px] font-bold text-white mt-3">{title}</h1>
      {text && <p className="text-white/80 mt-2">{text}</p>}
    </div>
  </section>
)

export function About() {
  const [stats, setStats] = useState(null)
  useEffect(() => { supabase.rpc('public_stats').then(({ data }) => setStats(data)) }, [])
  return (
    <div>
      <Banner eyebrow="À PROPOS" title="StageLink : une plateforme pour l'avenir" text="Réduire le chômage des jeunes par une meilleure adéquation formation-emploi." />
      <div className="max-w-[1180px] mx-auto px-5 md:px-10 py-14 space-y-14">
        <div className="grid lg:grid-cols-[1fr_auto] gap-10 items-center">
          <div>
            <h2 className="text-2xl font-bold">Notre histoire</h2>
            <p className="text-ink-600 mt-3 leading-relaxed max-w-2xl">Fondée en 2025, StageLink est née d'un constat simple : des milliers de jeunes béninois cherchent désespérément des opportunités de stage, tandis que les entreprises peinent à trouver les talents qu'elles recherchent. Nous avons décidé de changer cela.</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[[stats?.students, 'Étudiants inscrits'], [stats?.offers, 'Offres publiées'], [stats?.conventions, 'Conventions signées']].map(([v, l]) => (
              <div key={l} className="card p-5 text-center min-w-[130px]"><div className="text-[28px] font-display font-bold text-brand">{v === undefined ? '—' : num(v)}</div><div className="text-xs text-ink-500">{l}</div></div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-brand-50 p-8 flex gap-5">
          <Eye className="w-6 h-6 text-brand shrink-0 mt-1" />
          <div><h3 className="text-xl font-bold">Notre vision</h3><p className="text-ink-600 mt-2 max-w-3xl">En reliant les étudiants, les entreprises et les établissements d'enseignement dans un écosystème collaboratif, nous créons le pont qui manquait entre la formation et l'emploi au Bénin.</p></div>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-6">Nos valeurs</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[[Users, 'Impact social', "L'emploi des jeunes au cœur.", '#0B6E5B'], [Sparkles, 'Innovation', 'La tech au service du terrain.', '#2563EB'], [MessageSquare, 'Collaboration', 'Ensemble vers des objectifs communs.', '#D97706'], [Award, 'Excellence', "L'exigence dans chaque détail.", '#7C3AED']].map(([I, t, d, c]) => (
              <div key={t} className="card p-6"><span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: c + '18', color: c }}><I className="w-5 h-5" /></span><div className="font-bold mt-4">{t}</div><div className="text-sm text-ink-500 mt-1">{d}</div></div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-6">Notre équipe</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[['ZANNOU Dieudonné', 'Fondateur & Product Designer', '#0B6E5B'], ['Babatoundé Maxime AKIYO', 'Directeur de la publication', '#2563EB'], ['Marie Agossou', 'Responsable partenariats', '#7C3AED'], ['Koffi Mensah', 'Lead développeur', '#D97706']].map(([n, r, c]) => (
              <div key={n} className="card p-6 text-center">
                <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white text-2xl font-bold" style={{ background: c }}>{n.split(' ').map((x) => x[0]).slice(0, 2).join('')}</div>
                <div className="font-bold mt-4">{n}</div><div className="text-xs text-ink-500 mt-1">{r}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="text-center mb-8"><h2 className="text-[30px] font-bold">Tarification simple et transparente</h2><p className="text-ink-500 mt-1">Gratuit pour les étudiants. Des offres adaptées pour les recruteurs.</p></div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ['Étudiant', 'Pour les étudiants cherchant un stage', 'Gratuit', '', ['Recherche & matching illimités', 'Candidatures illimitées', "Accès à l'Academy"], '/inscription/etudiant', 'Commencer'],
              ['PME', 'Pour les petites et moyennes entreprises', '25 000 FCFA', '/ mois', ['5 offres actives', 'Tri par compatibilité', 'Conventions en ligne'], '/inscription/entreprise', 'Commencer', true],
              ['Entreprise', 'Pour les grandes entreprises', 'Sur devis', '', ['Offres illimitées', 'Tableau de bord RH', 'Accompagnement dédié'], '/contact', 'Nous contacter'],
            ].map(([t, s, p, per, feats, to, cta, hi]) => (
              <div key={t} className={cx('rounded-2xl p-7 relative', hi ? 'bg-brand text-white' : 'card')}>
                {hi && <span className="absolute top-5 right-5 bg-sun text-ink text-[11px] font-bold px-2.5 py-1 rounded-full">Populaire</span>}
                <div className="font-bold text-lg">{t}</div><div className={cx('text-xs', hi ? 'text-white/70' : 'text-ink-500')}>{s}</div>
                <div className="text-[34px] font-display font-bold mt-5">{p} <span className="text-sm font-sans font-normal opacity-70">{per}</span></div>
                <ul className="space-y-2.5 mt-5 mb-7">{feats.map((x) => <li key={x} className="flex items-center gap-2 text-sm"><Check className={cx('w-4 h-4', hi ? 'text-sun' : 'text-brand')} />{x}</li>)}</ul>
                <Link to={to} className={cx('h-11 rounded-xl font-semibold text-sm flex items-center justify-center', hi ? 'bg-sun text-ink' : 'border border-line')}>{cta}</Link>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-sun-50 border border-sun/40 p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <h3 className="text-2xl font-bold">Prêt à transformer le marché du stage ?</h3>
          <Link to="/inscription" className="h-12 px-5 rounded-xl bg-brand text-white font-semibold flex items-center">Commencer maintenant</Link>
        </div>
      </div>
    </div>
  )
}

export function Contact() {
  const toast = useToast()
  const [f, setF] = useState({ kind: 'Support technique' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setLoading(true)
    const { error } = await supabase.from('contact_messages').insert({ name: f.name, email: f.email, phone: f.phone, subject: f.subject, kind: f.kind, body: f.body })
    setLoading(false)
    if (error) return toast("Le message n'a pas pu être envoyé.", 'error')
    setSent(true); setF({ kind: 'Support technique' }); toast('Message envoyé ! Nous vous répondons sous 24 h.')
  }
  return (
    <div>
      <Banner eyebrow="CONTACT" title="Nous contacter" text="Une question ? Nous sommes là pour vous aider." />
      <div className="max-w-[1180px] mx-auto px-5 md:px-10 -mt-8 relative pb-14">
        <div className="grid md:grid-cols-3 gap-5">
          {[[Mail, 'Email', 'contact@stagelink.bj', 'Nous répondons en 24h'], [Phone, 'Téléphone', '+229 21 30 00 00', 'Lundi-Vendredi 9h–17h'], [MapPin, 'Adresse', 'Cotonou, Bénin', 'Haie Vive']].map(([I, l, v, s]) => (
            <div key={l} className="card p-5 flex gap-4"><span className="w-11 h-11 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><I className="w-5 h-5" /></span><div><div className="text-xs text-ink-500">{l}</div><div className="font-bold">{v}</div><div className="text-xs text-ink-500">{s}</div></div></div>
          ))}
        </div>
        <div className="grid lg:grid-cols-[1fr_340px] gap-6 mt-8">
          <form onSubmit={submit} className="card p-7">
            <h2 className="text-xl font-bold">Envoyez un message</h2>
            <p className="text-sm text-ink-500 mt-1 mb-6">Remplissez le formulaire et nous vous recontacterons rapidement.</p>
            {sent && <div className="mb-5 text-sm bg-emerald-50 text-emerald-700 rounded-xl px-4 py-3">Merci ! Votre message a bien été reçu.</div>}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom complet *"><Input required value={f.name || ''} onChange={set('name')} /></Field>
              <Field label="Email *"><Input type="email" required value={f.email || ''} onChange={set('email')} /></Field>
              <Field label="Téléphone"><Input value={f.phone || ''} onChange={set('phone')} placeholder="+229 XX XX XX XX" /></Field>
              <Field label="Objet *"><Input required value={f.subject || ''} onChange={set('subject')} /></Field>
              <Field label="Message *" className="sm:col-span-2"><Textarea required value={f.body || ''} onChange={set('body')} placeholder="Décrivez votre demande…" /></Field>
            </div>
            <div className="label mt-5">Type de demande</div>
            <div className="flex flex-wrap gap-2">
              {['Support technique', 'Partenariat', 'Presse', 'Feedback', 'Autre'].map((k) => (
                <button type="button" key={k} onClick={() => setF({ ...f, kind: k })} className={cx('h-9 px-4 rounded-full text-[13px] font-semibold border', f.kind === k ? 'bg-brand text-white border-brand' : 'bg-white border-line')}>{k}</button>
              ))}
            </div>
            <Button className="mt-6" icon={Send} loading={loading}>Envoyer le message</Button>
          </form>
          <div className="space-y-5">
            <div className="card p-6">
              <div className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-brand" />Horaires de support</div>
              {[['Lundi – Vendredi', '09:00 – 17:00'], ['Samedi', '10:00 – 14:00'], ['Dimanche', 'Fermé']].map(([d, h]) => <div key={d} className="flex justify-between text-sm py-2.5 border-b last:border-0 border-line"><span className="text-ink-600">{d}</span><b className={h === 'Fermé' ? 'text-red-600' : ''}>{h}</b></div>)}
            </div>
            <div className="rounded-2xl bg-brand p-6 text-white">
              <MessageSquare className="w-6 h-6 text-sun" />
              <div className="font-bold text-lg mt-3">Déjà inscrit ?</div>
              <p className="text-sm text-white/75 mt-1">Utilisez la messagerie de votre espace pour échanger directement avec les recruteurs et votre école.</p>
              <Link to="/mon-espace" className="inline-flex mt-4 h-10 px-4 rounded-xl bg-sun text-ink text-sm font-semibold items-center">Mon espace</Link>
            </div>
            <div className="card p-6">
              <div className="font-bold flex items-center gap-2"><HelpCircle className="w-4 h-4 text-brand" />Centre d'aide</div>
              <p className="text-sm text-ink-500 mt-1">Guides pratiques pour réussir vos candidatures et vos stages.</p>
              <Link to="/academy" className="link text-sm mt-3 inline-block">Accéder à l'Academy →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LegalPage({ title, sections }) {
  const [active, setActive] = useState(0)
  return (
    <div className="max-w-[1180px] mx-auto px-5 md:px-10 py-14">
      <div className="lg:pl-[240px]">
        <h1 className="text-[36px] md:text-[40px] font-bold">{title}</h1>
        <span className="inline-block mt-3 text-xs font-semibold text-ink-500 bg-slate-100 rounded-full px-3 py-1">Dernière mise à jour : 4 mars 2026</span>
      </div>
      <div className="grid lg:grid-cols-[220px_1fr] gap-6 mt-10">
        <div className="hidden lg:block">
          <div className="card p-5 sticky top-24">
            <div className="text-[11px] font-bold text-ink-500 tracking-wide mb-3">SOMMAIRE</div>
            {sections.map(([t], i) => <a key={t} href={`#s${i}`} onClick={() => setActive(i)} className={cx('block text-[13px] py-1.5', active === i ? 'text-brand font-semibold' : 'text-ink-600 hover:text-brand')}>{i + 1}. {t}</a>)}
          </div>
        </div>
        <div className="space-y-5">
          {sections.map(([t, body], i) => (
            <div key={t} id={`s${i}`} className="card p-7 scroll-mt-24">
              <h2 className="text-xl font-bold mb-3">{i + 1}. {t}</h2>
              <div className="text-[15px] text-ink-600 leading-relaxed space-y-2">{body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
const UL = ({ items }) => <ul className="space-y-1.5">{items.map((x) => <li key={x} className="flex gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-brand mt-2.5 shrink-0" />{x}</li>)}</ul>

export const Legal = () => (
  <LegalPage title="Mentions légales" sections={[
    ['Informations légales', <><p>Dénomination sociale : StageLink Bénin</p><p>Siège social : Cotonou, Bénin · Email : contact@stagelink.bj</p><p>Numéros IFU et RCCM : en cours d'immatriculation.</p></>],
    ['Responsable de publication', <><p>Directeur de la publication : Babatoundé Maxime AKIYO</p><p>Il est responsable de la conformité du contenu du site avec le droit applicable.</p></>],
    ['Hébergement', <><p>Application : GitHub Pages (GitHub Inc.)</p><p>Base de données : Supabase, centre de données en Europe (Irlande).</p></>],
    ["Conditions d'utilisation", <><p>En utilisant StageLink, vous acceptez ces conditions. Il est interdit de :</p><UL items={['Violer les lois et règlements applicables', 'Publier un contenu diffamatoire, obscène ou illégal', "Usurper l'identité d'autrui ou harceler des utilisateurs", 'Publier des données personnelles sans consentement ou envoyer du spam', 'Demander de l’argent aux candidats pour accéder à un stage']} /></>],
    ['Propriété intellectuelle', <p>Tous les éléments de StageLink (textes, images, logos, codes, designs) sont la propriété exclusive de StageLink. Toute reproduction sans autorisation écrite est interdite.</p>],
    ['Responsabilité', <><p>StageLink fournit le Service « tel quel ». Nous ne sommes pas responsables :</p><UL items={['Des interruptions ou dysfonctionnements du Service', 'Des données perdues ou endommagées', "Des contenus publiés par d'autres utilisateurs"]} /></>],
    ['Loi applicable', <p>Les présentes mentions sont régies par les lois de la République du Bénin.</p>],
  ]} />
)

export const Privacy = () => (
  <LegalPage title="Politique de confidentialité" sections={[
    ['Introduction', <p>StageLink exploite la plateforme StageLink (le « Service »). Cette page vous informe de nos politiques de collecte, d'utilisation et de divulgation des données personnelles.</p>],
    ['Données collectées', <UL items={['Compte : nom, email, téléphone, mot de passe (chiffré)', "Profil : CV, compétences, domaine d'études", 'Interaction : recherches, offres consultées, candidatures', 'Techniques : journaux de connexion']} />],
    ['Conformité APDP', <><p>StageLink respecte la loi de l'Autorité de Protection des Données Personnelles (APDP) du Bénin. Vous avez le droit de :</p><UL items={['Accéder à vos données et les corriger', 'Demander leur suppression ou limiter leur traitement', "Porter plainte auprès de l'APDP"]} /></>],
    ['Sécurité des données', <UL items={['Chiffrement HTTPS/TLS de toutes les communications', 'Mots de passe chiffrés, jamais stockés en clair', 'Contrôle d’accès par rôle sur chaque donnée (Row Level Security)']} />],
    ['Partage des données', <><p>Nous ne vendons pas vos données. Nous pouvons les partager avec :</p><UL items={['Les entreprises auxquelles vous postulez (CV et candidature)', 'Votre école pour la validation des conventions', "Les autorités légales si la loi l'exige"]} /></>],
    ['Cookies', <p>Nous utilisons uniquement le stockage local nécessaire à votre connexion. Aucun cookie publicitaire.</p>],
  ]} />
)

export function NotFound() {
  const nav = useNavigate()
  return (
    <div className="max-w-xl mx-auto px-5 py-24 text-center">
      <div className="relative inline-block">
        <div className="text-[140px] font-display font-extrabold text-brand-50 leading-none">404</div>
        <span className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-brand text-white flex items-center justify-center"><Search className="w-8 h-8" /></span>
      </div>
      <h1 className="text-3xl font-bold mt-4">Page non trouvée</h1>
      <p className="text-ink-500 mt-2">Désolé, la page que vous recherchez n'existe pas ou a été déplacée.</p>
      <div className="flex justify-center gap-3 mt-8">
        <Link to="/" className="h-11 px-5 rounded-xl bg-brand text-white font-semibold text-sm flex items-center">Retourner à l'accueil</Link>
        <button onClick={() => nav(-1)} className="h-11 px-5 rounded-xl bg-white border border-line font-semibold text-sm flex items-center gap-2"><ArrowLeft className="w-4 h-4" />Retour</button>
      </div>
    </div>
  )
}
