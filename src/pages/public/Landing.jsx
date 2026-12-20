import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Users, Building2, Briefcase, FileCheck2, Sparkles, FileSignature, BarChart3, ShieldCheck, BookOpen, MessageSquare, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { num, ROLE_HOME } from '../../lib/utils'

const FEATURES = [
  [Sparkles, 'Matching intelligent', 'Un score de compatibilité de 0 à 100 % calculé sur vos compétences, filière, niveau et ville.', '#0B6E5B'],
  [FileSignature, 'Conventions en ligne', 'Circuit de signature Entreprise → École → Étudiant, généré automatiquement en PDF.', '#D97706'],
  [BarChart3, 'Suivi en temps réel', 'Tableaux de bord de placement pour les écoles et de recrutement pour les entreprises.', '#2563EB'],
  [ShieldCheck, 'Comptes vérifiés', "Entreprises et écoles contrôlées par l'équipe StageLink : des offres fiables, sans arnaque.", '#16A34A'],
  [BookOpen, 'StageLink Academy', 'Guides CV, lettres de motivation et préparation aux entretiens pour décrocher votre stage.', '#7C3AED'],
  [MessageSquare, 'Messagerie intégrée', 'Échangez directement avec les recruteurs et votre tuteur académique, sans quitter la plateforme.', '#DC2626'],
]

