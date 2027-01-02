import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { getThreads } from '../services/threads.service';
import { useAuth } from '../shared/context/AuthContext';
import { useTheme } from '../shared/context/ThemeContext';
import { Button } from '../shared/ui/Button';
import { PageErrorFallback } from '../shared/ui/ErrorFallbacks';
import { SkeletonPage } from '../shared/ui/SkeletonPage';

function railNavLinkClass({ isActive }) {
  return ['rail-nav__link', isActive ? 'rail-nav__link--active' : ''].filter(Boolean).join(' ');
}

function mobileNavLinkClass({ isActive }) {
  return ['mobile-nav__link', isActive ? 'mobile-nav__link--active' : ''].filter(Boolean).join(' ');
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

function FeedIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
    </svg>
  );
}

function ComposeIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function PlusIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function SettingsIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 6h3M11 6h9" />
      <circle cx="9" cy="6" r="2" />
      <path d="M4 12h9M17 12h3" />
      <circle cx="15" cy="12" r="2" />
      <path d="M4 18h4M12 18h8" />
      <circle cx="10" cy="18" r="2" />
    </svg>
  );
}

function SunIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
    </svg>
  );
}

function UserIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

function BrandMark({ className = '' }) {
  return (
    <Link
      to="/"
      className={['brand-mark', className].filter(Boolean).join(' ')}
      aria-label="Threadbase Home"
    >
      <span className="brand-mark__square" aria-hidden="true">
        T
      </span>
      <span className="brand-mark__wordmark">Threadbase</span>
    </Link>
  );
}

function ThemeToggleButton({ compact = false }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const nextThemeLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className={['theme-toggle', compact ? 'theme-toggle--compact' : ''].filter(Boolean).join(' ')}
      onClick={toggleTheme}
      aria-label={nextThemeLabel}
      aria-pressed={isDark}
    >
      {isDark ? (
        <MoonIcon className="theme-toggle__icon" />
      ) : (
        <SunIcon className="theme-toggle__icon" />
      )}
      <span className="theme-toggle__label">{theme === 'light' ? 'Light' : 'Dark'}</span>
    </button>
  );
}

function AuthLink({ user, isAuthenticated, compact = false }) {
  if (isAuthenticated && user) {
    const initial = user.username ? user.username.slice(0, 1).toUpperCase() : 'U';
    return (
      <Link
        to="/settings"
        className={['auth-pill', compact ? 'auth-pill--compact' : ''].filter(Boolean).join(' ')}
        aria-label={`Signed in as ${user.username}. Open settings`}
      >
        <span className="auth-pill__avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="auth-pill__label">@{user.username}</span>
      </Link>
    );
  }

  return (
    <Link
      to="/settings"
      className={['auth-pill', 'auth-pill--guest', compact ? 'auth-pill--compact' : '']
        .filter(Boolean)
        .join(' ')}
    >
      <UserIcon className="auth-pill__icon" />
      <span className="auth-pill__label">Sign In</span>
    </Link>
  );
}

function LeftRail({ user, isAuthenticated }) {
  return (
    <header className="app-rail">
      <div className="app-rail__inner">
        <div className="app-rail__brand">
          <BrandMark />
        </div>

        <nav className="rail-nav" aria-label="Primary navigation">
          <NavLink to="/" end className={railNavLinkClass}>
            <FeedIcon className="rail-nav__icon" />
            <span>Feed</span>
          </NavLink>
          <NavLink to="/threads/new" className={railNavLinkClass}>
            <ComposeIcon className="rail-nav__icon" />
            <span>New Thread</span>
          </NavLink>
          <NavLink to="/settings" className={railNavLinkClass}>
            <SettingsIcon className="rail-nav__icon" />
            <span>Settings</span>
          </NavLink>
        </nav>

        <Button as={Link} to="/threads/new" variant="primary" className="rail-cta">
          <PlusIcon className="rail-cta__icon" />
          <span>Create</span>
        </Button>

        <div className="app-rail__footer">
          <ThemeToggleButton />
          <AuthLink user={user} isAuthenticated={isAuthenticated} />
        </div>
      </div>
    </header>
  );
}

function MobileTopBar({ user, isAuthenticated }) {
  return (
    <header className="mobile-header">
      <div className="mobile-header__inner">
        <BrandMark />
        <div className="mobile-header__actions">
          <ThemeToggleButton compact />
          <AuthLink user={user} isAuthenticated={isAuthenticated} compact />
        </div>
      </div>
    </header>
  );
}

