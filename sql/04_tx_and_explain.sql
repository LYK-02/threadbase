SET search_path TO threadbase;

-- 1. SAVEPOINT + ROLLBACK TO test
-- Score increases by +1 only (the +999 update is undone).
-- Ends with ROLLBACK to keep test data clean (switch to COMMIT to save +1).
BEGIN;
  UPDATE posts SET score = score + 1 WHERE id = 1;
  SAVEPOINT after_score;

  UPDATE posts SET score = score + 999 WHERE id = 1;
  ROLLBACK TO after_score;

  SELECT id, score FROM posts WHERE id = 1;
ROLLBACK;

-- 2. Aborted-TX trap (run line by line in psql to watch it fail)
-- After the CHECK error on title ('hi' < 5 chars), every next statement
-- fails with "current transaction is aborted" until ROLLBACK runs.
BEGIN;
  INSERT INTO posts (author_id, title, body)
  VALUES (1, 'hi', 'too short title triggers CHECK error');
  SELECT id, title FROM posts LIMIT 1; -- fails: transaction is aborted!
ROLLBACK;                              -- recovers transaction state

-- 3. Lost-update safe vote using SELECT ... FOR UPDATE
-- Locks post 1 so concurrent upvotes wait instead of overwriting each other.
BEGIN;
  SELECT score FROM posts WHERE id = 1 FOR UPDATE;
  INSERT INTO votes (post_id, user_id, value) VALUES (1, 2, 1);
  UPDATE posts SET score = score + 1 WHERE id = 1;
COMMIT;

-- 4a. EXPLAIN (ANALYZE, BUFFERS) — composite index (author_id, created_at DESC)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, author_id, title, score, created_at
FROM posts
WHERE author_id = 1
ORDER BY created_at DESC
LIMIT 20;

-- 4b. EXPLAIN (ANALYZE, BUFFERS) — GIN index (JSONB containment @>)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, metadata
FROM posts
WHERE metadata @> '{"ai_flagged": true}'::jsonb;

-- 4c. Safe destructive test (EXPLAIN ANALYZE actually executes DELETE!)
BEGIN;
  EXPLAIN ANALYZE
  DELETE FROM posts WHERE id = 999999;
ROLLBACK;