# Day 5 Complete Notes — PostgreSQL Module 1 (Chunks 4–6)

> **What Day 5 covers:** `JSONB` & `GIN` indexes, B-tree / composite / partial indexes, `MVCC` & isolation levels, window functions, CTEs & recursive CTEs, transactions & row locking, and `EXPLAIN ANALYZE` — mapped directly to your **Threadbase** schema and live PostgreSQL `18.7` outputs.
>
> **Your Day 5 files on `main` (`c4f19ea`):**
> - [01_schema.sql](../sql/01_schema.sql) *(Day 4 tables)*
> - [02_indexes.sql](../sql/02_indexes.sql) *(4 indexes, applied live to `threadbase`)*
> - [03_queries.sql](../sql/03_queries.sql) *(JSONB, window ranking, multi-CTE, recursive CTE)*
> - [04_tx_and_explain.sql](../sql/04_tx_and_explain.sql) *(`SAVEPOINT`, aborted-TX trap, `FOR UPDATE`, `EXPLAIN`)*
>
> **Course sources:** [chunk-4.md](../learning/databases/module%201/chunk-4.md) · [chunk-5.md](../learning/databases/module%201/chunk-5.md) · [chunk-6.md](../learning/databases/module%201/chunk-6.md)

---

## 60-Second Cheat Sheet (Read This First)

| Topic | One-Line Plain-English Idea |
| :--- | :--- |
| **`JSONB`** | A flexible "backpack" column for extra optional details that differ from row to row. |
| **Index** | Like the index at the back of a textbook — jump straight to matching rows instead of reading every page. |
| **GIN Index** | A `Ctrl+F` index built for `JSONB` backpacks; speeds up **`@>`** ("contains?"). |
| **Composite Index** | A phonebook sorted by `(col1, col2)` — **left column first!** |
| **Partial Index** | A tiny index covering *only* rows matching a `WHERE` rule (like `score >= 10`). |
| **`MVCC`** | Postgres keeps row versions ("photocopies") so readers don't freeze writers. |
| **Window Function** | Adds a ranking/running calculation **without** squishing rows like `GROUP BY`. |
| **CTE (`WITH`)** | Named scratch paper for one query. `WITH RECURSIVE` follows reply chains. |
| **Transaction** | All-or-nothing group of steps (`BEGIN` → `COMMIT` or `ROLLBACK`). |
| **`FOR UPDATE`** | Locks a row while you read + update it so two users don't overwrite each other. |
| **`EXPLAIN ANALYZE`** | Runs the query with a stopwatch and shows whether Postgres actually used your index. |

---

## Part 1 — `JSONB` (The "Backpack" Column)

### Why use `JSONB`?
In `threadbase.posts`, every post always has `title`, `body`, `author_id`, and `score` — so those are normal columns.
But some posts have optional extras (`reading_time`, `is_pinned`, `ai_flagged`, `moderation`), while other posts have none.

You have 3 options:
1. **Add lots of optional columns** → endless schema changes and tons of empty `NULL` cells.
2. **Create a key-value table** → messy joins and weak data types.
3. **Use `JSONB`** → clean, flexible `metadata JSONB NOT NULL DEFAULT '{}'::jsonb`.

> **Rule of thumb:** Use normal typed columns for fields every row has or fields you frequently filter by range (like `score > 10` or `created_at`). Use `JSONB` for truly variable extra metadata — not to avoid designing a schema.

### `JSON` vs `JSONB`
| Feature | `JSON` | `JSONB` |
| :--- | :--- | :--- |
| How it's stored | Plain text | Parsed binary (pre-organized) |
| Insert speed | Slightly cheaper (no parsing) | Parses once on write |
| Query speed | Re-parses text every read | Fast (already parsed) |
| Key order / spaces | Preserved exactly | Normalized |
| Duplicate keys | Both kept | Last value wins |
| **GIN index support?** | **No** | **Yes** |

Use **`JSONB`** almost always. Use `JSON` only when exact original bytes/formatting must be preserved (like a raw signed webhook payload).

