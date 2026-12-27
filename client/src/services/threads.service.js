/**
 * In-memory mock service matching docs/api-contract.md envelopes.
 * All data stays local in memory with no network requests.
 */

import { createApiError, delay } from './serviceUtils.js';

const MAX_LIMIT = 50;
const MAX_COMMENT_LENGTH = 2000;
const DEFAULT_AUTHOR = { id: 99, username: 'laik' };

const SEED_THREADS = [
  {
    id: 1,
    title: 'Why MVCC matters in PostgreSQL',
    body: `Each row in PostgreSQL carries hidden version metadata (xmin and xmax) rather than overwriting data in place. Readers never block writers, and writers never block readers.

When a transaction updates a post score, Postgres appends a new row version and marks the old tuple expired once no active snapshot needs it. Autovacuum later reclaims those dead tuples so table bloat stays controlled.

Under read-heavy traffic, feed queries see one consistent snapshot while concurrent votes commit in atomic transactions.`,
    score: 42,
    author: { id: 7, username: 'asha' },
    tags: ['postgres', 'databases'],
    commentCount: 3,
    createdAt: '2026-12-22T17:30:00.000Z',
    metadata: { readingTimeMinutes: 4, pinned: true, difficulty: 'intermediate' },
  },
  {
    id: 2,
    title: 'Why GIN indexes ignore the ->> operator on JSONB',
    body: `A standard GIN index accelerates containment queries like metadata @> '{"pinned": true}' because it indexes keys and values as inverted posting lists.

Switching to metadata->>'pinned' = 'true' extracts text before comparison, which breaks index matching and forces a Seq Scan across the entire table. In our 50k-row test, @> dropped from 18.3ms to 0.086ms with a Bitmap Heap Scan while ->> stayed around 8ms.

If you frequently filter a single JSONB field by exact text equality, either rewrite the predicate to @> or create a targeted expression B-tree index on ((metadata->>'field')).`,
    score: 31,
    author: { id: 12, username: 'rohan' },
    tags: ['postgres', 'indexes', 'performance'],
    commentCount: 2,
    createdAt: '2026-12-26T11:15:00.000Z',
    metadata: { readingTimeMinutes: 3, pinned: false, difficulty: 'intermediate' },
  },
  {
    id: 3,
    title: 'Idempotent voting with PUT and composite primary keys',
    body: `Using POST /posts/:id/vote creates subtle double-count bugs when clients retry after a flaky network timeout.

Switching the contract to PUT /posts/:id/vote with { value: 1 | -1 } paired with a composite primary key on (post_id, user_id) guarantees that sending the same vote three times leaves the user with one vote and one net score change.

Wrap the vote upsert and posts.score adjustment in one transaction with row-level locking so concurrent clicks never race past each other.`,
    score: 27,
    author: { id: 3, username: 'meera' },
    tags: ['rest', 'databases', 'backend'],
    commentCount: 2,
    createdAt: '2026-12-25T15:40:00.000Z',
    metadata: { readingTimeMinutes: 5, pinned: false, difficulty: 'beginner' },
  },
  {
    id: 4,
    title: 'Blast-radius Error Boundaries in React Router layouts',
    body: `Placing a single ErrorBoundary at the root of main.jsx stops a white screen, yet any crash inside a comment widget wipes out the entire navigation bar and sidebar.

By mounting one root ErrorBoundary for catastrophic failures and nested route-level boundaries inside the persistent layout Outlet, users keep the shell alive and can navigate away or reset just the failing route.

Pair each boundary with React.lazy and Suspense to handle route loading and runtime errors in the same place.`,
    score: 19,
    author: { id: 18, username: 'devika' },
    tags: ['react', 'frontend', 'architecture'],
    commentCount: 1,
    createdAt: '2026-12-27T08:05:00.000Z',
    metadata: { readingTimeMinutes: 4, pinned: false, difficulty: 'beginner' },
  },
  {
    id: 5,
    title: 'Preventing cross-post replies directly inside PostgreSQL',
    body: `App-layer validation catches most bad parentId payloads, yet raw SQL scripts or race conditions can still slip a reply pointing at a comment from another post.

Adding UNIQUE (id, post_id) on comments lets you declare a composite self-referential foreign key: FOREIGN KEY (parent_id, post_id) REFERENCES comments (id, post_id).

PostgreSQL then rejects cross-post replies at the storage layer, even if application code skips the parent.postId check.`,
    score: 24,
    author: { id: 9, username: 'kabir' },
    tags: ['postgres', 'schema', 'databases'],
    commentCount: 0,
    createdAt: '2026-12-24T19:20:00.000Z',
    metadata: { readingTimeMinutes: 3, pinned: false, difficulty: 'advanced' },
  },
  {
    id: 6,
    title: 'Splitting Express app.js from index.js for fast tests',
    body: `When app.listen() runs directly inside the same file that registers routes, importing the server in a script or test suite immediately binds a real port and blocks process exit.

Export the Express instance from src/app.js and keep env loading and listen() in src/index.js. Smoke tests can then bind port 0 and exit as soon as requests finish.`,
    score: 14,
    author: { id: 5, username: 'arjun' },
    tags: ['express', 'backend', 'testing'],
    commentCount: 0,
    createdAt: '2026-12-23T09:10:00.000Z',
    metadata: { readingTimeMinutes: 2, pinned: false, difficulty: 'beginner' },
  },
];

