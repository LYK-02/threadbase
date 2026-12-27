import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useAuth } from '../../shared/context/AuthContext';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { EmptyState, RouteErrorFallback, SectionErrorFallback } from '../../shared/ui/ErrorFallbacks';
import { DetailSkeleton } from '../../shared/ui/SkeletonPage';
import { Tabs } from '../../shared/ui/Tabs';
import { formatFullDate } from '../../shared/utils/format';
import { CommentForm } from './CommentForm';
import { CommentTree } from './CommentTree';
import { PostMeta } from './PostMeta';
import { VoteControl } from './VoteControl';
import { extractApiError, useThreads } from './useThreads';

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

  const isOwner = Boolean(user && thread.author && user.id === thread.author.id);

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
      setNotice(extractApiError(err).message);
      setConfirmingDelete(false);
    } finally {
      setIsDeleting(false);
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
      <div className="section__inner">
        <div className="detail-article__back">
          <Button as={Link} to="/" variant="ghost" size="sm">
            &larr; Back To Feed
          </Button>
        </div>

        {notice ? (
          <div className="inline-notice" role="status">
            <span>{notice}</span>
            <Button variant="ghost" size="sm" onClick={() => setNotice('')}>
              Dismiss
            </Button>
          </div>
        ) : null}

        <div className="detail-layout">
          <div>
            <Card bordered>
              <PostMeta thread={thread} showFullDate />
              <h1 className="detail-article__title">{thread.title}</h1>

              {(thread.tags || []).length > 0 ? (
                <div className="post-card__tags" style={{ marginTop: 'var(--space-20)' }}>
                  {thread.tags.map((tag) => (
                    <span key={tag} className="tag-pill">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="detail-article__body">{thread.body}</div>

              {thread.metadata?.sourceUrl &&
              String(thread.metadata.sourceUrl).startsWith('https://') ? (
                <p className="post-meta" style={{ marginTop: 'var(--space-20)' }}>
                  <span className="post-meta__badge">Source</span>
                  <a
                    href={thread.metadata.sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="post-meta__author"
                  >
                    {thread.metadata.sourceUrl}
                  </a>
                </p>
              ) : null}

              <div className="detail-article__actions">
                <VoteControl
                  orientation="horizontal"
                  score={thread.score}
                  userVote={userVote}
                  onVote={handleVote}
                />

                <div className="post-card__actions">
                  <Button
                    variant={bookmarked ? 'primary' : 'outline'}
                    size="sm"
                    aria-pressed={bookmarked}
                    onClick={() => toggleBookmark(thread.id)}
                  >
                    {bookmarked ? 'Saved' : 'Save'}
                  </Button>

                  {isOwner && !confirmingDelete ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmingDelete(true)}
                    >
                      Delete Thread
                    </Button>
                  ) : null}

                  {isOwner && confirmingDelete ? (
                    <>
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
                    </>
                  ) : null}
                </div>
              </div>
            </Card>

            <div className="comments-section">
              <Tabs defaultValue="discussion">
                <div className="section__head">
                  <h2 className="heading-sub">Thread Details</h2>
                  <Tabs.List ariaLabel="Thread detail panels">
                    <Tabs.Tab value="discussion">Discussion ({comments.length})</Tabs.Tab>
                    <Tabs.Tab value="metadata">Metadata</Tabs.Tab>
                  </Tabs.List>
                </div>

                <Tabs.Panel value="discussion">
                  <Card bordered>
                    {isAuthenticated ? (
                      <CommentForm
                        fieldId={`thread-comment-${thread.id}`}
                        onSubmit={handleAddTopLevelComment}
                      />
                    ) : (
                      <div className="inline-notice" style={{ marginBottom: 0 }}>
                        <span>Sign in from Settings to reply.</span>
                        <Button as={Link} to="/settings" variant="outline" size="sm">
                          Open Settings
                        </Button>
                      </div>
                    )}
                  </Card>

                  <div style={{ marginTop: 'var(--space-30)' }}>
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
                        onReply={handleReplyComment}
                        onDelete={handleDeleteComment}
                        disabled={!isAuthenticated}
                      />
                    )}
                  </div>
                </Tabs.Panel>

                <Tabs.Panel value="metadata">
                  <Card bordered>
                    <p className="heading-eyebrow">GET /api/v1/posts/:id</p>
                    <div className="metadata-grid" style={{ marginTop: 'var(--space-20)' }}>
                      <pre className="state-panel__code">
                        {JSON.stringify({ data: contractSnapshot }, null, 2)}
                      </pre>
                    </div>
                  </Card>
                </Tabs.Panel>
              </Tabs>
            </div>
          </div>

          <aside className="detail-sidebar" aria-label="Thread summary">
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Thread ID</span>
              <span className="detail-sidebar__value">#{thread.id}</span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Author</span>
              <span className="detail-sidebar__value">@{thread.author?.username || 'anonymous'}</span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Score</span>
              <span className="detail-sidebar__value">{thread.score}</span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Replies</span>
              <span className="detail-sidebar__value">{thread.commentCount}</span>
            </div>
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Published</span>
              <span className="detail-sidebar__value">{formatFullDate(thread.createdAt)}</span>
            </div>
            {thread.metadata?.difficulty ? (
              <div className="detail-sidebar__row">
                <span className="detail-sidebar__label">Difficulty</span>
                <span className="detail-sidebar__value">{thread.metadata.difficulty}</span>
              </div>
            ) : null}
            <div className="detail-sidebar__row">
              <span className="detail-sidebar__label">Pinned</span>
              <span className="detail-sidebar__value">
                {thread.metadata?.pinned ? 'Yes' : 'No'}
              </span>
            </div>
          </aside>
        </div>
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
        <div className="section__inner">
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
        <div className="section__inner">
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
          <div className="section__inner">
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
          <div className="section__inner">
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
        <div className="section__inner">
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
