import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { getThreads } from '../services/threads.service';
import { useAuth } from '../shared/context/AuthContext';
import { useTheme } from '../shared/context/ThemeContext';
import { Button } from '../shared/ui/Button';
import { PageErrorFallback } from '../shared/ui/ErrorFallbacks';
import { SkeletonPage } from '../shared/ui/SkeletonPage';

function navLinkClass({ isActive }) {
  return ['site-nav__link', isActive ? 'site-nav__link--active' : ''].filter(Boolean).join(' ');
}

function deriveTopTopic(threads) {
  if (!Array.isArray(threads) || threads.length === 0) {
    return 'All topics';
  }
  const counts = new Map();
  for (const thread of threads) {
    for (const tag of thread.tags || []) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  let topTag = 'All topics';
  let maxCount = 0;
  for (const [tag, count] of counts.entries()) {
    if (count > maxCount) {
      topTag = tag;
      maxCount = count;
    }
  }
  return topTag;
}

function DefaultHeader() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const nextThemeLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand-mark" aria-label="Threadbase Home">
          <span className="brand-mark__square" aria-hidden="true">
            T
          </span>
          <span>Threadbase</span>
        </Link>

        <nav className="site-nav" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Feed
          </NavLink>
          <NavLink to="/threads/new" className={navLinkClass}>
            New Thread
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            Settings
          </NavLink>
        </nav>

        <div className="site-nav__actions">
          {isAuthenticated && user ? (
            <Link
              to="/settings"
              className="auth-pill"
              aria-label={`Signed in as ${user.username}. Open settings`}
            >
              @{user.username}
            </Link>
          ) : (
            <Link to="/settings" className="auth-pill auth-pill--guest">
              Sign In
            </Link>
          )}

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            aria-pressed={isDark}
          >
            <span className="theme-toggle__dot" aria-hidden="true" />
            <span className="theme-toggle__label">{theme === 'light' ? 'Light' : 'Dark'}</span>
          </button>

          <Button as={Link} to="/threads/new" variant="primary" size="sm">
            New Thread
          </Button>
        </div>
      </div>
    </header>
  );
}

function DefaultFooter() {
  const { user, isAuthenticated } = useAuth();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <div className="brand-mark">
            <span className="brand-mark__square" aria-hidden="true">
              T
            </span>
            <span>Threadbase</span>
          </div>
          <p className="site-footer__copy">
            Technical threads on backend systems, PostgreSQL, and React. Backed by local mock data.
          </p>
        </div>

        <div>
          <h3 className="site-footer__heading">Navigate</h3>
          <ul className="site-footer__list">
            <li>
              <Link to="/">Feed</Link>
            </li>
            <li>
              <Link to="/threads/new">New Thread</Link>
            </li>
            <li>
              <Link to="/settings">Settings</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="site-footer__heading">Workspace</h3>
          <ul className="site-footer__list">
            <li>Data: Local mock service</li>
            <li>Schema: docs/api-contract.md</li>
            <li>{isAuthenticated && user ? `Signed in as @${user.username}` : 'Signed out'}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function AppLayout({ header, sidebar, children }) {
  const location = useLocation();
  const { user: currentUser } = useAuth();
  const [totalThreads, setTotalThreads] = useState(0);
  const [activeTopicHint, setActiveTopicHint] = useState('All topics');
  const isMountedRef = useRef(true);
  const summaryRequestIdRef = useRef(0);

  useEffect(() => {
    console.log('AppLayout mounted');
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const refreshThreadCount = useCallback(() => {
    const requestId = ++summaryRequestIdRef.current;
    return getThreads()
      .then((res) => {
        if (!isMountedRef.current || requestId !== summaryRequestIdRef.current) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        setTotalThreads(rows.length);
        setActiveTopicHint(deriveTopTopic(rows));
      })
      .catch(() => {
        // Keep shell resilient if background summary fetch fails
      });
  }, []);

  useEffect(() => {
    refreshThreadCount();
  }, [refreshThreadCount]);

  const outletContext = useMemo(
    () => ({
      totalThreads,
      activeTopicHint,
      currentUser,
      refreshThreadCount,
    }),
    [totalThreads, activeTopicHint, currentUser, refreshThreadCount]
  );

  const resolvedHeader = header === undefined ? <DefaultHeader /> : header;
  const hasSidebar = Boolean(sidebar);
  const content = children === undefined ? <Outlet context={outletContext} /> : children;

  return (
    <div className="app-shell">
      {resolvedHeader}

      <main className="app-main">
        <div
          className={['app-shell__body', hasSidebar ? 'app-shell__body--with-sidebar' : '']
            .filter(Boolean)
            .join(' ')}
        >
          {hasSidebar && (
            <aside className="app-shell__sidebar" aria-label="Sidebar">
              {sidebar}
            </aside>
          )}
          <div className="app-shell__content">
            <ErrorBoundary FallbackComponent={PageErrorFallback} resetKeys={[location.pathname]}>
              <Suspense fallback={<SkeletonPage />}>{content}</Suspense>
            </ErrorBoundary>
          </div>
        </div>
      </main>

      <DefaultFooter />
    </div>
  );
}
