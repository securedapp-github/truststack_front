import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { PendingApprovalPage } from '@/pages/PendingApprovalPage';
import { ApiKeysPage } from '@/pages/app/ApiKeysPage';
import { AuditLogsPage } from '@/pages/app/AuditLogsPage';
import { CreditsPlanPage } from '@/pages/app/CreditsPlanPage';
import { DashboardPage } from '@/pages/app/DashboardPage';
import { ServicesPage } from '@/pages/app/ServicesPage';
import { SettingsPage } from '@/pages/app/SettingsPage';
import { SuperAdminPage } from '@/pages/app/SuperAdminPage';
import { UsersPage } from '@/pages/app/UsersPage';
import { VerifyPlaygroundPage } from '@/pages/app/VerifyPlaygroundPage';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
    </div>
  );
}

function RequireOnboarding({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated, needsOrgOnboarding } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!needsOrgOnboarding) return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

function RequirePendingOrg({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated, needsOrgOnboarding, organization } =
    useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsOrgOnboarding) return <Navigate to="/onboarding" replace />;
  if (organization?.status === 'ACTIVE') {
    return <Navigate to="/app/dashboard" replace />;
  }
  return <>{children}</>;
}

function RequireActiveOrg({ children }: { children: React.ReactNode }) {
  const { loading, isAuthenticated, needsOrgOnboarding, organization } =
    useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsOrgOnboarding) return <Navigate to="/onboarding" replace />;
  if (!organization || organization.status !== 'ACTIVE') {
    return <Navigate to="/pending-approval" replace />;
  }
  return <>{children}</>;
}

function RequireSuperAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user?.isSuperAdmin) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route
            path="/onboarding"
            element={
              <RequireOnboarding>
                <OnboardingPage />
              </RequireOnboarding>
            }
          />
          <Route
            path="/pending-approval"
            element={
              <RequirePendingOrg>
                <PendingApprovalPage />
              </RequirePendingOrg>
            }
          />

          <Route
            path="/app"
            element={
              <RequireActiveOrg>
                <AppShell />
              </RequireActiveOrg>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="verify" element={<VerifyPlaygroundPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="credits" element={<CreditsPlanPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="api-keys" element={<ApiKeysPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route
              path="super-admin"
              element={
                <RequireSuperAdmin>
                  <SuperAdminPage />
                </RequireSuperAdmin>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