const SEED_COMMENTS = {
  1: [
    {
      id: 101,
      postId: 1,
      parentId: null,
      author: { id: 12, username: 'rohan' },
      body: 'Seeing xmin and xmax alongside ctid made snapshot isolation finally click for me.',
      createdAt: '2026-12-22T18:10:00.000Z',
    },
    {
      id: 102,
      postId: 1,
      parentId: 101,
      author: { id: 7, username: 'asha' },
      body: 'Same here. Checking n_dead_tup in pg_stat_user_tables shows how autovacuum cleans up dead rows.',
      createdAt: '2026-12-22T18:42:00.000Z',
    },
    {
      id: 103,
      postId: 1,
      parentId: null,
      author: { id: 3, username: 'meera' },
      body: 'Long-running idle-in-transaction sessions keep snapshots open and stall cleanup.',
      createdAt: '2026-12-23T07:20:00.000Z',
    },
  ],
  2: [
    {
      id: 201,
      postId: 2,
      parentId: null,
      author: { id: 9, username: 'kabir' },
      body: 'Use jsonb_path_ops when you only run @> containment queries.',
      createdAt: '2026-12-26T12:00:00.000Z',
    },
    {
      id: 202,
      postId: 2,
      parentId: 201,
      author: { id: 12, username: 'rohan' },
      body: "Agreed. Smaller index and faster lookups if you don't need the ? key-existence operators.",
      createdAt: '2026-12-26T12:25:00.000Z',
    },
  ],
  3: [
    {
      id: 301,
      postId: 3,
      parentId: null,
      author: { id: 5, username: 'arjun' },
      body: 'Do you store score on posts or compute SUM(value) on read?',
      createdAt: '2026-12-25T16:15:00.000Z',
    },
    {
      id: 302,
      postId: 3,
      parentId: 301,
      author: { id: 3, username: 'meera' },
      body: 'Controlled denormalization on posts.score for fast ORDER BY score DESC feeds, kept in sync inside the same TX.',
      createdAt: '2026-12-25T16:50:00.000Z',
    },
  ],
  4: [
    {
      id: 401,
      postId: 4,
      parentId: null,
      author: { id: 7, username: 'asha' },
      body: 'resetKeys={[location.pathname]} on the nested boundary also clears error state automatically on navigation.',
      createdAt: '2026-12-27T08:40:00.000Z',
    },
  ],
};

