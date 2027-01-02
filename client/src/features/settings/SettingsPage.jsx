import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { BOOKMARKS_STORAGE_KEY, THEME_STORAGE_KEY } from '../../shared/constants';
import { useAuth } from '../../shared/context/AuthContext';
import { useTheme } from '../../shared/context/ThemeContext';
import { useLocalStorage } from '../../shared/hooks/useLocalStorage';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Tabs } from '../../shared/ui/Tabs';

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

const THEME_TOKENS = {
  dark: {
    label: 'Dark',
    name: 'Obsidian Monochrome',
    canvas: '#161718',
    surface: '#1b1c1d',
    elevated: '#232525',
    hover: '#363737',
    ink: '#eeeeee',
    inkSecondary: '#b8b9bb',
    muted: '#8f9193',
    border: 'rgba(255, 255, 255, 0.1)',
    borderStrong: 'rgba(255, 255, 255, 0.22)',
    cta: '#eeeeee / #161718',
  },
  light: {
    label: 'Light',
    name: 'Paper Monochrome',
    canvas: '#ffffff',
    surface: '#ffffff',
    elevated: '#f4f4f4',
    hover: '#ebebeb',
    ink: '#161718',
    inkSecondary: '#4a4b4d',
    muted: '#66686a',
    border: 'rgba(0, 0, 0, 0.1)',
    borderStrong: 'rgba(0, 0, 0, 0.22)',
    cta: '#161718 / #ffffff',
  },
};

function validateUsername(value) {
  const trimmed = (value ?? '').trim();
  if (trimmed.length < 2) {
    return 'Username must be at least 2 characters.';
  }
  if (trimmed.length > 30) {
    return 'Username must be 30 characters or fewer.';
  }
  if (!USERNAME_PATTERN.test(trimmed)) {
    return 'Use letters, numbers, dots, underscores, or hyphens only.';
  }
  return true;
}

