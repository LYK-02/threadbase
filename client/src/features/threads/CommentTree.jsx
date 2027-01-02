import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../shared/ui/Button';
import { formatRelativeDate } from '../../shared/utils/format';
import { CommentForm } from './CommentForm';

function buildCommentTree(comments = []) {
  const byId = new Map();
  const roots = [];

  for (const comment of comments) {
    byId.set(comment.id, { ...comment, replies: [] });
  }

  for (const node of byId.values()) {
    if (node.parentId !== null && node.parentId !== undefined && byId.has(node.parentId)) {
      byId.get(node.parentId).replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

function getInitial(username) {
  const clean = String(username || '').trim();
  if (!clean) return 'A';
  const match = clean.match(/[a-zA-Z0-9]/);
  return match ? match[0].toUpperCase() : 'A';
}

function ReplyIcon() {
  return (
    <svg
      className="comment-item__icon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 17l-5-5 5-5" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

function CommentNode({
  comment,
  currentUser,
  threadAuthorId,
  onReply,
  onDelete,
  disabled,
  depth = 0,
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const isMountedRef = useRef(true);

  const authorName = comment.author?.username || 'anonymous';
  const isOwner = Boolean(currentUser && comment.author && currentUser.id === comment.author.id);
  const isThreadAuthor = Boolean(
    threadAuthorId !== null &&
      threadAuthorId !== undefined &&
      comment.author &&
      comment.author.id === threadAuthorId
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleReplySubmit = async (body) => {
    await onReply({ body, parentId: comment.id });
    if (isMountedRef.current) {
      setReplyOpen(false);
    }
  };

  const handleDeleteClick = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await onDelete(comment.id);
    } catch (err) {
      if (isMountedRef.current) {
        setDeleteError(err?.error?.message || err?.message || 'Could not delete comment.');
      }
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  };

  return (
    <article
      className={`comment-item${depth > 0 ? ' comment-item--nested' : ''}`}
      aria-label={`Comment by ${authorName}`}
    >
      <header className="comment-item__header">
        <span className="comment-item__avatar" aria-hidden="true">
          {getInitial(authorName)}
        </span>
        <div className="comment-item__meta">
          <span className="comment-item__author">@{authorName}</span>
          {isThreadAuthor ? <span className="comment-item__badge">Author</span> : null}
          <span className="comment-item__dot" aria-hidden="true">
            ·
          </span>
          <time className="comment-item__time" dateTime={comment.createdAt || undefined}>
            {comment.createdAt ? formatRelativeDate(comment.createdAt) : 'just now'}
          </time>
          {depth > 0 ? (
            <span className="comment-item__badge comment-item__badge--subtle">Reply</span>
          ) : null}
        </div>
      </header>

      <div className="comment-item__content">
        <p className="comment-item__body">{comment.body}</p>

        <div className="comment-item__actions">
          <Button
            variant="ghost"
            size="sm"
            className="comment-item__action-btn"
            disabled={disabled}
            aria-expanded={replyOpen}
            onClick={() => setReplyOpen((open) => !open)}
          >
            <ReplyIcon />
            <span>{replyOpen ? 'Close Reply' : 'Reply'}</span>
          </Button>
          {isOwner ? (
            <Button
              variant="ghost"
              size="sm"
              className="comment-item__action-btn comment-item__delete"
              disabled={disabled || isDeleting}
              onClick={handleDeleteClick}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          ) : null}
        </div>

        {deleteError ? (
          <p className="field__error" role="alert">
            {deleteError}
          </p>
        ) : null}

        {replyOpen ? (
          <div className="comment-item__reply-form">
            <CommentForm
              compact
              autoFocus
              disabled={disabled}
              fieldId={`reply-body-${comment.id}`}
              submitLabel="Send Reply"
              placeholder={`Reply to @${authorName}...`}
              onSubmit={handleReplySubmit}
              onCancel={() => setReplyOpen(false)}
            />
          </div>
        ) : null}
      </div>

      {comment.replies.length > 0 ? (
        <div
          className={`comment-item__replies${depth >= 2 ? ' comment-item__replies--deep' : ''}`}
        >
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              threadAuthorId={threadAuthorId}
              onReply={onReply}
              onDelete={onDelete}
              disabled={disabled}
              depth={depth + 1}
            />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function CommentTree({
  comments = [],
  currentUser,
  threadAuthorId = null,
  onReply,
  onDelete,
  disabled = false,
}) {
  const tree = useMemo(() => buildCommentTree(comments), [comments]);

  if (tree.length === 0) {
    return (
      <div className="comment-empty">
        <p className="comment-empty__text">No replies yet. Be the first to add a note.</p>
      </div>
    );
  }

  return (
    <div className="comment-list">
      {tree.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          currentUser={currentUser}
          threadAuthorId={threadAuthorId}
          onReply={onReply}
          onDelete={onDelete}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
