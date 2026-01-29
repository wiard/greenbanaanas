-- ═══════════════════════════════════════════════════════════════
-- THE GREENBANAANAS GAZETTE - CENTRAL HUB DATABASE SCHEMA
-- Phase 1: Foundation
-- ═══════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════
-- 📰 ARTICLES TABLE (Unified content system)
-- Replaces/extends market_legends for all article types
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_articles (
    id SERIAL PRIMARY KEY,

    -- Article identification
    type VARCHAR(50) NOT NULL DEFAULT 'market_legend',
    -- Types: market_legend, blob_report, arb_alert, burner_exclusive,
    --        race_report, territory_update, prediction_result, ech_update

    -- Content
    headline VARCHAR(255) NOT NULL,
    narrative TEXT NOT NULL,
    summary TEXT, -- Short preview text

    -- Market data (for market articles)
    ticker VARCHAR(10),
    move_percent DECIMAL(8,2),
    price DECIMAL(12,2),
    volume_ratio DECIMAL(8,2),

    -- CEO/Person data
    ceo_name VARCHAR(100),
    ceo_alias VARCHAR(100),

    -- Location & Context
    location VARCHAR(100) DEFAULT 'The Trading Floor',
    category VARCHAR(50),
    tension_percent INTEGER DEFAULT 50,
    sentiment VARCHAR(20) DEFAULT 'neutral', -- bullish, bearish, neutral

    -- Media
    image_url TEXT,
    header_image TEXT,
    logo_url TEXT,

    -- Access control (Phone system)
    access_level VARCHAR(20) DEFAULT 'all', -- all, burner, common
    release_burner TIMESTAMP,
    release_common TIMESTAMP,

    -- $ECH Economy
    ech_cost_burner INTEGER DEFAULT 0,
    ech_cost_common INTEGER DEFAULT 0,

    -- Perspective system
    perspective VARCHAR(20) DEFAULT 'neutral', -- blob, arb, neutral, insider

    -- Relationships
    parent_id INTEGER REFERENCES gazette_articles(id),
    source_prediction_id INTEGER, -- Link to prediction if result article

    -- Metadata
    entities JSONB DEFAULT '[]'::jsonb,
    tags JSONB DEFAULT '[]'::jsonb,
    is_featured BOOLEAN DEFAULT false,

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    published_at TIMESTAMP
);

-- Indexes for gazette_articles
CREATE INDEX IF NOT EXISTS idx_ga_type ON gazette_articles(type);
CREATE INDEX IF NOT EXISTS idx_ga_ticker ON gazette_articles(ticker);
CREATE INDEX IF NOT EXISTS idx_ga_access ON gazette_articles(access_level);
CREATE INDEX IF NOT EXISTS idx_ga_perspective ON gazette_articles(perspective);
CREATE INDEX IF NOT EXISTS idx_ga_featured ON gazette_articles(is_featured);
CREATE INDEX IF NOT EXISTS idx_ga_created ON gazette_articles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ga_release_burner ON gazette_articles(release_burner);
CREATE INDEX IF NOT EXISTS idx_ga_release_common ON gazette_articles(release_common);