### The 5 `JSONB` Operators
Pretend Post `1` has:
```json
{"reading_time": 5, "is_pinned": true, "ai_flagged": true, "moderation": {"score": 9}}
```
And Post `7` has:
```json
{"is_pinned": false}
```

| Operator | Returns | What it does | Example | Post 1 result |
| :--- | :--- | :--- | :--- | :--- |
| `->` | `JSONB` | Grab a key, keep it as JSON | `metadata -> 'reading_time'` | `5` *(JSONB)* |
| `->>` | `TEXT` | Grab a key as **plain text** | `(metadata ->> 'reading_time')::INTEGER` | `5` *(INTEGER)* |
| `#>` | `JSONB` | Walk a nested path | `metadata #> '{moderation,score}'` | `9` *(JSONB)* |
| `?` | `BOOLEAN` | Does this **key exist**? | `metadata ? 'is_pinned'` | `t` *(true)* |
| `@>` | `BOOLEAN` | Does the bag **contain** this? | `metadata @> '{"ai_flagged": true}'::jsonb` | `t` *(true)* |

> [!WARNING]
> **Live gotcha we saw on Post 7:** `{"is_pinned": false}` gave `metadata ? 'is_pinned'` = **`t` (true)**! That's because `?` checks whether the **key exists**, NOT whether its value is `true`.

### Projection vs Filtering (Why `@>` matters!)
- **Projection** = pulling a value in `SELECT` just to display it (`->`, `->>`, `#>`).
- **Filtering** = deciding which rows match in `WHERE`.

```sql
-- FAST: can use a GIN index
SELECT id, title, metadata FROM posts
WHERE metadata @> '{"ai_flagged": true}'::jsonb;

-- SLOW: unpacks text one row at a time; usually skips GIN!
SELECT id, title, metadata FROM posts
WHERE (metadata ->> 'ai_flagged')::BOOLEAN = true;
```
*(If you often filter a number range like `reading_time > 120`, promote it to a real `INTEGER` column with a B-tree index.)*

---

## Part 2 — Indexes & Query Performance

### `Seq Scan` vs Index
Imagine a 10,000-page book:
- **`Seq Scan` (Sequential Scan):** Reads page 1, 2, 3... to 10,000, checking every row and throwing away misses (`Rows Removed by Filter`). Fine for tiny dev tables; slow at scale.
- **Index:** A separate sorted lookup structure at the back of the book. Speeds up reads, **but** uses disk space and adds extra work to every `INSERT`, `UPDATE`, and `DELETE`. Only index queries your app actually runs.

> **Remember:** PostgreSQL does **NOT** automatically create indexes on foreign key columns (like `posts.author_id` or `comments.post_id`). You must add them yourself!

### The 4 Index Types
| Index Type | Everyday Picture | Best For |
| :--- | :--- | :--- |
| **B-tree** | Sorted list of numbers/text | `=`, `<`, `>`, `BETWEEN`, `ORDER BY` on normal columns |
| **Composite B-tree** | Phonebook sorted by `(Last, First)` | Filtering by column 1, then sorting/filtering by column 2 |
| **Partial B-tree** | Mini-index of *only* starred pages | Queries that always target a small subset (`WHERE score >= 10`) |
| **GIN** | Pre-built `Ctrl+F` inverted index | `JSONB` containment (`@>`) and full-text search |

