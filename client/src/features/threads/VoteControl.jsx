export function VoteControl({
  score = 0,
  userVote = 0,
  onVote,
  orientation = 'vertical',
  disabled = false,
}) {
  const isHorizontal = orientation === 'horizontal';
  const className = isHorizontal ? 'vote-control vote-control--horizontal' : 'vote-control';

  return (
    <div className={className} role="group" aria-label="Vote controls">
      <button
        type="button"
        className={`vote-control__btn${userVote === 1 ? ' vote-control__btn--active' : ''}`}
        aria-label="Upvote"
        aria-pressed={userVote === 1}
        disabled={disabled}
        onClick={() => onVote?.(1)}
      >
        ▲
      </button>
      <span className="vote-control__score" aria-live="polite">
        {score}
      </span>
      <button
        type="button"
        className={`vote-control__btn${userVote === -1 ? ' vote-control__btn--active' : ''}`}
        aria-label="Downvote"
        aria-pressed={userVote === -1}
        disabled={disabled}
        onClick={() => onVote?.(-1)}
      >
        ▼
      </button>
    </div>
  );
}
