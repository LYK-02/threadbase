import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  addComment as addCommentService,
  createThread as createThreadService,
  deleteComment as deleteCommentService,
  deleteThread as deleteThreadService,
  getCommentsByThreadId,
  getGuidelines,
  getTags,
  getThreadById,
  getThreads,
  voteThread as voteThreadService,
} from '../../services/threads.service';
import { useAuth } from '../../shared/context/AuthContext';
import { BOOKMARKS_STORAGE_KEY } from '../../shared/constants';
import { useDebounce } from '../../shared/hooks/useDebounce';
import { useFetch } from '../../shared/hooks/useFetch';
import { useLocalStorage } from '../../shared/hooks/useLocalStorage';
import { filterReducer, initialFilterState } from './filterReducer';

export function isPositiveIntegerId(rawId) {
  const value = String(rawId ?? '').trim();
  if (!/^\d+$/.test(value)) return false;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0;
}

function collectDescendantIds(comments, rootId) {
  const toRemove = new Set([rootId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const item of comments) {
      if (item.parentId !== null && item.parentId !== undefined && toRemove.has(item.parentId)) {
        if (!toRemove.has(item.id)) {
          toRemove.add(item.id);
          expanded = true;
        }
      }
    }
  }
  return toRemove;
}

export function extractApiError(error) {
  if (!error) return { code: null, message: 'An unexpected error occurred.', requestId: null };
  if (error.error && typeof error.error === 'object') {
    return {
      code: error.error.code || null,
      message: error.error.message || 'An unexpected error occurred.',
      requestId: error.error.requestId || null,
    };
  }
  return {
    code: error.code || null,
    message: error.message || 'An unexpected error occurred.',
    requestId: null,
  };
}