### Composite Index: Column Order Matters!
```sql
CREATE INDEX idx_posts_author_created
ON posts(author_id, created_at DESC);
```
- **Fast:** `WHERE author_id = 1 ORDER BY created_at DESC LIMIT 20` (uses the **leftmost** column `author_id`, and already sorted by `created_at DESC`!).
- **Fast:** `WHERE author_id = 1` *(that's why we did NOT also create a duplicate single-column index on `posts(author_id)`!)*.
- **Slow / can't easily use it:** `WHERE created_at > NOW() - INTERVAL '1 day'` alone — because today's posts are scattered inside every author's section (just like searching a `(Last, First)` phonebook only by First Name!).

### Partial Index
```sql
CREATE INDEX idx_posts_popular_created
ON posts(created_at DESC)
WHERE score >= 10;
```
Only indexes rows where `score >= 10`. Your query's `WHERE` must imply `score >= 10` for Postgres to use it.

### GIN (Generalized Inverted Index) & Posting Lists
A normal B-tree maps `row value → row`.
A **GIN (inverted) index** flips it: `searchable element → [posting list of matching rows]`:
```text
"postgresql" -> [row 1, row 3]
"ai_flagged": true -> [row 2000, row 4000, ...]
```

| Operator Class | Supports | Trade-off |
| :--- | :--- | :--- |
| Default `jsonb_ops` | `@>`, `?`, `?|`, `?&` | Larger; needed if you filter with `?` key existence at scale |
| **`jsonb_path_ops`** | **`@>` only** | Smaller (~30–50% smaller) & faster for containment workloads |

- On a live production table with traffic, use `CREATE INDEX CONCURRENTLY` so ordinary writes aren't blocked.
- Seeing `Recheck Cond` in a GIN plan is completely normal: Postgres fetches candidate rows from the index and double-checks them against the exact condition.

### Your 4 Indexes in [02_indexes.sql](../sql/02_indexes.sql)
1. `idx_posts_author_created` → `posts(author_id, created_at DESC)` (composite B-tree; covers `author_id` alone too).
2. `idx_comments_post_parent` → `comments(post_id, parent_id)` (composite B-tree; speeds up loading a post's comments and replies).
3. `idx_posts_popular_created` → `posts(created_at DESC) WHERE score >= 10` (partial B-tree; popular feed).
4. `idx_posts_metadata_path` → `posts USING GIN (metadata jsonb_path_ops)` (GIN; fast `@>` filtering).

### 6-Step Index Design Checklist
1. Find the actual slow query.
2. Read its `WHERE`, `JOIN`, and `ORDER BY` clauses.
3. Pick the index type that matches how it searches.
4. Check composite column order (leftmost first!) and partial `WHERE` predicates.
5. Verify with `EXPLAIN ANALYZE`.
6. Watch write/storage cost; drop unused or redundant indexes.

---

## Part 3 — `ACID`, `MVCC` & Isolation Levels

### `ACID` (The 4 Promises)
| Letter | Name | Plain-English Meaning |
| :---: | :--- | :--- |
| **A** | **Atomicity** | All steps in a transaction succeed, or none do. |
| **C** | **Consistency** | Rules (`CHECK`, `UNIQUE`, foreign keys) are never broken. |
| **I** | **Isolation** | Users acting at the same time don't scramble each other's work. |
| **D** | **Durability** | Once `COMMIT` finishes, saved data survives crashes/restarts. |

### `MVCC` (Multi-Version Concurrency Control)
Instead of erasing a row in place while someone else is reading it, Postgres keeps **versions** of rows:
- `xmin` = ID of the transaction that **created** this version.
- `xmax` = ID of the transaction that **updated or deleted** this version.
- Old versions stick around until `VACUUM` cleans them up.
- Each reader gets a **snapshot** (like a photocopy) so **readers don't block writers and writers don't block readers**.

### The 4 Concurrency Anomalies
- **Dirty read:** Reading someone else's *uncommitted* edits. *(Postgres never allows this!)*
- **Non-repeatable read:** Reading the same row twice in one TX and seeing a different committed value.
- **Phantom read:** Re-running a `WHERE` query inside one TX and seeing new rows appear/disappear.
- **Serialization anomaly:** Two concurrent TXs produce a result impossible if they had run one after the other.

### Isolation Levels in PostgreSQL
| Level | Simple Guarantee | Postgres Note |
| :--- | :--- | :--- |
| `Read Uncommitted` | Lowest named SQL level | Treated as **`Read Committed`** (no dirty reads) |
| **`Read Committed`** *(default)* | Fresh snapshot per **statement** | Default for every Postgres session |
| `Repeatable Read` | Same snapshot for the whole **transaction** | Prevents more than SQL minimum; serialization errors possible |
| `Serializable` | Outcome matches some one-by-one order | Strongest — **may abort**, so app code must retry! |

### Lost Update Bug
Two users read `score = 10` at the same millisecond → both compute `10 + 1 = 11` → both write `11`. **One upvote disappeared!**
Fix: lock the row with `SELECT ... FOR UPDATE` (or safe atomic `UPDATE posts SET score = score + 1`), or use `Serializable` with retry logic.

---

## Part 4 — Window Functions

### `GROUP BY` vs Window Function
- **`GROUP BY`** squishes 5 posts from Alice into **1 summary row** (you lose individual titles).
- **Window function** keeps **all 5 post rows** and writes a sticky-note calculation next to each one.

### Anatomy of `OVER (...)`
```sql
function_name(expr) OVER (
  PARTITION BY grouping_column  -- split into separate piles (restarts per pile)
  ORDER BY ordering_column      -- sort inside each pile
)
```

Example: `AVG(score) OVER (PARTITION BY author_id)` keeps every post row and attaches that author's average score beside it.

### Your Live Ranking Query Trace ([03_queries.sql](../sql/03_queries.sql#L26-L41))
Pretend Alice (`author_id = 1`) wrote 4 posts from oldest → newest:
`A (100)`, `B (50)`, `C (50)`, `D (10)`:

| title | score | `ROW_NUMBER()` *(unique seat)* | `RANK()` *(ties share, leaves gap)* | `DENSE_RANK()` *(ties share, no gap)* | `score_diff` *(using `LAG`)* |
| :--- | :---: | :---: | :---: | :---: | :---: |
| A | 100 | 1 | **1** | 1 | `NULL` *(no older post)* |
| B | 50 | 2 | **2** | 2 | `50 - 100 = -50` |
| C | 50 | 3 | **2** | 2 | `50 - 50 = 0` |
| D | 10 | 4 | **4** | 3 | `10 - 50 = -40` |

Then the outer query `WHERE rank_num <= 3` keeps **A, B, C** and drops **D**!

### Extra Window Helpers
- **`LAG(col)`** — peek at the **previous** row in the ordered window.
- **`LEAD(col)`** — peek at the **next** row.
- **`NTILE(n)`** — divide rows into `n` roughly equal buckets.
- **Window frames** (ordered aggregates):
  - Running total: `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`
  - 3-row moving average: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`

> [!IMPORTANT]
> **The `WHERE` Trap:** Postgres evaluates `WHERE` **before** window functions! So `WHERE rank_num <= 3` in the **same** `SELECT` fails because `rank_num` doesn't exist yet. Always compute the window in a CTE or subquery, then filter on the outside.

---

## Part 5 — CTEs & Recursive CTEs

### What is a CTE (`WITH`)?
A **CTE (Common Table Expression)** is named scratch paper for **one SQL statement**. It makes multi-step queries easy to read and debug (instead of deeply nested unnamed subqueries).

### CTE vs Subquery vs View
| Tool | Lifetime | Use When |
| :--- | :--- | :--- |
| **Subquery** | Inside one query (unnamed) | Small, one-off intermediate lookup |
| **CTE (`WITH`)** | **One statement** (named) | Multi-step logic, readability, debugging, recursion |
| **View** | **Stored permanently** in DB | Reusing the same query definition across many statements |

*(Since PostgreSQL 12, simple CTEs can be inlined automatically by the planner; add `MATERIALIZED` when you explicitly want it evaluated once.)*

### Your Multi-CTE Chain Trace ([03_queries.sql](../sql/03_queries.sql#L45-L65))
```sql
WITH active_authors AS ( ... ),   -- Step 1: authors with >= 2 posts
     author_stats   AS ( ... ),   -- Step 2: AVG(score) for those active authors
     platform_avg   AS ( ... )    -- Step 3: overall AVG(score) of ALL posts
SELECT u.username, ROUND(s.avg_score, 2) AS avg_score
FROM author_stats s
JOIN users u ON u.id = s.author_id
WHERE s.avg_score > (SELECT avg_score FROM platform_avg)
ORDER BY s.avg_score DESC;
```
- **5-row mental example:** Alice `(100, 80 → avg 90)`, Bob `(10, 20 → avg 15)`, Cara `(200 → only 1 post, dropped in Step 1)`. Overall avg = `82`. Result: **`Alice | 90.00`**.
- **Our 7-row live test:** Alice had 4 posts `(100, 50, 50, 10 → avg 52.5)` while the 7-post overall avg was `62.86` — so `52.5 > 62.86` was false and Postgres correctly returned **`0 rows`**.
- **Debug trick:** Temporarily replace everything after Step 1 with `SELECT * FROM active_authors;` to inspect one step at a time!

### Recursive CTE (`WITH RECURSIVE`) — Nested Comments ([03_queries.sql](../sql/03_queries.sql#L69-L85))
Always has **3 parts**:
1. **Base case** — where to start (`WHERE id = 1`, `0 AS depth`).
2. **`UNION ALL`** — glues each new round onto the result (faster than `UNION` for clean trees).
3. **Recursive case** — joins `comments c` to `thread t ON c.parent_id = t.id`, adding `t.depth + 1`. Stops automatically when a round finds 0 rows.

*(In `threadbase.comments`, the column is `parent_id`, not `parent_comment_id`. Always add a safety brake like `WHERE t.depth < 10` to guard against cycles!)*

Live trace on `1 → 2 → 3`:
- Round 0 (base): `id = 1`, `parent_id = NULL`, **`depth = 0`** (`Great post!`)
- Round 1: `id = 2`, `parent_id = 1`, **`depth = 1`** (`Thanks!`)
- Round 2: `id = 3`, `parent_id = 2`, **`depth = 2`** (`You are welcome!`)
- Round 3: no rows with `parent_id = 3` → **STOP!**

---

## Part 6 — Transactions & Row Locking

### Autocommit & Transaction Commands
By default, Postgres saves every standalone SQL statement immediately (**autocommit**). `BEGIN` pauses that so multiple statements act as one unit.

| Command | What it does |
| :--- | :--- |
| `BEGIN` | Start a transaction |
| `COMMIT` | Permanently save all changes |
| `ROLLBACK` | Undo everything since `BEGIN` |
| `SAVEPOINT name` | Drop a video-game checkpoint inside the transaction |
| `ROLLBACK TO name` | Undo only work **after** that checkpoint |
| `RELEASE SAVEPOINT name` | Remove the checkpoint marker |

**Live test 1 (`SAVEPOINT`):** Post `1` started at score `1` → `+1` (`2`) → `SAVEPOINT after_score` → `+999` (`1001`) → `ROLLBACK TO after_score` → back to **`2`**!

### The Aborted-Transaction Trap
Once **any** error happens inside `BEGIN`, Postgres locks the transaction into an aborted state and refuses every next command until `ROLLBACK` (or `ROLLBACK TO savepoint`).

Exact PostgreSQL `18.7` output from our live test of [04_tx_and_explain.sql](../sql/04_tx_and_explain.sql#L19-L23):
```text
ERROR:  new row for relation "posts" violates check constraint "posts_title_check"
ERROR:  current transaction is aborted, commands ignored until end of transaction block
ROLLBACK
```

### Row Locking: `FOR UPDATE` & `SKIP LOCKED`
- **`SELECT ... FOR UPDATE`** ([04_tx_and_explain.sql](../sql/04_tx_and_explain.sql#L27-L31)): locks the post row until `COMMIT`/`ROLLBACK` so two concurrent upvotes wait in line instead of causing a lost update.
  - Live result: post `1` locked (`score = 2`), vote `(1, 2, 1)` inserted, score updated to **`3`**.
- **`FOR UPDATE SKIP LOCKED`**: job-queue pattern — if Worker 1 locked job #1, Worker 2 **skips** it and immediately claims job #2 without waiting.
- **App rule:** Always `BEGIN` → do work → `COMMIT` only if all succeed → `ROLLBACK` on error → inspect SQLSTATE error codes and retry **only** safe transient/serialization failures (never blindly retry everything!).

---

## Part 7 — `EXPLAIN ANALYZE` & Your Real Live Benchmark

### 3 Flavors
| Command | Executes query? | Shows |
| :--- | :---: | :--- |
| `EXPLAIN` | **No** | Estimated plan & relative costs |
| `EXPLAIN ANALYZE` | **Yes!** | Real plan, actual row counts & execution time |
| `EXPLAIN (ANALYZE, BUFFERS)` | **Yes!** | Real plan + memory/disk page reads (`Buffers`) |

> [!CAUTION]
> `EXPLAIN ANALYZE` **actually runs** `INSERT`, `UPDATE`, and `DELETE`! Always wrap destructive tests in `BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;`.

### Key Plan Terms
- **`Seq Scan`** — scanned the whole table row by row.
- **`Index Scan`** — jumped straight through an index to fetch matching rows.
- **`Bitmap Index Scan` / `Bitmap Heap Scan`** — collected matching row locations from the index (often GIN), then visited the table pages once.
- **`cost`** — planner's internal unit estimate (**NOT milliseconds!**).
- **`rows`** — estimated vs actual row count (big mismatches signal stale stats or un-indexable expressions!).
- **`actual time`** — real measured time in milliseconds.
- **`loops`** — how many times that node ran.
- **`Rows Removed by Filter`** — rows read and thrown away (high = wasted work!).
- **`Buffers: shared hit / read`** — 8 KB pages found in memory (`hit`) vs read from OS/disk (`read`).

### Diagnose → Fix → Verify Loop
```mermaid
flowchart TD
  A["Identify slow query"] --> B["Run EXPLAIN (ANALYZE, BUFFERS)"]
  B --> C["Inspect scan type, rows, time, and buffers"]
  C --> D["Pick targeted fix: index or query rewrite"]
  D --> E["Run EXPLAIN ANALYZE again"]
  E --> F{"Plan and latency improved?"}
  F -- "No" --> C
  F -- "Yes" --> G["Keep change and monitor write cost"]
```

### Your Actual PostgreSQL `18.7` Benchmark (50,000 posts!)
*(At 10,000 rows / 182 pages, Postgres still chose `Seq Scan` because the whole table was tiny. At **50,000 rows / 1,723 pages**, your indexes kicked in dramatically — no `enable_seqscan=off` tricks!)*

| Query | Plan | `Buffers` | Execution Time | Speedup |
| :--- | :--- | :---: | :---: | :---: |
| **4a** (`author_id = 1`, newest 20) — **Before** | `Seq Scan` + `Sort` (`49,900` removed) | `1,723` | **8.460 ms** | — |
| **4a** — **After** `idx_posts_author_created` | `Index Scan` *(no `Sort`!)* | `25` | **0.086 ms** | **~98× faster** |
| **4b** (`metadata @> '{"ai_flagged": true}'::jsonb`) — **Before** | `Seq Scan` (`49,975` removed) | `1,723` | **18.337 ms** | — |
| **4b** — **After** `idx_posts_metadata_path` | `Bitmap Index Scan` + `Bitmap Heap Scan` (`Recheck Cond`) | `27` | **0.086 ms** | **~213× faster** |
| **1c** (`(metadata ->> 'ai_flagged')::BOOLEAN = true`) — **Even WITH GIN!** | `Seq Scan` *(skipped GIN; guessed 25,000 rows instead of 25!)* | `1,723` | **8.039 ms** | **~93× slower than `@>`** |

---

## Part 8 — Chunk 6 Exam Assignments (Quick Reference)

### Assignment 1.16 — Normalize `order_items` to 3NF
Given: `order_id → order_date, customer_id`, `customer_id → customer_email`, `product_id → product_name, unit_price`, `(order_id, product_id) → quantity`.
- **Composite key:** `(order_id, product_id)` (one line per product per order).
- **4 tables in 3NF:** `customers(customer_id PK, customer_email)`, `orders(order_id PK, order_date, customer_id FK)`, `products(product_id PK, product_name, unit_price)`, `order_items(order_id PK/FK, product_id PK/FK, quantity CHECK > 0)`.
- Use `ON DELETE RESTRICT` so order history can't silently vanish.

### Assignment 1.17 — Appointments Schema & Doctor Counts
- `CHECK (status IN ('booked', 'completed', 'cancelled'))` and `CHECK (end_time > start_time)`.
- **`ON DELETE RESTRICT`** is safer than `CASCADE` for medical appointment history (prevents accidental deletion of records).
- Doctor count query (keeps doctors with **0** appointments):
```sql
SELECT d.full_name, COUNT(a.id) AS appointment_count
FROM doctors d
LEFT JOIN appointments a ON a.doctor_id = d.id
GROUP BY d.id, d.full_name
ORDER BY appointment_count DESC;
```
*(Must use `LEFT JOIN` + `COUNT(a.id)`, not `COUNT(*)` — unmatched doctors have `NULL` `a.id`, so `COUNT(a.id)` gives `0` instead of `1`!)*

---

## Part 9 — 10 Common Beginner Gotchas

1. Single quotes `'...'` for SQL/JSON strings — double quotes `"..."` only *inside* JSON objects (`'{"ai_flagged": true}'::jsonb`).
2. `metadata ? 'is_pinned'` checks if the **key exists**, even if its value is `false`.
3. Composite index `(author_id, created_at DESC)` helps `author_id` first — **not** `created_at` alone.
4. You cannot filter a window alias (`WHERE rank_num <= 3`) at the same `SELECT` level.
5. `cost` in `EXPLAIN` is planner units, **not milliseconds**.
6. `EXPLAIN ANALYZE` **executes** `DELETE`/`UPDATE` — wrap in `BEGIN; ... ROLLBACK;`.
7. After an error inside `BEGIN`, every next command fails until `ROLLBACK`.
8. Run [04_tx_and_explain.sql](../sql/04_tx_and_explain.sql) **block-by-block** (Section 2 intentionally triggers a `CHECK` error).
9. In `threadbase.comments`, the parent column is `parent_id` (not `parent_comment_id`).
10. Postgres does **not** auto-index foreign key columns — add them for real queries!

---

## Part 10 — 12 Flashcard Q&A (Test Yourself Anytime)

1. **JSON vs JSONB?** → `JSON` stores text; `JSONB` stores parsed binary and supports GIN.
2. **`->` vs `->>`?** → `->` keeps `JSONB`; `->>` returns plain `TEXT`.
3. **Why prefer `@>` in `WHERE`?** → `@>` can use a GIN index; `->>` usually forces a `Seq Scan`.
4. **What is a posting list in GIN?** → The list of matching rows stored for each indexed element.
5. **`jsonb_ops` vs `jsonb_path_ops`?** → Default supports `@>` + `?`/`?|`/`?&`; `path_ops` is smaller and `@>`-only.
6. **What is a partial index?** → An index containing only rows matching a `WHERE` condition.
7. **`ROW_NUMBER` vs `RANK` vs `DENSE_RANK` on `100, 90, 90, 80`?** → `1,2,3,4` · `1,2,2,4` · `1,2,2,3`.
8. **Why can't `WHERE` use a window alias?** → `WHERE` runs before window calculations.
9. **3 parts of a recursive CTE?** → Base case, `UNION ALL`, recursive case (+ depth guard).
10. **CTE vs View?** → CTE = one statement; View = stored reusable query.
11. **`MVCC` `xmin`/`xmax`?** → `xmin` created the row version; `xmax` updated/deleted it.
12. **`FOR UPDATE` vs `SKIP LOCKED`?** → `FOR UPDATE` waits on a locked row; `SKIP LOCKED` skips locked rows (job queues).
