import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { READING_WPM } from '../../shared/constants';
import { useAuth } from '../../shared/context/AuthContext';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { EmptyState, RouteErrorFallback, SectionErrorFallback } from '../../shared/ui/ErrorFallbacks';
import { DetailSkeleton } from '../../shared/ui/SkeletonPage';
import { Tabs } from '../../shared/ui/Tabs';
import { formatFullDate } from '../../shared/utils/format';
import { CommentForm } from './CommentForm';
import { CommentTree } from './CommentTree';
import { VoteControl } from './VoteControl';
import { extractApiError, useThreads } from './useThreads';

function estimateReadingMinutes(text) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / READING_WPM));
}

function getInitial(username) {
  const clean = String(username || '').trim();
  if (!clean) return 'A';
  const match = clean.match(/[a-zA-Z0-9]/);
  return match ? match[0].toUpperCase() : 'A';
}

function splitParagraphs(body) {
  return String(body || '')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

function ArrowLeftIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function BookmarkIcon({ filled = false }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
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
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function ThreadDetailContent({
  thread,
  user,
  isAuthenticated,
  comments,
  isCommentsLoading,
  isCommentsError,
  commentsError,
  refetchComments,
  bookmarked,
  userVote,
  toggleBookmark,
  voteThread,
  deleteThread,
  addComment,
  deleteComment,
  onThreadDeleted,
}) {
  const navigate = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const authorName = thread.author?.username || 'anonymous';
  const isOwner = Boolean(user && thread.author && user.id === thread.author.id);
  const readingMinutes =
    thread.metadata?.readingTimeMinutes || estimateReadingMinutes(thread.body);
  const commentCount =
    isCommentsLoading || isCommentsError
      ? Number(thread.commentCount || 0)
      : comments.length;
  const paragraphs = splitParagraphs(thread.body);
  const safeSourceUrl =
    thread.metadata?.sourceUrl && String(thread.metadata.sourceUrl).startsWith('https://')
      ? String(thread.metadata.sourceUrl)
      : '';

  const handleVote = async (value) => {
    setNotice('');
    try {
      await voteThread(thread.id, value);
    } catch (err) {
      setNotice(extractApiError(err).message);
    }
  };

  const handleDeleteThread = async () => {
    setIsDeleting(true);
    setNotice('');
    try {
      await deleteThread(thread.id);
      onThreadDeleted?.();
      navigate('/', { replace: true });
    } catch (err) {
      if (isMountedRef.current) {
        setNotice(extractApiError(err).message);
        setConfirmingDelete(false);
      }
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  };

  const handleCopyLink = async () => {
    setNotice('');
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        if (!isMountedRef.current) return;
        setCopied(true);
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setCopied(false);
          }
        }, 2000);
      } else {
        setNotice('Could not copy link. Copy the URL from your browser address bar.');
      }
    } catch {
      if (isMountedRef.current) {
        setNotice('Could not copy link. Copy the URL from your browser address bar.');
      }
    }
  };

  const handleAddTopLevelComment = async (body) => {
    setNotice('');
    await addComment({ postId: thread.id, body, parentId: null });
  };

  const handleReplyComment = async ({ body, parentId }) => {
    setNotice('');
    await addComment({ postId: thread.id, body, parentId });
  };

  const handleDeleteComment = async (commentId) => {
    setNotice('');
    try {
      await deleteComment(thread.id, commentId);
    } catch (err) {
      setNotice(extractApiError(err).message);
    }
  };

  const contractSnapshot = {
    id: thread.id,
    title: thread.title,
    score: thread.score,
    author: thread.author,
    tags: thread.tags || [],
    commentCount: thread.commentCount,
    createdAt: thread.createdAt,
    ...(thread.metadata ? { metadata: thread.metadata } : {}),
  };

  return (
    <section className="section section--tight">
      <div className="section__inner detail-reader">
        <div className="detail-nav">
          <Link to="/" className="detail-back">
            <ArrowLeftIcon />
            <span>Back to feed</span>
          </Link>
        </div>

        {notice ? (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button variant="ghost" size="sm" onClick={() => setNotice('')}>
              Dismiss
            </Button>
          </div>
        ) : null}

        <article className="detail-article">
          <header className="detail-article__header">
            {(thread.tags || []).length > 0 ? (
              <div className="detail-article__tags" aria-label="Topics">
                {thread.tags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            <h1 className="detail-article__title">{thread.title}</h1>

            <div className="detail-byline">
              <span className="detail-byline__avatar" aria-hidden="true">
                {getInitial(authorName)}
              </span>
              <div className="detail-byline__info">
                <div className="detail-byline__author-row">
                  <span className="detail-byline__author">@{authorName}</span>
                  {thread.metadata?.pinned ? (
                    <span className="detail-byline__badge">Pinned</span>
                  ) : null}
                  {thread.metadata?.difficulty ? (
                    <span className="detail-byline__badge detail-byline__badge--subtle">
                      {thread.metadata.difficulty}
                    </span>
                  ) : null}
                </div>
                <div className="detail-byline__meta">
                  <time dateTime={thread.createdAt || undefined}>
                    {formatFullDate(thread.createdAt)}
                  </time>
                  <span className="detail-byline__dot" aria-hidden="true">
                    ·
                  </span>
                  <span>{readingMinutes} min read</span>
                  <span className="detail-byline__dot" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {commentCount} {commentCount === 1 ? 'reply' : 'replies'}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <div className="detail-article__body">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="detail-article__paragraph">
                {paragraph}
              </p>
            ))}
          </div>

          {safeSourceUrl ? (
            <div className="detail-source">
              <span className="detail-source__label">Source</span>
              <a
                href={safeSourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="detail-source__link"
              >
                <span>{safeSourceUrl}</span>
                <ExternalLinkIcon />
              </a>
            </div>
          ) : null}

          <div className="detail-action-bar" role="region" aria-label="Thread actions">
            <div className="detail-action-bar__group">
              <VoteControl
                orientation="horizontal"
                score={thread.score}
                userVote={userVote}
                onVote={handleVote}
              />
              <a
                href="#discussion"
                className="detail-action-link"
                aria-label={`${commentCount} ${
                  commentCount === 1 ? 'comment' : 'comments'
                }, jump to discussion`}
              >
                <CommentIcon />
                <span>{commentCount}</span>
              </a>
            </div>

            <div className="detail-action-bar__group">
              <button
                type="button"
                className={`detail-action-btn${copied ? ' detail-action-btn--active' : ''}`}
                onClick={handleCopyLink}
                aria-label={copied ? 'Link copied' : 'Copy link to thread'}
              >
                {copied ? <CheckIcon /> : <ShareIcon />}
                <span aria-live="polite">{copied ? 'Copied' : 'Share'}</span>
              </button>

              <Button
                variant={bookmarked ? 'primary' : 'outline'}
                size="sm"
                className="detail-action-save"
                aria-pressed={bookmarked}
                onClick={() => toggleBookmark(thread.id)}
              >
                <BookmarkIcon filled={bookmarked} />
                <span>{bookmarked ? 'Saved' : 'Save'}</span>
              </Button>

              {isOwner && !confirmingDelete ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingDelete(true)}
                >
                  Delete
                </Button>
              ) : null}

              {isOwner && confirmingDelete ? (
                <div className="detail-confirm-delete">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={isDeleting}
                    onClick={handleDeleteThread}
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isDeleting}
                    onClick={() => setConfirmingDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </article>

        <section
          id="discussion"
          className="comments-section"
          aria-label="Discussion and thread details"
        >
          <Tabs defaultValue="discussion">
            <div className="comments-section__head">
              <h2 className="comments-section__title">Discussion</h2>
              <Tabs.List ariaLabel="Thread detail panels">
                <Tabs.Tab value="discussion">Discussion ({commentCount})</Tabs.Tab>
                <Tabs.Tab value="metadata">Details</Tabs.Tab>
              </Tabs.List>
            </div>

            <Tabs.Panel value="discussion">
              <Card bordered className="comment-composer-card">
                {isAuthenticated ? (
                  <CommentForm
                    fieldId={`thread-comment-${thread.id}`}
                    onSubmit={handleAddTopLevelComment}
                  />
                ) : (
                  <div className="detail-signin-prompt">
                    <span className="detail-signin-prompt__text">
                      Sign in from Settings to join the discussion.
                    </span>
                    <Button as={Link} to="/settings" variant="outline" size="sm">
                      Open Settings
                    </Button>
                  </div>
                )}
              </Card>

              <div className="comments-section__list">
                {isCommentsLoading ? (
                  <DetailSkeleton />
                ) : isCommentsError ? (
                  <SectionErrorFallback
                    title="Could not load comments"
                    description="Retry to fetch the discussion again."
                    error={commentsError}
                    resetErrorBoundary={refetchComments}
                  />
                ) : (
                  <CommentTree
                    comments={comments}
                    currentUser={user}
                    threadAuthorId={thread.author?.id ?? null}
                    onReply={handleReplyComment}
                    onDelete={handleDeleteComment}
                    disabled={!isAuthenticated}
                  />
                )}
              </div>
            </Tabs.Panel>

            <Tabs.Panel value="metadata">
              <Card bordered className="detail-meta-card">
                <dl className="detail-meta-grid">
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Thread ID</dt>
                    <dd className="detail-meta-grid__value">#{thread.id}</dd>
                  </div>
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Author</dt>
                    <dd className="detail-meta-grid__value">@{authorName}</dd>
                  </div>
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Score</dt>
                    <dd className="detail-meta-grid__value">{thread.score}</dd>
                  </div>
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Replies</dt>
                    <dd className="detail-meta-grid__value">{commentCount}</dd>
                  </div>
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Published</dt>
                    <dd className="detail-meta-grid__value">
                      {formatFullDate(thread.createdAt)}
                    </dd>
                  </div>
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Reading time</dt>
                    <dd className="detail-meta-grid__value">{readingMinutes} min</dd>
                  </div>
                  {thread.metadata?.difficulty ? (
                    <div className="detail-meta-grid__item">
                      <dt className="detail-meta-grid__label">Difficulty</dt>
                      <dd className="detail-meta-grid__value">{thread.metadata.difficulty}</dd>
                    </div>
                  ) : null}
                  <div className="detail-meta-grid__item">
                    <dt className="detail-meta-grid__label">Pinned</dt>
                    <dd className="detail-meta-grid__value">
                      {thread.metadata?.pinned ? 'Yes' : 'No'}
                    </dd>
                  </div>
                </dl>

                <div className="detail-snapshot">
                  <p className="heading-eyebrow">GET /api/v1/posts/:id</p>
                  <pre className="state-panel__code">
                    {JSON.stringify({ data: contractSnapshot }, null, 2)}
                  </pre>
                </div>
              </Card>
            </Tabs.Panel>
          </Tabs>
        </section>
      </div>
    </section>
  );
}

