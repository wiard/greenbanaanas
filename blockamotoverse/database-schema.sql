-- Blockamotoverse: Parcels & Territories

CREATE TABLE IF NOT EXISTS blockamotoverse_parcels (
  id SERIAL PRIMARY KEY,
  parcel_id VARCHAR(64) UNIQUE NOT NULL,
  txid VARCHAR(64) UNIQUE NOT NULL,
  
  -- Location
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  quadrant VARCHAR(2),
  size INTEGER,
  
  -- Ownership
  owner_address TEXT,
  value_satoshis BIGINT,
  value_btc DECIMAL(16, 8),
  
  -- Type
  type VARCHAR(20), -- residential, commercial, industrial, vacant
  
  -- Immutable metadata (from Bitcoin)
  block_height INTEGER,
  block_hash VARCHAR(64),
  block_time BIGINT,
  confirmations VARCHAR(20),
  
  -- Transaction details
  tx_inputs INTEGER,
  tx_outputs INTEGER,
  tx_fee BIGINT,
  tx_weight INTEGER,
  
  -- Extended properties (IPFS hashes)
  buildings_hash TEXT,
  customization_hash TEXT,
  metadata_hash VARCHAR(64),
  
  -- Timestamps
  discovered_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Status
  claimed BOOLEAN DEFAULT FALSE,
  claim_signature TEXT,
  
  -- Indexes
  CONSTRAINT unique_txid UNIQUE(txid)
);

CREATE INDEX IF NOT EXISTS idx_parcels_coordinates ON blockamotoverse_parcels(x, y);
CREATE INDEX IF NOT EXISTS idx_parcels_owner ON blockamotoverse_parcels(owner_address);
CREATE INDEX IF NOT EXISTS idx_parcels_block ON blockamotoverse_parcels(block_height);
CREATE INDEX IF NOT EXISTS idx_parcels_type ON blockamotoverse_parcels(type);

CREATE TABLE IF NOT EXISTS blockamotoverse_territories (
  id SERIAL PRIMARY KEY,
  territory_id VARCHAR(64) UNIQUE NOT NULL,
  block_hash VARCHAR(64) UNIQUE NOT NULL,
  block_height INTEGER NOT NULL,
  block_time BIGINT,
  
  -- Territory bounds
  min_x INTEGER,
  max_x INTEGER,
  min_y INTEGER,
  max_y INTEGER,
  
  -- Stats
  total_parcels INTEGER,
  total_value_btc DECIMAL(16, 8),
  residential_count INTEGER DEFAULT 0,
  commercial_count INTEGER DEFAULT 0,
  industrial_count INTEGER DEFAULT 0,
  vacant_count INTEGER DEFAULT 0,
  
  -- Timestamps
  discovered_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_block_hash UNIQUE(block_hash)
);

CREATE INDEX IF NOT EXISTS idx_territories_height ON blockamotoverse_territories(block_height DESC);

COMMENT ON TABLE blockamotoverse_parcels IS 'Virtual land parcels derived from Bitcoin transactions';
COMMENT ON TABLE blockamotoverse_territories IS 'Territory groupings by Bitcoin block';