function AppearancePanel() {
  const { theme, isDark, setTheme, toggleTheme } = useTheme();
  const activeTokens = isDark ? THEME_TOKENS.dark : THEME_TOKENS.light;

  const tokenRows = [
    {
      label: isDark ? 'Obsidian (Canvas)' : 'Paper (Canvas)',
      value: activeTokens.canvas,
      swatch: activeTokens.canvas,
    },
    { label: 'Surface', value: activeTokens.surface, swatch: activeTokens.surface },
    { label: 'Elevated', value: activeTokens.elevated, swatch: activeTokens.elevated },
    { label: 'Hover', value: activeTokens.hover, swatch: activeTokens.hover },
    { label: 'Text', value: activeTokens.ink, swatch: activeTokens.ink },
    { label: 'Secondary', value: activeTokens.inkSecondary, swatch: activeTokens.inkSecondary },
    { label: 'Muted', value: activeTokens.muted, swatch: activeTokens.muted },
    { label: 'Border', value: activeTokens.border },
    { label: 'Border Strong', value: activeTokens.borderStrong },
    { label: 'Primary CTA', value: activeTokens.cta },
    { label: 'Serif', value: 'Spectral' },
    { label: 'Sans', value: 'system-ui' },
  ];

  return (
    <div className="settings-grid">
      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Display</p>
        <h2 className="heading-sub settings-card__title">Theme</h2>
        <p className="settings-card__lead">
          Choose Obsidian dark ({THEME_TOKENS.dark.canvas}) or Paper light (
          {THEME_TOKENS.light.canvas}). Your preference saves in this browser.
        </p>

        <div className="theme-cards" role="group" aria-label="Select theme polarity">
          <button
            type="button"
            className={`theme-card${isDark ? ' theme-card--active' : ''}`}
            aria-pressed={isDark}
            onClick={() => setTheme('dark')}
          >
            <span className="theme-card__swatch theme-card__swatch--dark" aria-hidden="true">
              <span className="theme-card__swatch-rail" />
              <span className="theme-card__swatch-main">
                <span className="theme-card__swatch-card">
                  <span className="theme-card__swatch-line" />
                  <span className="theme-card__swatch-line theme-card__swatch-line--muted" />
                </span>
              </span>
            </span>
            <span className="theme-card__meta">
              <span className="theme-card__label">Dark</span>
              <span className="theme-card__hex">{THEME_TOKENS.dark.canvas}</span>
              {isDark ? <span className="theme-card__status">Active</span> : null}
            </span>
          </button>

          <button
            type="button"
            className={`theme-card${!isDark ? ' theme-card--active' : ''}`}
            aria-pressed={!isDark}
            onClick={() => setTheme('light')}
          >
            <span className="theme-card__swatch theme-card__swatch--light" aria-hidden="true">
              <span className="theme-card__swatch-rail" />
              <span className="theme-card__swatch-main">
                <span className="theme-card__swatch-card">
                  <span className="theme-card__swatch-line" />
                  <span className="theme-card__swatch-line theme-card__swatch-line--muted" />
                </span>
              </span>
            </span>
            <span className="theme-card__meta">
              <span className="theme-card__label">Light</span>
              <span className="theme-card__hex">{THEME_TOKENS.light.canvas}</span>
              {!isDark ? <span className="theme-card__status">Active</span> : null}
            </span>
          </button>
        </div>

        <div className="settings-card__actions">
          <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
            {isDark ? 'Switch To Light' : 'Switch To Dark'}
          </Button>
        </div>

        <div className="settings-kv">
          <div className="settings-kv__row">
            <span className="settings-kv__label">Active Mode</span>
            <span className="settings-kv__value">
              {activeTokens.label} ({theme})
            </span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Storage Key</span>
            <span className="settings-kv__value">{THEME_STORAGE_KEY}</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Motion</span>
            <span className="settings-kv__value">150ms–250ms ease</span>
          </div>
        </div>
      </Card>

      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Design System</p>
        <h2 className="heading-sub settings-card__title">Monochrome Tokens</h2>

        <div className="settings-token-preview">
          <p className="heading-eyebrow">Spectral / system-ui</p>
          <h3 className="settings-token-preview__title">{activeTokens.name}</h3>
          <p className="settings-token-preview__body">
            Pure monochrome surfaces, subtle hairlines, Spectral serif headlines, and system-ui
            reading copy for calm contrast in both themes.
          </p>
        </div>

        <div className="settings-kv">
          {tokenRows.map((row) => (
            <div key={row.label} className="settings-kv__row">
              <span className="settings-kv__label">{row.label}</span>
              <span className="settings-kv__value">
                {row.swatch ? (
                  <span
                    className="settings-kv__swatch"
                    style={{ backgroundColor: row.swatch }}
                    aria-hidden="true"
                  />
                ) : null}
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ProfileEditor({ user, updateProfile, logout }) {
  const [notice, setNotice] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    defaultValues: {
      username: user.username ?? '',
      bio: user.bio ?? '',
    },
  });

  useEffect(() => {
    reset({
      username: user.username ?? '',
      bio: user.bio ?? '',
    });
  }, [user.username, user.bio, reset]);

  const bioValue = useWatch({ control, name: 'bio', defaultValue: user.bio ?? '' }) ?? '';
  const userInitial = (user.username || 'U').trim().charAt(0).toUpperCase() || 'U';

  async function onSubmit(values) {
    setNotice(null);
    setSubmitError(null);
    try {
      const updated = await updateProfile({
        username: values.username.trim(),
        bio: values.bio.trim(),
      });
      const nextUser = updated?.data?.user ?? updated?.user ?? updated;
      reset({
        username: nextUser?.username ?? values.username.trim(),
        bio: nextUser?.bio ?? values.bio.trim(),
      });
      setNotice('Profile saved.');
    } catch (err) {
      setSubmitError(err?.error?.message || err?.message || 'Could not save your profile.');
    }
  }

  async function handleLogout() {
    setNotice(null);
    setSubmitError(null);
    setSigningOut(true);
    try {
      await logout();
    } catch (err) {
      setSubmitError(err?.error?.message || err?.message || 'Could not sign out.');
      setSigningOut(false);
    }
  }

  return (
    <div className="settings-grid">
      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Account</p>
        <h2 className="heading-sub settings-card__title">Edit Profile</h2>

        {notice ? (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        ) : null}

        {submitError ? (
          <div className="inline-notice inline-notice--error" role="alert">
            <span>{submitError}</span>
          </div>
        ) : null}

        <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field">
            <div className="field__label-row">
              <label className="field__label" htmlFor="settings-username">
                Username
              </label>
              <span className="field__hint">2-30 chars</span>
            </div>
            <input
              id="settings-username"
              type="text"
              className={`field__input${errors.username ? ' field__input--error' : ''}`}
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'settings-username-error' : undefined}
              {...register('username', { validate: validateUsername })}
            />
            {errors.username ? (
              <span id="settings-username-error" className="field__error" role="alert">
                {errors.username.message}
              </span>
            ) : null}
          </div>

          <div className="field">
            <div className="field__label-row">
              <label className="field__label" htmlFor="settings-bio">
                Bio
              </label>
              <span className="field__hint">{bioValue.length}/240</span>
            </div>
            <textarea
              id="settings-bio"
              className={`field__textarea field__textarea--compact${
                errors.bio ? ' field__textarea--error' : ''
              }`}
              placeholder="What are you working on?"
              aria-invalid={Boolean(errors.bio)}
              aria-describedby={errors.bio ? 'settings-bio-error' : undefined}
              {...register('bio', {
                maxLength: {
                  value: 240,
                  message: 'Bio must be 240 characters or fewer.',
                },
              })}
            />
            {errors.bio ? (
              <span id="settings-bio-error" className="field__error" role="alert">
                {errors.bio.message}
              </span>
            ) : null}
          </div>

          <div className="settings-card__actions">
            <Button type="submit" variant="primary" disabled={isSubmitting || signingOut}>
              {isSubmitting ? 'Saving...' : 'Save Profile'}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || isSubmitting || signingOut}
              onClick={() => {
                setNotice(null);
                setSubmitError(null);
                reset({
                  username: user.username ?? '',
                  bio: user.bio ?? '',
                });
              }}
            >
              Reset
            </Button>
          </div>
        </form>
      </Card>

      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Signed In As</p>
        <div className="settings-profile-head">
          <span className="settings-avatar" aria-hidden="true">
            {userInitial}
          </span>
          <div className="post-meta">
            <span className="post-meta__author">@{user.username}</span>
            <span className="post-meta__dot" aria-hidden="true">
              /
            </span>
            <span className="post-meta__badge">{user.role || 'USER'}</span>
          </div>
        </div>
        <p className="settings-card__lead">{user.bio || 'No bio yet.'}</p>

        <div className="settings-kv">
          <div className="settings-kv__row">
            <span className="settings-kv__label">ID</span>
            <span className="settings-kv__value">#{user.id}</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Status</span>
            <span className="settings-kv__value">Signed In</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Session</span>
            <span className="settings-kv__value">In-memory</span>
          </div>
        </div>

        <div className="settings-card__actions">
          <Button type="button" variant="outline" disabled={signingOut} onClick={handleLogout}>
            {signingOut ? 'Signing Out...' : 'Sign Out'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function SignInPanel({ login }) {
  const [submitError, setSubmitError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: '',
    },
  });

  async function onSubmit(values) {
    setSubmitError(null);
    try {
      await login({ username: values.username.trim() });
    } catch (err) {
      setSubmitError(err?.error?.message || err?.message || 'Could not sign in.');
    }
  }

  return (
    <div className="settings-grid">
      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Signed Out</p>
        <h2 className="heading-sub settings-card__title">Sign In</h2>
        <p className="settings-card__lead">
          Pick a username to edit your profile, publish threads, and reply.
        </p>

        {submitError ? (
          <div className="inline-notice inline-notice--error" role="alert">
            <span>{submitError}</span>
          </div>
        ) : null}

        <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field">
            <div className="field__label-row">
              <label className="field__label" htmlFor="signin-username">
                Username
              </label>
              <span className="field__hint">2-30 chars</span>
            </div>
            <input
              id="signin-username"
              type="text"
              className={`field__input${errors.username ? ' field__input--error' : ''}`}
              placeholder="laik"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'signin-username-error' : undefined}
              {...register('username', { validate: validateUsername })}
            />
            {errors.username ? (
              <span id="signin-username-error" className="field__error" role="alert">
                {errors.username.message}
              </span>
            ) : null}
          </div>

          <div className="settings-card__actions">
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        </form>
      </Card>

      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Demo Session</p>
        <h2 className="heading-sub settings-card__title">Session Details</h2>
        <p className="settings-card__lead">
          No password needed. Your session stays in memory while this tab is open.
        </p>
        <div className="settings-kv">
          <div className="settings-kv__row">
            <span className="settings-kv__label">Status</span>
            <span className="settings-kv__value">Signed Out</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Session</span>
            <span className="settings-kv__value">In-memory</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function ProfilePanel() {
  const { user, isAuthenticated, loading, login, logout, updateProfile } = useAuth();

  if (loading) {
    return (
      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Session</p>
        <p className="state-panel__copy">Loading profile...</p>
      </Card>
    );
  }

  if (!isAuthenticated || !user) {
    return <SignInPanel login={login} />;
  }

  return <ProfileEditor user={user} updateProfile={updateProfile} logout={logout} />;
}

function StoragePanel() {
  const { theme } = useTheme();
  const [rawBookmarks, setBookmarks] = useLocalStorage(BOOKMARKS_STORAGE_KEY, []);
  const [notice, setNotice] = useState(null);

  const savedIds = Array.isArray(rawBookmarks) ? rawBookmarks : [];

  function handleClearBookmarks() {
    setBookmarks([]);
    setNotice('Bookmarks cleared.');
  }

  return (
    <div className="settings-grid">
      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Local Storage</p>
        <h2 className="heading-sub settings-card__title">Saved Bookmarks</h2>
        <p className="settings-card__lead">
          Thread IDs saved in this browser. Clearing this list only affects your bookmarks.
        </p>

        {notice ? (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        ) : null}

        <div className="settings-kv">
          <div className="settings-kv__row">
            <span className="settings-kv__label">Storage Key</span>
            <span className="settings-kv__value">{BOOKMARKS_STORAGE_KEY}</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Saved Threads</span>
            <span className="settings-kv__value">{savedIds.length}</span>
          </div>
          <div className="settings-kv__row">
            <span className="settings-kv__label">Theme Key</span>
            <span className="settings-kv__value">
              {THEME_STORAGE_KEY} ({theme})
            </span>
          </div>
        </div>

        {savedIds.length > 0 ? (
          <div className="settings-bookmarks">
            {savedIds.map((id) => (
              <span key={String(id)} className="post-meta__badge">
                #{id}
              </span>
            ))}
          </div>
        ) : null}

        <div className="settings-card__actions">
          <Button
            type="button"
            variant="outline"
            disabled={savedIds.length === 0}
            onClick={handleClearBookmarks}
          >
            Clear Bookmarks
          </Button>
        </div>
      </Card>

      <Card bordered className="settings-card">
        <p className="heading-eyebrow">Raw Data</p>
        <h2 className="heading-sub settings-card__title">Serialized JSON</h2>
        <p className="settings-card__lead">
          Current JSON stored under {BOOKMARKS_STORAGE_KEY}.
        </p>
        <pre className="state-panel__code" aria-label="Serialized bookmark IDs">
          {JSON.stringify(savedIds, null, 2)}
        </pre>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  return (
    <section className="settings-page">
      <header className="settings-header">
        <div className="settings-header__copy">
          <p className="heading-eyebrow">Workspace</p>
          <h1 className="heading-section">Settings</h1>
          <p className="settings-header__lead">
            Manage monochrome theme polarity, inspect tokens, update your profile, and clear saved
            bookmarks.
          </p>
        </div>
        <Button as={Link} to="/" variant="outline" size="sm">
          Back To Feed
        </Button>
      </header>

      <Tabs defaultValue="appearance">
        <Tabs.List ariaLabel="Settings sections">
          <Tabs.Tab value="appearance">Appearance</Tabs.Tab>
          <Tabs.Tab value="profile">Profile</Tabs.Tab>
          <Tabs.Tab value="storage">Storage</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="appearance">
          <AppearancePanel />
        </Tabs.Panel>

        <Tabs.Panel value="profile">
          <ProfilePanel />
        </Tabs.Panel>

        <Tabs.Panel value="storage">
          <StoragePanel />
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}
