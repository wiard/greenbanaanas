-- ═══════════════════════════════════════════════════════════════════════════════
-- CONFLICT SYSTEM - Burner Phone vs Common Phone: The War for Reality
-- Weekly faction conflicts where completions = votes
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. TERRITORIES - Zone control system (created first, no FK to conflicts yet)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS territories (
    id SERIAL PRIMARY KEY,
    zone_name VARCHAR(100) NOT NULL UNIQUE,
    zone_number INTEGER,
    display_name VARCHAR(100),
    description TEXT,

    -- Control status
    controlled_by VARCHAR(20) DEFAULT 'neutral',  -- blob, arb, neutral, contested
    control_strength INTEGER DEFAULT 100,         -- 0-100, how firmly controlled
    contested BOOLEAN DEFAULT false,

    -- Bonuses when controlled
    blob_bonus JSONB DEFAULT '{"discount_percent": 20}'::jsonb,
    arb_bonus JSONB DEFAULT '{"ech_bonus_percent": 20}'::jsonb,

    -- History
    times_changed_hands INTEGER DEFAULT 0,
    last_changed TIMESTAMP,
    last_conflict_id INTEGER,  -- FK added later to avoid circular dependency

    created_at TIMESTAMP DEFAULT NOW()
);

-- Initialize default territories
INSERT INTO territories (zone_name, zone_number, display_name, controlled_by, description) VALUES
    ('the_park', 1, 'The Park', 'blob', 'Betting & predictions hub. Blobs see insider hints.'),
    ('the_bank', 2, 'The Bank', 'contested', 'DeFi & trading zone. Control = fee advantages.'),
    ('the_mint', 3, 'The Mint', 'arb', 'NFT creation zone. Control = minting discounts.'),
    ('the_gazette', 4, 'The Gazette', 'neutral', 'News headquarters. Cannot be captured.'),
    ('the_void_hub', 5, 'Void Hub', 'neutral', 'Vote counting center. Cannot be captured.'),
    ('the_world', 6, 'The World', 'contested', 'Reality Engine control. Ultimate prize.')
ON CONFLICT (zone_name) DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_territories_control ON territories(controlled_by);
CREATE INDEX IF NOT EXISTS idx_territories_contested ON territories(contested) WHERE contested = true;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. CONFLICTS TABLE - Weekly faction battles
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS conflicts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',  -- pending, active, voting_closed, resolved

    -- Burner Phone side (Blobs)
    burner_scenario_title VARCHAR(255),
    burner_scenario_desc TEXT,
    burner_objective VARCHAR(255),
    burner_reward TEXT,

    -- Common Phone side (Arbs)
    common_scenario_title VARCHAR(255),
    common_scenario_desc TEXT,
    common_objective VARCHAR(255),
    common_reward TEXT,

    -- Territory at stake (optional)
    territory_stake INTEGER REFERENCES territories(id),

    -- Results (populated after conflict ends)
    burner_completions INTEGER DEFAULT 0,
    common_completions INTEGER DEFAULT 0,
    burner_weighted_votes DECIMAL(10,2) DEFAULT 0,
    common_weighted_votes DECIMAL(10,2) DEFAULT 0,
    winner VARCHAR(20),           -- blob, arb, draw
    win_margin DECIMAL(5,4),      -- 0.0000 to 1.0000

    -- Consequences
    tension_change INTEGER,
    gazette_headline TEXT,
    gazette_article TEXT,
    reality_changes JSONB DEFAULT '{}'::jsonb,

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    resolved_at TIMESTAMP
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_conflicts_status ON conflicts(status);
CREATE INDEX IF NOT EXISTS idx_conflicts_week ON conflicts(week_start, week_end);
CREATE INDEX IF NOT EXISTS idx_conflicts_active ON conflicts(status) WHERE status = 'active';