export default function Landing({ loggedRole }) {
  const [stats, setStats] = useState(null)
  const loc = useLocation()
  useEffect(() => { supabase.rpc('public_stats').then(({ data }) => setStats(data)) }, [])
  useEffect(() => {
    if (loc.hash) setTimeout(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [loc.hash])
  const cta = loggedRole ? ROLE_HOME[loggedRole] : '/inscription'

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -left-40 -top-24 w-[520px] h-[520px] rounded-full bg-brand-50" />
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-12 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-sun text-ink text-xs font-bold px-3 py-1.5 rounded-full">La plateforme de stages au Bénin</span>
            <h1 className="mt-6 text-[42px] md:text-[60px] font-extrabold leading-[1.05] text-ink">
              Connectez votre <span className="text-brand">talent</span> avec les <span className="text-brand">opportunités</span>
            </h1>
            <p className="mt-6 text-[17px] text-ink-600 max-w-xl leading-relaxed">
              StageLink met en relation étudiants, entreprises et établissements pour des stages réussis au Bénin : matching par compétences, conventions dématérialisées et suivi en temps réel.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={cta} className="h-12 px-5 rounded-xl bg-brand text-white font-semibold flex items-center gap-2 hover:bg-brand-700"><ArrowRight className="w-4 h-4" />{loggedRole ? 'Mon espace' : 'Commencer maintenant'}</Link>
              <Link to="/#fonctionnalites" className="h-12 px-5 rounded-xl bg-white border border-line font-semibold flex items-center hover:bg-slate-50">Découvrir la plateforme</Link>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex -space-x-2">
                {[['AK', '#0B6E5B'], ['SM', '#F4B728'], ['FD', '#2563EB'], ['YB', '#7C3AED']].map(([t, c]) => (
                  <span key={t} className="w-8 h-8 rounded-full ring-2 ring-white text-[11px] font-bold text-white flex items-center justify-center" style={{ background: c }}>{t}</span>
                ))}
              </div>
              <div className="text-xs"><b className="text-ink">{stats ? `${num(stats.students)} étudiants inscrits` : 'Des étudiants de tout le Bénin'}</b><br /><span className="text-ink-500">IFRI, UAC, EPAC, ESGIS…</span></div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-10 bottom-0 w-64 h-64 rounded-full bg-sun-50" />
            <div className="relative bg-brand rounded-[28px] p-8 md:p-10 min-h-[420px] overflow-hidden">
              <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/10" />
              <div className="relative bg-white rounded-2xl p-5 max-w-[360px] shadow-xl">
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-sm">MT</span>
                  <div className="flex-1"><div className="font-bold">Développeur Flutter</div><div className="text-xs text-ink-500">MTN Bénin · Cotonou</div></div>
                  <div className="w-12 h-12 rounded-full border-4 border-emerald-500 flex items-center justify-center text-xs font-bold text-emerald-600">92%</div>
                </div>
                <div className="flex gap-2 mt-3 text-[11px] font-semibold"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Stage 6 mois</span><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Hybride</span><span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Rémunéré</span></div>
                <div className="text-xs text-ink-500 mt-3">Flutter · Dart · Firebase · API REST</div>
                <div className="flex items-center gap-3 mt-3"><span className="h-8 px-4 rounded-lg bg-brand text-white text-xs font-semibold flex items-center">Postuler</span><span className="text-[11px] text-ink-400">Publié il y a 2 jours</span></div>
              </div>
              <div className="relative bg-white rounded-2xl p-5 max-w-[340px] ml-auto mt-5 shadow-xl">
                <div className="font-bold text-sm">Convention tripartite</div>
                <div className="flex items-center mt-4">
                  {['Entreprise', 'École', 'Étudiant'].map((l, i) => (
                    <div key={l} className="flex-1 flex flex-col items-center relative">
                      {i > 0 && <div className={`absolute top-3.5 right-1/2 w-full h-0.5 ${i < 2 ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
                      <span className={`relative w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i < 2 ? 'bg-emerald-500 text-white' : 'border-2 border-slate-300 text-ink-500 bg-white'}`}>{i < 2 ? <Check className="w-4 h-4" /> : 3}</span>
                      <span className="text-[11px] font-semibold mt-1.5">{l}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-amber-600 font-medium mt-2 text-center">En attente de votre signature</div>
              </div>
              <div className="relative bg-white rounded-xl px-4 py-3 max-w-[300px] mt-5 shadow-xl flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center"><Check className="w-4 h-4" /></span>
                <div><div className="text-sm font-bold">Candidature acceptée !</div><div className="text-[11px] text-ink-500">Orange Bénin · Data Analyst</div></div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-10 pb-16">
          <div className="card p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[[Users, stats?.students, 'Étudiants'], [Building2, stats?.companies, 'Entreprises'], [Briefcase, stats?.offers, 'Stages publiés'], [FileCheck2, stats?.conventions, 'Conventions signées']].map(([I, v, l]) => (
              <div key={l} className="flex items-center gap-4">
                <span className="w-12 h-12 rounded-xl bg-brand-50 text-brand flex items-center justify-center"><I className="w-5 h-5" /></span>
                <div><div className="text-[26px] font-display font-bold leading-none">{v === undefined ? '—' : num(v)}</div><div className="text-sm text-ink-500 mt-1">{l}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section id="fonctionnalites" className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 scroll-mt-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-brand tracking-widest">FONCTIONNALITÉS</div>
          <h2 className="text-[32px] md:text-[40px] font-bold mt-2">Tout le cycle du stage, au même endroit</h2>
          <p className="text-ink-500 mt-2">De la recherche d'offre à la signature de la convention, sans papier ni relances.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(([I, t, d, c]) => (
            <div key={t} className="card p-7">
              <span className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: c + '18', color: c }}><I className="w-5 h-5" /></span>
              <h3 className="font-bold text-lg mt-5">{t}</h3>
              <p className="text-sm text-ink-500 mt-2 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Étapes */}
      <section id="comment" className="bg-brand relative overflow-hidden scroll-mt-20">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/5" />
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-10 py-16">
          <div className="text-center mb-10">
            <div className="text-xs font-bold text-sun tracking-widest">COMMENT ÇA MARCHE</div>
            <h2 className="text-[32px] md:text-[40px] font-bold text-white mt-2">Trouvez votre stage en 3 étapes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[['Créez votre profil', 'Ajoutez filière, compétences et CV. Votre école certifie votre statut.'], ['Recevez vos matchs', 'Les offres sont classées selon votre score de compatibilité.'], ['Postulez et signez', 'Suivez vos candidatures et signez la convention en ligne.']].map(([t, d], i) => (
              <div key={t} className="rounded-2xl bg-white/10 p-7">
                <span className="w-11 h-11 rounded-full bg-sun text-ink font-bold flex items-center justify-center">{i + 1}</span>
                <h3 className="font-bold text-lg text-white mt-5">{t}</h3>
                <p className="text-sm text-white/75 mt-2">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16">
        <div className="rounded-2xl bg-sun-50 border border-sun/40 p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl md:text-[28px] font-bold">Prêt à décrocher votre prochain stage ?</h3>
            <p className="text-ink-500 mt-1">Inscription gratuite pour les étudiants. Entreprises et écoles : créez votre compte en 2 minutes.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/inscription/etudiant" className="h-12 px-5 rounded-xl bg-brand text-white font-semibold flex items-center">Je suis étudiant</Link>
            <Link to="/inscription/entreprise" className="h-12 px-5 rounded-xl bg-white border border-line font-semibold flex items-center">Je recrute</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
