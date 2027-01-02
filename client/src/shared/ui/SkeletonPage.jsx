export function FeedSkeleton({ rows = 4 }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-live="polite" aria-label="Loading threads">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-card" aria-hidden="true">
          <div className="skeleton-card__header">
            <div className="skeleton-circle" />
            <div className="skeleton-card__meta">
              <div className="skeleton-block skeleton-line skeleton-line--meta" />
              <div className="skeleton-block skeleton-line skeleton-line--short" />
            </div>
          </div>
          <div className="skeleton-card__body">
            <div className="skeleton-block skeleton-line skeleton-line--title" />
            <div className="skeleton-block skeleton-line" />
            <div className="skeleton-block skeleton-line skeleton-line--medium" />
          </div>
          <div className="skeleton-card__footer">
            <div className="skeleton-block skeleton-pill" />
            <div className="skeleton-block skeleton-pill" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div
      className="skeleton-article"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading thread details"
    >
      <div className="skeleton-block skeleton-line skeleton-line--short" aria-hidden="true" />
      <div className="skeleton-block skeleton-line skeleton-line--title-lg" aria-hidden="true" />
      <div className="skeleton-block skeleton-line skeleton-line--title" aria-hidden="true" />
      <div className="skeleton-article__meta" aria-hidden="true">
        <div className="skeleton-circle" />
        <div className="skeleton-card__meta">
          <div className="skeleton-block skeleton-line skeleton-line--meta" />
          <div className="skeleton-block skeleton-line skeleton-line--short" />
        </div>
      </div>
      <div className="skeleton-article__body" aria-hidden="true">
        <div className="skeleton-block skeleton-line" />
        <div className="skeleton-block skeleton-line" />
        <div className="skeleton-block skeleton-line skeleton-line--medium" />
        <div className="skeleton-block skeleton-line" />
        <div className="skeleton-block skeleton-line skeleton-line--short" />
      </div>
    </div>
  );
}

export function SkeletonPage() {
  return (
    <section className="section">
      <div className="section__inner">
        <DetailSkeleton />
      </div>
    </section>
  );
}
