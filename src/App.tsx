import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { ToastStack } from './components/ui/ToastStack';
import { EmailInboxDrawer } from './components/ui/EmailInboxDrawer';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { TemplatesPage } from './pages/public/TemplatesPage';
import { TemplateDetailsPage } from './pages/public/TemplateDetailsPage';
import { TemplatePreviewPage } from './pages/public/TemplatePreviewPage';
import { PublicMicrositePage } from './pages/public/PublicMicrositePage';
import { UseCaseDetailPage, UseCasesPage } from './pages/public/UseCasesPages';
import {
  CustomDesignPage,
  FeaturesPage,
  HowItWorksPage,
  PricingPage,
  ShowcasePage,
} from './pages/public/PlatformInfoPages';
import {
  AboutPage,
  BlogPostPage,
  ContactPage,
  FaqPage,
  HelpArticlePage,
  HelpCentrePage,
  ResourcesPage,
} from './pages/public/ResourcesAndCompanyPages';
import { LegalPage, NotFoundPage, SystemStatusPage } from './pages/public/LegalAndSystemPages';

// Auth Pages
import {
  AuthStatusPage,
  AuthVerifyPage,
  ForgotPasswordPage,
  OnboardingPage,
  ResetPasswordPage,
  SignInPage,
  SignUpPage,
} from './pages/auth/AuthPages';

// Creation & Builder
import { CreateExperiencePage } from './pages/creation/CreateExperiencePage';
import { ProBuilderPage } from './pages/builder/ProBuilderPage';

// Customer Dashboard Pages
import { DashboardOverviewPage } from './pages/dashboard/DashboardOverviewPage';
import { DashboardTemplatesPage, MyExperiencesPage } from './pages/dashboard/MyExperiencesPage';
import { ProjectWorkspacePage } from './pages/dashboard/ProjectWorkspacePage';
import {
  DashboardAnalyticsPage,
  DashboardCustomDesignPage,
  DashboardGuestsHubPage,
  DashboardNotificationsPage,
  DashboardRegistrationsQrPage,
  DashboardRequestsPage,
} from './pages/dashboard/DashboardHubPages';
import {
  DashboardBillingPage,
  DashboardHelpPage,
  DashboardProfilePage,
  DashboardSettingsPage,
} from './pages/dashboard/DashboardAccountPages';

// Admin Console Pages
import { AdminOverviewPage, AdminUsersPage } from './pages/admin/AdminOverviewAndUsersPage';
import {
  AdminCategoriesPage,
  AdminTemplateImporterPage,
  AdminTemplatesPage,
} from './pages/admin/AdminTemplatesAndImporterPage';
import {
  AdminContentPage,
  AdminCustomOrdersPage,
  AdminEnquiriesPage,
  AdminLogsPage,
  AdminPaymentsPage,
  AdminProjectsPage,
  AdminSettingsPage,
} from './pages/admin/AdminOperationsPages';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, hydrated } = usePlatform();
  const location = useLocation();

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] foyer-grid-fine flex items-center justify-center text-sm text-[#5C5768]">
        Loading workspace...
      </div>
    );
  }
  if (!currentUser) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/auth/sign-in?redirect=${redirect}`} replace />;
  }
  return <>{children}</>;
};

const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, hydrated } = usePlatform();
  const location = useLocation();

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#181522] text-[#FCFBF7] flex items-center justify-center text-sm">
        Loading administration console...
      </div>
    );
  }
  if (!currentUser) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/auth/sign-in?redirect=${redirect}`} replace />;
  }
  if (currentUser.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/templates/:slug" element={<TemplateDetailsPage />} />
        <Route path="/use-cases" element={<UseCasesPage />} />
        <Route path="/use-cases/:slug" element={<UseCaseDetailPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/showcase" element={<ShowcasePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/custom-design" element={<CustomDesignPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/resources/:slug" element={<BlogPostPage />} />
        <Route path="/help" element={<HelpCentrePage />} />
        <Route path="/help/:slug" element={<HelpArticlePage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Legal & System Pages */}
        <Route path="/legal/privacy" element={<LegalPage doc="privacy" />} />
        <Route path="/legal/terms" element={<LegalPage doc="terms" />} />
        <Route path="/legal/cookies" element={<LegalPage doc="cookies" />} />
        <Route path="/legal/guidelines" element={<LegalPage doc="guidelines" />} />
        <Route path="/system/error" element={<SystemStatusPage mode="error" />} />
        <Route path="/system/maintenance" element={<SystemStatusPage mode="maintenance" />} />

        {/* Authentication Flows */}
        <Route path="/auth/sign-in" element={<SignInPage />} />
        <Route path="/auth/sign-up" element={<SignUpPage />} />
        <Route path="/auth/onboarding" element={<OnboardingPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/verify" element={<AuthVerifyPage />} />
        <Route path="/auth/success" element={<AuthStatusPage status="success" />} />
        <Route path="/auth/error" element={<AuthStatusPage status="error" />} />

        {/* Fallback 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Isolated Live Template Preview & Public Microsite Routes */}
      <Route path="/templates/:slug/preview" element={<TemplatePreviewPage />} />
      <Route path="/m/:slug" element={<PublicMicrositePage />} />

      {/* Guided Creation & Optional Pro Visual Builder */}
      <Route
        path="/create"
        element={
          <RequireAuth>
            <CreateExperiencePage />
          </RequireAuth>
        }
      />
      <Route
        path="/builder"
        element={
          <RequireAuth>
            <ProBuilderPage />
          </RequireAuth>
        }
      />

      {/* Customer Dashboard */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardOverviewPage />} />
        <Route path="experiences" element={<MyExperiencesPage />} />
        <Route path="templates" element={<DashboardTemplatesPage />} />
        <Route path="saved" element={<DashboardTemplatesPage savedOnly />} />
        <Route path="projects/:id" element={<ProjectWorkspacePage />} />
        <Route path="guests" element={<DashboardGuestsHubPage />} />
        <Route path="registrations" element={<DashboardRegistrationsQrPage />} />
        <Route path="analytics" element={<DashboardAnalyticsPage />} />
        <Route path="notifications" element={<DashboardNotificationsPage />} />
        <Route path="custom-design" element={<DashboardCustomDesignPage />} />
        <Route path="requests" element={<DashboardRequestsPage />} />
        <Route path="profile" element={<DashboardProfilePage />} />
        <Route path="billing" element={<DashboardBillingPage />} />
        <Route path="settings" element={<DashboardSettingsPage />} />
        <Route path="help" element={<DashboardHelpPage />} />
      </Route>

      {/* Administration Console */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="templates" element={<AdminTemplatesPage />} />
        <Route path="importer" element={<AdminTemplateImporterPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="custom-orders" element={<AdminCustomOrdersPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="logs" element={<AdminLogsPage />} />
      </Route>
    </Routes>
  );
};

export default function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <ToastStack />
        <EmailInboxDrawer />
      </BrowserRouter>
    </PlatformProvider>
  );
}
