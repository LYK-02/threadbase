import { formatFullDate, formatRelativeDate } from '../../shared/utils/format';

export function PostMeta({ thread, showFullDate = false }) {
  const authorName = thread?.author?.username || 'anonymous';
  const commentCount = Number(thread?.commentCount || 0);
  const dateLabel = thread?.createdAt
    ? showFullDate
      ? formatFullDate(thread.createdAt)
      : formatRelativeDate(thread.createdAt)
    : 'Draft';
  const pinned = Boolean(thread?.metadata?.pinned);
  const difficulty = thread?.metadata?.difficulty;
  const readingTime = thread?.metadata?.readingTimeMinutes;

  return (
    <div className="post-meta">
      {pinned ? <span className="post-meta__badge">Pinned</span> : null}
      <span className="post-meta__author">@{authorName}</span>
      <span className="post-meta__dot" aria-hidden="true">
        /
      </span>
      <time dateTime={thread?.createdAt || undefined}>{dateLabel}</time>
      <span className="post-meta__dot" aria-hidden="true">
        /
      </span>
      <span>
        {commentCount} {commentCount === 1 ? 'reply' : 'replies'}
      </span>
      {readingTime ? (
        <>
          <span className="post-meta__dot" aria-hidden="true">
            /
          </span>
          <span>{readingTime} min read</span>
        </>
      ) : null}
      {difficulty ? <span className="post-meta__badge">{difficulty}</span> : null}
    </div>
  );
}
