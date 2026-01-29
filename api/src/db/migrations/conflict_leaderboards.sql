-- ═══════════════════════════════════════════════════════════════════════════════
-- CONFLICT LEADERBOARDS - Track top participants and faction stats
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- USER CONFLICT STATS - Aggregate stats per user
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS user_conflict_stats (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    wallet_id INTEGER,
    phone_number VARCHAR(50),

    -- Faction allegiance (based on majority of completions)
    primary_faction VARCHAR(20),  -- blob, arb

    -- Completion counts
    total_completions INTEGER DEFAULT 0,
    burner_completions INTEGER DEFAULT 0,
    common_completions INTEGER DEFAULT 0,

    -- Win/loss record (was on winning side)
    total_wins INTEGER DEFAULT 0,
    total_losses INTEGER DEFAULT 0,
    win_streak INTEGER DEFAULT 0,
    best_win_streak INTEGER DEFAULT 0,

    -- Participation
    conflicts_participated INTEGER DEFAULT 0,
    consecutive_weeks INTEGER DEFAULT 0,
    best_consecutive_weeks INTEGER DEFAULT 0,

    -- Points (for ranking)
    total_points INTEGER DEFAULT 0,
    weekly_points INTEGER DEFAULT 0,

    -- Timestamps
    first_completion_at TIMESTAMP,
    last_completion_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    -- Unique constraints
    UNIQUE(user_id),
    UNIQUE(wallet_id),
    UNIQUE(phone_number)
);

CREATE INDEX IF NOT EXISTS idx_ucs_faction ON user_conflict_stats(primary_faction);
CREATE INDEX IF NOT EXISTS idx_ucs_points ON user_conflict_stats(total_points DESC);
CREATE INDEX IF NOT EXISTS idx_ucs_wins ON user_conflict_stats(total_wins DESC);
CREATE INDEX IF NOT EXISTS idx_ucs_completions ON user_conflict_stats(total_completions DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- WEEKLY LEADERBOARD SNAPSHOTS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS weekly_leaderboard (
    id SERIAL PRIMARY KEY,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,

    -- User info
    user_id INTEGER,
    wallet_id INTEGER,
    phone_number VARCHAR(50),
    phone_type VARCHAR(20),

    -- Weekly stats
    completions INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    rank INTEGER,

    -- Rewards earned
    ech_earned INTEGER DEFAULT 0,
    bonus_earned INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(week_start, user_id),
    UNIQUE(week_start, wallet_id),
    UNIQUE(week_start, phone_number)
);

CREATE INDEX IF NOT EXISTS idx_wl_week ON weekly_leaderboard(week_start, week_end);
CREATE INDEX IF NOT EXISTS idx_wl_rank ON weekly_leaderboard(week_start, rank);
CREATE INDEX IF NOT EXISTS idx_wl_points ON weekly_leaderboard(week_start, points DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- FACTION STATS - Aggregate stats per faction
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS faction_stats (
    id SERIAL PRIMARY KEY,
    faction VARCHAR(20) NOT NULL UNIQUE,  -- blob, arb

    -- Member counts
    total_members INTEGER DEFAULT 0,
    active_members_week INTEGER DEFAULT 0,
    active_members_month INTEGER DEFAULT 0,

    -- Conflict stats
    total_wins INTEGER DEFAULT 0,
    total_losses INTEGER DEFAULT 0,
    total_draws INTEGER DEFAULT 0,
    current_win_streak INTEGER DEFAULT 0,
    best_win_streak INTEGER DEFAULT 0,

    -- Territory
    territories_controlled INTEGER DEFAULT 0,
    territories_ever_held INTEGER DEFAULT 0,

    -- Completions
    total_completions INTEGER DEFAULT 0,
    average_completions_per_conflict DECIMAL(10,2) DEFAULT 0,

    -- Timestamps
    last_win_at TIMESTAMP,
    last_updated TIMESTAMP DEFAULT NOW()
);

-- Initialize faction stats
INSERT INTO faction_stats (faction) VALUES ('blob'), ('arb')
ON CONFLICT (faction) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ACHIEVEMENT DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS conflict_achievements (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(10),

    -- Requirements
    requirement_type VARCHAR(50),  -- completions, wins, streak, participation
    requirement_value INTEGER,
    faction_specific VARCHAR(20),  -- blob, arb, or NULL for both

    -- Rewards
    ech_reward INTEGER DEFAULT 0,
    title_reward VARCHAR(100),

    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default achievements
INSERT INTO conflict_achievements (code, name, description, icon, requirement_type, requirement_value, ech_reward) VALUES
    ('first_blood', 'First Blood', 'Complete your first conflict scenario', '🩸', 'completions', 1, 10),
    ('veteran', 'Veteran', 'Complete 10 conflict scenarios', '⭐', 'completions', 10, 50),
    ('warrior', 'Warrior', 'Complete 50 conflict scenarios', '⚔️', 'completions', 50, 200),
    ('legend', 'Legend', 'Complete 100 conflict scenarios', '👑', 'completions', 100, 500),
    ('winner', 'Winner', 'Be on the winning side 5 times', '🏆', 'wins', 5, 25),
    ('champion', 'Champion', 'Be on the winning side 25 times', '🎖️', 'wins', 25, 150),
    ('streak_3', 'Hot Streak', 'Win 3 conflicts in a row', '🔥', 'streak', 3, 30),
    ('streak_5', 'On Fire', 'Win 5 conflicts in a row', '💥', 'streak', 5, 75),
    ('streak_10', 'Unstoppable', 'Win 10 conflicts in a row', '🌟', 'streak', 10, 200),
    ('dedicated', 'Dedicated', 'Participate 4 weeks in a row', '📅', 'participation', 4, 40),
    ('loyalist', 'Loyalist', 'Participate 12 weeks in a row', '🛡️', 'participation', 12, 150)
ON CONFLICT (code) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- USER ACHIEVEMENTS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    wallet_id INTEGER,
    phone_number VARCHAR(50),
    achievement_id INTEGER REFERENCES conflict_achievements(id),

    earned_at TIMESTAMP DEFAULT NOW(),
    conflict_id INTEGER REFERENCES conflicts(id),

    UNIQUE(user_id, achievement_id),
    UNIQUE(wallet_id, achievement_id),
    UNIQUE(phone_number, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_ua_user ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_ua_achievement ON user_achievements(achievement_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- POINT VALUES CONFIGURATION
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS conflict_point_values (
    key VARCHAR(50) PRIMARY KEY,
    points INTEGER NOT NULL,
    description TEXT
);

INSERT INTO conflict_point_values (key, points, description) VALUES
    ('completion', 10, 'Points for completing a scenario'),
    ('win_bonus', 15, 'Bonus points for being on winning side'),
    ('dominant_win_bonus', 25, 'Bonus for winning with >65% margin'),
    ('underdog_win_bonus', 30, 'Bonus for winning as underdog'),
    ('streak_bonus', 5, 'Bonus per win in current streak'),
    ('territory_win_bonus', 20, 'Bonus for winning territory conflict'),
    ('era_change_bonus', 50, 'Bonus for triggering era change')
ON CONFLICT (key) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- MIGRATION COMPLETE
-- ═══════════════════════════════════════════════════════════════════════════════
