import { formatFullDate, formatRelativeDate } from '../../shared/utils/format';

export function PostMeta({
  thread,
  showFullDate = false,
  showCommentCount = true,
  showAvatar = true,
}) {
  const authorName = thread?.author?.username || 'anonymous';
  const monogram = authorName.replace(/^@+/, '').charAt(0).toUpperCase() || 'A';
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
      {showAvatar ? (
        <span className="post-meta__avatar" aria-hidden="true">
          {monogram}
        </span>
      ) : null}
      <span className="post-meta__author">@{authorName}</span>
      <span className="post-meta__dot" aria-hidden="true">
        ·
      </span>
      <time dateTime={thread?.createdAt || undefined}>{dateLabel}</time>
      {showCommentCount ? (
        <>
          <span className="post-meta__dot" aria-hidden="true">
            ·
          </span>
          <span>
            {commentCount} {commentCount === 1 ? 'reply' : 'replies'}
          </span>
        </>
      ) : null}
      {readingTime ? (
        <>
          <span className="post-meta__dot" aria-hidden="true">
            ·
          </span>
          <span>{readingTime} min read</span>
        </>
      ) : null}
      {pinned ? <span className="post-meta__badge post-meta__badge--pinned">Pinned</span> : null}
      {difficulty ? <span className="post-meta__badge">{difficulty}</span> : null}
    </div>
  );
}