const SEED_GUIDELINES = [
  {
    id: 'contract',
    title: 'API Contract',
    body: "Threads follow docs/api-contract.md: id, title, body, score, author ({ id, username }), tags, commentCount, createdAt, and optional metadata. Swapping the internals of services/threads.service.js won't require UI changes.",
  },
  {
    id: 'validation',
    title: 'Validation Rules',
    body: 'Titles must be 5 to 150 characters after trimming. Bodies need at least 10 characters, and each thread allows up to 5 tags.',
  },
  {
    id: 'idempotency',
    title: 'Voting',
    body: 'Click an active vote again to clear it. Switching between upvote and downvote updates the score once without double-counting.',
  },
  {
    id: 'architecture',
    title: 'Structure',
    body: 'Features own their screens behind barrel exports. Shared primitives live in shared/ui (Card, Tabs, Button) and layouts/AppLayout.',
  },
];

function cloneThread(thread) {
  return {
    ...thread,
    author: { ...thread.author },
    tags: [...thread.tags],
    ...(thread.metadata ? { metadata: { ...thread.metadata } } : {}),
  };
}

function cloneComment(comment) {
  return {
    ...comment,
    author: { ...comment.author },
  };
}

let threads = SEED_THREADS.map(cloneThread);
let commentsByThreadId = Object.fromEntries(
  Object.entries(SEED_COMMENTS).map(([threadId, list]) => [
    Number(threadId),
    list.map(cloneComment),
  ])
);
const votesByPostAndUser = new Map();
let nextThreadId = Math.max(0, ...threads.map((item) => item.id)) + 1;
let nextCommentId =
  Math.max(
    0,
    ...Object.values(commentsByThreadId).flatMap((list) => list.map((comment) => comment.id))
  ) + 1;

