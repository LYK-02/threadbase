SET search_path TO threadbase;

-- 1a. JSONB extraction operators

SELECT
id,
title,
metadata -> 'reading_time' AS reading_time_jsonb,
(metadata ->> 'reading_time')::INTEGER AS reading_time_int,
metadata #> '{moderation,score}' AS moderation_score,
metadata ? 'is_pinned' AS has_is_pinned
FROM posts;

-- 1b. Fast GIN-friendly filter using containment (@>)

SELECT id , title , metadata from posts
WHERE metadata @> '{"ai_flagged": true}'::jsonb;

-- 1c. Slower: ->> extracts text row-by-row and usually skips the GIN index; prefer @> above.
SELECT id, title, metadata
FROM posts
WHERE (metadata ->> 'ai_flagged')::BOOLEAN = true;


-- 2. Top 3 posts per author using window functions
WITH ranked_posts AS (
  SELECT
    id,
    author_id,
    title,
    score,
    ROW_NUMBER() OVER (PARTITION BY author_id ORDER BY score DESC) AS row_num,
    RANK()       OVER (PARTITION BY author_id ORDER BY score DESC) AS rank_num,
    DENSE_RANK() OVER (PARTITION BY author_id ORDER BY score DESC) AS dense_rank_num,
    score - LAG(score) OVER (PARTITION BY author_id ORDER BY created_at) AS score_diff
  FROM posts
)
SELECT *
FROM ranked_posts
WHERE rank_num <= 3
ORDER BY author_id, rank_num, id;


-- 3. Multi-CTE chain: active authors beating the platform average score
WITH active_authors AS (
  SELECT author_id
  FROM posts
  GROUP BY author_id
  HAVING COUNT(*) >= 2
),
author_stats AS (
  SELECT author_id, AVG(score) AS avg_score
  FROM posts
  WHERE author_id IN (SELECT author_id FROM active_authors)
  GROUP BY author_id
),
platform_avg AS (
  SELECT AVG(score) AS avg_score
  FROM posts
)
SELECT u.username, ROUND(s.avg_score, 2) AS avg_score
FROM author_stats s
JOIN users u ON u.id = s.author_id
WHERE s.avg_score > (SELECT avg_score FROM platform_avg)
ORDER BY s.avg_score DESC;


-- 4. Recursive CTE: walk nested comment replies starting at comment 1
WITH RECURSIVE thread AS (
  -- Base case: root/starting comment
  SELECT id, post_id, parent_id, body, 0 AS depth
  FROM comments
  WHERE id = 1

  UNION ALL

  -- Recursive case: replies pointing to comments we already found
  SELECT c.id, c.post_id, c.parent_id, c.body, t.depth + 1
  FROM comments c
  JOIN thread t ON c.parent_id = t.id
  WHERE t.depth < 10
)
SELECT *
FROM thread
ORDER BY depth, id;