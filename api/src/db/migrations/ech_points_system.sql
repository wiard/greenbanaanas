-- ═══════════════════════════════════════════════════════════════
-- $ECH INTERNAL POINTS SYSTEM
-- NOT crypto, NOT blockchain - just database points
-- Uses existing 'wallets' table with 'balance' column
-- ═══════════════════════════════════════════════════════════════

-- Wallets table already has 'balance' column - no changes needed
-- ALTER TABLE wallets ADD COLUMN IF NOT EXISTS balance NUMERIC(18,8) DEFAULT 100;

-- ECH transactions log (uses wallet_id, not user_id)
CREATE TABLE IF NOT EXISTS ech_transactions (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    amount NUMERIC(18,8) NOT NULL,  -- Positive = earn, Negative = spend
    type VARCHAR(50) NOT NULL,
    description TEXT,
    reference_id INTEGER,     -- Optional: link to article_id, prediction_id, etc.
    reference_type VARCHAR(50), -- 'article', 'prediction', 'subscription', etc.
    balance_after NUMERIC(18,8),    -- Balance after this transaction
    created_at TIMESTAMP DEFAULT NOW()
);

-- Transaction types:
-- EARNING: 'signup_bonus', 'daily_login', 'article_read', 'prediction_win',
--          'correct_tip', 'referral', 'streak_bonus', 'achievement'
-- SPENDING: 'burner_subscription', 'early_article_access', 'prediction_bet',
--           'premium_content', 'tip_submitted'

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_ech_tx_wallet ON ech_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_ech_tx_type ON ech_transactions(type);
CREATE INDEX IF NOT EXISTS idx_ech_tx_created ON ech_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ech_tx_ref ON ech_transactions(reference_type, reference_id);

-- Daily login tracking (to prevent multiple daily bonuses)
CREATE TABLE IF NOT EXISTS ech_daily_claims (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    claim_date DATE NOT NULL DEFAULT CURRENT_DATE,
    amount NUMERIC(18,8) NOT NULL DEFAULT 5,
    streak_day INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(wallet_id, claim_date)
);

CREATE INDEX IF NOT EXISTS idx_ech_daily_wallet ON ech_daily_claims(wallet_id);
CREATE INDEX IF NOT EXISTS idx_ech_daily_date ON ech_daily_claims(claim_date DESC);

-- Referral tracking
CREATE TABLE IF NOT EXISTS ech_referrals (
    id SERIAL PRIMARY KEY,
    referrer_wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    referred_wallet_id INTEGER NOT NULL UNIQUE REFERENCES wallets(id),
    bonus_paid BOOLEAN DEFAULT false,
    bonus_amount NUMERIC(18,8) DEFAULT 25,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ech_ref_referrer ON ech_referrals(referrer_wallet_id);

-- ═══════════════════════════════════════════════════════════════
-- EARN/SPEND RATES (stored in DB for easy adjustment)
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS ech_rates (
    id SERIAL PRIMARY KEY,
    rate_key VARCHAR(50) UNIQUE NOT NULL,
    amount INTEGER NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default rates
INSERT INTO ech_rates (rate_key, amount, description) VALUES
    ('signup_bonus', 100, 'Bonus for new signups'),
    ('daily_login', 5, 'Daily login bonus'),
    ('daily_login_streak_7', 10, 'Week streak bonus'),
    ('daily_login_streak_30', 25, 'Month streak bonus'),
    ('article_read_free', 0, 'Free article read'),
    ('article_read_basic', 1, 'Basic article cost'),
    ('article_read_premium', 5, 'Premium article cost'),
    ('article_read_exclusive', 10, 'Exclusive article cost'),
    ('prediction_min_bet', 5, 'Minimum prediction bet'),
    ('prediction_max_bet', 1000, 'Maximum prediction bet'),
    ('burner_monthly', 50, 'Burner Phone monthly cost'),
    ('referral_bonus', 25, 'Referral bonus'),
    ('correct_tip', 20, 'Correct tip submission bonus'),
    ('streak_bonus_base', 1, 'Base streak bonus per day')
ON CONFLICT (rate_key) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- LEADERBOARD VIEW
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE VIEW ech_leaderboard AS
SELECT
    w.id as wallet_id,
    w.address,
    w.username,
    w.balance as ech_balance,
    w.total_earned,
    w.total_spent,
    COALESCE((
      SELECT COUNT(*) FROM ech_transactions t
      WHERE t.wallet_id = w.id AND t.type = 'prediction_win'
    ), 0) as prediction_wins,
    RANK() OVER (ORDER BY w.balance DESC) as rank
FROM wallets w
WHERE w.balance > 0
ORDER BY w.balance DESC;

-- ═══════════════════════════════════════════════════════════════
-- MIGRATION COMPLETE
-- ═══════════════════════════════════════════════════════════════
