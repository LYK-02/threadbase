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
        <svg
          className="vote-control__icon"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 15l-6-6-6 6" />
        </svg>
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
        <svg
          className="vote-control__icon"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}
