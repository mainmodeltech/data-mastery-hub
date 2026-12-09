/**
 * Point d'entree de l'application React.
 */

import { Suspense, lazy } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { CookieBanner } from '@/components/legal/CookieBanner';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { IdleSessionGuard } from '@/components/IdleSessionGuard';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { QUERY_CONFIG } from '@/config/constants';
import ProtectedRoute from '@/components/admin/ProtectedRoute';
import { ACCESS } from '@/lib/permissions';
import AdminPromoCodes from "@/pages/admin/AdminPromoCodes.tsx";
import MasterclassPage from "@/pages/MasterclassPage";
import AdminForgotPassword from "@/pages/admin/AdminForgotPassword.tsx";
import AdminResetPassword from "@/pages/admin/AdminResetPassword.tsx";

// L'espace apprenant est aussi ouvert au personnel (aperçu depuis l'éditeur de formation)

// ============================================================
// Lazy loading des pages
// ============================================================

// Pages publiques
const Index = lazy(() => import('./pages/Index'));
const About = lazy(() => import('./pages/About'));
const Formations = lazy(() => import('./pages/Formations'));
const FormationDetail = lazy(() => import('./pages/FormationDetail'));
const Alumni = lazy(() => import('./pages/Alumni'));
const Orientation = lazy(() => import('./pages/Orientation'));
const Contact = lazy(() => import('./pages/Contact'));
const Connexion = lazy(() => import('./pages/Connexion'));
const ConnexionLien = lazy(() => import('./pages/ConnexionLien'));
const Espace = lazy(() => import('./pages/Espace'));
const MesFormations = lazy(() => import('./pages/MesFormations'));
const CoursePlayer = lazy(() => import('./pages/CoursePlayer'));
const Evaluations = lazy(() => import('./pages/Evaluations'));
const QuizRunner = lazy(() => import('./pages/QuizRunner'));
const EspaceEvaluations = lazy(() => import('./pages/EspaceEvaluations'));
const EspaceSimulateur = lazy(() => import('./pages/EspaceSimulateur'));
const EspaceSimulateurTentative = lazy(() => import('./pages/EspaceSimulateurTentative'));
const EspaceSimulateurRapport = lazy(() => import('./pages/EspaceSimulateurRapport'));
const EspaceCertificats = lazy(() => import('./pages/EspaceCertificats'));
const EspaceCalendrier = lazy(() => import('./pages/EspaceCalendrier'));
const EspaceRessources = lazy(() => import('./pages/EspaceRessources'));
const EspaceProfil = lazy(() => import('./pages/EspaceProfil'));
const Coaching = lazy(() => import('./pages/Coaching'));
const CoachingDemande = lazy(() => import('./pages/CoachingDemande'));
const CoachingPaiement = lazy(() => import('./pages/CoachingPaiement'));
const AdminCoaching = lazy(() => import('./pages/admin/AdminCoaching'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AdminTextesLegaux = lazy(() => import('./pages/admin/AdminTextesLegaux'));
const Entreprises = lazy(() => import('./pages/Entreprises'));
const Simulateur = lazy(() => import('./pages/Simulateur'));
const SimulateurPaiement = lazy(() => import('./pages/SimulateurPaiement'));
const Ressources = lazy(() => import('./pages/Ressources'));
const Partenaires = lazy(() => import('./pages/Partenaires'));
const Paiement = lazy(() => import('./pages/Paiement'));
const Certificat = lazy(() => import('./pages/Certificat'));
const NewsletterConfirmation = lazy(() => import('./pages/NewsletterToken').then((m) => ({ default: m.NewsletterConfirmation })));
const NewsletterUnsubscribe = lazy(() => import('./pages/NewsletterToken').then((m) => ({ default: m.NewsletterUnsubscribe })));
const NotFound = lazy(() => import('./pages/NotFound'));

// Pages admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminMonEspace = lazy(() => import('./pages/admin/AdminMonEspace'));
const AdminBootcamps = lazy(() => import('./pages/admin/AdminBootcamps'));
const AdminBootcampForm = lazy(() => import('./pages/admin/BootcampForm'));
const AdminAllSessions = lazy(() => import('./pages/admin/AdminAllSessions'));
const AdminCandidatures = lazy(() => import('./pages/admin/AdminCandidatures'));
const AdminPaiements = lazy(() => import('./pages/admin/AdminPaiements'));
const AdminFormationEditor = lazy(() => import('./pages/admin/AdminFormationEditor'));
const AdminQuizBank = lazy(() => import('./pages/admin/AdminQuizBank'));
const AdminSessionSuivi = lazy(() => import('./pages/admin/AdminSessionSuivi'));
const AdminLearnerProgress = lazy(() => import('./pages/admin/AdminLearnerProgress'));
const AdminSuivi = lazy(() => import('./pages/admin/AdminSuivi'));
const AdminQuizResults = lazy(() => import('./pages/admin/AdminQuizResults'));
const AdminApprenants = lazy(() => import('./pages/admin/AdminApprenants'));
const AdminNewsletter = lazy(() => import('./pages/admin/AdminNewsletter'));
const AdminContenus = lazy(() => import('./pages/admin/AdminContenus'));
const AdminFactures = lazy(() => import('./pages/admin/AdminFactures'));
const AdminCertificats = lazy(() => import('./pages/admin/AdminCertificats'));
const EspaceHorsLigne = lazy(() => import('./pages/EspaceHorsLigne'));
const EspaceCommunaute = lazy(() => import('./pages/EspaceCommunaute'));
const AdminCommunaute = lazy(() => import('./pages/admin/AdminCommunaute'));
const EspacePaiements = lazy(() => import('./pages/EspacePaiements'));
const AdminEmails = lazy(() => import('./pages/admin/AdminEmails'));
const AdminComptes = lazy(() => import('./pages/admin/AdminComptes'));
const AdminProfils = lazy(() => import('./pages/admin/AdminProfils'));
const AdminSimulateur = lazy(() => import('./pages/admin/AdminSimulateur'));
const AdminAudit = lazy(() => import('./pages/admin/AdminAudit'));
const AdminReglagesPaiement = lazy(() => import('./pages/admin/AdminReglagesPaiement'));
const AdminPropositions = lazy(() => import('./pages/admin/AdminPropositions'));
const AdminDomaines = lazy(() => import('./pages/admin/AdminDomaines'));
const AdminPartenaires = lazy(() => import('./pages/admin/AdminPartenaires'));
const AdminTemoignages = lazy(() => import('./pages/admin/AdminTemoignages'));
const AdminMasterclassPage = lazy(() => import('./pages/admin/AdminMasterclassPage.tsx'));
const AdminAlumni = lazy(() => import('./pages/admin/AdminAlumni'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));

// Lot 0 design-system — dev-only visual check, absent from production builds
const DesignSystemPreview = lazy(() => import('./pages/_dev/DesignSystemPreview'));


// ============================================================
// Configuration React Query
// ============================================================

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_CONFIG.staleTime,
      gcTime: QUERY_CONFIG.gcTime,
      retry: QUERY_CONFIG.retryCount,
      refetchOnWindowFocus: QUERY_CONFIG.refetchOnWindowFocus,
    },
  },
});

