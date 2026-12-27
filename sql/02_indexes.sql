set search_path to threadbase;

CREATE INDEX IF NOT EXISTS idx_posts_author_created ON posts(author_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_comments_post_parent ON comments(post_id, parent_id);

CREATE INDEX IF NOT EXISTS idx_posts_popular_created ON posts(created_at DESC) WHERE score >= 10;

CREATE INDEX IF NOT EXISTS idx_posts_metadata_path ON posts USING GIN (metadata jsonb_path_ops);