-- Now add FK from territories to conflicts
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'territories_last_conflict_id_fkey'
    ) THEN
        ALTER TABLE territories
        ADD CONSTRAINT territories_last_conflict_id_fkey
        FOREIGN KEY (last_conflict_id) REFERENCES conflicts(id);
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. CONFLICT COMPLETIONS - Track individual scenario completions (votes)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS conflict_completions (
    id SERIAL PRIMARY KEY,
    conflict_id INTEGER NOT NULL REFERENCES conflicts(id) ON DELETE CASCADE,
    user_id INTEGER,
    wallet_id INTEGER,
    phone_number VARCHAR(50),
    phone_type VARCHAR(20) NOT NULL,  -- burner, common

    -- Completion details
    scenario_completed BOOLEAN DEFAULT true,
    completion_quality DECIMAL(3,2) DEFAULT 1.00,  -- 0.00 to 1.00 (for weighted voting)

    -- Timestamps
    completed_at TIMESTAMP DEFAULT NOW()
);

-- Unique constraints for preventing double voting (handle separately to avoid errors)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'conflict_completions_conflict_id_user_id_key') THEN
        ALTER TABLE conflict_completions ADD CONSTRAINT conflict_completions_conflict_id_user_id_key UNIQUE (conflict_id, user_id);
    END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'conflict_completions_conflict_id_wallet_id_key') THEN
        ALTER TABLE conflict_completions ADD CONSTRAINT conflict_completions_conflict_id_wallet_id_key UNIQUE (conflict_id, wallet_id);
    END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'conflict_completions_conflict_id_phone_number_key') THEN
        ALTER TABLE conflict_completions ADD CONSTRAINT conflict_completions_conflict_id_phone_number_key UNIQUE (conflict_id, phone_number);
    END IF;
EXCEPTION WHEN others THEN NULL;
END $$;

-- Indexes for vote counting
CREATE INDEX IF NOT EXISTS idx_completions_conflict ON conflict_completions(conflict_id);
CREATE INDEX IF NOT EXISTS idx_completions_phone_type ON conflict_completions(conflict_id, phone_type);
CREATE INDEX IF NOT EXISTS idx_completions_user ON conflict_completions(user_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. WORLD STATE - Add conflict columns to existing table
-- ═══════════════════════════════════════════════════════════════════════════════

-- Add columns if they don't exist (handles existing world_state table)
DO $$
BEGIN
    -- Tension level
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'tension_level') THEN
        ALTER TABLE world_state ADD COLUMN tension_level INTEGER DEFAULT 50;
    END IF;

    -- Territory counts
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'blob_territory_count') THEN
        ALTER TABLE world_state ADD COLUMN blob_territory_count INTEGER DEFAULT 3;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'arb_territory_count') THEN
        ALTER TABLE world_state ADD COLUMN arb_territory_count INTEGER DEFAULT 3;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'contested_territory_count') THEN
        ALTER TABLE world_state ADD COLUMN contested_territory_count INTEGER DEFAULT 0;
    END IF;

    -- Historical stats
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'total_conflicts_resolved') THEN
        ALTER TABLE world_state ADD COLUMN total_conflicts_resolved INTEGER DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'blob_wins') THEN
        ALTER TABLE world_state ADD COLUMN blob_wins INTEGER DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'arb_wins') THEN
        ALTER TABLE world_state ADD COLUMN arb_wins INTEGER DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'draws') THEN
        ALTER TABLE world_state ADD COLUMN draws INTEGER DEFAULT 0;
    END IF;

    -- Current era
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'current_era') THEN
        ALTER TABLE world_state ADD COLUMN current_era VARCHAR(50) DEFAULT 'The Balance';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'era_started_at') THEN
        ALTER TABLE world_state ADD COLUMN era_started_at TIMESTAMP DEFAULT NOW();
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'world_state' AND column_name = 'last_updated') THEN
        ALTER TABLE world_state ADD COLUMN last_updated TIMESTAMP DEFAULT NOW();
    END IF;
END $$;

