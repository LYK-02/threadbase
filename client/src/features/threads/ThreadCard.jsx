import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../shared/ui/Card';
import { createExcerpt } from '../../shared/utils/format';
import { PostMeta } from './PostMeta';
import { VoteControl } from './VoteControl';

// Applied on list card because search typing shouldn't re-render unchanged cards (always profile first).
export const ThreadCard = memo(function ThreadCard({
  thread,
  userVote = 0,
  bookmarked = false,
  onVote,
  onToggleBookmark,
  onTagClick,
  activeTag = '',
  shouldThrow = false,
}) {
  if (shouldThrow) {
    throw new Error(`Simulated render failure on thread #${thread.id}`);
  }

  const commentCount = Number(thread.commentCount || 0);
  const replyLabel = `${commentCount} ${commentCount === 1 ? 'reply' : 'replies'} on ${thread.title}`;

  return (
    <Card bordered className="thread-card">
      <div className="thread-card__header">
        <PostMeta thread={thread} showCommentCount={false} />
      </div>

      <div className="thread-card__content">
        <h3 className="thread-card__title">
          <Link to={`/threads/${thread.id}`} className="thread-card__title-link">
            {thread.title}
          </Link>
        </h3>
        <p className="thread-card__excerpt">{createExcerpt(thread.body)}</p>
      </div>

      {(thread.tags || []).length > 0 ? (
        <div className="thread-card__tags">
          {(thread.tags || []).map((tag) =>
            onTagClick ? (
              <button
                key={tag}
                type="button"
                className={`tag-pill${activeTag === tag ? ' tag-pill--active' : ''}`}
                aria-pressed={activeTag === tag}
                onClick={() => onTagClick(tag)}
              >
                #{tag}
              </button>
            ) : (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            )
          )}
        </div>
      ) : null}

      <div className="thread-card__footer">
        <div className="thread-card__engagement">
          <VoteControl
            orientation="horizontal"
            score={thread.score}
            userVote={userVote}
            onVote={(value) => onVote?.(thread.id, value)}
          />

          <Link
            to={`/threads/${thread.id}`}
            className="thread-card__stat-link"
            aria-label={replyLabel}
          >
            <svg
              className="thread-card__icon"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>{commentCount}</span>
          </Link>
        </div>

        <div className="thread-card__actions">
          <button
            type="button"
            className={`thread-card__action-btn${bookmarked ? ' thread-card__action-btn--active' : ''}`}
            aria-pressed={bookmarked}
            aria-label={`${bookmarked ? 'Saved' : 'Save'}: ${thread.title}`}
            onClick={() => onToggleBookmark?.(thread.id)}
          >
            <svg
              className="thread-card__icon"
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill={bookmarked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span>{bookmarked ? 'Saved' : 'Save'}</span>
          </button>

          <Link
            to={`/threads/${thread.id}`}
            className="thread-card__read-link"
            aria-label={`Read ${thread.title}`}
          >
            <span>Read</span>
            <svg
              className="thread-card__icon"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </Card>
  );
});