function MobileBottomNav() {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className={mobileNavLinkClass} aria-label="Feed">
        <FeedIcon className="mobile-nav__icon" />
        <span className="mobile-nav__label">Feed</span>
      </NavLink>
      <NavLink to="/threads/new" className={mobileNavLinkClass} aria-label="New thread">
        <ComposeIcon className="mobile-nav__icon" />
        <span className="mobile-nav__label">New</span>
      </NavLink>
      <NavLink to="/settings" className={mobileNavLinkClass} aria-label="Settings">
        <SettingsIcon className="mobile-nav__icon" />
        <span className="mobile-nav__label">Settings</span>
      </NavLink>
    </nav>
  );
}

function DefaultSidebar({ totalThreads, activeTopicHint }) {
  return (
    <div className="app-aside__inner">
      <section className="aside-card" aria-labelledby="aside-workspace-heading">
        <h2 id="aside-workspace-heading" className="aside-card__heading">
          Workspace
        </h2>
        <p className="aside-card__description">
          Technical threads on backend systems, PostgreSQL, and React.
        </p>
        <div className="aside-stats">
          <div className="aside-stats__item">
            <span className="aside-stats__value">{totalThreads}</span>
            <span className="aside-stats__label">Threads</span>
          </div>
          <div className="aside-stats__item">
            <Link to="/" className="aside-stats__link">
              {activeTopicHint}
            </Link>
            <span className="aside-stats__label">Top topic</span>
          </div>
        </div>
      </section>

      <section className="aside-card" aria-labelledby="aside-links-heading">
        <h2 id="aside-links-heading" className="aside-card__heading">
          Quick links
        </h2>
        <ul className="aside-links">
          <li>
            <Link to="/" className="aside-links__link">
              Reading feed
            </Link>
          </li>
          <li>
            <Link to="/threads/new" className="aside-links__link">
              Start a thread
            </Link>
          </li>
          <li>
            <Link to="/settings" className="aside-links__link">
              Account &amp; appearance
            </Link>
          </li>
        </ul>
      </section>

      <p className="aside-note">
        Backed by local mock data. Schema follows docs/api-contract.md. Use arrow keys to switch
        tabs.
      </p>
    </div>
  );
}

function DefaultFooter({ user, isAuthenticated }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__meta">
          <span className="site-footer__brand">Threadbase</span>
          <span className="site-footer__status">
            {isAuthenticated && user ? `@${user.username}` : 'Guest'} · Local mock data
          </span>
        </div>

        <div className="site-footer__links">
          <Link to="/" className="site-footer__link">
            Feed
          </Link>
          <Link to="/threads/new" className="site-footer__link">
            New Thread
          </Link>
          <Link to="/settings" className="site-footer__link">
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function AppLayout({ header, sidebar, children }) {
  const location = useLocation();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [totalThreads, setTotalThreads] = useState(0);
  const [activeTopicHint, setActiveTopicHint] = useState('All topics');
  const isMountedRef = useRef(true);
  const summaryRequestIdRef = useRef(0);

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

  const useDefaultChrome = header === undefined;
  const resolvedSidebar =
    sidebar === undefined ? (
      <DefaultSidebar totalThreads={totalThreads} activeTopicHint={activeTopicHint} />
    ) : (
      sidebar
    );
  const showAside = resolvedSidebar !== null && resolvedSidebar !== false;
  const content = children === undefined ? <Outlet context={outletContext} /> : children;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {useDefaultChrome ? (
        <MobileTopBar user={currentUser} isAuthenticated={isAuthenticated} />
      ) : (
        header
      )}

      <div
        className={[
          'app-shell__frame',
          !useDefaultChrome ? 'app-shell__frame--no-rail' : '',
          !showAside ? 'app-shell__frame--no-aside' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {useDefaultChrome ? (
          <LeftRail user={currentUser} isAuthenticated={isAuthenticated} />
        ) : null}

        <main className="app-main" id="main-content">
          <div className="app-shell__content">
            <ErrorBoundary FallbackComponent={PageErrorFallback} resetKeys={[location.pathname]}>
              <Suspense fallback={<SkeletonPage />}>{content}</Suspense>
            </ErrorBoundary>
          </div>
          <DefaultFooter user={currentUser} isAuthenticated={isAuthenticated} />
        </main>

        {showAside ? (
          <aside className="app-aside" aria-label="Sidebar">
            {resolvedSidebar}
          </aside>
        ) : null}
      </div>

      {useDefaultChrome ? <MobileBottomNav /> : null}
    </div>
  );
}