export function ThreadDetailPage() {
  const { id } = useParams();
  const outletContext = useOutletContext() || {};
  const { user, isAuthenticated } = useAuth();

  const {
    thread,
    numericThreadId,
    hasInvalidThreadId,
    isThreadLoading,
    isThreadError,
    threadError,
    refetchThread,
    comments,
    isCommentsLoading,
    isCommentsError,
    commentsError,
    refetchComments,
    isBookmarked,
    toggleBookmark,
    getUserVote,
    voteThread,
    deleteThread,
    addComment,
    deleteComment,
  } = useThreads({
    threadId: id,
    loadFeed: false,
    loadTags: false,
    loadGuidelines: false,
  });

  if (hasInvalidThreadId) {
    return (
      <section className="section section--tight">
        <div className="section__inner detail-reader">
          <EmptyState
            title="Invalid thread ID"
            description={`"${id}" isn't a valid thread ID. Use a positive number.`}
            action={
              <Button as={Link} to="/" variant="outline">
                Back To Feed
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  if (isThreadLoading) {
    return (
      <section className="section section--tight">
        <div className="section__inner detail-reader">
          <DetailSkeleton />
        </div>
      </section>
    );
  }

  if (isThreadError) {
    const parsedError = extractApiError(threadError);
    if (parsedError.code === 'BAD_REQUEST') {
      return (
        <section className="section section--tight">
          <div className="section__inner detail-reader">
            <EmptyState
              title="Invalid thread ID"
              description={`"${id}" isn't a valid thread ID. Use a positive number.`}
              action={
                <Button as={Link} to="/" variant="outline">
                  Back To Feed
                </Button>
              }
            />
          </div>
        </section>
      );
    }
    if (parsedError.code === 'NOT_FOUND') {
      return (
        <section className="section section--tight">
          <div className="section__inner detail-reader">
            <EmptyState
              title="Thread not found"
              description={`Thread #${numericThreadId} doesn't exist or was deleted.`}
              action={
                <Button as={Link} to="/" variant="outline">
                  Back To Feed
                </Button>
              }
            />
          </div>
        </section>
      );
    }

    return <RouteErrorFallback error={threadError} resetErrorBoundary={refetchThread} />;
  }

  if (!thread) {
    return (
      <section className="section section--tight">
        <div className="section__inner detail-reader">
          <EmptyState
            title="Thread unavailable"
            description="Pick a thread from the feed to read it."
            action={
              <Button as={Link} to="/" variant="outline">
                Back To Feed
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <ThreadDetailContent
      key={thread.id}
      thread={thread}
      user={user}
      isAuthenticated={isAuthenticated}
      comments={comments}
      isCommentsLoading={isCommentsLoading}
      isCommentsError={isCommentsError}
      commentsError={commentsError}
      refetchComments={refetchComments}
      bookmarked={isBookmarked(thread.id)}
      userVote={getUserVote(thread.id)}
      toggleBookmark={toggleBookmark}
      voteThread={voteThread}
      deleteThread={deleteThread}
      addComment={addComment}
      deleteComment={deleteComment}
      onThreadDeleted={outletContext.refreshThreadCount}
    />
  );
}