-- Set default tension if null
UPDATE world_state SET tension_level = 50 WHERE tension_level IS NULL;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. TENSION HISTORY - Track tension changes over time
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS tension_history (
    id SERIAL PRIMARY KEY,
    tension_before INTEGER,
    tension_after INTEGER,
    change_amount INTEGER,
    change_reason VARCHAR(255),
    conflict_id INTEGER REFERENCES conflicts(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tension_history_time ON tension_history(created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. VOTING WEIGHTS CONFIGURATION
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS voting_config (
    key VARCHAR(50) PRIMARY KEY,
    value DECIMAL(5,2) NOT NULL,
    description TEXT
);

-- Insert default weights
INSERT INTO voting_config (key, value, description) VALUES
    ('burner_weight', 1.50, 'Burner Phone vote multiplier (information advantage)'),
    ('common_weight', 1.00, 'Common Phone vote multiplier (standard)'),
    ('quality_bonus_max', 0.25, 'Maximum bonus for high-quality completions'),
    ('streak_bonus_per_week', 0.05, 'Bonus per consecutive week of participation'),
    ('streak_bonus_cap', 0.25, 'Maximum streak bonus')
ON CONFLICT (key) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. HELPER FUNCTIONS
-- ═══════════════════════════════════════════════════════════════════════════════

-- Function to calculate weighted votes for a conflict
CREATE OR REPLACE FUNCTION calculate_conflict_votes(p_conflict_id INTEGER)
RETURNS TABLE(
    burner_raw INTEGER,
    common_raw INTEGER,
    burner_weighted DECIMAL,
    common_weighted DECIMAL,
    winner VARCHAR,
    margin DECIMAL
) AS $$
DECLARE
    v_burner_weight DECIMAL;
    v_common_weight DECIMAL;
    v_burner_raw INTEGER;
    v_common_raw INTEGER;
    v_burner_weighted DECIMAL;
    v_common_weighted DECIMAL;
    v_total_weighted DECIMAL;
    v_winner VARCHAR;
    v_margin DECIMAL;
BEGIN
    -- Get voting weights
    SELECT value INTO v_burner_weight FROM voting_config WHERE key = 'burner_weight';
    SELECT value INTO v_common_weight FROM voting_config WHERE key = 'common_weight';

    -- Count raw completions
    SELECT COUNT(*) INTO v_burner_raw
    FROM conflict_completions
    WHERE conflict_id = p_conflict_id AND phone_type = 'burner';

    SELECT COUNT(*) INTO v_common_raw
    FROM conflict_completions
    WHERE conflict_id = p_conflict_id AND phone_type = 'common';

    -- Calculate weighted votes
    v_burner_weighted := v_burner_raw * v_burner_weight;
    v_common_weighted := v_common_raw * v_common_weight;
    v_total_weighted := v_burner_weighted + v_common_weighted;

    -- Determine winner
    IF v_total_weighted = 0 THEN
        v_winner := 'draw';
        v_margin := 0;
    ELSIF v_burner_weighted > v_common_weighted THEN
        v_winner := 'blob';
        v_margin := v_burner_weighted / v_total_weighted;
    ELSIF v_common_weighted > v_burner_weighted THEN
        v_winner := 'arb';
        v_margin := v_common_weighted / v_total_weighted;
    ELSE
        v_winner := 'draw';
        v_margin := 0.5;
    END IF;

    RETURN QUERY SELECT v_burner_raw, v_common_raw, v_burner_weighted, v_common_weighted, v_winner, v_margin;
END;
$$ LANGUAGE plpgsql;

-- Function to update tension based on conflict result
CREATE OR REPLACE FUNCTION apply_tension_change(
    p_winner VARCHAR,
    p_margin DECIMAL,
    p_conflict_id INTEGER DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
    v_current_tension INTEGER;
    v_change INTEGER;
    v_new_tension INTEGER;
BEGIN
    -- Get current tension
    SELECT tension_level INTO v_current_tension FROM world_state WHERE id = 1;

    -- Calculate change: Blob wins decrease tension, Arb wins increase it
    IF p_winner = 'blob' THEN
        v_change := -ROUND(10 * p_margin);
    ELSIF p_winner = 'arb' THEN
        v_change := ROUND(10 * p_margin);
    ELSE
        v_change := 0;
    END IF;

    -- Apply with bounds
    v_new_tension := GREATEST(0, LEAST(100, v_current_tension + v_change));

    -- Update world state
    UPDATE world_state
    SET tension_level = v_new_tension, last_updated = NOW()
    WHERE id = 1;

    -- Log history
    INSERT INTO tension_history (tension_before, tension_after, change_amount, change_reason, conflict_id)
    VALUES (v_current_tension, v_new_tension, v_change,
            CASE WHEN p_winner = 'blob' THEN 'Blob victory'
                 WHEN p_winner = 'arb' THEN 'Arb victory'
                 ELSE 'Draw' END,
            p_conflict_id);

    RETURN v_new_tension;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════════
-- MIGRATION COMPLETE
-- ═══════════════════════════════════════════════════════════════════════════════
