# Threadbase REST API Contract (`v1`)

> **Base URL (Local):** `http://localhost:3001/api/v1`
> **Health Endpoint (unversioned):** `GET http://localhost:3001/health`
> **Format:** JSON (`Content-Type: application/json`)
> **Auth:** `Authorization: Bearer <accessToken>` (15-min HS256 JWT in memory on client) + `httpOnly` refresh cookie (`POST /auth/refresh`) — *implemented in Phase 4*.

---

## 1. Standard JSON Response Envelopes

Every endpoint returns a predictable shape so the React frontend never guesses response structure.

### Single Resource Success (`200 OK` / `201 Created`)
```json
{
  "data": {
    "id": 1,
    "title": "Why MVCC matters in PostgreSQL",
    "body": "Each row keeps version metadata...",
    "score": 42,
    "author": { "id": 7, "username": "asha" },
    "tags": ["postgres", "databases"],
    "commentCount": 5,
    "createdAt": "2026-12-22T17:30:00.000Z"
  }
}
```

### Collection Success with Pagination (`200 OK`)
```json
{
  "data": [
    { "id": 42, "title": "...", "score": 19 }
  ],
  "meta": {
    "limit": 20,
    "nextCursor": "42",
    "hasMore": true
  }
}
```

### No-Content Success (`204 No Content`)
Empty body (used for `DELETE` operations).

### Error Envelope (`4xx` / `5xx`)
Never leak stack traces or raw SQL/Prisma internals in production.
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": [
      { "field": "title", "message": "Title must be between 5 and 150 characters" }
    ],
    "requestId": "req_9f2a1c"
  }
}
```

**Common Error Codes:** `BAD_REQUEST` (`400`), `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `RATE_LIMITED` (`429`), `INTERNAL_ERROR` (`500`).

---

## 2. Safe & Idempotent Methods Reference

| Method | Purpose | Safe? (No State Change) | Idempotent? (10× = 1×) | Typical Success |
| :--- | :--- | :---: | :---: | :--- |
| `GET` | Read resource(s) | Yes | Yes | `200 OK` |
| `POST` | Create / trigger action | No | **No** *(use `Idempotency-Key` for critical writes)* | `201 Created` / `200 OK` |
| `PUT` | Full replacement / upsert | No | Yes | `200 OK` |
| `PATCH` | Partial update | No | **Not guaranteed** *(depends on operation)* | `200 OK` |
| `DELETE` | Remove resource | No | Yes *(final state: absent)* | `204 No Content` |

---

## 3. Core Endpoints (`v1`)

### Auth *(Phase 4 — listed here for contract completeness)*

| Method | Path | Auth? | Request Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `POST` | `/auth/register` | No | `{ username, email, password }` | `201` `{ data: { user, accessToken } }` + sets `refreshToken` cookie | `400`, `409` |
| `POST` | `/auth/login` | No | `{ email, password }` | `200` `{ data: { user, accessToken } }` + sets `refreshToken` cookie | `400`, `401` *(generic msg)*, `429` |
| `POST` | `/auth/refresh` | Cookie | *(reads `httpOnly` cookie)* | `200` `{ data: { accessToken } }` *(rotates cookie)* | `401` |
| `POST` | `/auth/logout` | Cookie | — | `204` *(revokes DB token & clears cookie)* | `401` |

### Users & Follows

