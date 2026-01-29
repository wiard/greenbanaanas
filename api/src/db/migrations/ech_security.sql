-- ═══════════════════════════════════════════════════════════════
-- $ECH SECURITY: Anti-abuse measures
-- No Blob = No $ECH. Simple.
-- ═══════════════════════════════════════════════════════════════

-- Add security columns to wallets table
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS has_blob BOOLEAN DEFAULT false;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS blob_token_id INTEGER;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS blob_verified_at TIMESTAMP;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS last_daily_claim TIMESTAMP;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS signup_bonus_claimed BOOLEAN DEFAULT false;
ALTER TABLE wallets ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();

-- Rate limiting table
CREATE TABLE IF NOT EXISTS ech_rate_limits (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER NOT NULL REFERENCES wallets(id),
    endpoint VARCHAR(50) NOT NULL,
    request_count INTEGER DEFAULT 1,
    window_start TIMESTAMP DEFAULT NOW(),
    UNIQUE(wallet_id, endpoint)
);

CREATE INDEX IF NOT EXISTS idx_ech_rate_wallet ON ech_rate_limits(wallet_id);
CREATE INDEX IF NOT EXISTS idx_ech_rate_window ON ech_rate_limits(window_start);

-- Referral tracking improvements
ALTER TABLE ech_referrals ADD COLUMN IF NOT EXISTS referred_active_since TIMESTAMP;
ALTER TABLE ech_referrals ADD COLUMN IF NOT EXISTS bonus_eligible_at TIMESTAMP;
ALTER TABLE ech_referrals ADD COLUMN IF NOT EXISTS bonus_denied_reason VARCHAR(100);

-- Audit log for suspicious activity
CREATE TABLE IF NOT EXISTS ech_audit_log (
    id SERIAL PRIMARY KEY,
    wallet_id INTEGER REFERENCES wallets(id),
    action VARCHAR(50) NOT NULL,
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    flagged BOOLEAN DEFAULT false,
    flag_reason VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ech_audit_wallet ON ech_audit_log(wallet_id);
CREATE INDEX IF NOT EXISTS idx_ech_audit_flagged ON ech_audit_log(flagged) WHERE flagged = true;
CREATE INDEX IF NOT EXISTS idx_ech_audit_action ON ech_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_ech_audit_created ON ech_audit_log(created_at DESC);

-- ═══════════════════════════════════════════════════════════════
-- SECURITY COMPLETE
-- ═══════════════════════════════════════════════════════════════