// ============================================================
// Composant de chargement
// ============================================================

function PageLoader() {
  return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </div>
      </div>
  );
}

// ============================================================
// App
// ============================================================

const App = () => (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <IdleSessionGuard />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* ── Site public ─────────────────────────────── */}
                  <Route path="/" element={<Index />} />
                  <Route path="/a-propos" element={<About />} />
                  {/*<Route path="/services" element={<Services />} />*/}
                  {/* Lot 1 — catalogue par domaines. L'ancien /bootcamps y redirige. */}
                  <Route path="/bootcamps" element={<Navigate to="/formations" replace />} />
                  <Route path="/formations" element={<Formations />} />
                  <Route path="/formations/:slug" element={<FormationDetail />} />
                  <Route path="/alumni" element={<Alumni />} />
                  <Route path="/orientation" element={<Orientation />} />
                  <Route path="/contact" element={<Contact />} />
                  {/* Lot 2 — nouvelles pages publiques (docs/design/README.md §2) */}
                  <Route path="/coaching" element={<Coaching />} />
                  <Route path="/cgu" element={<LegalPage code="CGU" />} />
                  <Route path="/cgv" element={<LegalPage code="CGV" />} />
                  <Route path="/confidentialite" element={<LegalPage code="PRIVACY" />} />
                  <Route path="/mentions-legales" element={<LegalPage code="MENTIONS" />} />
                  <Route path="/coaching/demande" element={<CoachingDemande />} />
                  <Route path="/coaching/paiement/:token" element={<CoachingPaiement />} />
                  <Route path="/entreprises" element={<Entreprises />} />
                  <Route path="/simulateur-pl-300" element={<Simulateur />} />
                  <Route path="/simulateur-pl-300/paiement" element={<SimulateurPaiement />} />
                  <Route path="/ressources" element={<Ressources />} />
                  <Route path="/partenaires" element={<Partenaires />} />
                  <Route path="/masterclass/power-bi-dashboard" element={<MasterclassPage />} />

                  {/* Lien de paiement envoyé au candidat accepté (jeton = seul secret) */}
                  <Route path="/paiement/:token" element={<Paiement />} />
                  {/* Vérification publique d'un certificat (cible du QR code et de l'e-mail) */}
                  <Route path="/certificats/:publicId" element={<Certificat />} />
                  <Route path="/newsletter/confirmation" element={<NewsletterConfirmation />} />
                  <Route path="/newsletter/desinscription" element={<NewsletterUnsubscribe />} />

                  {/* ── Connexion unique + espace apprenant (Lot 3) ─ */}
                  <Route path="/connexion" element={<Connexion />} />
                  <Route path="/connexion/lien" element={<ConnexionLien />} />
                  {/* Le personnel y accède aussi : bouton « Aperçu apprenant » de l'éditeur de formation */}
                  <Route path="/espace" element={<ProtectedRoute learnerArea><Espace /></ProtectedRoute>} />
                  <Route path="/espace/formations" element={<ProtectedRoute learnerArea><MesFormations /></ProtectedRoute>} />
                  <Route path="/espace/formations/:id" element={<ProtectedRoute learnerArea><CoursePlayer /></ProtectedRoute>} />
                  <Route path="/espace/formations/:id/lecons/:lessonId" element={<ProtectedRoute learnerArea><CoursePlayer /></ProtectedRoute>} />
                  {/* Lot 6 — évaluations (quiz, projet final, conditions du certificat) */}
                  <Route path="/espace/calendrier" element={<ProtectedRoute learnerArea><EspaceCalendrier /></ProtectedRoute>} />
                  <Route path="/espace/ressources" element={<ProtectedRoute learnerArea><EspaceRessources /></ProtectedRoute>} />
                  <Route path="/espace/hors-ligne" element={<ProtectedRoute learnerArea><EspaceHorsLigne /></ProtectedRoute>} />
                  <Route path="/espace/communaute" element={<ProtectedRoute learnerArea><EspaceCommunaute /></ProtectedRoute>} />
                  <Route path="/espace/paiements" element={<ProtectedRoute learnerArea><EspacePaiements /></ProtectedRoute>} />
                  <Route path="/espace/profil" element={<ProtectedRoute learnerArea><EspaceProfil /></ProtectedRoute>} />
                  <Route path="/espace/certificats" element={<ProtectedRoute learnerArea><EspaceCertificats /></ProtectedRoute>} />
                  <Route path="/espace/evaluations" element={<ProtectedRoute learnerArea><EspaceEvaluations /></ProtectedRoute>} />
                  <Route path="/espace/simulateur" element={<ProtectedRoute learnerArea><EspaceSimulateur /></ProtectedRoute>} />
                  <Route path="/espace/simulateur/tentatives/:id" element={<ProtectedRoute learnerArea><EspaceSimulateurTentative /></ProtectedRoute>} />
                  <Route path="/espace/simulateur/tentatives/:id/rapport" element={<ProtectedRoute learnerArea><EspaceSimulateurRapport /></ProtectedRoute>} />
                  <Route path="/espace/formations/:id/evaluations" element={<ProtectedRoute learnerArea><Evaluations /></ProtectedRoute>} />
                  <Route path="/espace/formations/:id/evaluations/:quizId" element={<ProtectedRoute learnerArea><QuizRunner /></ProtectedRoute>} />

                  {/* ── Backoffice admin ─────────────────────────── */}
                  <Route path="/admin/login"          element={<Navigate to="/connexion" replace />} />
                  <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
                  {/* Chemins neutres : le lien d'invitation / de réinitialisation envoyé aux apprenants */}
                  <Route path="/mot-de-passe-oublie" element={<AdminForgotPassword />} />
                  <Route path="/reinitialiser-mot-de-passe" element={<AdminResetPassword />} />
                  <Route path="/admin/reset-password"  element={<AdminResetPassword />} />

                  <Route path="/admin/espace" element={<ProtectedRoute permissions={ACCESS.ESPACE}><AdminMonEspace /></ProtectedRoute>} />
                  <Route path="/admin" element={<ProtectedRoute permissions={ACCESS.DASHBOARD}><AdminDashboard /></ProtectedRoute>} />

                  {/* Bootcamps */}
                  <Route path="/admin/bootcamps" element={<ProtectedRoute permissions={ACCESS.CATALOG}><AdminBootcamps /></ProtectedRoute>} />
                  <Route path="/admin/bootcamps/new" element={<ProtectedRoute permissions={ACCESS.CATALOG}><AdminBootcampForm /></ProtectedRoute>} />
                  <Route path="/admin/bootcamps/:id/edit" element={<ProtectedRoute permissions={ACCESS.CATALOG}><AdminBootcampForm /></ProtectedRoute>} />

                  {/* Sessions bootcamp */}
                  <Route path="/admin/bootcamp-sessions" element={<ProtectedRoute permissions={ACCESS.CATALOG}><AdminAllSessions /></ProtectedRoute>} />




                  {/* Autres sections */}
                  <Route path="/admin/lessons/:lessonId/quiz" element={<ProtectedRoute permissions={ACCESS.PROGRAM}><AdminQuizBank /></ProtectedRoute>} />
                  <Route path="/admin/espace/formations/:id/proposition" element={<ProtectedRoute permissions={ACCESS.PROGRAM_PROPOSE}><AdminFormationEditor /></ProtectedRoute>} />
                  <Route path="/admin/propositions" element={<ProtectedRoute permissions={ACCESS.PROPOSALS_REVIEW}><AdminPropositions /></ProtectedRoute>} />
                  <Route path="/admin/formations/:id" element={<ProtectedRoute permissions={ACCESS.PROGRAM}><AdminFormationEditor /></ProtectedRoute>} />
                  <Route path="/admin/formations/:id/apercu" element={<ProtectedRoute permissions={ACCESS.PROGRAM}><CoursePlayer preview /></ProtectedRoute>} />
                  <Route path="/admin/formations/:id/apercu/lecons/:lessonId" element={<ProtectedRoute permissions={ACCESS.PROGRAM}><CoursePlayer preview /></ProtectedRoute>} />
                  <Route path="/admin/apprenants" element={<ProtectedRoute permissions={ACCESS.LEARNERS}><AdminApprenants /></ProtectedRoute>} />
                  <Route path="/admin/newsletter" element={<ProtectedRoute permissions={ACCESS.NEWSLETTER}><AdminNewsletter /></ProtectedRoute>} />
                  <Route path="/admin/contenus" element={<ProtectedRoute permissions={ACCESS.SITE_CONTENT}><AdminContenus /></ProtectedRoute>} />
                  <Route path="/admin/communaute" element={<ProtectedRoute permissions={ACCESS.COMMUNITY}><AdminCommunaute /></ProtectedRoute>} />
                  <Route path="/admin/factures" element={<ProtectedRoute permissions={ACCESS.INVOICES}><AdminFactures /></ProtectedRoute>} />
                  <Route path="/admin/certificats" element={<ProtectedRoute permissions={ACCESS.CERTIFICATES}><AdminCertificats /></ProtectedRoute>} />
                  <Route path="/admin/emails" element={<ProtectedRoute permissions={ACCESS.EMAILS}><AdminEmails /></ProtectedRoute>} />
                  <Route path="/admin/comptes" element={<ProtectedRoute permissions={ACCESS.ACCOUNTS}><AdminComptes /></ProtectedRoute>} />
                  <Route path="/admin/simulateur" element={<ProtectedRoute permissions={ACCESS.SIMULATOR}><AdminSimulateur /></ProtectedRoute>} />
                  <Route path="/admin/profils" element={<ProtectedRoute permissions={ACCESS.PROFILES}><AdminProfils /></ProtectedRoute>} />
                  <Route path="/admin/audit" element={<ProtectedRoute permissions={ACCESS.AUDIT}><AdminAudit /></ProtectedRoute>} />
                  <Route path="/admin/coaching" element={<ProtectedRoute permissions={ACCESS.COACHING}><AdminCoaching /></ProtectedRoute>} />
                  <Route path="/admin/textes-legaux" element={<ProtectedRoute permissions={ACCESS.LEGAL}><AdminTextesLegaux /></ProtectedRoute>} />
                  <Route path="/admin/reglages-paiement" element={<ProtectedRoute permissions={ACCESS.PAYMENT_SETTINGS}><AdminReglagesPaiement /></ProtectedRoute>} />
                  <Route path="/admin/domaines" element={<ProtectedRoute permissions={ACCESS.CATALOG}><AdminDomaines /></ProtectedRoute>} />
                  <Route path="/admin/partenaires" element={<ProtectedRoute permissions={ACCESS.PARTNERS}><AdminPartenaires /></ProtectedRoute>} />
                  <Route path="/admin/suivi" element={<ProtectedRoute permissions={ACCESS.SESSION_FOLLOW}><AdminSuivi /></ProtectedRoute>} />
                  <Route path="/admin/suivi/quiz/:quizId" element={<ProtectedRoute permissions={ACCESS.SESSION_FOLLOW}><AdminQuizResults /></ProtectedRoute>} />
                  <Route path="/admin/sessions/:id" element={<ProtectedRoute permissions={ACCESS.SESSION_FOLLOW}><AdminSessionSuivi /></ProtectedRoute>} />
                  <Route path="/admin/sessions/:id/apprenants/:learnerId" element={<ProtectedRoute permissions={ACCESS.SESSION_FOLLOW}><AdminLearnerProgress /></ProtectedRoute>} />
                  <Route path="/admin/paiements" element={<ProtectedRoute permissions={ACCESS.PAYMENTS}><AdminPaiements /></ProtectedRoute>} />
                  <Route path="/admin/candidatures" element={<ProtectedRoute permissions={ACCESS.APPLICATIONS}><AdminCandidatures /></ProtectedRoute>} />
                  <Route path="/admin/inscriptions" element={<Navigate to="/admin/candidatures?etape=ARCHIVED" replace />} />
                  <Route path="/admin/promo-codes" element={<ProtectedRoute permissions={ACCESS.PROMO}><AdminPromoCodes /></ProtectedRoute>} />
                  <Route path="/admin/temoignages" element={<ProtectedRoute permissions={ACCESS.SITE_CONTENT}><AdminTemoignages /></ProtectedRoute>} />
                  <Route path="/admin/masterclass" element={<ProtectedRoute permissions={ACCESS.MASTERCLASS}><AdminMasterclassPage /></ProtectedRoute>} />
                  <Route path="/admin/alumni" element={<ProtectedRoute permissions={ACCESS.SITE_CONTENT}><AdminAlumni /></ProtectedRoute>} />
                  <Route path="/admin/projets" element={<ProtectedRoute permissions={ACCESS.SITE_CONTENT}><AdminProjects /></ProtectedRoute>} />
                  <Route path="/admin/messages" element={<ProtectedRoute permissions={ACCESS.MESSAGES}><AdminMessages /></ProtectedRoute>} />


                  {import.meta.env.DEV && (
                    <Route path="/_dev/design-system" element={<DesignSystemPreview />} />
                  )}

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              <CookieBanner />
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
);

export default App;
