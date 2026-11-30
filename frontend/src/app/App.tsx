import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser, setLoading } from '@/store/slices/authSlice';
import { useGetMeQuery } from '@/store/api/apiSlice';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingScreen } from '@/components/shared/LoadingScreen';

// Lazy-load pages for code splitting
const LandingPage = lazy(() => import('@/routes/LandingPage'));
const LoginPage = lazy(() => import('@/routes/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/routes/auth/RegisterPage'));
const WorkspacePage = lazy(() => import('@/routes/workspace/WorkspacePage'));
const OverviewPage = lazy(() => import('@/routes/workspace/OverviewPage'));
const TutorPage = lazy(() => import('@/routes/workspace/TutorPage'));
const KnowledgePage = lazy(() => import('@/routes/workspace/KnowledgePage'));
const PracticePage = lazy(() => import('@/routes/workspace/PracticePage'));
const ConceptsPage = lazy(() => import('@/routes/workspace/ConceptsPage'));
const RoadmapPage = lazy(() => import('@/routes/workspace/RoadmapPage'));
const ProgressPage = lazy(() => import('@/routes/workspace/ProgressPage'));
const NotesPage = lazy(() => import('@/routes/workspace/NotesPage'));
const SettingsPage = lazy(() => import('@/routes/workspace/SettingsPage'));

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const { data: user, isLoading, isError } = useGetMeQuery(undefined, { skip: !token });

  useEffect(() => {
    if (user) {
      dispatch(setUser(user));
    } else if (!isLoading) {
      dispatch(setLoading(false));
    }
  }, [user, isLoading, dispatch]);

  useEffect(() => {
    if (isError) {
      dispatch(setLoading(false));
    }
  }, [isError, dispatch]);

  if (token && isLoading) return <LoadingScreen />;
  return <>{children}</>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const token = useAppSelector((s) => s.auth.token);

  // Allow access in dev mode without auth (token = 'dev')
  if (!isAuthenticated && !token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthInitializer>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected workspace routes */}
          <Route
            path="/workspace"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="tutor" element={<TutorPage />} />
            <Route path="tutor/:conversationId" element={<TutorPage />} />
            <Route path="knowledge" element={<KnowledgePage />} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="concepts" element={<ConceptsPage />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="notes" element={<NotesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Legacy workspace redirect */}
          <Route path="/workspace/:id/*" element={<WorkspacePage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthInitializer>
  );
}

