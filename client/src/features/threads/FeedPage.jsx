import { useCallback, useMemo, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Link, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import {
  CardErrorFallback,
  EmptyState,
  SectionErrorFallback,
} from '../../shared/ui/ErrorFallbacks';
import { FeedSkeleton } from '../../shared/ui/SkeletonPage';
import { Tabs } from '../../shared/ui/Tabs';
import { FeedToolbar } from './FeedToolbar';
import { ThreadCard } from './ThreadCard';
import { useThreads } from './useThreads';

const CONTRACT_SAMPLE = `{
  "data": [
    {
      "id": 1,
      "title": "Why MVCC matters in PostgreSQL",
      "body": "...",
      "score": 42,
      "author": { "id": 7, "username": "asha" },
      "tags": ["postgres", "databases"],
      "commentCount": 3,
      "createdAt": "2026-12-22T17:30:00.000Z"
    }
  ],
  "meta": {
    "limit": 20,
    "nextCursor": "1",
    "hasMore": false
  }
}`;

export function FeedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const breakCardRaw = searchParams.get('breakCard');
  const breakCardId = breakCardRaw && /^\d+$/.test(breakCardRaw) ? Number(breakCardRaw) : null;

  const {
    filters,
    debouncedQuery,
    hasActiveFilters,
    setField,
    toggleTag,
    resetFilters,
    threads,
    isFeedLoading,
    isFeedError,
    feedError,
    refetchFeed,
    tags,
    guidelines,
    isGuidelinesLoading,
    isGuidelinesError,
    guidelinesError,
    refetchGuidelines,
    isBookmarked,
    toggleBookmark,
    getUserVote,
    voteThread,
  } = useThreads({
    loadFeed: true,
    loadTags: true,
    loadGuidelines: true,
  });

  const [notice, setNotice] = useState('');

  const createdNotice = location.state?.createdTitle
    ? { id: location.state.createdId, title: location.state.createdTitle }
    : null;

  const visibleThreads = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();
    const normalizedTag = filters.tag.trim().toLowerCase();

    return threads
      .filter((item) => {
        const matchesTag =
          !normalizedTag ||
          (item.tags || []).some((tag) => tag.toLowerCase() === normalizedTag);
        const matchesQuery =
          !normalizedQuery ||
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.body.toLowerCase().includes(normalizedQuery) ||
          (item.author?.username || '').toLowerCase().includes(normalizedQuery) ||
          (item.tags || []).some((tag) => tag.toLowerCase().includes(normalizedQuery));
        return matchesTag && matchesQuery;
      })
      .sort((a, b) => {
        if (filters.sort === 'top') {
          return b.score - a.score || new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id;
        }
        return new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id;
      });
  }, [threads, debouncedQuery, filters.tag, filters.sort]);

  const dismissCreatedNotice = useCallback(() => {
    navigate(location.pathname, { replace: true, state: null });
  }, [navigate, location.pathname]);

  const clearBreakCard = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('breakCard');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const triggerBreakCard = useCallback(
    (targetId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('breakCard', String(targetId));
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleVote = useCallback(
    async (postId, value) => {
      setNotice('');
      try {
        await voteThread(postId, value);
      } catch (err) {
        setNotice(err?.error?.message || err?.message || 'Vote failed. Try again.');
      }
    },
    [voteThread]
  );

  const visibleReplyCount = useMemo(
    () => visibleThreads.reduce((sum, item) => sum + Number(item.commentCount || 0), 0),
    [visibleThreads]
  );

  const demoBreakTargetId = useMemo(() => {
    const preferred = visibleThreads.find((item) => item.id === 2);
    return preferred?.id ?? visibleThreads[0]?.id ?? null;
  }, [visibleThreads]);

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <div>
            <p className="heading-eyebrow">
              {outletContext.activeTopicHint || 'Engineering Forum'}
            </p>
            <h1 className="hero__title">Notes on databases, APIs, and frontend architecture.</h1>
            <p className="hero__copy">
              Write up benchmarks, schema decisions, and UI tradeoffs, then discuss them with the
              team.
            </p>
            <div className="hero__cta-row">
              <Button as={Link} to="/threads/new" variant="primary">
                New Thread
              </Button>
              <Button as="a" href="#feed" variant="outline">
                Browse Feed
              </Button>
            </div>
          </div>

          <div className="hero__metrics" aria-label="Forum metrics">
            <div className="hero__metric">
              <span className="hero__metric-value">
                {isFeedLoading &&
                !hasActiveFilters &&
                typeof outletContext.totalThreads === 'number'
                  ? outletContext.totalThreads
                  : visibleThreads.length}
              </span>
              <span className="hero__metric-label">Threads</span>
            </div>
            <div className="hero__metric">
              <span className="hero__metric-value">{tags.length}</span>
              <span className="hero__metric-label">Topics</span>
            </div>
            <div className="hero__metric">
              <span className="hero__metric-value">{visibleReplyCount}</span>
              <span className="hero__metric-label">Replies</span>
            </div>
          </div>
        </div>
      </section>

      <section id="feed" className="section section--tight">
        <div className="section__inner">
          {createdNotice ? (
            <div className="inline-notice" role="status">
              <span>Published: {createdNotice.title}</span>
              <div className="post-card__actions">
                {createdNotice.id ? (
                  <Button as={Link} to={`/threads/${createdNotice.id}`} variant="outline" size="sm">
                    Open Thread
                  </Button>
                ) : null}
                <Button variant="ghost" size="sm" onClick={dismissCreatedNotice}>
                  Dismiss
                </Button>
              </div>
            </div>
          ) : null}

          {notice ? (
            <div className="inline-notice" role="status">
              <span>{notice}</span>
              <Button variant="ghost" size="sm" onClick={() => setNotice('')}>
                Dismiss
              </Button>
            </div>
          ) : null}

          <Tabs defaultValue="threads">
            <div className="section__head">
              <div>
                <p className="heading-eyebrow">Feed</p>
                <h2 className="heading-section">Discussions</h2>
              </div>

              <Tabs.List ariaLabel="Feed views">
                <Tabs.Tab value="threads">Threads ({visibleThreads.length})</Tabs.Tab>
                <Tabs.Tab value="guidelines">Guidelines ({guidelines.length})</Tabs.Tab>
              </Tabs.List>
            </div>

            <Tabs.Panel value="threads">
              <FeedToolbar
                query={filters.query}
                sort={filters.sort}
                activeTag={filters.tag}
                tags={tags}
                onFieldChange={setField}
                onTagToggle={toggleTag}
                onReset={resetFilters}
                hasActiveFilters={hasActiveFilters}
              />

              <ErrorBoundary
                FallbackComponent={SectionErrorFallback}
                resetKeys={[debouncedQuery, filters.tag, filters.sort, visibleThreads.length]}
                onReset={refetchFeed}
              >
                {isFeedLoading ? (
                  <FeedSkeleton />
                ) : isFeedError ? (
                  <SectionErrorFallback
                    title="Could not load threads"
                    description="Retry to fetch the feed again."
                    error={feedError}
                    resetErrorBoundary={refetchFeed}
                  />
                ) : visibleThreads.length === 0 ? (
                  <EmptyState
                    title="No matching threads"
                    description={
                      hasActiveFilters
                        ? 'Try a different search, topic, or sort order.'
                        : 'No threads yet.'
                    }
                    action={
                      hasActiveFilters ? (
                        <Button variant="outline" onClick={resetFilters}>
                          Reset Filters
                        </Button>
                      ) : (
                        <Button as={Link} to="/threads/new" variant="primary">
                          Start First Thread
                        </Button>
                      )
                    }
                  />
                ) : (
                  <div className="post-list">
                    {visibleThreads.map((thread) => (
                      <ErrorBoundary
                        key={thread.id}
                        FallbackComponent={CardErrorFallback}
                        resetKeys={[thread.id, breakCardId]}
                        onReset={clearBreakCard}
                      >
                        <ThreadCard
                          thread={thread}
                          userVote={getUserVote(thread.id)}
                          bookmarked={isBookmarked(thread.id)}
                          onVote={handleVote}
                          onToggleBookmark={toggleBookmark}
                          onTagClick={toggleTag}
                          activeTag={filters.tag}
                          shouldThrow={breakCardId === thread.id}
                        />
                      </ErrorBoundary>
                    ))}
                  </div>
                )}
              </ErrorBoundary>

              {demoBreakTargetId !== null || breakCardId !== null ? (
                <div className="post-card__footer" style={{ marginTop: 'var(--space-20)' }}>
                  <span className="post-meta">Test card error isolation:</span>
                  {breakCardId !== null ? (
                    <Button variant="outline" size="sm" onClick={clearBreakCard}>
                      Clear ?breakCard={breakCardId}
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => triggerBreakCard(demoBreakTargetId)}
                    >
                      Break card #{demoBreakTargetId}
                    </Button>
                  )}
                </div>
              ) : null}
            </Tabs.Panel>

            <Tabs.Panel value="guidelines">
              {isGuidelinesLoading ? (
                <FeedSkeleton />
              ) : isGuidelinesError ? (
                <SectionErrorFallback
                  title="Could not load guidelines"
                  description="Retry to fetch the guidelines again."
                  error={guidelinesError}
                  resetErrorBoundary={refetchGuidelines}
                />
              ) : (
                <div className="form-stack">
                  {guidelines.map((item) => (
                    <Card key={item.id} bordered>
                      <p className="heading-eyebrow">{item.id}</p>
                      <h3 className="preview-card__title">{item.title}</h3>
                      <p className="preview-card__body">{item.body}</p>
                    </Card>
                  ))}
                </div>
              )}
            </Tabs.Panel>
          </Tabs>
        </div>
      </section>

      <section className="section section--tight">
        <div className="section__inner">
          <Tabs defaultValue="notes">
            <div className="section__head">
              <div>
                <p className="heading-eyebrow">Docs</p>
                <h2 className="heading-sub">API &amp; Behavior</h2>
              </div>

              <Tabs.List ariaLabel="Reference views">
                <Tabs.Tab value="notes">Behavior</Tabs.Tab>
                <Tabs.Tab value="contract">API Sample</Tabs.Tab>
              </Tabs.List>
            </div>

            <Tabs.Panel value="notes">
              <Card bordered>
                <p className="heading-eyebrow">Local State</p>
                <h3 className="preview-card__title">Filters, Votes, and Bookmarks</h3>
                <p className="preview-card__body">
                  Search waits 300ms after you stop typing before filtering. Repeating a vote
                  clears it, switching flips the delta, and saved thread IDs persist in
                  localStorage.
                </p>
              </Card>
            </Tabs.Panel>

            <Tabs.Panel value="contract">
              <Card bordered>
                <p className="heading-eyebrow">GET /api/v1/posts</p>
                <h3 className="preview-card__title">Response Shape</h3>
                <pre className="state-panel__code">{CONTRACT_SAMPLE}</pre>
              </Card>
            </Tabs.Panel>
          </Tabs>
        </div>
      </section>
    </>
  );
}
