# Threadbase Data Model Draft (`Phase 1 — Module 1`)

> **Goal:** Decide which tables, keys, constraints, and databases own each piece of Threadbase before writing DDL (`Day 4`) or Prisma models (`Day 9`).

---

## 1. Core Relational Tables (PostgreSQL — schema `threadbase`)

All canonical, strongly related, transactional data lives in PostgreSQL.

| Table | Primary Key | Foreign Keys | Key Unique / Check Rules | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **`users`** | `id` (`BIGSERIAL`) | — | `UNIQUE (username)`, `UNIQUE (email)`, `CHECK (role IN ('USER','MOD','ADMIN'))` | Accounts, roles, profile fields, password hash *(added Phase 4)* |
| **`posts`** | `id` (`BIGSERIAL`) | `author_id -> users.id` (`ON DELETE CASCADE`) | `CHECK (char_length(btrim(title)) BETWEEN 5 AND 150)`, `CHECK (char_length(btrim(body)) > 0)`, `score INT DEFAULT 0`, `metadata JSONB NOT NULL DEFAULT '{}'::jsonb` | Technical posts & questions; `metadata` holds optional variable fields (reading time, pinned, moderation flags) |
| **`comments`** | `id` (`BIGSERIAL`) | `post_id -> posts.id` (`ON DELETE CASCADE`), `author_id -> users.id` (`ON DELETE CASCADE`), composite self-FK `(parent_id, post_id) -> comments(id, post_id)` (`ON DELETE CASCADE`) | `UNIQUE (id, post_id)`, `CHECK (parent_id IS NULL OR parent_id <> id)`, `CHECK (char_length(btrim(body)) > 0)` | Flat and nested/threaded replies on posts; composite FK blocks cross-post replies in the DB itself |
| **`votes`** | Composite `(post_id, user_id)` | `post_id -> posts.id` (`ON DELETE CASCADE`), `user_id -> users.id` (`ON DELETE CASCADE`) | `CHECK (value IN (-1, 1))` | Records each user's single vote per post; composite PK physically blocks duplicate votes |
| **`tags`** | `id` (`BIGSERIAL`) | — | `UNIQUE (slug)`, `UNIQUE (name)` | Reusable normalized labels (`postgres`, `react`, `docker`) |
| **`post_tags`** | Composite `(post_id, tag_id)` | `post_id -> posts.id` (`ON DELETE CASCADE`), `tag_id -> tags.id` (`ON DELETE CASCADE`) | Composite PK prevents attaching the same tag twice | M:N junction table linking posts and tags |
| **`follows`** | Composite `(follower_id, following_id)` | `follower_id -> users.id`, `following_id -> users.id` (`ON DELETE CASCADE`) | `CHECK (follower_id <> following_id)` | Self-referential M:N graph; blocks self-follows and duplicate follows |

### Planned Relational Additions (Later Phases)
- **Phase 4 (`BE M4`):** `refresh_tokens` (`id`, `user_id`, `family_id`, `token_hash`, `revoked_at`, `expires_at`) for refresh-token rotation & replay detection.
- **Phase 3 (`BE M3` / `DB M3`):** `outbox_events` (`id`, `event_type`, `payload JSONB`, `processed_at`) to mitigate dual-writes between PostgreSQL and MongoDB.
- **Phase 5 (`DB M5`):** `post_embeddings` (`post_id PK/FK`, `model`, `content_hash`, `embedding vector(dim)`, `updated_at`) via `pgvector` for semantic & hybrid search.

---

## 2. Quick Relationship Diagram (ER Mental Model)

```mermaid
erDiagram
    USERS ||--o{ POSTS : writes
    USERS ||--o{ COMMENTS : authors
    USERS ||--o{ VOTES : casts
    USERS ||--o{ FOLLOWS : follower
    USERS ||--o{ FOLLOWS : following
    POSTS ||--o{ COMMENTS : has
    COMMENTS ||--o{ COMMENTS : replies_to
    POSTS ||--o{ VOTES : receives
    POSTS ||--o{ POST_TAGS : tagged
    TAGS ||--o{ POST_TAGS : applied_to
```

---

## 3. Why Polyglot Persistence? (What Goes Where)

One database cannot optimize every access pattern equally well, so Threadbase uses each database strictly where it shines:

| Store | Phase | Threadbase Data Owned | Why This Store (and Not Another) |
| :--- | :---: | :--- | :--- |
| **PostgreSQL** *(+ Prisma)* | Phase 1–2 | `users`, `posts`, `comments`, `votes`, `tags`, `post_tags`, `follows`, `refresh_tokens` | Strict relational integrity (FKs, composite PKs), ACID transactions (vote + score), `JOIN`s, `JSONB` for light optional post metadata |
| **MongoDB** *(+ Mongoose)* | Phase 3 | Polymorphic `notifications` (`liked_post`, `replied_comment`, `new_follower`, `system_alert`) + activity analytics | Variable-shape notification payloads per event type, easy TTL auto-expiry, rich aggregation pipelines (`$match`, `$group`, `$lookup`, `$facet`) |
| **Valkey / Redis** *(+ `ioredis`)* | Phase 4–5 | Hot feed/post cache, rate-limit counters, one-time tokens, trending Sorted Set leaderboard, BullMQ job queues | In-memory ~0.1 ms latency, single-threaded atomic ops (`INCR`, `SET ... NX EX`, `ZADD`), native TTLs — **never** canonical source of truth |
| **`pgvector` *(opt: Qdrant)*** | Phase 5 | Post embeddings (`post_embeddings`) for semantic search, hybrid `RRF` (`BM25` + vector), and RAG | Finds meaning-similar posts that share zero exact keywords; stays inside Postgres until scale demands standalone Qdrant |
| **Cloudinary** *(Blob Storage)* | Phase 5 | User avatars & post images | Never store binary images inside Postgres/Redis; store only the returned `https://` URL |

---

## 4. Key Normalization & Integrity Decisions

- **3NF for core entities:** `tags` live in their own table linked through `post_tags` (no comma-separated strings like `"react,node,sql"` inside `posts`).
- **Composite PKs over extra surrogate IDs on pure join/uniqueness tables:** `votes(post_id, user_id)`, `post_tags(post_id, tag_id)`, and `follows(follower_id, following_id)` guarantee uniqueness at the storage engine level.
- **Self-referential FKs:** `comments.parent_id` enables threaded replies; `follows` references `users` twice for the follower graph.
- **Controlled denormalization:** `posts.score` is stored for fast `ORDER BY score DESC` feeds, kept strictly consistent with `votes` inside an atomic database transaction.
