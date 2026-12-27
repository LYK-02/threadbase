import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { useTheme } from '../../shared/context/ThemeContext';
import { useAuth } from '../../shared/context/AuthContext';
import { useLocalStorage } from '../../shared/hooks/useLocalStorage';
import { Card } from '../../shared/ui/Card';
import { Button } from '../../shared/ui/Button';
import { Tabs } from '../../shared/ui/Tabs';

import { BOOKMARKS_STORAGE_KEY, THEME_STORAGE_KEY } from '../../shared/constants';

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

const THEME_TOKENS = {
  dark: {
    label: 'Dark',
    name: 'Obsidian Titanium',
    surface: '#060709',
    surfaceCss: 'rgb(6, 7, 9)',
    ink: '#f5f7fa',
    inkCss: 'rgb(245, 247, 250)',
    muted: 'rgba(214, 222, 232, 0.62)',
    borderDisplay: 'rgba(255, 255, 255, 0.28) (--border-muted)',
  },
  light: {
    label: 'Light',
    name: 'Alabaster Studio',
    surface: '#eef0f4',
    surfaceCss: 'rgb(238, 240, 244)',
    ink: '#0b0d12',
    inkCss: 'rgb(11, 13, 18)',
    muted: 'rgba(15, 23, 42, 0.64)',
    borderDisplay: 'rgba(15, 23, 42, 0.24) (--border-muted)',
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

  return (
    <div className="form-grid">
      <Card bordered>
        <p className="heading-eyebrow">Display</p>
        <h2 className="heading-sub" style={{ marginTop: '10px' }}>
          Theme
        </h2>
        <p className="section__lead" style={{ marginBottom: '24px' }}>
          Choose Obsidian Titanium dark (#060709) or Alabaster Studio light (#eef0f4). Your choice
          saves in this browser.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '28px',
          }}
        >
          <div className="segmented" role="group" aria-label="Select theme polarity">
            <button
              type="button"
              className={`segmented__btn${isDark ? ' segmented__btn--active' : ''}`}
              aria-pressed={isDark}
              onClick={() => setTheme('dark')}
            >
              Dark #060709
            </button>
            <button
              type="button"
              className={`segmented__btn${!isDark ? ' segmented__btn--active' : ''}`}
              aria-pressed={!isDark}
              onClick={() => setTheme('light')}
            >
              Light #eef0f4
            </button>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
            <span className="theme-toggle__dot" aria-hidden="true" />
            {isDark ? 'Switch To Light' : 'Switch To Dark'}
          </Button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Active Mode</span>
            <span className="detail-sidebar__value">
              {activeTokens.label} ({theme})
            </span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Storage Key</span>
            <span className="detail-sidebar__value">{THEME_STORAGE_KEY}</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Transition</span>
            <span className="detail-sidebar__value">0.6s ease-in-out</span>
          </div>
        </div>
      </Card>

      <Card bordered>
        <p className="heading-eyebrow">Preview</p>
        <div
          style={{
            marginTop: '16px',
            padding: '24px',
            backgroundColor: 'var(--surface-primary)',
            color: 'var(--fg-primary)',
            border: '1px solid var(--border-muted)',
            transition:
              'background-color var(--motion-duration) var(--motion-ease), color var(--motion-duration) var(--motion-ease)',
          }}
        >
          <p className="heading-eyebrow">Overpass / 600 / 3px</p>
          <h3 className="preview-card__title" style={{ marginTop: '12px' }}>
            {activeTokens.name}
          </h3>
          <p className="preview-card__body">
            Plus Jakarta Sans / 16px / 400. Sample body text showing contrast and readability in the
            active theme.
          </p>
          <div
            style={{
              marginTop: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Surface</span>
              <span className="detail-sidebar__value">
                {activeTokens.surfaceCss} ({activeTokens.surface})
              </span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Text Primary</span>
              <span className="detail-sidebar__value">
                {activeTokens.inkCss} ({activeTokens.ink})
              </span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Text Muted</span>
              <span className="detail-sidebar__value">{activeTokens.muted}</span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Border</span>
              <span className="detail-sidebar__value">{activeTokens.borderDisplay}</span>
            </div>
          </div>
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
    <div className="form-grid">
      <Card bordered>
        <p className="heading-eyebrow">Account</p>
        <h2 className="heading-sub" style={{ marginTop: '10px', marginBottom: '20px' }}>
          Edit Profile
        </h2>

        {notice && (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        )}

        {submitError && (
          <div className="inline-notice" role="alert">
            <span>{submitError}</span>
          </div>
        )}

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
            {errors.username && (
              <span id="settings-username-error" className="field__error" role="alert">
                {errors.username.message}
              </span>
            )}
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
            {errors.bio && (
              <span id="settings-bio-error" className="field__error" role="alert">
                {errors.bio.message}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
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

      <Card bordered>
        <p className="heading-eyebrow">Signed In As</p>
        <div className="post-meta" style={{ marginTop: '14px' }}>
          <span className="post-meta__author">{user.username}</span>
          <span className="post-meta__dot" aria-hidden="true">
            /
          </span>
          <span className="post-meta__badge">{user.role || 'USER'}</span>
        </div>
        <p className="section__lead" style={{ marginBottom: '24px' }}>
          {user.bio || 'No bio yet.'}
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">ID</span>
            <span className="detail-sidebar__value">#{user.id}</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Status</span>
            <span className="detail-sidebar__value">Signed In</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Session</span>
            <span className="detail-sidebar__value">In-memory</span>
          </div>
        </div>

        <Button type="button" variant="outline" disabled={signingOut} onClick={handleLogout}>
          {signingOut ? 'Signing Out...' : 'Sign Out'}
        </Button>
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
    <div className="form-grid">
      <Card bordered>
        <p className="heading-eyebrow">Signed Out</p>
        <h2 className="heading-sub" style={{ marginTop: '10px' }}>
          Sign In
        </h2>
        <p className="section__lead" style={{ marginBottom: '24px' }}>
          Pick a username to edit your profile, post threads, and reply.
        </p>

        {submitError && (
          <div className="inline-notice" role="alert">
            <span>{submitError}</span>
          </div>
        )}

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
            {errors.username && (
              <span id="signin-username-error" className="field__error" role="alert">
                {errors.username.message}
              </span>
            )}
          </div>

          <div>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        </form>
      </Card>

      <Card bordered>
        <p className="heading-eyebrow">Demo Session</p>
        <p className="section__lead">
          No password needed. Your session stays in memory while you use this tab.
        </p>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginTop: '24px',
          }}
        >
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Status</span>
            <span className="detail-sidebar__value">Signed Out</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Session</span>
            <span className="detail-sidebar__value">In-memory</span>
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
      <Card bordered>
        <p className="heading-eyebrow">Session</p>
        <p className="state-panel__copy" style={{ marginTop: '12px' }}>
          Loading profile...
        </p>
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
    <div className="form-grid">
      <Card bordered>
        <p className="heading-eyebrow">Local Storage</p>
        <h2 className="heading-sub" style={{ marginTop: '10px' }}>
          Saved Bookmarks
        </h2>
        <p className="section__lead" style={{ marginBottom: '24px' }}>
          Thread IDs saved in this browser. Clearing this list only affects your bookmarks.
        </p>

        {notice && (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Storage Key</span>
            <span className="detail-sidebar__value">{BOOKMARKS_STORAGE_KEY}</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Saved Threads</span>
            <span className="detail-sidebar__value">{savedIds.length}</span>
          </div>
          <div className="detail-sidebar__row">
            <span className="detail-sidebar__label">Theme Key</span>
            <span className="detail-sidebar__value">
              {THEME_STORAGE_KEY} ({theme})
            </span>
          </div>
        </div>

        {savedIds.length > 0 && (
          <div className="post-card__tags" style={{ marginBottom: '24px' }}>
            {savedIds.map((id) => (
              <span key={String(id)} className="post-meta__badge">
                #{id}
              </span>
            ))}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          disabled={savedIds.length === 0}
          onClick={handleClearBookmarks}
        >
          Clear Bookmarks
        </Button>
      </Card>

      <Card bordered>
        <p className="heading-eyebrow">Raw Data</p>
        <p className="section__lead" style={{ marginBottom: '20px' }}>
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
    <section className="section">
      <div className="section__inner">
        <div className="section__head">
          <div>
            <p className="heading-eyebrow">Workspace</p>
            <h1 className="heading-section" style={{ marginTop: '12px' }}>
              Settings
            </h1>
            <p className="section__lead">
              Switch between dark and light themes, update your profile, and clear saved bookmarks.
            </p>
          </div>
          <Button as={Link} to="/" variant="outline">
            Back To Feed
          </Button>
        </div>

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
      </div>
    </section>
  );
}