export function useThreads(options = {}) {
  const {
    threadId = null,
    loadFeed = true,
    loadTags = true,
    loadGuidelines = false,
  } = options;

  const { user } = useAuth();
  const [filters, dispatch] = useReducer(filterReducer, initialFilterState);
  const debouncedQuery = useDebounce(filters.query);

  const [bookmarks, setBookmarks] = useLocalStorage(BOOKMARKS_STORAGE_KEY, []);
  const [votes, setVotes] = useLocalStorage('threadbase.votes', {});

  const votesRef = useRef(votes);
  const pendingVotesRef = useRef(new Set());

  useEffect(() => {
    votesRef.current = votes;
  }, [votes]);

  const numericThreadId = isPositiveIntegerId(threadId) ? Number(threadId) : null;
  const hasInvalidThreadId = threadId !== null && threadId !== undefined && numericThreadId === null;

  const feedFetch = useFetch(
    loadFeed
      ? () =>
          getThreads({
            q: debouncedQuery,
            tag: filters.tag,
            sort: filters.sort,
          })
      : null,
    { deps: [loadFeed, debouncedQuery, filters.tag, filters.sort] }
  );

  const tagsFetch = useFetch(loadTags ? () => getTags() : null, {
    deps: [loadTags],
  });

  const guidelinesFetch = useFetch(loadGuidelines ? () => getGuidelines() : null, {
    deps: [loadGuidelines],
  });

  const threadFetch = useFetch(
    numericThreadId !== null ? () => getThreadById(numericThreadId) : null,
    { deps: [numericThreadId] }
  );

  const commentsFetch = useFetch(
    numericThreadId !== null ? () => getCommentsByThreadId(numericThreadId) : null,
    { deps: [numericThreadId] }
  );

  const [feedState, setFeedState] = useState({ source: null, items: null });
  const [threadState, setThreadState] = useState({ source: null, item: undefined });
  const [commentsState, setCommentsState] = useState({ source: null, items: null });

  const sourcesRef = useRef({
    feed: feedFetch.data,
    thread: threadFetch.data,
    comments: commentsFetch.data,
  });

  useEffect(() => {
    sourcesRef.current = {
      feed: feedFetch.data,
      thread: threadFetch.data,
      comments: commentsFetch.data,
    };
  }, [feedFetch.data, threadFetch.data, commentsFetch.data]);

  const threads = useMemo(() => {
    if (!loadFeed) return [];
    if (feedState.source === feedFetch.data && feedState.items !== null) {
      return feedState.items;
    }
    return feedFetch.data?.data ?? [];
  }, [loadFeed, feedFetch.data, feedState]);

  const thread = useMemo(() => {
    if (numericThreadId === null || threadFetch.error) return null;
    if (threadState.source === threadFetch.data && threadState.item !== undefined) {
      return threadState.item;
    }
    return threadFetch.data?.data ?? null;
  }, [numericThreadId, threadFetch.data, threadFetch.error, threadState]);

  const comments = useMemo(() => {
    if (numericThreadId === null || commentsFetch.error) return [];
    if (commentsState.source === commentsFetch.data && commentsState.items !== null) {
      return commentsState.items;
    }
    return commentsFetch.data?.data ?? [];
  }, [numericThreadId, commentsFetch.data, commentsFetch.error, commentsState]);

  const { refetch: refetchTags } = tagsFetch;
  const bookmarkIds = useMemo(
    () => (Array.isArray(bookmarks) ? bookmarks.map(Number).filter(Number.isFinite) : []),
    [bookmarks]
  );

  const bookmarkSet = useMemo(() => new Set(bookmarkIds), [bookmarkIds]);

  const tags = useMemo(() => tagsFetch.data?.data ?? [], [tagsFetch.data]);
  const guidelines = useMemo(() => guidelinesFetch.data?.data ?? [], [guidelinesFetch.data]);

  const setField = useCallback((event) => {
    const target = event?.currentTarget ?? event?.target;
    if (!target?.name) return;
    dispatch({
      type: 'SET_FIELD',
      payload: {
        key: target.name,
        value: target.value,
      },
    });
  }, []);

  const setQuery = useCallback((query) => {
    dispatch({ type: 'SET_FIELD', payload: { key: 'query', value: query } });
  }, []);

  const setSort = useCallback((sort) => {
    dispatch({ type: 'SET_SORT', payload: sort });
  }, []);

  const setTag = useCallback((tag) => {
    dispatch({ type: 'SET_FIELD', payload: { key: 'tag', value: tag } });
  }, []);

  const toggleTag = useCallback((tag) => {
    dispatch({ type: 'TOGGLE_TAG', payload: tag });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const isBookmarked = useCallback(
    (postId) => bookmarkSet.has(Number(postId)),
    [bookmarkSet]
  );

  const toggleBookmark = useCallback(
    (postId) => {
      const numericId = Number(postId);
      setBookmarks((current) => {
        const list = Array.isArray(current) ? current.map(Number).filter(Number.isFinite) : [];
        return list.includes(numericId)
          ? list.filter((id) => id !== numericId)
          : [...list, numericId];
      });
    },
    [setBookmarks]
  );

  const getUserVote = useCallback(
    (postId) => Number(votes?.[postId] || 0),
    [votes]
  );

  const voteThread = useCallback(
    async (postId, value) => {
      const numericId = Number(postId);
      if (pendingVotesRef.current.has(numericId)) return null;
      pendingVotesRef.current.add(numericId);

      try {
        const previousVote = Number(votesRef.current?.[numericId] || 0);
        const desiredVote = previousVote === value ? 0 : value;
        const response = await voteThreadService(numericId, desiredVote, {
          userId: user?.id ?? 'current',
        });
        const { userVote, score } = response.data;

        const nextVotes = { ...(votesRef.current || {}) };
        if (userVote === 0) {
          delete nextVotes[numericId];
        } else {
          nextVotes[numericId] = userVote;
        }
        votesRef.current = nextVotes;
        setVotes(nextVotes);

        setFeedState((prev) => {
          const source = sourcesRef.current.feed;
          const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
          return {
            source,
            items: base.map((item) => (item.id === numericId ? { ...item, score } : item)),
          };
        });
        setThreadState((prev) => {
          const source = sourcesRef.current.thread;
          const base =
            prev.source === source && prev.item !== undefined ? prev.item : source?.data ?? null;
          if (!base || base.id !== numericId) return prev;
          return {
            source,
            item: { ...base, score },
          };
        });

        return response.data;
      } finally {
        pendingVotesRef.current.delete(numericId);
      }
    },
    [setVotes, user?.id]
  );

  const createThread = useCallback(
    async (payload) => {
      const response = await createThreadService(payload, user);
      const created = response.data;
      if (loadFeed) {
        setFeedState((prev) => {
          const source = sourcesRef.current.feed;
          const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
          return {
            source,
            items: [created, ...base],
          };
        });
      }
      if (loadTags) {
        refetchTags();
      }
      return created;
    },
    [user, loadFeed, loadTags, refetchTags]
  );

  const deleteThread = useCallback(
    async (postId) => {
      const numericId = Number(postId);
      await deleteThreadService(numericId);

      setFeedState((prev) => {
        const source = sourcesRef.current.feed;
        const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
        return {
          source,
          items: base.filter((item) => item.id !== numericId),
        };
      });
      setThreadState((prev) => {
        const source = sourcesRef.current.thread;
        const base =
          prev.source === source && prev.item !== undefined ? prev.item : source?.data ?? null;
        if (!base || base.id !== numericId) return prev;
        return { source, item: null };
      });
      setBookmarks((current) => {
        const list = Array.isArray(current) ? current.map(Number).filter(Number.isFinite) : [];
        return list.filter((id) => id !== numericId);
      });
      setVotes((current) => {
        if (!current || !(numericId in current)) return current;
        const next = { ...current };
        delete next[numericId];
        votesRef.current = next;
        return next;
      });
      if (loadTags) {
        refetchTags();
      }
    },
    [setBookmarks, setVotes, loadTags, refetchTags]
  );

  const addComment = useCallback(
    async ({ postId, body, parentId = null }) => {
      const numericId = Number(postId);
      const response = await addCommentService({ postId: numericId, body, parentId }, user);
      const created = response.data;

      setCommentsState((prev) => {
        const source = sourcesRef.current.comments;
        const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
        return {
          source,
          items: [...base, created],
        };
      });
      setThreadState((prev) => {
        const source = sourcesRef.current.thread;
        const base =
          prev.source === source && prev.item !== undefined ? prev.item : source?.data ?? null;
        if (!base || base.id !== numericId) return prev;
        return {
          source,
          item: { ...base, commentCount: Number(base.commentCount || 0) + 1 },
        };
      });
      setFeedState((prev) => {
        const source = sourcesRef.current.feed;
        const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
        return {
          source,
          items: base.map((item) =>
            item.id === numericId
              ? { ...item, commentCount: Number(item.commentCount || 0) + 1 }
              : item
          ),
        };
      });

      return created;
    },
    [user]
  );

  const deleteComment = useCallback(async (postId, commentId) => {
    const numericPostId = Number(postId);
    const numericCommentId = Number(commentId);
    const response = await deleteCommentService(numericPostId, numericCommentId);
    const removedCount = Number(response?.data?.removedCount || 1);

    setCommentsState((prev) => {
      const source = sourcesRef.current.comments;
      const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
      const removedIds = collectDescendantIds(base, numericCommentId);
      return {
        source,
        items: base.filter((item) => !removedIds.has(item.id)),
      };
    });
    setThreadState((prev) => {
      const source = sourcesRef.current.thread;
      const base =
        prev.source === source && prev.item !== undefined ? prev.item : source?.data ?? null;
      if (!base || base.id !== numericPostId) return prev;
      return {
        source,
        item: { ...base, commentCount: Math.max(0, Number(base.commentCount || 0) - removedCount) },
      };
    });
    setFeedState((prev) => {
      const source = sourcesRef.current.feed;
      const base = prev.source === source && prev.items !== null ? prev.items : source?.data ?? [];
      return {
        source,
        items: base.map((item) =>
          item.id === numericPostId
            ? { ...item, commentCount: Math.max(0, Number(item.commentCount || 0) - removedCount) }
            : item
        ),
      };
    });

    return response.data;
  }, []);

  const hasActiveFilters = Boolean(filters.query.trim() || filters.tag || filters.sort !== 'new');

  return {
    filters,
    debouncedQuery,
    hasActiveFilters,
    setField,
    setQuery,
    setSort,
    setTag,
    toggleTag,
    resetFilters,
    threads,
    feedMeta: feedFetch.data?.meta ?? null,
    isFeedLoading: feedFetch.loading,
    isFeedError: Boolean(feedFetch.error),
    feedError: feedFetch.error,
    refetchFeed: feedFetch.refetch,
    tags,
    isTagsLoading: tagsFetch.loading,
    guidelines,
    isGuidelinesLoading: guidelinesFetch.loading,
    isGuidelinesError: Boolean(guidelinesFetch.error),
    guidelinesError: guidelinesFetch.error,
    refetchGuidelines: guidelinesFetch.refetch,
    thread,
    numericThreadId,
    hasInvalidThreadId,
    isThreadLoading: threadFetch.loading,
    isThreadError: Boolean(threadFetch.error),
    threadError: threadFetch.error,
    refetchThread: threadFetch.refetch,
    comments,
    isCommentsLoading: commentsFetch.loading,
    isCommentsError: Boolean(commentsFetch.error),
    commentsError: commentsFetch.error,
    refetchComments: commentsFetch.refetch,
    bookmarkIds,
    isBookmarked,
    toggleBookmark,
    votes,
    getUserVote,
    voteThread,
    createThread,
    deleteThread,
    addComment,
    deleteComment,
  };
}
