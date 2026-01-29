-- ═══════════════════════════════════════════════════════════════
-- GAZETTE USER POSTS
-- Paid posts with $ECH: ads, tips, bounties, announcements, opinions
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_user_posts (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255),
    content TEXT NOT NULL,
    ech_paid INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending',

    -- For bounties
    bounty_amount INTEGER DEFAULT 0,
    bounty_claimed_by INTEGER REFERENCES wallets(id),
    bounty_claimed_at TIMESTAMP,

    -- Timing
    duration_days INTEGER DEFAULT 1,
    starts_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,

    -- Moderation
    approved_by INTEGER,
    approved_at TIMESTAMP,
    rejected_reason TEXT,

    -- Metadata
    views INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Post types: 'advertisement', 'tip', 'bounty', 'announcement', 'opinion'
-- Status: 'pending', 'active', 'rejected', 'expired', 'completed'

-- Pending confirmations (before $ECH is deducted)
CREATE TABLE IF NOT EXISTS gazette_post_confirmations (
    id SERIAL PRIMARY KEY,
    token VARCHAR(64) UNIQUE NOT NULL,
    wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    post_data JSONB NOT NULL,
    total_cost INTEGER NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    confirmed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_gazette_posts_wallet ON gazette_user_posts(wallet_id);
CREATE INDEX IF NOT EXISTS idx_gazette_posts_type ON gazette_user_posts(type);
CREATE INDEX IF NOT EXISTS idx_gazette_posts_status ON gazette_user_posts(status);
CREATE INDEX IF NOT EXISTS idx_gazette_posts_expires ON gazette_user_posts(expires_at);
CREATE INDEX IF NOT EXISTS idx_gazette_posts_active ON gazette_user_posts(status, expires_at)
    WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_gazette_confirm_token ON gazette_post_confirmations(token);
CREATE INDEX IF NOT EXISTS idx_gazette_confirm_expires ON gazette_post_confirmations(expires_at);

-- ═══════════════════════════════════════════════════════════════
-- GAZETTE USER POSTS COMPLETE
-- ═══════════════════════════════════════════════════════════════
