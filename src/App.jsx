import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { ToastProvider, Spinner } from './components/ui'
import { PublicLayout, AppLayout } from './components/Layouts'
import { ROLE_HOME } from './lib/utils'

import Landing from './pages/public/Landing'
import { Login, Register } from './pages/public/Auth'
import Academy from './pages/public/Academy'
import { About, Contact, Legal, Privacy, NotFound } from './pages/public/Static'

import StudentDashboard from './pages/student/Dashboard'
import Search from './pages/student/Search'
import OfferDetail from './pages/student/OfferDetail'
import MyApplications from './pages/student/Applications'
import Favorites from './pages/student/Favorites'
import StudentProfile from './pages/student/Profile'

import CompanyDashboard from './pages/company/Dashboard'
import CompanyOffers from './pages/company/Offers'
import OfferForm from './pages/company/OfferForm'
import CompanyOfferView from './pages/company/OfferView'
import Candidates from './pages/company/Candidates'
import CompanyProfile from './pages/company/Profile'
import Conventions from './pages/shared/Conventions'

import SchoolDashboard from './pages/school/Dashboard'
import SchoolStudents from './pages/school/Students'
import StudentFile from './pages/school/StudentFile'
import Internships from './pages/school/Internships'
import SchoolCompanies from './pages/school/Companies'
import PartnerCompany from './pages/school/PartnerCompany'
import Reports from './pages/school/Reports'
import SchoolProfile from './pages/school/Profile'

import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminUserView from './pages/admin/UserView'
import AdminOrgs from './pages/admin/Orgs'
import AdminOffers from './pages/admin/Offers'
import AdminApplications from './pages/admin/Applications'
import Moderation from './pages/admin/Moderation'
import Analytics from './pages/admin/Analytics'
import AdminAcademy from './pages/admin/Academy'

import Messages from './pages/shared/Messages'
import Notifications from './pages/shared/Notifications'
import Settings from './pages/shared/Settings'

function Home() {
  const { profile, loading } = useAuth()
  if (loading) return <Spinner className="h-full" />
  return <Landing loggedRole={profile?.role} />
}
function MySpace() {
  const { profile, loading } = useAuth()
  if (loading) return <Spinner className="h-full" />
  return <Navigate to={profile ? ROLE_HOME[profile.role] : '/connexion'} replace />
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/academy" element={<Academy />} />
              <Route path="/a-propos" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/mentions-legales" element={<Legal />} />
              <Route path="/confidentialite" element={<Privacy />} />
              <Route path="/offres/:id" element={<OfferDetail publicView />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/connexion" element={<Login />} />
            <Route path="/inscription" element={<Register />} />
            <Route path="/inscription/:role" element={<Register />} />
            <Route path="/mon-espace" element={<MySpace />} />

            <Route element={<AppLayout roles={['etudiant']} />}>
              <Route path="/etudiant" element={<StudentDashboard />} />
              <Route path="/etudiant/recherche" element={<Search />} />
              <Route path="/etudiant/offres/:id" element={<OfferDetail />} />
              <Route path="/etudiant/candidatures" element={<MyApplications />} />

              <Route path="/etudiant/conventions" element={<Conventions />} />
              <Route path="/etudiant/favoris" element={<Favorites />} />
              <Route path="/etudiant/academy" element={<Academy inApp />} />
              <Route path="/etudiant/profil" element={<StudentProfile />} />
            </Route>

            <Route element={<AppLayout roles={['entreprise']} />}>
              <Route path="/entreprise" element={<CompanyDashboard />} />
              <Route path="/entreprise/offres" element={<CompanyOffers />} />
              <Route path="/entreprise/offres/nouvelle" element={<OfferForm />} />
              <Route path="/entreprise/offres/:id" element={<CompanyOfferView />} />
              <Route path="/entreprise/offres/:id/modifier" element={<OfferForm edit />} />
              <Route path="/entreprise/candidatures" element={<Candidates />} />
              <Route path="/entreprise/conventions" element={<Conventions />} />
              <Route path="/entreprise/profil" element={<CompanyProfile />} />
            </Route>

            <Route element={<AppLayout roles={['ecole']} />}>
              <Route path="/ecole" element={<SchoolDashboard />} />
              <Route path="/ecole/etudiants" element={<SchoolStudents />} />
              <Route path="/ecole/etudiants/:id" element={<StudentFile />} />
              <Route path="/ecole/stages" element={<Internships />} />
              <Route path="/ecole/conventions" element={<Conventions />} />
              <Route path="/ecole/entreprises" element={<SchoolCompanies />} />
              <Route path="/ecole/entreprises/:id" element={<PartnerCompany />} />
              <Route path="/ecole/rapports" element={<Reports />} />
              <Route path="/ecole/profil" element={<SchoolProfile />} />
            </Route>

            <Route element={<AppLayout roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/utilisateurs" element={<AdminUsers />} />
              <Route path="/admin/utilisateurs/:id" element={<AdminUserView />} />
              <Route path="/admin/entreprises" element={<AdminOrgs kind="entreprise" />} />
              <Route path="/admin/etablissements" element={<AdminOrgs kind="ecole" />} />
              <Route path="/admin/offres" element={<AdminOffers />} />
              <Route path="/admin/candidatures" element={<AdminApplications />} />
              <Route path="/admin/moderation" element={<Moderation />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/academy" element={<AdminAcademy />} />
            </Route>

            <Route element={<AppLayout />}>
              <Route path="/messages" element={<Messages />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/parametres" element={<Settings />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
