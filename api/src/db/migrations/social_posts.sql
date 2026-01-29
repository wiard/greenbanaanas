-- ═══════════════════════════════════════════════════════════════
-- SOCIAL POSTS - Discord & Twitter integration
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS social_posts (
    id SERIAL PRIMARY KEY,
    platform VARCHAR(20) NOT NULL,           -- 'discord', 'twitter'
    external_id VARCHAR(100) UNIQUE,         -- message/tweet ID
    content TEXT,
    author VARCHAR(100),
    author_avatar TEXT,
    channel VARCHAR(100),                    -- discord channel name
    attachments JSONB,                       -- images, embeds
    posted_at TIMESTAMP,
    fetched_at TIMESTAMP DEFAULT NOW(),
    is_visible BOOLEAN DEFAULT true
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_social_platform ON social_posts(platform);
CREATE INDEX IF NOT EXISTS idx_social_posted ON social_posts(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_visible ON social_posts(is_visible) WHERE is_visible = true;

-- ═══════════════════════════════════════════════════════════════
-- SOCIAL POSTS COMPLETE
-- ═══════════════════════════════════════════════════════════════
