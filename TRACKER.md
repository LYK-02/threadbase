# Threadbase 30-Day Build Tracker

> **Workflow:** `Teach` → `Code` → `Review` → `Commit` → `Next Day`
> **Roadmap:** 5 Phases (Modules 1–5) × 6 Days = 30 Days combining `learning/backend`, `learning/databases`, and `learning/fullstack`.
> **Legend:** `⬜ Pending` · `🟨 In Progress` · `🔍 In Review` · `✅ Committed`

---

## Overall Progress

- **Current Day:** Day 2 (`🟨 In Progress` — teaching delivered)
- **Days Committed:** `1 / 30`
- **Last Commit:** `d5eb3c1` (Day 1 merged to `main`)

---

## Daily Tracker (Days 1–30)

### Phase 1 — Module 1: Foundations (Days 1–6)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | 2026-12-22 | ✅ Committed | `FS M1 C1` · `BE M1 C1–C2` · `DB M1 C1` | Git repo, `.gitignore`, `.env.example`, `package.json`, `docs/api-contract.md`, `docs/data-model-draft.md` | ✅ | `d5eb3c1` | Caught missing `.env` in `.gitignore` & `"private":"true"` string before committing |
| **2** | 2026-12-23 | ✅ Passed Review | `BE M1 C3–C4` | `src/app.js`, `src/index.js`, `/health`, `express.Router()`, `src/scripts/async-demo.js` | ✅ | *(commit next)* | Great strict `/^\d+$/` + `isSafeInteger` ID check; Express 5.3 installed; commit + merge to `main` |
| **3** | — | ⬜ Pending | `BE M1 C5` | In-memory Posts CRUD (`GET/POST/PUT/PATCH/DELETE`, status codes) | ⬜ | — | |
| **4** | — | ⬜ Pending | `DB M1 C2–C3` | ER design + `sql/01_schema.sql` (`threadbase` schema + constraints) | ⬜ | — | |
| **5** | — | ⬜ Pending | `DB M1 C4–C6` | `JSONB`/GIN, indexes, CTE/window query, TX test, `EXPLAIN ANALYZE` | ⬜ | — | |
| **6** | — | ⬜ Pending | `FS M1 C2–C6` | `client/` React+Vite shell, Router, ErrorBoundary, lazy, Context, RHF, `useReducer` | ⬜ | — | |

### Phase 2 — Module 2: Architecture, Prisma & Integration (Days 7–12)

| Day | Date | Status | Module Chunks | Deliverable | Review | Commit | Notes / Weak Spots |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **7** | — | ⬜ Pending | `BE M2 C1–C2` | Middleware pipeline (`requestId`, logger, `express-validator`, `helmet`, `cors`) | ⬜ | — | |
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
| **`backend`** | ⬜ Days 1–3 | ⬜ Days 7–8 | ⬜ Days 13–14 | ⬜ Days 19–20 | ⬜ Days 25–26 |
| **`databases`** | ⬜ Days 1, 4–5 | ⬜ Days 9–10 | ⬜ Days 15–16 | ⬜ Days 21–22 | ⬜ Days 27–28 |
| **`fullstack`** | ⬜ Days 1, 6 | ⬜ Days 11–12 | ⬜ Days 17–18 | ⬜ Days 23–24 | ⬜ Days 29–30 |

---

## Review Log (Updated After Each Day's Check)

- **Day 1 (`2026-12-22`, `d5eb3c1`) — ✅ Passed:** Clean `main` + `feat/day-01-setup` branches; 6 tracked files, zero `.env` or `learning/` leaks. Key catch: `.env.*` does NOT match `.env`, and `package.json` `"private"` must be boolean `true` (not `"true"`). *(Minor cleanup for later: trim extra blank lines / trailing space after `*.log` in `.gitignore`.)*
