import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../shared/ui/Button';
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

  return (
    <Card>
      <div className="post-card">
        <VoteControl
          score={thread.score}
          userVote={userVote}
          onVote={(value) => onVote?.(thread.id, value)}
        />

        <div className="post-card__body-wrap">
          <PostMeta thread={thread} />

          <h3 className="post-card__title">
            <Link to={`/threads/${thread.id}`}>{thread.title}</Link>
          </h3>

          <p className="post-card__excerpt">{createExcerpt(thread.body)}</p>

          <div className="post-card__footer">
            <div className="post-card__tags">
              {(thread.tags || []).map((tag) =>
                onTagClick ? (
                  <button
                    key={tag}
                    type="button"
                    className={`tag-pill${activeTag === tag ? ' tag-pill--active' : ''}`}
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

            <div className="post-card__actions">
              <Button as={Link} to={`/threads/${thread.id}`} variant="outline" size="sm">
                Read Thread
              </Button>
              <Button
                variant={bookmarked ? 'primary' : 'ghost'}
                size="sm"
                aria-pressed={bookmarked}
                onClick={() => onToggleBookmark?.(thread.id)}
              >
                {bookmarked ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
});
