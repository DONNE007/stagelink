import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom'
import {
  LayoutGrid, Search, FileText, Bookmark, BookOpen, MessageSquare, Bell, User, Settings, Briefcase, PlusCircle, Users,
  FileCheck2, Building2, BarChart3, GraduationCap, Flag, Database, ChevronDown, LogOut, Menu, X,
} from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Avatar, Spinner } from './ui'
import { cx, ROLE_HOME } from '../lib/utils'

export function BrandLogo({ light, className }) {
  return (
    <Link to="/" className={cx('flex items-center gap-2.5', className)}>
      <svg width="26" height="33" viewBox="0 0 32 40"><path fill={light ? '#fff' : '#0B6E5B'} d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 40 16 40s16-12.5 16-24.3C32 7 24.8 0 16 0z" /><circle cx="16" cy="15" r="6" fill={light ? '#0B6E5B' : '#fff'} /></svg>
      <span className="font-display font-extrabold leading-[1.05] text-[16px]">
        <span className={light ? 'text-white' : 'text-ink'}>Stage</span><br /><span className={light ? 'text-sun' : 'text-brand'}>Link</span>
      </span>
    </Link>
  )
}

// ---------------- Pages publiques ----------------
const PUBLIC_NAV = [
  ['/#fonctionnalites', 'Fonctionnalités'], ['/#comment', 'Comment ça marche'], ['/academy', 'Academy'], ['/contact', 'Contact'],
]
export function PublicLayout() {
  const { profile } = useAuth()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  return (
    <div className="min-h-full flex flex-col bg-page">
      <header className="bg-white border-b border-line sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-[68px] flex items-center justify-between">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-9">
            {PUBLIC_NAV.map(([to, l]) => (
              <Link key={to} to={to} className={cx('text-[14.5px] font-medium hover:text-brand', loc.pathname === to ? 'text-brand font-semibold' : 'text-ink-600')}>{l}</Link>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            {profile ? (
              <Link to={ROLE_HOME[profile.role]} className="h-10 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center">Mon espace</Link>
            ) : (
              <>
                <Link to="/connexion" className="text-sm font-semibold px-3">Se connecter</Link>
                <Link to="/inscription" className="h-10 px-4 rounded-xl bg-brand text-white text-sm font-semibold flex items-center">S'inscrire</Link>
              </>
            )}
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <div className="md:hidden border-t border-line px-5 py-4 space-y-3 bg-white" onClick={() => setOpen(false)}>
            {PUBLIC_NAV.map(([to, l]) => <Link key={to} to={to} className="block font-medium">{l}</Link>)}
            {profile ? <Link to={ROLE_HOME[profile.role]} className="block font-semibold text-brand">Mon espace</Link> : (
              <div className="flex gap-3 pt-2"><Link to="/connexion" className="font-semibold">Se connecter</Link><Link to="/inscription" className="font-semibold text-brand">S'inscrire</Link></div>
            )}
          </div>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-white border-t border-line">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <BrandLogo />
            <p className="text-xs text-ink-500 mt-2">© 2026 StageLink · Projet de ZANNOU Dieudonné</p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-[13.5px] text-ink-600">
            <Link to="/a-propos" className="hover:text-brand">À propos</Link>
            <Link to="/contact" className="hover:text-brand">Contact</Link>
            <Link to="/mentions-legales" className="hover:text-brand">Mentions légales</Link>
            <Link to="/confidentialite" className="hover:text-brand">Confidentialité</Link>
            <Link to="/academy" className="hover:text-brand">Academy</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ---------------- Espaces connectés ----------------
const MENUS = {
  etudiant: [
    ['/etudiant', 'Tableau de bord', LayoutGrid, true], ['/etudiant/recherche', 'Rechercher', Search], ['/etudiant/candidatures', 'Mes candidatures', FileText], ['/etudiant/conventions', 'Conventions', FileCheck2],
    ['/etudiant/favoris', 'Favoris', Bookmark], ['/etudiant/academy', 'Academy', BookOpen], ['/messages', 'Messages', MessageSquare, false, 'messages'],
    ['/notifications', 'Notifications', Bell, false, 'notifs'], ['/etudiant/profil', 'Mon profil', User], ['/parametres', 'Paramètres', Settings],
  ],
  entreprise: [
    ['/entreprise', 'Tableau de bord', LayoutGrid, true], ['/entreprise/offres', 'Mes offres', Briefcase, true], ['/entreprise/offres/nouvelle', 'Publier une offre', PlusCircle],
    ['/entreprise/candidatures', 'Candidatures', Users], ['/entreprise/conventions', 'Conventions', FileCheck2], ['/messages', 'Messages', MessageSquare, false, 'messages'],
    ['/notifications', 'Notifications', Bell, false, 'notifs'], ['/entreprise/profil', 'Profil entreprise', Building2], ['/parametres', 'Paramètres', Settings],
  ],
  ecole: [
    ['/ecole', 'Tableau de bord', LayoutGrid, true], ['/ecole/etudiants', 'Étudiants', Users], ['/ecole/stages', 'Stages en cours', Briefcase],
    ['/ecole/conventions', 'Conventions', FileCheck2], ['/ecole/entreprises', 'Entreprises', Building2], ['/ecole/rapports', 'Rapports', BarChart3],
    ['/messages', 'Messages', MessageSquare, false, 'messages'], ['/notifications', 'Notifications', Bell, false, 'notifs'], ['/ecole/profil', 'Profil', User], ['/parametres', 'Paramètres', Settings],
  ],
  admin: [
    ['/admin', 'Tableau de bord', LayoutGrid, true], ['/admin/utilisateurs', 'Utilisateurs', Users], ['/admin/entreprises', 'Entreprises', Building2],
    ['/admin/etablissements', 'Établissements', GraduationCap], ['/admin/offres', 'Offres de stage', Briefcase], ['/admin/candidatures', 'Candidatures', FileText],
    ['/admin/moderation', 'Modération', Flag], ['OUTILS'], ['/admin/analytics', 'Analytics', BarChart3], ['/admin/academy', 'Academy', BookOpen],
    ['/messages', 'Messages', MessageSquare, false, 'messages'], ['/notifications', 'Notifications', Bell, false, 'notifs'], ['/parametres', 'Paramètres', Settings],
  ],
}
const SUBTITLE = (profile, extra) => ({
  etudiant: `Étudiant${extra?.niveau ? ' · ' + extra.niveau.replace('Licence ', 'L').replace('Master ', 'M') : ''}`,
  entreprise: profile.status === 'verifie' ? 'Entreprise vérifiée' : 'Entreprise · en attente',
  ecole: profile.status === 'verifie' ? 'École vérifiée' : 'École · en attente',
  admin: 'Administrateur',
}[profile.role])

export function AppLayout({ roles }) {
  const { profile, extra, loading, user, unread, signOut, checked } = useAuth()
  const [menu, setMenu] = useState(false)
  const [mobile, setMobile] = useState(false)
  const nav = useNavigate()
  if (loading) return <Spinner className="h-full" />
  if (!user) return <Navigate to="/connexion" replace />
  if (!profile && !checked) return <Spinner className="h-full" />
  if (!profile || profile.status === 'suspendu') return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="card p-8 max-w-md text-center">
        <BrandLogo className="justify-center" />
        <h2 className="text-xl font-bold mt-6">{profile ? 'Compte suspendu' : 'Compte introuvable'}</h2>
        <p className="text-sm text-ink-500 mt-2">{profile ? "Votre compte a été suspendu par l'équipe StageLink." : "Ce compte n'existe plus sur StageLink."} Contactez contact@stagelink.bj pour plus d'informations.</p>
        <button onClick={async () => { await signOut(); nav('/connexion') }} className="mt-6 h-11 px-5 rounded-xl bg-brand text-white font-semibold text-sm">Se déconnecter</button>
      </div>
    </div>
  )
  if (roles && !roles.includes(profile.role)) return <Navigate to={ROLE_HOME[profile.role]} replace />
  const items = MENUS[profile.role]
  const displayName = extra?.name || profile.full_name

  const Sidebar = (
    <aside className="w-[264px] shrink-0 bg-white border-r border-line flex flex-col h-full">
      <div className="h-[90px] flex items-center justify-between px-7 border-b border-line">
        <BrandLogo />
        {profile.role === 'admin' && <span className="text-[11px] font-bold text-red-600 bg-red-50 rounded-md px-2 py-1">Admin</span>}
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-4 py-5 space-y-1">
        {items.map(([to, label, Icon, end, counter]) =>
          !label ? <div key={to} className="text-[11px] font-bold text-ink-500 tracking-wide px-3 pt-4 pb-1">{to}</div> : (
            <NavLink key={to} to={to} end={end} onClick={() => setMobile(false)}
              className={({ isActive }) => cx('flex items-center gap-3.5 h-10 px-4 rounded-xl text-[15px] transition', isActive ? 'bg-brand text-white font-semibold' : 'text-ink-600 hover:bg-slate-50')}>
              <Icon className="w-[18px] h-[18px]" />
              <span className="flex-1">{label}</span>
              {counter && unread[counter] > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand-50 text-brand text-[11px] font-bold flex items-center justify-center">{unread[counter]}</span>}
            </NavLink>
          ))}
      </nav>
      <div className="relative border-t border-line px-5 py-4">
        <button onClick={() => setMenu(!menu)} className="w-full flex items-center gap-3 text-left">
          <Avatar name={displayName} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{displayName}</div>
            <div className="text-xs text-ink-500 truncate">{SUBTITLE(profile, extra)}</div>
          </div>
          <ChevronDown className="w-4 h-4 text-ink-400" />
        </button>
        {menu && (
          <div className="absolute bottom-[72px] left-4 right-4 bg-white border border-line rounded-xl shadow-xl py-2 z-10">
            <Link to="/parametres" onClick={() => setMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-slate-50"><Settings className="w-4 h-4" />Paramètres</Link>
            <Link to="/" onClick={() => setMenu(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-slate-50"><LayoutGrid className="w-4 h-4" />Site public</Link>
            <button onClick={async () => { await signOut(); nav('/connexion') }} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"><LogOut className="w-4 h-4" />Se déconnecter</button>
          </div>
        )}
      </div>
    </aside>
  )

  return (
    <div className="h-full flex">
      <div className="hidden lg:block h-full sticky top-0">{Sidebar}</div>
      {mobile && <div className="lg:hidden fixed inset-0 z-50 flex"><div className="h-full">{Sidebar}</div><div className="flex-1 bg-slate-900/40" onClick={() => setMobile(false)} /></div>}
      <div className="flex-1 min-w-0 h-full overflow-y-auto">
        <div className="lg:hidden h-14 bg-white border-b border-line flex items-center justify-between px-4 sticky top-0 z-30">
          <button onClick={() => setMobile(true)}><Menu /></button>
          <BrandLogo />
          <Link to="/notifications" className="relative"><Bell className="w-5 h-5" />{unread.notifs > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-600 rounded-full" />}</Link>
        </div>
        <div className="max-w-[1180px] mx-auto px-5 md:px-10 py-8 md:py-9">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export function BellButton() {
  const { unread } = useAuth()
  return (
    <Link to="/notifications" className="relative w-11 h-11 rounded-xl bg-white border border-line flex items-center justify-center hover:bg-slate-50">
      <Bell className="w-[18px] h-[18px] text-ink-600" />
      {unread.notifs > 0 && <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white" />}
    </Link>
  )
}
