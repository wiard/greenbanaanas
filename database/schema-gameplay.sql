-- ═══════════════════════════════════════
-- GREENBANAANAS GAMEPLAY SYSTEM
-- ═══════════════════════════════════════

DROP TABLE IF EXISTS echo_actions CASCADE;
DROP TABLE IF EXISTS quest_participants CASCADE;
DROP TABLE IF EXISTS leaderboards CASCADE;
DROP TABLE IF EXISTS quests CASCADE;
DROP TABLE IF EXISTS echoes CASCADE;
DROP TABLE IF EXISTS item_definitions CASCADE;

-- ECHOES
CREATE TABLE echoes (
    id SERIAL PRIMARY KEY,
    token_id INTEGER UNIQUE NOT NULL,
    owner_address VARCHAR(42),
    name VARCHAR(100) NOT NULL,
    energy INTEGER DEFAULT 100 CHECK (energy >= 0 AND energy <= 100),
    reputation INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    attention_profile JSONB DEFAULT '{"racing":0.25,"exploration":0.25,"trading":0.25,"social":0.25}'::jsonb,
    current_zone VARCHAR(50) DEFAULT 'void_hub',
    current_activity VARCHAR(50) DEFAULT 'idle',
    inventory JSONB DEFAULT '[]'::jsonb,
    equipped_items JSONB DEFAULT '{}'::jsonb,
    last_action_at TIMESTAMP DEFAULT NOW(),
    last_energy_regen_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_echoes_zone ON echoes(current_zone);
CREATE INDEX idx_echoes_activity ON echoes(current_activity);
CREATE INDEX idx_echoes_owner ON echoes(owner_address);

-- QUESTS
CREATE TABLE quests (
    id SERIAL PRIMARY KEY,
    quest_id VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'medium',
    min_level INTEGER DEFAULT 1,
    min_reputation INTEGER DEFAULT 0,
    min_energy INTEGER DEFAULT 20,
    required_items JSONB DEFAULT '[]'::jsonb,
    required_zone VARCHAR(50),
    reward_ech INTEGER DEFAULT 0,
    reward_reputation INTEGER DEFAULT 0,
    reward_experience INTEGER DEFAULT 0,
    reward_items JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(20) DEFAULT 'active',
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    duration_seconds INTEGER,
    expires_at TIMESTAMP,
    generated_by_zone VARCHAR(50),
    generated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_quests_status ON quests(status);
CREATE INDEX idx_quests_type ON quests(type);

-- QUEST PARTICIPANTS
CREATE TABLE quest_participants (
    id SERIAL PRIMARY KEY,
    quest_id VARCHAR(100) REFERENCES quests(quest_id) ON DELETE CASCADE,
    echo_id INTEGER REFERENCES echoes(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'active',
    progress JSONB DEFAULT '{}'::jsonb,
    completion_time INTEGER,
    reward_claimed BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    UNIQUE(quest_id, echo_id)
);

-- ACTIONS LOG
CREATE TABLE echo_actions (
    id SERIAL PRIMARY KEY,
    echo_id INTEGER REFERENCES echoes(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL,
    action_data JSONB DEFAULT '{}'::jsonb,
    energy_cost INTEGER DEFAULT 0,
    reputation_change INTEGER DEFAULT 0,
    experience_gain INTEGER DEFAULT 0,
    zone VARCHAR(50),
    related_quest_id VARCHAR(100),
    related_echo_id INTEGER,
    success BOOLEAN DEFAULT TRUE,
    result_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_actions_echo ON echo_actions(echo_id);
CREATE INDEX idx_actions_created ON echo_actions(created_at DESC);

-- LEADERBOARDS
CREATE TABLE leaderboards (
    id SERIAL PRIMARY KEY,
    echo_id INTEGER REFERENCES echoes(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    score INTEGER DEFAULT 0,
    rank INTEGER,
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(echo_id, category)
);

CREATE INDEX idx_leaderboards_category ON leaderboards(category, score DESC);

-- ITEM DEFINITIONS
CREATE TABLE item_definitions (
    id SERIAL PRIMARY KEY,
    item_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    rarity VARCHAR(20) DEFAULT 'common',
    effects JSONB DEFAULT '{}'::jsonb,
    consumable BOOLEAN DEFAULT FALSE,
    tradeable BOOLEAN DEFAULT TRUE,
    stackable BOOLEAN DEFAULT TRUE,
    max_stack INTEGER DEFAULT 99,
    base_value_ech INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- SEED DATA
INSERT INTO echoes (token_id, owner_address, name, reputation, level) VALUES
(1, '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1', 'Echo Alpha', 100, 2),
(2, '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1', 'Echo Beta', 50, 1),
(3, '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1', 'Echo Gamma', 200, 3);

INSERT INTO quests (quest_id, title, description, type, difficulty, reward_ech, reward_reputation, reward_experience, generated_by_zone) VALUES
('quest_001', 'First Steps', 'Explore the Void Hub', 'exploration', 'easy', 100, 10, 50, 'void_hub'),
('quest_002', 'Speed Demon', 'Win a race', 'racing', 'medium', 500, 50, 100, 'automotoverse'),
('quest_003', 'Land Baron', 'Claim a parcel', 'trading', 'medium', 300, 30, 75, 'blockamotoverse');

INSERT INTO item_definitions (item_id, name, description, category, rarity, effects, base_value_ech) VALUES
('energy_potion', 'Energy Potion', 'Restores 20 energy', 'consumable', 'common', '{"energy":20}'::jsonb, 50),
('speed_boost', 'Speed Boost', '+10% racing speed', 'consumable', 'uncommon', '{"speed":10}'::jsonb, 100),
('lucky_charm', 'Lucky Charm', 'Increases success rate', 'equipment', 'rare', '{"luck":5}'::jsonb, 500);
