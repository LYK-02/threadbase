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

function CommentNode({
  comment,
  currentUser,
  onReply,
  onDelete,
  disabled,
  depth = 0,
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const isMountedRef = useRef(true);
  const isOwner = Boolean(currentUser && comment.author && currentUser.id === comment.author.id);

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
    <article className="comment-item" aria-label={`Comment by ${comment.author?.username || 'anonymous'}`}>
      <div className="post-meta">
        <span className="post-meta__author">@{comment.author?.username || 'anonymous'}</span>
        <span className="post-meta__dot" aria-hidden="true">
          /
        </span>
        <time dateTime={comment.createdAt || undefined}>
          {comment.createdAt ? formatRelativeDate(comment.createdAt) : 'just now'}
        </time>
        {depth > 0 ? <span className="post-meta__badge">Reply</span> : null}
      </div>

      <p className="comment-item__body">{comment.body}</p>

      <div className="comment-item__actions">
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => setReplyOpen((open) => !open)}
        >
          {replyOpen ? 'Close Reply' : 'Reply'}
        </Button>
        {isOwner ? (
          <Button
            variant="ghost"
            size="sm"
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
            placeholder={`Reply to @${comment.author?.username || 'author'}...`}
            onSubmit={handleReplySubmit}
            onCancel={() => setReplyOpen(false)}
          />
        </div>
      ) : null}

      {comment.replies.length > 0 ? (
        <div className="comment-item__replies">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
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
  onReply,
  onDelete,
  disabled = false,
}) {
  const tree = useMemo(() => buildCommentTree(comments), [comments]);

  if (tree.length === 0) {
    return (
      <p className="state-panel__copy">
        No replies yet.
      </p>
    );
  }

  return (
    <div className="comment-list">
      {tree.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          currentUser={currentUser}
          onReply={onReply}
          onDelete={onDelete}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
