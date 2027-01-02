import { Link } from 'react-router-dom';
import { Button } from './Button';

function getErrorMessage(error) {
  return error?.error?.message || error?.message || '';
}

export function RouteErrorFallback({
  error,
  resetErrorBoundary,
  title = 'This view failed to load',
  description = 'Navigation and other views still work. Retry this view or go back to the feed.',
  showHomeLink = true,
}) {
  const message = getErrorMessage(error);

  return (
    <section className="section">
      <div className="section__inner">
        <div className="state-panel" role="alert">
          <p className="heading-eyebrow">View Error</p>
          <h2 className="heading-section state-panel__title">{title}</h2>
          <p className="state-panel__copy">{description}</p>
          {message && <pre className="state-panel__code">{message}</pre>}
          <div className="state-panel__actions">
            {resetErrorBoundary && (
              <Button variant="primary" onClick={resetErrorBoundary}>
                Retry View
              </Button>
            )}
            {showHomeLink && (
              <Button as={Link} to="/" variant="outline">
                Back To Feed
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PageErrorFallback({
  error,
  resetErrorBoundary,
  title = 'This page hit an error',
  description = 'Navigation and other pages still work. Retry this page or return to the feed.',
}) {
  const message = getErrorMessage(error);

  return (
    <section className="section">
      <div className="section__inner">
        <div className="state-panel" role="alert">
          <p className="heading-eyebrow">Page Error</p>
          <h2 className="heading-section state-panel__title">{title}</h2>
          <p className="state-panel__copy">{description}</p>
          {message && <pre className="state-panel__code">{message}</pre>}
          <div className="state-panel__actions">
            {resetErrorBoundary && (
              <Button variant="primary" onClick={resetErrorBoundary}>
                Retry Page
              </Button>
            )}
            <Button as={Link} to="/" variant="outline">
              Back To Feed
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionErrorFallback({
  error,
  resetErrorBoundary,
  title = 'This section failed to load',
  description = 'The rest of the page still works. Retry to load this section again.',
}) {
  const message = getErrorMessage(error);

  return (
    <div className="state-panel" role="alert">
      <p className="heading-eyebrow">Section Error</p>
      <h3 className="heading-sub state-panel__title">{title}</h3>
      <p className="state-panel__copy">{description}</p>
      {message && <pre className="state-panel__code">{message}</pre>}
      {resetErrorBoundary && (
        <div className="state-panel__actions">
          <Button variant="primary" onClick={resetErrorBoundary}>
            Retry Section
          </Button>
        </div>
      )}
    </div>
  );
}

export function CardErrorFallback({ error, resetErrorBoundary }) {
  const message = getErrorMessage(error);

  return (
    <article className="card card--bordered post-card post-card--error" role="alert">
      <div className="post-meta">
        <span className="post-meta__badge">Error</span>
      </div>
      <div className="post-card__body-wrap">
        <p className="heading-eyebrow">Card Error</p>
        <h3 className="heading-sub card-error__title">Could not render this thread</h3>
        <p className="post-card__excerpt">
          Other threads, navigation, and filters still work.
          {message ? ` (${message})` : ''}
        </p>
        {resetErrorBoundary && (
          <div className="post-card__footer">
            <Button size="sm" variant="outline" onClick={resetErrorBoundary}>
              Retry Card
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

export function RootErrorFallback({ error, resetErrorBoundary }) {
  const message = getErrorMessage(error);

  return (
    <main className="app-shell app-shell--error">
      <section className="section">
        <div className="section__inner">
          <div className="state-panel" role="alert">
            <p className="heading-eyebrow">Application Error</p>
            <h1 className="heading-section state-panel__title">Threadbase hit an error</h1>
            <p className="state-panel__copy">Try again, or reload the feed.</p>
            {message && <pre className="state-panel__code">{message}</pre>}
            <div className="state-panel__actions">
              {resetErrorBoundary && (
                <Button variant="primary" onClick={resetErrorBoundary}>
                  Try Again
                </Button>
              )}
              <Button variant="outline" onClick={() => window.location.assign('/')}>
                Reload Feed
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function EmptyState({
  eyebrow = 'No Results',
  title,
  description,
  action,
  headingAs: HeadingTag = 'h2',
}) {
  const titleClass =
    HeadingTag === 'h1'
      ? 'heading-section state-panel__title'
      : 'heading-sub state-panel__title';

  return (
    <div className="state-panel">
      <p className="heading-eyebrow">{eyebrow}</p>
      <HeadingTag className={titleClass}>{title}</HeadingTag>
      {description && <p className="state-panel__copy">{description}</p>}
      {action && <div className="state-panel__actions">{action}</div>}
    </div>
  );
}
