# Threadbase 30-Day Build Tracker

> **Workflow:** `Teach` → `Code` → `Review` → `Commit` → `Next Day`
> **Roadmap:** 5 Phases (Modules 1–5) × 6 Days = 30 Days combining `learning/backend`, `learning/databases`, and `learning/fullstack`.
> **Legend:** `⬜ Pending` · `🟨 In Progress` · `🔍 In Review` · `✅ Committed`

---

## Overall Progress

- **Current Day:** Day 8 (`⬜ Pending` — Day 7 committed `44adf3d`, ready for 4-layer refactor & error pipeline)
- **Days Committed:** `7 / 30`
- **Last Commit:** `44adf3d` (Day 7 middleware pipeline, `express-validator`, `helmet`, `cors`, and `mergeParams` on `main`)

---

## Daily Tracker (Days 1–30)

### Phase 1 — Module 1: Foundations (Days 1–6)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | 2026-12-22 | ✅ Committed | `FS M1 C1` · `BE M1 C1–C2` · `DB M1 C1` | Git repo, `.gitignore`, `.env.example`, `package.json`, `docs/api-contract.md`, `docs/data-model-draft.md` | ✅ | `d5eb3c1` | Caught missing `.env` in `.gitignore` & `"private":"true"` string before committing |
| **2** | 2026-12-23 | ✅ Committed | `BE M1 C3–C4` | `src/app.js`, `src/index.js`, `/health`, `express.Router()`, `src/scripts/async-demo.js` | ✅ | `bc38a33` | Clean `app.js`/`index.js` split, strict ID regex, `Promise.all` ~3× faster |
| **3** | 2026-12-24 | ✅ Committed | `BE M1 C5` | In-memory Posts CRUD (`GET/POST/PUT/PATCH/DELETE`), Comments nested route + cascade delete, 3-layer split (`routes`/`controllers`/`repositories`) | ✅ | `8bbc43e` | Completes `backend` Module 1! Cross-post `parentId` guard, 150-char cap, cascade delete all verified |
| **4** | 2026-12-26 | ✅ Committed | `DB M1 C2–C3` | ER design + `sql/01_schema.sql` (`threadbase` schema + constraints) | ✅ | `b6e2768` | All 7 tables + 7 illegal-INSERT tests + cascade delete + clean `TRUNCATE` verified live in Postgres `18.7` |
| **5** | 2026-12-27 | ✅ Committed | `DB M1 C4–C6` | `JSONB`/GIN, indexes, CTE/window query, TX test, `EXPLAIN ANALYZE` | ✅ | `c4f19ea` | Completes `databases` Module 1! **Needs slow recap** (indexes, window/CTE, TX/EXPLAIN felt foggy — revisit before/alongside Day 6) |
| **6** | 2026-12-27 | ✅ Committed | `FS M1 C2–C6` | `client/` React+Vite shell, Router, ErrorBoundary, lazy, Context, RHF, `useReducer` | ✅ | `308f04e` | Completes `fullstack` Module 1 & Phase 1! Live browser smoke pass verified `2026-12-31` (8/8 checks; `docs/design.md` left untracked) |

### Phase 2 — Module 2: Architecture, Prisma & Integration (Days 7–12)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **7** | 2027-01-02 | ✅ Committed | `BE M2 C1–C2` | Middleware pipeline (`requestId`, logger, `express-validator`, `helmet`, `cors`, `mergeParams`) | ✅ | `44adf3d` | Caught & fixed `location`→`locations` + duplicate query param HPP (`?limit=2&limit=3` → `400`); 12/12 checks passed |
| **8** | — | ⬜ Pending | `BE M2 C3–C5` | 4-layer API refactor + `AppError`, `asyncHandler`, 4-arg error handler | ⬜ | — | |
| **9** | — | ⬜ Pending | `DB M2 C1–C2` | Prisma setup, 5+ models, self-M:N `Follow`, enums, `migrate dev`, seed | ⬜ | — | |
| **10** | — | ⬜ Pending | `DB M2 C3–C6` | Prisma repo swap, N+1 fix, pool config, `$transaction` votes, raw SQL, `P2002/P2025` | ⬜ | — | |
| **11** | — | ⬜ Pending | `FS M2 C1–C3` | Axios `apiClient`, `VITE_*`, TanStack Query, filters, optimistic vote | ⬜ | — | |
| **12** | — | ⬜ Pending | `FS M2 C4–C6` | RHF→`useMutation`, interceptors+retry, `keys/queries/mutations.js` | ⬜ | — | |

