export const cx = (...a) => a.filter(Boolean).join(' ')

export const initials = (name = '') => {
  const parts = name.replace(/[—–-]/g, ' ').split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const PALETTE = ['#0B6E5B', '#2563EB', '#7C3AED', '#D97706', '#DC2626', '#0891B2', '#DB2777', '#4F46E5']
export const colorFor = (s = '') => {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
export const fmtDate = (d) => {
  if (!d) return '—'
  const x = new Date(d)
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`
}
export const fmtMonth = (d) => {
  if (!d) return '—'
  const x = new Date(d)
  const m = MONTHS[x.getMonth()]
  return `${m[0].toUpperCase()}${m.slice(1)} ${x.getFullYear()}`
}
export const ago = (d) => {
  if (!d) return ''
  const s = (Date.now() - new Date(d).getTime()) / 1000
  if (s < 60) return "à l'instant"
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`
  if (s < 86400 * 7) return `il y a ${Math.floor(s / 86400)} j`
  if (s < 86400 * 30) return `il y a ${Math.floor(s / 86400 / 7)} sem`
  return fmtDate(d)
}
export const fmtTime = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
export const money = (n) => (n || n === 0 ? `${Number(n).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA` : '—')
export const num = (n) => Number(n || 0).toLocaleString('fr-FR').replace(/\u202f/g, ' ')

export const MODES = { presentiel: 'Présentiel', teletravail: 'Télétravail', hybride: 'Hybride' }
export const DOMAINS = ['Informatique', 'Design', 'Data', 'Marketing', 'Finance', 'Commerce', 'Réseaux & Télécoms', 'Ressources humaines', 'Juridique', 'Logistique', 'Santé', 'Énergie']
export const CITIES = ['Cotonou', 'Abomey-Calavi', 'Porto-Novo', 'Parakou', 'Bohicon', 'Ouidah', 'Natitingou', 'Lokossa']
export const LEVELS = ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', 'Doctorat']
export const SECTORS = ['Informatique & Télécoms', 'Fintech', 'Télécoms', 'Banque & Finance', 'Commerce', 'Mobilité', 'Énergie', 'Industrie', 'Santé', 'Éducation', 'Marketing & Communication', 'Agroalimentaire', 'Administration']

export const APP_STATUS = {
  nouvelle: { label: 'Nouvelle', tone: 'violet' },
  en_examen: { label: 'En examen', tone: 'blue' },
  entretien: { label: 'Entretien', tone: 'blue' },
  acceptee: { label: 'Acceptée', tone: 'green' },
  refusee: { label: 'Refusée', tone: 'red' },
  retiree: { label: 'Retirée', tone: 'gray' },
}
export const OFFER_STATUS = {
  active: { label: 'Active', tone: 'green' },
  brouillon: { label: 'Brouillon', tone: 'gray' },
  cloturee: { label: 'Clôturée', tone: 'gray' },
  signalee: { label: 'Signalée', tone: 'red' },
}
export const CONV_STATUS = {
  a_signer: { label: 'À signer', tone: 'amber' },
  attente_ecole: { label: 'Attente école', tone: 'amber' },
  attente_etudiant: { label: 'Attente étudiant', tone: 'blue' },
  signee: { label: 'Signée', tone: 'green' },
  refusee: { label: 'Refusée', tone: 'red' },
}
export const ACCOUNT_STATUS = {
  en_attente: { label: 'En attente', tone: 'amber' },
  verifie: { label: 'Vérifié', tone: 'green' },
  suspendu: { label: 'Suspendu', tone: 'red' },
}
export const ROLE_LABEL = { etudiant: 'Étudiant', entreprise: 'Entreprise', ecole: 'École', admin: 'Administrateur' }
export const ROLE_TONE = { etudiant: 'blue', entreprise: 'green', ecole: 'amber', admin: 'red' }
export const ROLE_HOME = { etudiant: '/etudiant', entreprise: '/entreprise', ecole: '/ecole', admin: '/admin' }

// ---------- Matching ----------
const norm = (s) => (s || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
const LEVEL_RANK = { 'licence 1': 1, 'licence 2': 2, 'licence 3': 3, 'master 1': 4, 'master 2': 5, doctorat: 6 }
const DOMAIN_HINTS = {
  informatique: ['logiciel', 'informatique', 'multimedia', 'reseau', 'intelligence', 'securite', 'genie', 'developpement'],
  design: ['multimedia', 'design', 'art', 'communication'],
  data: ['statistique', 'informatique', 'logiciel', 'intelligence', 'economie', 'math'],
  'reseaux & telecoms': ['reseau', 'telecom', 'informatique'],
  marketing: ['marketing', 'commerce', 'gestion', 'communication', 'multimedia'],
  finance: ['finance', 'gestion', 'comptab', 'economie', 'banque'],
  commerce: ['commerce', 'gestion', 'marketing'],
}

export function computeMatch(student, offer) {
  const s = new Set((student?.skills || []).map(norm))
  const o = new Set((offer?.skills || []).map(norm))
  const inter = [...o].filter((x) => s.has(x)).length
  const union = new Set([...s, ...o]).size || 1
  const skills = o.size ? Math.round(Math.min(1, (inter / o.size) * 0.75 + (inter / union) * 0.25 + (inter ? 0.1 : 0)) * 100) : 60
  const fil = norm(student?.filiere)
  const hints = DOMAIN_HINTS[norm(offer?.domain)] || [norm(offer?.domain)]
  const domain = fil && hints.some((h) => h && fil.includes(h)) ? 100 : fil ? 45 : 60
  const sl = LEVEL_RANK[norm(student?.niveau)] || 3
  const ol = LEVEL_RANK[norm(offer?.niveau)] || 3
  const level = sl >= ol ? 100 : sl === ol - 1 ? 70 : 40
  const loc = offer?.mode === 'teletravail' || norm(offer?.city) === norm(student?.city) || !student?.city ? 100 : offer?.mode === 'hybride' ? 80 : 60
  const total = Math.round(skills * 0.45 + domain * 0.25 + level * 0.15 + loc * 0.15)
  return { total, skills, domain, level, loc }
}

export const scoreTone = (n) => (n >= 80 ? '#16A34A' : n >= 65 ? '#2563EB' : '#D97706')

export const toList = (s) => (Array.isArray(s) ? s : (s || '').split(',').map((x) => x.trim()).filter(Boolean))
