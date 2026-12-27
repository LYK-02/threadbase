export function FeedSkeleton({ rows = 4 }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading threads">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-block" style={{ height: '132px' }} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading thread details">
      <div className="skeleton-block" style={{ height: '24px', width: '180px' }} />
      <div className="skeleton-block" style={{ height: '54px', width: '78%' }} />
      <div className="skeleton-block" style={{ height: '220px' }} />
      <div className="skeleton-block" style={{ height: '120px' }} />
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
