import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api, getStoredToken, setStoredToken } from '@/lib/api';
import type { AuthUser, OrganizationSummary } from '@/types/api';

interface AuthContextValue {
  user: AuthUser | null;
  organization: OrganizationSummary | null;
  needsOrgOnboarding: boolean;
  loading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  applyTokenAndRefresh: (token: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] =
    useState<OrganizationSummary | null>(null);
  const [needsOrgOnboarding, setNeedsOrgOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setOrganization(null);
      setNeedsOrgOnboarding(false);
      setLoading(false);
      return;
    }

    try {
      const profile = await api.me();
      setUser(profile.user);
      setOrganization(profile.organization);
      setNeedsOrgOnboarding(profile.needsOrgOnboarding);
    } catch {
      setStoredToken(null);
      setUser(null);
      setOrganization(null);
      setNeedsOrgOnboarding(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const applyTokenAndRefresh = useCallback(
    async (token: string) => {
      setLoading(true);
      setStoredToken(token);
      await refreshSession();
    },
    [refreshSession],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setOrganization(null);
    setNeedsOrgOnboarding(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        needsOrgOnboarding,
        loading,
        isAuthenticated: Boolean(user),
        refreshSession,
        applyTokenAndRefresh,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