function parsePositiveId(rawId) {
  if (typeof rawId === 'number') {
    return Number.isInteger(rawId) && rawId > 0 ? rawId : null;
  }
  if (typeof rawId === 'string' && /^\d+$/.test(rawId.trim())) {
    const parsed = Number(rawId.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function normalizeAuthor(author) {
  if (author && author.id !== undefined && author.username) {
    return {
      id: Number(author.id),
      username: String(author.username),
    };
  }
  return { ...DEFAULT_AUTHOR };
}

function findThreadOrThrow(rawId, { badIdAsBadRequest = false } = {}) {
  const numericId = parsePositiveId(rawId);
  if (numericId === null) {
    if (badIdAsBadRequest) {
      throw createApiError('BAD_REQUEST', 'Invalid thread ID', 400, [
        { field: 'id', message: 'Thread ID must be a positive integer' },
      ]);
    }
    throw createApiError('NOT_FOUND', 'Thread not found', 404, [
      { field: 'id', message: 'Invalid thread identifier' },
    ]);
  }
  const thread = threads.find((item) => item.id === numericId);
  if (!thread) {
    throw createApiError('NOT_FOUND', `Thread ${numericId} not found`, 404);
  }
  return thread;
}

export async function getThreads({ q = '', tag = '', sort = 'new', limit } = {}) {
  await delay(90);

  if (sort !== 'new' && sort !== 'top') {
    throw createApiError('VALIDATION_ERROR', 'Invalid sort parameter', 400, [
      { field: 'sort', message: 'Sort must be either "new" or "top"' },
    ]);
  }

  let safeLimit = 20;
  if (limit !== undefined) {
    const parsedLimit =
      typeof limit === 'boolean' || limit === null || limit === '' ? Number.NaN : Number(limit);
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      throw createApiError('VALIDATION_ERROR', 'Invalid limit parameter', 400, [
        { field: 'limit', message: 'Limit must be a positive number' },
      ]);
    }
    safeLimit = Math.min(Math.floor(parsedLimit), MAX_LIMIT);
  }

  const query = String(q).trim().toLowerCase();
  const normalizedTag = String(tag).trim().toLowerCase();

  const filtered = threads
    .filter((thread) => {
      const matchesTag =
        !normalizedTag || thread.tags.some((item) => item.toLowerCase() === normalizedTag);
      const matchesQuery =
        !query ||
        thread.title.toLowerCase().includes(query) ||
        thread.body.toLowerCase().includes(query) ||
        thread.author.username.toLowerCase().includes(query) ||
        thread.tags.some((item) => item.toLowerCase().includes(query));
      return matchesTag && matchesQuery;
    })
    .sort((a, b) => {
      if (sort === 'top') {
        return b.score - a.score || new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id;
      }
      return new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id;
    });

  const sliced = filtered.slice(0, safeLimit).map(cloneThread);

  return {
    data: sliced,
    meta: {
      limit: safeLimit,
      nextCursor: filtered.length > safeLimit ? String(sliced[sliced.length - 1]?.id ?? '') : null,
      hasMore: filtered.length > safeLimit,
    },
  };
}

export async function getThreadById(id) {
  await delay(80);
  const thread = findThreadOrThrow(id, { badIdAsBadRequest: true });
  return { data: cloneThread(thread) };
}

export async function createThread({ title = '', body = '', tags = [], metadata } = {}, author) {
  await delay(110);

  const cleanTitle = String(title).trim();
  const cleanBody = String(body).trim();
  const details = [];

  if (cleanTitle.length < 5 || cleanTitle.length > 150) {
    details.push({
      field: 'title',
      message: 'Title must be between 5 and 150 characters',
    });
  }

  if (cleanBody.length < 10) {
    details.push({
      field: 'body',
      message: 'Body must be at least 10 characters',
    });
  }

  const rawTags = Array.isArray(tags) ? tags : [];
  const normalizedTags = Array.from(
    new Set(
      rawTags
        .map((tag) => String(tag).trim().toLowerCase().replace(/^#+/, ''))
        .filter(Boolean)
    )
  );

  if (normalizedTags.length > 5) {
    details.push({
      field: 'tags',
      message: 'A thread can include at most 5 tags',
    });
  }

  const rawSourceUrl = metadata?.sourceUrl;
  let cleanSourceUrl = '';
  if (rawSourceUrl !== undefined && rawSourceUrl !== null) {
    cleanSourceUrl = String(rawSourceUrl).trim();
    if (cleanSourceUrl) {
      let validHttpsUrl = false;
      if (cleanSourceUrl.startsWith('https://')) {
        try {
          const parsedUrl = new URL(cleanSourceUrl);
          validHttpsUrl = parsedUrl.protocol === 'https:';
        } catch {
          validHttpsUrl = false;
        }
      }
      if (!validHttpsUrl) {
        details.push({
          field: 'sourceUrl',
          message: 'Source URL must be a valid https:// URL',
        });
      }
    }
  }

  if (details.length > 0) {
    throw createApiError('VALIDATION_ERROR', 'Invalid request payload', 400, details);
  }

  const wordCount = cleanBody.split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const created = {
    id: nextThreadId++,
    title: cleanTitle,
    body: cleanBody,
    score: 1,
    author: normalizeAuthor(author),
    tags: normalizedTags,
    commentCount: 0,
    createdAt: new Date().toISOString(),
    metadata: {
      readingTimeMinutes,
      pinned: Boolean(metadata?.pinned),
      difficulty: metadata?.difficulty || 'intermediate',
      ...(cleanSourceUrl ? { sourceUrl: cleanSourceUrl } : {}),
    },
  };

  threads = [created, ...threads];
  commentsByThreadId[created.id] = [];

  return { data: cloneThread(created) };
}

export async function deleteThread(id) {
  await delay(80);
  const thread = findThreadOrThrow(id);
  threads = threads.filter((item) => item.id !== thread.id);
  delete commentsByThreadId[thread.id];
  const prefix = `${thread.id}:`;
  for (const key of votesByPostAndUser.keys()) {
    if (key.startsWith(prefix)) {
      votesByPostAndUser.delete(key);
    }
  }
}

export async function voteThread(id, value, options) {
  await delay(60);
  const thread = findThreadOrThrow(id);

  if (value !== 1 && value !== -1 && value !== 0) {
    throw createApiError('VALIDATION_ERROR', 'Invalid vote value', 400, [
      { field: 'value', message: 'Vote value must be 1, -1, or 0' },
    ]);
  }

  const userId =
    options && typeof options === 'object' && options.userId !== undefined && options.userId !== null
      ? String(options.userId)
      : 'current';
  const voteKey = `${thread.id}:${userId}`;
  const prevVote = votesByPostAndUser.get(voteKey) ?? 0;
  const delta = value - prevVote;

  if (value === 0) {
    votesByPostAndUser.delete(voteKey);
  } else {
    votesByPostAndUser.set(voteKey, value);
  }
  thread.score += delta;

  return {
    data: {
      postId: thread.id,
      userVote: value,
      score: thread.score,
    },
  };
}

export async function getCommentsByThreadId(threadId) {
  await delay(70);
  const thread = findThreadOrThrow(threadId);
  const list = (commentsByThreadId[thread.id] ?? [])
    .slice()
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id)
    .map(cloneComment);

  return {
    data: list,
    meta: {
      limit: 30,
      nextCursor: null,
      hasMore: false,
    },
  };
}

export async function addComment({ postId, body = '', parentId = null } = {}, author) {
  await delay(90);
  const thread = findThreadOrThrow(postId);

  const cleanBody = typeof body === 'string' ? body.trim() : '';
  if (!cleanBody) {
    throw createApiError('VALIDATION_ERROR', 'Invalid request payload', 400, [
      { field: 'body', message: 'Comment cannot be empty' },
    ]);
  }
  if (cleanBody.length > MAX_COMMENT_LENGTH) {
    throw createApiError('VALIDATION_ERROR', 'Invalid request payload', 400, [
      { field: 'body', message: 'Comment must be 2,000 characters or fewer' },
    ]);
  }

  const existing = commentsByThreadId[thread.id] ?? [];
  let resolvedParentId = null;

  if (parentId !== null && parentId !== undefined) {
    const parsedParentId = parsePositiveId(parentId);
    if (parsedParentId === null || !existing.some((item) => item.id === parsedParentId)) {
      throw createApiError('NOT_FOUND', 'Parent comment not found on this thread', 404, [
        { field: 'parentId', message: 'Parent comment must belong to the same thread' },
      ]);
    }
    resolvedParentId = parsedParentId;
  }

  const created = {
    id: nextCommentId++,
    postId: thread.id,
    parentId: resolvedParentId,
    author: normalizeAuthor(author),
    body: cleanBody,
    createdAt: new Date().toISOString(),
  };

  commentsByThreadId[thread.id] = [...existing, created];
  thread.commentCount = commentsByThreadId[thread.id].length;

  return { data: cloneComment(created) };
}

export async function deleteComment(postId, commentId) {
  await delay(80);
  const thread = findThreadOrThrow(postId);
  const numericCommentId = parsePositiveId(commentId);
  const existing = commentsByThreadId[thread.id] ?? [];

  if (numericCommentId === null || !existing.some((item) => item.id === numericCommentId)) {
    throw createApiError('NOT_FOUND', 'Comment not found', 404);
  }

  const toRemove = new Set([numericCommentId]);
  const queue = [numericCommentId];

  while (queue.length > 0) {
    const currentId = queue.shift();
    for (const comment of existing) {
      if (comment.parentId === currentId && !toRemove.has(comment.id)) {
        toRemove.add(comment.id);
        queue.push(comment.id);
      }
    }
  }

  const remaining = existing.filter((comment) => !toRemove.has(comment.id));
  commentsByThreadId[thread.id] = remaining;
  thread.commentCount = remaining.length;

  return {
    data: {
      removedCount: toRemove.size,
    },
  };
}

export async function getTags() {
  await delay(60);
  const counts = new Map();

  for (const thread of threads) {
    for (const tag of thread.tags) {
      const slug = tag.toLowerCase();
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
  }

  const data = Array.from(counts.entries())
    .map(([slug, count]) => ({ slug, name: slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));

  return {
    data,
    meta: {
      limit: 30,
      nextCursor: null,
      hasMore: false,
    },
  };
}

export async function getGuidelines() {
  await delay(50);
  return {
    data: SEED_GUIDELINES.map((item) => ({ ...item })),
  };
}
