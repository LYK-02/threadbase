import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { MAX_TAGS, READING_WPM } from '../../shared/constants';
import { useAuth } from '../../shared/context/AuthContext';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { parseTagInput } from '../../shared/utils/format';
import { PostMeta } from './PostMeta';
import { extractApiError, useThreads } from './useThreads';

function countWords(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function estimateReadingMinutes(text) {
  return Math.max(1, Math.ceil(countWords(text) / READING_WPM));
}

function extractUniqueTags(rawValue) {
  return Array.from(
    new Set(
      String(rawValue || '')
        .split(',')
        .map((tag) => tag.trim().toLowerCase().replace(/^#+/, ''))
        .filter(Boolean)
    )
  );
}

function countUniqueTags(rawValue) {
  return extractUniqueTags(rawValue).length;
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
    setValue,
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

  const enteredTags = extractUniqueTags(watchedTagsInput);
  const previewTags = parseTagInput(watchedTagsInput);
  const trimmedTitle = watchedTitle.trim();
  const trimmedBody = watchedBody.trim();
  const bodyWordCount = countWords(watchedBody);
  const readingMinutes = estimateReadingMinutes(watchedBody);
  const trimmedSourceUrl = String(watchedSourceUrl || '').trim();
  const hasValidPreviewUrl = Boolean(trimmedSourceUrl) && validateSourceUrl(trimmedSourceUrl) === true;

  const authorUsername = user?.username || 'guest';
  const authorInitial = authorUsername.trim().charAt(0).toUpperCase() || 'G';

  const previewThread = {
    title: trimmedTitle || 'Untitled thread',
    body: trimmedBody || 'Your draft appears here as you write.',
    author: user ? { id: user.id, username: user.username } : { id: 0, username: 'guest' },
    commentCount: 0,
    createdAt: null,
    metadata: {
      difficulty: watchedDifficulty,
      pinned: Boolean(watchedPinned),
      readingTimeMinutes: readingMinutes,
      ...(hasValidPreviewUrl ? { sourceUrl: trimmedSourceUrl } : {}),
    },
  };

  const handleRemoveTag = (tagToRemove) => {
    const nextValue = enteredTags.filter((tag) => tag !== tagToRemove).join(', ');
    setValue('tagsInput', nextValue, { shouldValidate: true, shouldDirty: true });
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
    <section className="composer-page">
      <header className="composer-header">
        <div className="composer-header__copy">
          <p className="heading-eyebrow">Compose</p>
          <h1 className="heading-section">New Thread</h1>
          <p className="composer-header__lead">
            Write cleanly, tag up to {MAX_TAGS} topics, and cite an HTTPS source if you have one.
          </p>
        </div>
        <Button as={Link} to="/" variant="outline" size="sm">
          Back To Feed
        </Button>
      </header>

      {!isAuthenticated ? (
        <div className="inline-notice" role="status">
          <span>Sign in from Settings to publish a thread.</span>
          <Button as={Link} to="/settings" variant="outline" size="sm">
            Open Settings
          </Button>
        </div>
      ) : null}

      {errors.root?.message ? (
        <div className="inline-notice inline-notice--error" role="alert">
          <span>{errors.root.message}</span>
          <Button variant="ghost" size="sm" onClick={() => clearErrors('root')}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <div className="composer-layout">
        <form className="composer-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="composer-surface">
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
                placeholder="Write a clear headline..."
                className={`composer-title-input${errors.title ? ' composer-title-input--error' : ''}`}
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

            <hr className="composer-divider" />

            <div className="field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-body">
                  Body
                </label>
                <span className="field__hint">Min 10 characters</span>
              </div>
              <textarea
                id="thread-body"
                placeholder="Share the context, tradeoffs, or benchmark results..."
                className={`composer-body-input${errors.body ? ' composer-body-input--error' : ''}`}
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

            <div className="composer-meta-row" aria-live="polite">
              <span>{bodyWordCount} {bodyWordCount === 1 ? 'word' : 'words'}</span>
              <span>{readingMinutes} min read</span>
            </div>
          </div>

          <div className="composer-section">
            <div className="composer-tags field">
              <div className="field__label-row">
                <label className="field__label" htmlFor="thread-tags">
                  Tags
                </label>
                <span className="field__hint">
                  {enteredTags.length} / {MAX_TAGS} comma-separated
                </span>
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
                      countUniqueTags(value) <= MAX_TAGS || 'Use 5 unique tags or fewer.',
                  },
                })}
              />
              {enteredTags.length > 0 ? (
                <div className="composer-chips" aria-label="Entered tags">
                  {enteredTags.map((tag, index) => (
                    <span
                      key={tag}
                      className={`composer-chip${index >= MAX_TAGS ? ' composer-chip--overflow' : ''}`}
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        className="composer-chip__remove"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() => handleRemoveTag(tag)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              {errors.tagsInput?.message ? (
                <p id="thread-tags-error" className="field__error" role="alert">
                  {errors.tagsInput.message}
                </p>
              ) : null}
            </div>

            <div className="composer-section__grid">
              <div className="field">
                <div className="field__label-row">
                  <label className="field__label" htmlFor="thread-source-url">
                    Source URL
                  </label>
                  <span className="field__hint">Optional, HTTPS</span>
                </div>
                <input
                  id="thread-source-url"
                  type="url"
                  placeholder="https://example.com/benchmarks"
                  className={`field__input${errors.sourceUrl ? ' field__input--error' : ''}`}
                  aria-invalid={Boolean(errors.sourceUrl)}
                  aria-describedby={
                    errors.sourceUrl?.message ? 'thread-source-url-error' : undefined
                  }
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
            </div>

            <label className="form-checkbox">
              <input type="checkbox" {...register('pinned')} />
              <span>Pin this thread</span>
            </label>
          </div>

          <div className="composer-actions">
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

        <aside className="composer-preview" aria-label="Live thread preview">
          <p className="heading-eyebrow composer-preview__label">Live Preview</p>
          <Card bordered className="composer-preview__card">
            <div className="composer-preview__author-row">
              <span className="composer-preview__avatar" aria-hidden="true">
                {authorInitial}
              </span>
              <PostMeta thread={previewThread} showAvatar={false} />
            </div>
            <h2
              className={`composer-preview__title${
                !trimmedTitle ? ' composer-preview__title--empty' : ''
              }`}
            >
              {previewThread.title}
            </h2>
            <p
              className={`composer-preview__body${
                !trimmedBody ? ' composer-preview__body--empty' : ''
              }`}
            >
              {previewThread.body}
            </p>
            {hasValidPreviewUrl ? (
              <p className="composer-preview__source">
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
              <div className="composer-preview__tags">
                {previewTags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="composer-preview__footer">
              <span>Draft preview</span>
              <span>{bodyWordCount} {bodyWordCount === 1 ? 'word' : 'words'}</span>
            </div>
          </Card>
        </aside>
      </div>
    </section>
  );
}
