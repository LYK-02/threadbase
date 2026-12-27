import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { MAX_TAGS, READING_WPM } from '../../shared/constants';
import { useAuth } from '../../shared/context/AuthContext';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { parseTagInput } from '../../shared/utils/format';
import { PostMeta } from './PostMeta';
import { extractApiError, useThreads } from './useThreads';

function estimateReadingMinutes(text) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / READING_WPM));
}

function countUniqueTags(rawValue) {
  return new Set(
    String(rawValue || '')
      .split(',')
      .map((tag) => tag.trim().toLowerCase().replace(/^#+/, ''))
      .filter(Boolean)
  ).size;
}

function validateSourceUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  if (!trimmed.startsWith('https://')) {
    return 'Source URL must start with https://.';
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || 'Source URL must use https://.';
  } catch {
    return 'Enter a valid HTTPS URL.';
  }
}

export function NewThreadPage() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const { user, isAuthenticated } = useAuth();
  const { createThread } = useThreads({
    loadFeed: false,
    loadTags: false,
    loadGuidelines: false,
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      title: '',
      body: '',
      tagsInput: '',
      sourceUrl: '',
      difficulty: 'intermediate',
      pinned: false,
    },
  });

  const [
    watchedTitle = '',
    watchedBody = '',
    watchedTagsInput = '',
    watchedSourceUrl = '',
    watchedDifficulty = 'intermediate',
    watchedPinned = false,
  ] = useWatch({
    control,
    name: ['title', 'body', 'tagsInput', 'sourceUrl', 'difficulty', 'pinned'],
  });

  const previewTags = parseTagInput(watchedTagsInput);
  const trimmedSourceUrl = String(watchedSourceUrl || '').trim();
  const hasValidPreviewUrl = Boolean(trimmedSourceUrl) && validateSourceUrl(trimmedSourceUrl) === true;

  const previewThread = {
    title: watchedTitle.trim() || 'Untitled thread',
    body: watchedBody.trim() || 'Your draft appears here as you type.',
    author: user ? { id: user.id, username: user.username } : { id: 0, username: 'guest' },
    commentCount: 0,
    createdAt: null,
    metadata: {
      difficulty: watchedDifficulty,
      pinned: Boolean(watchedPinned),
      readingTimeMinutes: estimateReadingMinutes(watchedBody),
      ...(hasValidPreviewUrl ? { sourceUrl: trimmedSourceUrl } : {}),
    },
  };

  const onSubmit = async (values) => {
    clearErrors('root');
    if (!isAuthenticated) {
      setError('root', { message: 'Sign in from Settings before publishing a thread.' });
      return;
    }

    const tags = parseTagInput(values.tagsInput);
    const sourceUrl = String(values.sourceUrl || '').trim();
    const metadata = {
      difficulty: values.difficulty,
      pinned: Boolean(values.pinned),
      readingTimeMinutes: estimateReadingMinutes(values.body),
      ...(sourceUrl ? { sourceUrl } : {}),
    };

    try {
      const created = await createThread({
        title: values.title.trim(),
        body: values.body.trim(),
        tags,
        metadata,
      });
      outletContext.refreshThreadCount?.();
      reset();
      navigate('/', {
        state: {
          createdId: created.id,
          createdTitle: created.title,
        },
      });
    } catch (err) {
      setError('root', { message: extractApiError(err).message });
    }
  };

  return (
    <section className="section section--tight">
      <div className="section__inner">
        <div className="section__head">
          <div>
            <p className="heading-eyebrow">Compose</p>
            <h1 className="heading-section">New Thread</h1>
            <p className="section__lead">
              Titles need 5 to 150 characters, bodies need at least 10, and tags cap at 5. Source
              URLs must use HTTPS.
            </p>
          </div>
          <Button as={Link} to="/" variant="outline" size="sm">
            Back To Feed
          </Button>
        </div>

        {!isAuthenticated ? (
          <div className="inline-notice" role="status">
            <span>Sign in from Settings to publish a thread.</span>
            <Button as={Link} to="/settings" variant="outline" size="sm">
              Open Settings
            </Button>
          </div>
        ) : null}

        {errors.root?.message ? (
          <div className="inline-notice" role="alert">
            <span>{errors.root.message}</span>
            <Button variant="ghost" size="sm" onClick={() => clearErrors('root')}>
              Dismiss
            </Button>
          </div>
        ) : null}

        <div className="form-grid">
          <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-title">
                  Title
                </label>
                <span className="field__hint">{watchedTitle.length} / 150</span>
              </div>
              <input
                id="thread-title"
                type="text"
                placeholder="e.g. Composite foreign keys for cross-post safety"
                className={`field__input${errors.title ? ' field__input--error' : ''}`}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title?.message ? 'thread-title-error' : undefined}
                {...register('title', {
                  required: 'Title is required.',
                  minLength: {
                    value: 5,
                    message: 'Title must be at least 5 characters.',
                  },
                  maxLength: {
                    value: 150,
                    message: 'Title must be 150 characters or fewer.',
                  },
                  validate: {
                    trimmedLength: (value) => {
                      const len = String(value || '').trim().length;
                      if (len < 5) return 'Title needs at least 5 non-space characters.';
                      if (len > 150) return 'Title must be 150 characters or fewer.';
                      return true;
                    },
                  },
                })}
              />
              {errors.title?.message ? (
                <p id="thread-title-error" className="field__error" role="alert">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-body">
                  Body
                </label>
                <span className="field__hint">Min 10 characters</span>
              </div>
              <textarea
                id="thread-body"
                placeholder="Describe the problem, tradeoffs, or benchmark results..."
                className={`field__textarea${errors.body ? ' field__textarea--error' : ''}`}
                aria-invalid={Boolean(errors.body)}
                aria-describedby={errors.body?.message ? 'thread-body-error' : undefined}
                {...register('body', {
                  required: 'Body is required.',
                  minLength: {
                    value: 10,
                    message: 'Body must be at least 10 characters.',
                  },
                  validate: {
                    trimmedMin: (value) =>
                      String(value || '').trim().length >= 10 ||
                      'Body needs at least 10 non-space characters.',
                  },
                })}
              />
              {errors.body?.message ? (
                <p id="thread-body-error" className="field__error" role="alert">
                  {errors.body.message}
                </p>
              ) : null}
            </div>

            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-tags">
                  Tags
                </label>
                <span className="field__hint">Optional, comma-separated, max 5</span>
              </div>
              <input
                id="thread-tags"
                type="text"
                placeholder="postgres, indexes, architecture"
                className={`field__input${errors.tagsInput ? ' field__input--error' : ''}`}
                aria-invalid={Boolean(errors.tagsInput)}
                aria-describedby={errors.tagsInput?.message ? 'thread-tags-error' : undefined}
                {...register('tagsInput', {
                  validate: {
                    maxTags: (value) =>
                      countUniqueTags(value) <= MAX_TAGS ||
                      'Use 5 unique tags or fewer.',
                  },
                })}
              />
              {errors.tagsInput?.message ? (
                <p id="thread-tags-error" className="field__error" role="alert">
                  {errors.tagsInput.message}
                </p>
              ) : null}
            </div>

            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-source-url">
                  Source URL
                </label>
                <span className="field__hint">Optional, HTTPS only</span>
              </div>
              <input
                id="thread-source-url"
                type="url"
                placeholder="https://example.com/benchmarks"
                className={`field__input${errors.sourceUrl ? ' field__input--error' : ''}`}
                aria-invalid={Boolean(errors.sourceUrl)}
                aria-describedby={errors.sourceUrl?.message ? 'thread-source-url-error' : undefined}
                {...register('sourceUrl', {
                  validate: validateSourceUrl,
                })}
              />
              {errors.sourceUrl?.message ? (
                <p id="thread-source-url-error" className="field__error" role="alert">
                  {errors.sourceUrl.message}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="thread-difficulty">
                Difficulty
              </label>
              <select
                id="thread-difficulty"
                className="field__input"
                {...register('difficulty')}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <label className="form-checkbox">
              <input type="checkbox" {...register('pinned')} />
              <span>Pin this thread</span>
            </label>

            <div className="post-card__actions">
              <Button
                type="submit"
                variant="primary"
                disabled={!isValid || isSubmitting || !isAuthenticated}
              >
                {isSubmitting ? 'Publishing...' : 'Publish Thread'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={isSubmitting}
                onClick={() => {
                  clearErrors('root');
                  reset();
                }}
              >
                Clear Draft
              </Button>
              <Button as={Link} to="/" variant="outline">
                Cancel
              </Button>
            </div>
          </form>

          <div>
            <p className="heading-eyebrow" style={{ marginBottom: 'var(--space-15)' }}>
              Live Preview
            </p>
            <Card bordered>
              <PostMeta thread={previewThread} />
              <h2 className="preview-card__title">{previewThread.title}</h2>
              <p className="preview-card__body">{previewThread.body}</p>
              {hasValidPreviewUrl ? (
                <p className="post-meta" style={{ marginTop: 'var(--space-15)' }}>
                  <span className="post-meta__badge">Source</span>
                  <a
                    href={trimmedSourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="post-meta__author"
                  >
                    {trimmedSourceUrl}
                  </a>
                </p>
              ) : null}
              {previewTags.length > 0 ? (
                <div className="post-card__tags" style={{ marginTop: 'var(--space-20)' }}>
                  {previewTags.map((tag) => (
                    <span key={tag} className="tag-pill">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