### Phase 3 — Module 3: Engineering, MongoDB & Full-Stack DB (Days 13–18)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **13** | — | ⬜ Pending | `BE M3 C1–C2` | Guard clauses, atomic `$transaction` vote+score, parallel race test | ⬜ | — | |
| **14** | — | ⬜ Pending | `BE M3 C3–C5` | `/api/v1`, cursor pagination, whitelisted sort/filter, outbox draft, arch doc | ⬜ | — | |
| **15** | — | ⬜ Pending | `DB M3 C1–C3` | MongoDB Atlas + Mongoose polymorphic `Notification` schema | ⬜ | — | Use Atlas (no local `mongosh`) |
| **16** | — | ⬜ Pending | `DB M3 C4–C6` | Aggregations, `$lookup`/`$facet`, ESR index + `explain`, TTL, `$jsonSchema` | ⬜ | — | |
| **17** | — | ⬜ Pending | `FS M3 C1–C3` | Relational JSX (`?.`/`??`), Prisma error UX, DB filter/sort, `useInfiniteQuery` | ⬜ | — | |
| **18** | — | ⬜ Pending | `FS M3 C4–C6` | `IntersectionObserver` scroll, freshness tuning, 4-terminal trace drill | ⬜ | — | |

### Phase 4 — Module 4: Auth, Redis & Advanced Full-Stack (Days 19–24)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **19** | — | ⬜ Pending | `BE M4 C1–C2` | `bcryptjs` register/login, salt+cost, anti-enumeration `401` | ⬜ | — | |
| **20** | — | ⬜ Pending | `BE M4 C3–C4` | Access JWT (`HS256`/`15m`/`iss`/`aud`), refresh rotation+replay, `requireAuth` | ⬜ | — | |
| **21** | — | ⬜ Pending | `DB M4 C1–C3` | Valkey/Redis + `ioredis`, `p50/p95` bench, one-time token, leaderboard | ⬜ | — | Local Valkey installed |
| **22** | — | ⬜ Pending | `DB M4 C4–C5` | Cache-aside + stampede lock + version bump, `MULTI/EXEC` rate limit, Pub/Sub vs Streams | ⬜ | — | |
| **23** | — | ⬜ Pending | `FS M4 C1–C3` | In-memory `AuthContext`, silent refresh (`_retry`), `PrivateRoute`, SSE bell | ⬜ | — | |
| **24** | — | ⬜ Pending | `FS M4 C4–C6` | `multer` + drag-drop upload, skeletons, `useToast`, Socket.IO rooms, `useDebounce` FTS | ⬜ | — | |

### Phase 5 — Module 5: Scale, Vector/RAG & Deployment (Days 25–30)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **25** | — | ⬜ Pending | `BE M5 C1–C2` | RBAC + BOLA (`403`), CORS allowlist, `Idempotency-Key`, Redis rate limit (`429`) | ⬜ | — | |
| **26** | — | ⬜ Pending | `BE M5 C3–C6` | BullMQ worker, HMAC webhook (`express.raw`), `X-Cache` fallback, logs/audit, `/health/*`, OpenAPI | ⬜ | — | |
| **27** | — | ⬜ Pending | `DB M5 C1–C3` | `pgvector` `post_embeddings`, batched/cached pipeline, `<=>`, `HNSW` *(opt: Qdrant)* | ⬜ | — | |
| **28** | — | ⬜ Pending | `DB M5 C4–C5` | Hybrid `BM25`+`pgvector` (`RRF`), `MRR`/`Recall@k` eval, RAG `/ask` + UI | ⬜ | — | |
| **29** | — | ⬜ Pending | `FS M5 C1–C4` | Cloudinary streaming, Dockerfiles + `nginx.conf` (`try_files`), `docker-compose.yml` | ⬜ | — | Needs Docker to run locally |
| **30** | — | ⬜ Pending | `FS M5 C5–C6` | GitHub Actions CI (`api`+`client`), Render+PG, Vercel, Deploy Hook CD, live README | ⬜ | — | |