| Method | Path | Auth? | Query / Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/users/:username` | No | — | `200` `{ data: { id, username, bio, avatarUrl, followerCount, followingCount, postCount } }` | `404` |
| `PATCH` | `/users/me` | Yes | `{ bio?, avatarUrl? }` *(allowlisted fields only)* | `200` `{ data: user }` | `400`, `401` |
| `GET` | `/users/:id/posts` | No | `?cursor=&limit=20` | `200` `{ data: posts[], meta }` | `400`, `404` |
| `POST` | `/users/:id/follow` | Yes | — | `201` `{ data: { followerId, followingId, createdAt } }` | `400` *(self-follow)*, `401`, `404`, `409` |
| `DELETE` | `/users/:id/follow` | Yes | — | `204` | `401`, `404` |
| `GET` | `/users/:id/followers` | No | `?cursor=&limit=20` | `200` `{ data: users[], meta }` | `404` |

### Posts

| Method | Path | Auth? | Query / Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/posts` | No | `?q=&tag=&sort=new\|top&cursor=&limit=20` | `200` `{ data: posts[], meta }` | `400` *(invalid sort/limit)* |
| `GET` | `/posts/:id` | No | — | `200` `{ data: post }` | `400`, `404` |
| `POST` | `/posts` | Yes | `{ title, body, tags?: string[], metadata?: object }` *(opt: `Idempotency-Key`)* | `201` `{ data: post }` | `400`, `401`, `429` |
| `PUT` | `/posts/:id` | Owner/Mod | `{ title, body, tags, metadata? }` *(full replace)* | `200` `{ data: post }` | `400`, `401`, `403`, `404` |
| `PATCH` | `/posts/:id` | Owner/Mod | `{ title?, body?, tags?, metadata? }` *(partial update)* | `200` `{ data: post }` | `400`, `401`, `403`, `404` |
| `DELETE` | `/posts/:id` | Owner/Admin | — | `204` | `401`, `403`, `404` |

### Comments *(Nested Resource — supports threaded replies via `parentId`)*

| Method | Path | Auth? | Query / Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/posts/:postId/comments` | No | `?cursor=&limit=30` | `200` `{ data: comments[], meta }` | `404` |
| `POST` | `/posts/:postId/comments` | Yes | `{ body, parentId?: number \| null }` | `201` `{ data: comment }` | `400`, `401`, `404` |
| `PATCH` | `/comments/:id` | Owner/Mod | `{ body }` | `200` `{ data: comment }` | `400`, `401`, `403`, `404` |
| `DELETE` | `/comments/:id` | Owner/Admin | — | `204` | `401`, `403`, `404` |

### Votes *(Transactional & Atomic — `PUT` keeps voting idempotent!)*

| Method | Path | Auth? | Request Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `PUT` | `/posts/:postId/vote` | Yes | `{ value: 1 \| -1 }` *(upsert inside DB transaction)* | `200` `{ data: { postId, userVote, score } }` | `400`, `401`, `404` |
| `DELETE` | `/posts/:postId/vote` | Yes | — *(removes vote & adjusts score atomically)* | `204` | `401`, `404` |

> **Why `PUT` instead of `POST` for voting?** Sending `PUT /posts/7/vote { "value": 1 }` three times leaves the user with **one** upvote and `+1` score — idempotent by design! Combined with a unique constraint on `(post_id, user_id)` and a DB transaction updating `posts.score`, concurrent retries can never double-count.

### Tags

| Method | Path | Auth? | Query / Body | Success | Errors |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/tags` | No | `?q=&limit=30` | `200` `{ data: tags[], meta }` | `400` |
| `GET` | `/tags/:slug/posts` | No | `?sort=new\|top&cursor=&limit=20` | `200` `{ data: posts[], meta }` | `404` |

---

## 4. Later-Phase Extension Endpoints *(Planned)*

- **Phase 3 (MongoDB):** `GET /notifications`, `PATCH /notifications/:id/read`, `GET /analytics/posts/:id`
- **Phase 4 (Real-Time & Uploads):** `GET /notifications/stream` (SSE), `POST /uploads/avatar` (`multipart/form-data`), Socket.IO rooms (`thread:<postId>`)
- **Phase 5 (AI / Vector Search & Ops):** `GET /search?q=&mode=keyword|vector|hybrid`, `POST /ask` (grounded RAG with citations), `GET /health/live`, `GET /health/ready`

---

## 5. REST Design Guardrails Checklist

- Plural nouns only (`/posts`, not `/getPosts`).
- Path params identify resources (`:id`); query params filter/sort/paginate (`?sort=top&limit=20`).
- `limit` is capped server-side (e.g., max `50`) and `sort` is validated against an allowlist (`new`, `top`).
- Write bodies use explicit field allowlists (prevents mass assignment like passing `role: "ADMIN"` or `score: 9999`).
- Authentication failures return `401`; authorization/ownership failures return `403`.
