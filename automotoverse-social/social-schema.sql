-- Automotoverse Social Layer
-- Deep customization, status, competition

-- ============================================
-- DRIVERS (Superhero Avatars)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_drivers (
  id SERIAL PRIMARY KEY,
  driver_id VARCHAR(64) UNIQUE NOT NULL,
  
  -- Identity
  name VARCHAR(100) NOT NULL,
  style VARCHAR(50), -- superhero, cyberpunk, classic, futuristic
  
  -- NFT Link (from existing NFT table)
  nft_id INTEGER REFERENCES nfts(id),
  
  -- Status Dimensions
  reputation INTEGER DEFAULT 0,
  rank INTEGER,
  
  -- Status Breakdown
  best_car_rank INTEGER,
  best_tech_score INTEGER DEFAULT 0,
  best_time_rank INTEGER,
  best_place_value DECIMAL(16, 8) DEFAULT 0, -- From Blockamotoverse parcels
  best_style_points INTEGER DEFAULT 0,
  best_motor_tier INTEGER DEFAULT 1,
  
  -- Social Proof
  followers INTEGER DEFAULT 0,
  challenges_issued INTEGER DEFAULT 0,
  challenges_won INTEGER DEFAULT 0,
  challenges_lost INTEGER DEFAULT 0,
  
  -- Owned Assets
  total_cars INTEGER DEFAULT 0,
  total_parcels INTEGER DEFAULT 0, -- From Blockamotoverse
  total_tech_mods INTEGER DEFAULT 0,
  
  -- Visual Customization (IPFS)
  costume_hash TEXT,
  signature_move TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_active TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drivers_reputation ON automotoverse_drivers(reputation DESC);
CREATE INDEX IF NOT EXISTS idx_drivers_rank ON automotoverse_drivers(rank);
CREATE INDEX IF NOT EXISTS idx_drivers_nft ON automotoverse_drivers(nft_id);

-- ============================================
-- CAR MODS (Infinite Customization)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_mods (
  id SERIAL PRIMARY KEY,
  mod_id VARCHAR(64) UNIQUE NOT NULL,
  
  -- Basic Info
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL, -- engine, body, performance, cosmetic
  category VARCHAR(50), -- supercharger, turbo, paint, aero, etc
  
  -- Rarity & Value
  rarity VARCHAR(20), -- common, rare, epic, legendary
  tier INTEGER DEFAULT 1,
  
  -- Effects
  stat_effects JSONB, -- {"speed": +5, "handling": +2}
  visual_effects JSONB, -- {"glow": true, "trail_color": "#FF0000"}
  
  -- NFT Properties
  nft_token_id VARCHAR(64),
  blockchain VARCHAR(20) DEFAULT 'solana',
  
  -- Ownership
  owner_driver_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  installed_on_car_id VARCHAR(64),
  
  -- Metadata
  metadata_hash TEXT,
  image_hash TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  acquired_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mods_type ON automotoverse_mods(type);
CREATE INDEX IF NOT EXISTS idx_mods_owner ON automotoverse_mods(owner_driver_id);
CREATE INDEX IF NOT EXISTS idx_mods_rarity ON automotoverse_mods(rarity);

-- ============================================
-- CAR LOADOUTS (Installed Mods)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_car_loadouts (
  id SERIAL PRIMARY KEY,
  car_token_id VARCHAR(64) NOT NULL,
  driver_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  
  -- Installed Mods
  engine_mod_id INTEGER REFERENCES automotoverse_mods(id),
  body_mod_id INTEGER REFERENCES automotoverse_mods(id),
  performance_mod_1 INTEGER REFERENCES automotoverse_mods(id),
  performance_mod_2 INTEGER REFERENCES automotoverse_mods(id),
  cosmetic_mod_1 INTEGER REFERENCES automotoverse_mods(id),
  cosmetic_mod_2 INTEGER REFERENCES automotoverse_mods(id),
  
  -- Computed Stats (from base + mods)
  total_speed INTEGER,
  total_handling INTEGER,
  total_acceleration INTEGER,
  total_durability INTEGER,
  
  -- Visual Hash (rendered combination)
  visual_hash TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(car_token_id)
);

-- ============================================
-- CHALLENGES (Competition System)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_challenges (
  id SERIAL PRIMARY KEY,
  challenge_id VARCHAR(64) UNIQUE NOT NULL,
  
  -- Participants
  challenger_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  challenged_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  
  -- Stakes
  stake_type VARCHAR(50), -- reputation, car, mod, parcel
  stake_item_id VARCHAR(64),
  stake_amount INTEGER,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, completed, rejected
  
  -- Results
  winner_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  race_data JSONB, -- Complete race results
  
  -- Timestamps
  issued_at TIMESTAMP DEFAULT NOW(),
  accepted_at TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_challenges_challenger ON automotoverse_challenges(challenger_id);
CREATE INDEX IF NOT EXISTS idx_challenges_challenged ON automotoverse_challenges(challenged_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON automotoverse_challenges(status);

-- ============================================
-- RIVALRIES (Social Dynamics)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_rivalries (
  id SERIAL PRIMARY KEY,
  
  driver_1_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  driver_2_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  
  -- Rivalry Stats
  rivalry_level INTEGER DEFAULT 1, -- 1-10
  total_encounters INTEGER DEFAULT 0,
  driver_1_wins INTEGER DEFAULT 0,
  driver_2_wins INTEGER DEFAULT 0,
  
  -- Status
  rivalry_type VARCHAR(50), -- nemesis, friendly, legendary
  
  -- Timestamps
  started_at TIMESTAMP DEFAULT NOW(),
  last_encounter TIMESTAMP,
  
  UNIQUE(driver_1_id, driver_2_id)
);

-- ============================================
-- LEADERBOARDS (Rankings)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_leaderboards (
  id SERIAL PRIMARY KEY,
  
  leaderboard_type VARCHAR(50) NOT NULL, -- overall, speed, tech, style, wealth
  driver_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  
  rank INTEGER NOT NULL,
  score INTEGER NOT NULL,
  
  -- Snapshot
  snapshot_date DATE DEFAULT CURRENT_DATE,
  
  UNIQUE(leaderboard_type, driver_id, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_type_rank ON automotoverse_leaderboards(leaderboard_type, rank);

-- ============================================
-- CROSS-WORLD LINKS (Blockamotoverse Integration)
-- ============================================

CREATE TABLE IF NOT EXISTS automotoverse_parcel_bonuses (
  id SERIAL PRIMARY KEY,
  
  driver_id VARCHAR(64) REFERENCES automotoverse_drivers(driver_id),
  parcel_id VARCHAR(64) REFERENCES blockamotoverse_parcels(parcel_id),
  
  -- Bonuses from parcel ownership
  bonus_type VARCHAR(50), -- garage, workshop, track, billboard
  bonus_effect JSONB, -- {"upgrade_speed": 1.5, "storage": +2}
  
  -- Status
  active BOOLEAN DEFAULT true,
  
  -- Timestamps
  claimed_at TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE automotoverse_drivers IS 'Driver profiles with superhero customization and status';
COMMENT ON TABLE automotoverse_mods IS 'Car modification NFTs - infinite customization';
COMMENT ON TABLE automotoverse_challenges IS 'Competition system - challenges and stakes';
COMMENT ON TABLE automotoverse_rivalries IS 'Social dynamics - nemesis relationships';
COMMENT ON TABLE automotoverse_parcel_bonuses IS 'Cross-world integration with Blockamotoverse';
