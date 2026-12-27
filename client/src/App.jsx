import { lazy, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AuthProvider } from './shared/context/AuthContext';
import { ThemeProvider } from './shared/context/ThemeContext';
import { RootErrorFallback } from './shared/ui/ErrorFallbacks';
import { SkeletonPage } from './shared/ui/SkeletonPage';

const FeedPage = lazy(() =>
  import('./features/threads/FeedPage').then((mod) => ({ default: mod.FeedPage }))
);
const ThreadDetailPage = lazy(() =>
  import('./features/threads/ThreadDetailPage').then((mod) => ({ default: mod.ThreadDetailPage }))
);
const NewThreadPage = lazy(() =>
  import('./features/threads/NewThreadPage').then((mod) => ({ default: mod.NewThreadPage }))
);
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((mod) => ({ default: mod.SettingsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);

function LegacyPostRedirect() {
  const { id } = useParams();
  return <Navigate to={`/threads/${id}`} replace />;
}

export function App() {
  return (
    <ErrorBoundary FallbackComponent={RootErrorFallback}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<SkeletonPage />}>
              <Routes>
                <Route path="/" element={<AppLayout />}>
                  <Route index element={<FeedPage />} />
                  <Route path="threads/new" element={<NewThreadPage />} />
                  <Route path="threads/:id" element={<ThreadDetailPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="new" element={<Navigate to="/threads/new" replace />} />
                  <Route path="posts/:id" element={<LegacyPostRedirect />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
