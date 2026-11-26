import { createBrowserRouter } from 'react-router';
import { AppLayout } from './AppLayout';
import { OnboardingGate } from './OnboardingGate';
import { DiaryPage } from '@/features/diary/DiaryPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { lazyChunk } from '@/shared/lib/lazyChunk';

// The charts and block renderers are dead weight on the diary's first paint.
const CoachPage = lazyChunk(() =>
  import('@/features/coach/CoachPage').then((module) => ({ default: module.CoachPage })),
);
const WeightPage = lazyChunk(() =>
  import('@/features/weight/WeightPage').then((module) => ({ default: module.WeightPage })),
);
const WorkoutsPage = lazyChunk(() =>
  import('@/features/workouts/WorkoutsPage').then((module) => ({ default: module.WorkoutsPage })),
);
const FavoritesPage = lazyChunk(() =>
  import('@/features/favorites/FavoritesPage').then((module) => ({ default: module.FavoritesPage })),
);

export const router = createBrowserRouter([
  {
    element: <OnboardingGate />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DiaryPage /> },
          { path: '/coach', element: <CoachPage /> },
          { path: '/weight', element: <WeightPage /> },
          { path: '/workouts', element: <WorkoutsPage /> },
          { path: '/favorites', element: <FavoritesPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '/onboarding', element: <OnboardingPage /> },
]);