-- ═══════════════════════════════════════════════════════════════
-- 🎰 PREDICTIONS TABLE (The Park betting system)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_predictions (
    id SERIAL PRIMARY KEY,

    -- Prediction identification
    type VARCHAR(50) NOT NULL, -- market, automotoverse, blockamotoverse, custom
    event_name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Options (what users can bet on)
    options JSONB NOT NULL, -- [{id: "win", label: "NVDA wins"}, ...]

    -- Burner Phone advantage
    hint_burner TEXT, -- Insider hint only for Burner users

    -- Timing (Burner users see/bet first)
    opens_burner TIMESTAMP NOT NULL,
    opens_common TIMESTAMP NOT NULL,
    closes_at TIMESTAMP NOT NULL,
    resolves_at TIMESTAMP,

    -- Outcome
    outcome VARCHAR(100),
    outcome_details JSONB,

    -- Pool & Odds
    total_pool INTEGER DEFAULT 0,
    odds JSONB DEFAULT '{}'::jsonb, -- {option_id: multiplier}

    -- Oracle integration
    oracle_source VARCHAR(100), -- yahoo_finance, internal_simulation, manual
    oracle_data JSONB,

    -- Status
    status VARCHAR(20) DEFAULT 'upcoming', -- upcoming, open, closed, resolved, cancelled

    -- Metadata
    tags JSONB DEFAULT '[]'::jsonb,
    is_featured BOOLEAN DEFAULT false,

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for gazette_predictions
CREATE INDEX IF NOT EXISTS idx_gp_type ON gazette_predictions(type);
CREATE INDEX IF NOT EXISTS idx_gp_status ON gazette_predictions(status);
CREATE INDEX IF NOT EXISTS idx_gp_opens_burner ON gazette_predictions(opens_burner);
CREATE INDEX IF NOT EXISTS idx_gp_opens_common ON gazette_predictions(opens_common);
CREATE INDEX IF NOT EXISTS idx_gp_closes ON gazette_predictions(closes_at);
CREATE INDEX IF NOT EXISTS idx_gp_featured ON gazette_predictions(is_featured);

-- ═══════════════════════════════════════════════════════════════
-- 🎲 USER PREDICTIONS (User bets)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_user_predictions (
    id SERIAL PRIMARY KEY,

    -- User & Prediction
    user_id INTEGER NOT NULL, -- References users table
    wallet_address VARCHAR(100), -- For on-chain verification
    prediction_id INTEGER NOT NULL REFERENCES gazette_predictions(id),

    -- The bet
    choice VARCHAR(100) NOT NULL, -- option_id from prediction
    amount_ech INTEGER NOT NULL CHECK (amount_ech > 0),

    -- Context at time of bet
    phone_type_at_time VARCHAR(20) DEFAULT 'common', -- burner, common
    odds_at_time DECIMAL(8,2),

    -- Result
    won BOOLEAN,
    payout INTEGER DEFAULT 0,

    -- Timestamps
    placed_at TIMESTAMP DEFAULT NOW(),
    resolved_at TIMESTAMP
);

-- Indexes for gazette_user_predictions
CREATE INDEX IF NOT EXISTS idx_gup_user ON gazette_user_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_gup_prediction ON gazette_user_predictions(prediction_id);
CREATE INDEX IF NOT EXISTS idx_gup_wallet ON gazette_user_predictions(wallet_address);
CREATE INDEX IF NOT EXISTS idx_gup_choice ON gazette_user_predictions(choice);
CREATE INDEX IF NOT EXISTS idx_gup_won ON gazette_user_predictions(won);

-- Unique constraint: one bet per user per prediction
CREATE UNIQUE INDEX IF NOT EXISTS idx_gup_unique_bet
ON gazette_user_predictions(user_id, prediction_id);

-- ═══════════════════════════════════════════════════════════════
-- 📖 USER ARTICLE READS (Reading tracking & $ECH)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_user_reads (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL,
    wallet_address VARCHAR(100),
    article_id INTEGER NOT NULL REFERENCES gazette_articles(id),

    -- Payment
    ech_paid INTEGER DEFAULT 0,
    phone_type_at_time VARCHAR(20) DEFAULT 'common',

    -- Engagement
    read_percentage INTEGER DEFAULT 0, -- 0-100, how much was read
    time_spent_seconds INTEGER DEFAULT 0,

    -- Timestamps
    read_at TIMESTAMP DEFAULT NOW(),
    first_opened_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for gazette_user_reads
CREATE INDEX IF NOT EXISTS idx_gur_user ON gazette_user_reads(user_id);
CREATE INDEX IF NOT EXISTS idx_gur_article ON gazette_user_reads(article_id);
CREATE INDEX IF NOT EXISTS idx_gur_read_at ON gazette_user_reads(read_at DESC);

-- Unique constraint: track per user per article
CREATE UNIQUE INDEX IF NOT EXISTS idx_gur_unique_read
ON gazette_user_reads(user_id, article_id);

-- ═══════════════════════════════════════════════════════════════
-- 📱 PHONE SUBSCRIPTIONS (Burner Phone tracking)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_phone_subscriptions (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL,
    wallet_address VARCHAR(100),

    -- Subscription details
    phone_type VARCHAR(20) NOT NULL DEFAULT 'common', -- common, burner
    tier VARCHAR(20) DEFAULT 'basic', -- basic, premium, elite

    -- Billing
    monthly_cost INTEGER DEFAULT 0, -- in $ECH
    last_payment_at TIMESTAMP,
    next_payment_at TIMESTAMP,
    auto_renew BOOLEAN DEFAULT true,

    -- Status
    status VARCHAR(20) DEFAULT 'active', -- active, expired, cancelled

    -- Stats
    articles_read_this_month INTEGER DEFAULT 0,
    predictions_placed_this_month INTEGER DEFAULT 0,
    total_winnings INTEGER DEFAULT 0,

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    upgraded_at TIMESTAMP,
    expires_at TIMESTAMP
);

-- Indexes for gazette_phone_subscriptions
CREATE INDEX IF NOT EXISTS idx_gps_user ON gazette_phone_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_gps_wallet ON gazette_phone_subscriptions(wallet_address);
CREATE INDEX IF NOT EXISTS idx_gps_phone_type ON gazette_phone_subscriptions(phone_type);
CREATE INDEX IF NOT EXISTS idx_gps_status ON gazette_phone_subscriptions(status);

-- ═══════════════════════════════════════════════════════════════
-- 📊 READING STREAKS (Daily engagement)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_reading_streaks (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL,
    wallet_address VARCHAR(100),

    -- Current streak
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_read_date DATE,

    -- Rewards
    total_streak_rewards INTEGER DEFAULT 0, -- Total $ECH earned from streaks

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for gazette_reading_streaks
CREATE INDEX IF NOT EXISTS idx_grs_user ON gazette_reading_streaks(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_grs_unique_user ON gazette_reading_streaks(user_id);

-- ═══════════════════════════════════════════════════════════════
-- 🏆 PREDICTION LEADERBOARD (Materialized view for performance)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_prediction_leaderboard (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL,
    wallet_address VARCHAR(100),
    username VARCHAR(100),

    -- Stats
    total_predictions INTEGER DEFAULT 0,
    correct_predictions INTEGER DEFAULT 0,
    win_rate DECIMAL(5,2) DEFAULT 0,

    total_wagered INTEGER DEFAULT 0,
    total_winnings INTEGER DEFAULT 0,
    net_profit INTEGER DEFAULT 0,

    -- Ranking
    rank INTEGER,
    previous_rank INTEGER,
    rank_change INTEGER DEFAULT 0,

    -- Phone advantage tracking
    predictions_as_burner INTEGER DEFAULT 0,
    predictions_as_common INTEGER DEFAULT 0,
    burner_win_rate DECIMAL(5,2) DEFAULT 0,
    common_win_rate DECIMAL(5,2) DEFAULT 0,

    -- Timestamps
    last_calculated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for leaderboard
CREATE INDEX IF NOT EXISTS idx_gpl_user ON gazette_prediction_leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_gpl_rank ON gazette_prediction_leaderboard(rank);
CREATE INDEX IF NOT EXISTS idx_gpl_win_rate ON gazette_prediction_leaderboard(win_rate DESC);
CREATE INDEX IF NOT EXISTS idx_gpl_profit ON gazette_prediction_leaderboard(net_profit DESC);

-- ═══════════════════════════════════════════════════════════════
-- 📈 MARKET MOVERS (Daily stats cache)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gazette_market_movers (
    id SERIAL PRIMARY KEY,

    ticker VARCHAR(10) NOT NULL,
    date DATE NOT NULL,

    -- Price data
    open_price DECIMAL(12,2),
    close_price DECIMAL(12,2),
    change_percent DECIMAL(8,2),

    -- Volume
    volume BIGINT,
    volume_ratio DECIMAL(8,2),

    -- Ranking
    rank_by_change INTEGER,
    rank_by_volume INTEGER,

    -- Metadata
    source VARCHAR(50) DEFAULT 'yahoo_finance',
    fetched_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for market movers
CREATE INDEX IF NOT EXISTS idx_gmm_ticker ON gazette_market_movers(ticker);
CREATE INDEX IF NOT EXISTS idx_gmm_date ON gazette_market_movers(date DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_gmm_unique ON gazette_market_movers(ticker, date);

-- ═══════════════════════════════════════════════════════════════
-- 🔗 ADD RELATIONSHIPS TO EXISTING TABLES
-- ═══════════════════════════════════════════════════════════════

-- Add phone_type to users if not exists (example, adjust based on actual users table)
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_type VARCHAR(20) DEFAULT 'common';
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_subscription_id INTEGER REFERENCES gazette_phone_subscriptions(id);

-- ═══════════════════════════════════════════════════════════════
-- 📝 HELPER FUNCTIONS
-- ═══════════════════════════════════════════════════════════════

-- Function to calculate if article is accessible based on phone type
CREATE OR REPLACE FUNCTION is_article_accessible(
    article_access_level VARCHAR,
    article_release_burner TIMESTAMP,
    article_release_common TIMESTAMP,
    user_phone_type VARCHAR
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Burner-only content
    IF article_access_level = 'burner' AND user_phone_type != 'burner' THEN
        RETURN FALSE;
    END IF;

    -- Check release timing
    IF user_phone_type = 'burner' THEN
        RETURN article_release_burner IS NULL OR article_release_burner <= NOW();
    ELSE
        RETURN article_release_common IS NULL OR article_release_common <= NOW();
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate user win rate
CREATE OR REPLACE FUNCTION calculate_user_win_rate(p_user_id INTEGER)
RETURNS DECIMAL AS $$
DECLARE
    total INTEGER;
    won INTEGER;
BEGIN
    SELECT COUNT(*), COUNT(*) FILTER (WHERE won = true)
    INTO total, won
    FROM gazette_user_predictions
    WHERE user_id = p_user_id AND won IS NOT NULL;

    IF total = 0 THEN
        RETURN 0;
    END IF;

    RETURN ROUND((won::DECIMAL / total::DECIMAL) * 100, 2);
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════
-- 🎯 INITIAL DATA: Sample predictions
-- ═══════════════════════════════════════════════════════════════

-- Example prediction (commented out, run manually if needed)
/*
INSERT INTO gazette_predictions (type, event_name, description, options, hint_burner, opens_burner, opens_common, closes_at, oracle_source)
VALUES (
    'market',
    'NVDA Weekly Close',
    'Will NVDA close above $900 this Friday?',
    '[{"id": "above", "label": "Above $900"}, {"id": "below", "label": "Below $900"}]',
    'Insider tip: Jensen has a keynote scheduled Thursday...',
    NOW(),
    NOW() + INTERVAL '24 hours',
    NOW() + INTERVAL '5 days',
    'yahoo_finance'
);
*/

-- ═══════════════════════════════════════════════════════════════
-- ✅ MIGRATION COMPLETE
-- ═══════════════════════════════════════════════════════════════

-- Run: psql -d greenbanaanas -f gazette_central_hub.sql
