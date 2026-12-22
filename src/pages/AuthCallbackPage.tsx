import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { applyTokenAndRefresh } = useAuth();

  useEffect(() => {
    const token = params.get('token');
    const needsOnboarding = params.get('needsOrgOnboarding') === 'true';

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    applyTokenAndRefresh(token)
      .then(() => {
        if (needsOnboarding) {
          navigate('/onboarding', { replace: true });
        } else {
          navigate('/app/dashboard', { replace: true });
        }
      })
      .catch(() => {
        navigate('/login', { replace: true });
      });
  }, [params, applyTokenAndRefresh, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3 text-slate-600">
      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      <p className="text-sm font-medium">Completing Google SSO authentication...</p>
    </div>
  );
}
