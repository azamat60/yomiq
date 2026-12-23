import { Navigate, Outlet } from 'react-router';
import { useDbError } from '@/db/useDbError';
import { useProfile } from '@/db/useProfile';
import { DbErrorScreen } from '@/shared/ui/DbErrorScreen';
import { SplashScreen } from '@/shared/ui/SplashScreen';

export function OnboardingGate() {
  const profile = useProfile();
  const dbError = useDbError();

  if (profile === undefined) return dbError ? <DbErrorScreen reason={dbError} /> : <SplashScreen />;
  if (!profile) return <Navigate to="/onboarding" replace />;

  return <Outlet />;
}