---

## Module Coverage Matrix (15 / 15 Modules)

| Course | Module 1 | Module 2 | Module 3 | Module 4 | Module 5 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`backend`** | ✅ Days 1–3 | ⬜ Days 7–8 | ⬜ Days 13–14 | ⬜ Days 19–20 | ⬜ Days 25–26 |
| **`databases`** | ✅ Days 1, 4–5 | ⬜ Days 9–10 | ⬜ Days 15–16 | ⬜ Days 21–22 | ⬜ Days 27–28 |
| **`fullstack`** | ✅ Days 1, 6 | ⬜ Days 11–12 | ⬜ Days 17–18 | ⬜ Days 23–24 | ⬜ Days 29–30 |

---

## Review Log (Updated After Each Day's Check)

- **Day 1 (`2026-12-22`, `d5eb3c1`) — ✅ Passed:** Clean `main` + `feat/day-01-setup` branches; 6 tracked files, zero `.env` or `learning/` leaks. Key catch: `.env.*` does NOT match `.env`, and `package.json` `"private"` must be boolean `true` (not `"true"`). *(Minor cleanup for later: trim extra blank lines / trailing space after `*.log` in `.gitignore`.)*
- **Day 2 (`2026-12-23`, `507758d` → merge `bc38a33`) — ✅ Passed:** `app.js`/`index.js` separation verified via ephemeral port import; `/trending` ordered before `/:id`; strict `/^\d+$/` + `isSafeInteger` ID validation; `async-demo.js` printed `sync -> microtask -> task` and `302ms` vs `100ms`. Express `5.3.0` installed. `rogh.js` properly ignored.
- **Day 3 (`2026-12-24`, `359fcba` → merge `8bbc43e`) — ✅ Passed:** Complete 3-layer Posts CRUD + nested Comments + cascade delete + 150-char title cap + cross-post `parentId` guard verified live (`commentsStore.findById(1|2)` returned `null` post-delete). **`backend` Module 1 complete!** *(Minor style notes: redundant `?? []` after `.filter()` in `comments.store.js`, group imports at top of `posts.routes.js`.)*
- **Day 4 (`2026-12-26`, `b6e2768`) — ✅ Passed:** `sql/01_schema.sql` (`threadbase` schema, 7 tables, `BIGSERIAL`/`BIGINT`, `JSONB DEFAULT '{}'::jsonb`, composite PKs, self-referential composite FK `(parent_id, post_id)` blocking cross-post replies, `CHECK` constraints, `ON DELETE CASCADE`) verified live on PostgreSQL `18.7`; all 7 constraint-break tests rejected with exact expected errors + cascade delete & `TRUNCATE ... RESTART IDENTITY CASCADE` verified. *(Key catches learned: SQL uses single quotes `'{}'` not `"{}"`, valid JSON `'{}'::jsonb` not `'jsonb'::jsonb`, no duplicate inline FK, match composite FK column order, no trailing comma before `)`.)*
- **Day 5 (`2026-12-27`, `389dddb` → merge `c4f19ea`) — ✅ Passed:** Added `sql/02_indexes.sql` (4 indexes applied live to `threadbase`), `sql/03_queries.sql` (JSONB operators, window ranking + `LAG()`, 3-step CTE, `WITH RECURSIVE` comments), and `sql/04_tx_and_explain.sql` (`SAVEPOINT`, aborted-TX trap, `FOR UPDATE`, `EXPLAIN (ANALYZE, BUFFERS)`). Verified live on PostgreSQL `18.7` inside rolled-back TX: 50k-row benchmark flipped 4a `Seq Scan` `8.460 ms` → `Index Scan` `0.086 ms` (~98×) and 4b `@>` `18.337 ms` → `Bitmap Heap Scan` `0.086 ms` (~213×), while `->>` skipped GIN at `8.039 ms`; `SAVEPOINT` kept `+1` (undid `+999`); aborted-TX reproduced exact `CHECK` + aborted errors; `FOR UPDATE` vote updated `2 → 3`; safe `DELETE` ran `0.046 ms`. **`databases` Module 1 complete!** *(Minor style notes: uppercase `SET` + add `jsonb_path_ops` comment in `02_indexes.sql`; run `04_tx_and_explain.sql` block-by-block. **Weak spot logged:** user wants a slow, zero-jargon recap of Day 5 concepts.)*
- **Day 6 (`2026-12-27`, `44ac627` → merge `308f04e`) — ✅ Passed:** Added `client/` React 19 + Vite 8 shell (40 files; `docs/design.md` left untracked). `npm run lint` exit `0` (0 warnings/errors); `npm run build` exit `0` (`56 modules`, `774ms`, 0 warnings/errors); main bundle `index-DctCotwS.js` (`288.25 kB` / `91.91 kB` gz) leaks **0 route pages**, with 5 separate lazy chunks (`FeedPage`, `ThreadDetailPage`, `NewThreadPage`, `SettingsPage`, `NotFoundPage`). Key review fixes applied before merge: shared `serviceUtils.js` (`globalThis.setTimeout`), server-side idempotent `voteThread`, `400` validation for invalid `:id`/`limit`/null/2001-char comment bodies, `useFetch` sync loading reset + fn-source key, `useLocalStorage` key-change guard, `shared/constants.js`, `NewThreadPage`/`CommentForm` RHF & a11y parity, `ThreadDetailPage` key reset + `SectionErrorFallback`, `FeedPage` error/count-flash/toggle consistency, `AppLayout` mount-only summary fetch + `refreshThreadCount`, `CommentTree` unmount guard, `filterReducer` no-op ref identity, `Tabs` `aria-label`, `index.html` theme boot script, `SettingsPage` token copy sync, `global.css` forced-colors focus outline + unused CSS cleanup, and WCAG AA `--fg-muted` (`5.97:1` dark / `5.11:1` light). **`fullstack` Module 1 & Phase 1 complete!** *(Live browser smoke pass verified `2026-12-31`: `/`, sort/filter/search, dark/light toggle, `/threads/1` + arrow-key tabs, `/?breakCard=2`, `/threads/new` RHF validation, `/settings`, and 404 — 0 unexpected console errors; minor UI polish nits saved for final pass: translucent sticky header bleed & `NotFoundPage` heading level; React Profiler check optional.)*
- **Day 7 (`2027-01-02`, `f243a73` → merge `44adf3d`) — ✅ Passed:** Added `src/middlewares/` (`requestId`, `logger`, `validate`), `src/validators/posts.validators.js` (6 rule arrays), `src/routes/comments.routes.js` (`Router({ mergeParams: true })`), refactored both controllers to `matchedData(req, { locations: [...] })`, and wired `app.js` in exact order (`requestId` → `logger` → `helmet()` → `cors()` → `express.json({ limit: "16kb" })`). Catches fixed pre-commit: `error`→`errors` in `validate.js`, `location`→`locations` in `comments.controller.js`, unused import in `posts.routes.js`, and `.isString()` on `query("sort")` / `query("limit")` to stop duplicate-param array pollution (`?limit=2&limit=3` → `400`). 12/12 live HTTP checks passed (UUID `X-Request-Id`, helmet headers, CORS allow/non-reflection, `/trending` ordering, multi-error `400`, mass-assignment defense, `matchedData` query coercion, `PUT`/`PATCH`, nested comments + cross-post guard, cascade `DELETE`, `413` over `16kb`, `404` envelope). *(Note: `413` still logs Express default stack trace — replaced with central JSON `errorHandler` on Day 8.)*
