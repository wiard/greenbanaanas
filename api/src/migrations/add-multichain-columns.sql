-- Add multi-chain support to NFTs table

ALTER TABLE nfts 
ADD COLUMN IF NOT EXISTS blockchain_multi JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS complexity VARCHAR(20),
ADD COLUMN IF NOT EXISTS generation VARCHAR(20) DEFAULT 'genesis',
ADD COLUMN IF NOT EXISTS metadata_uri TEXT,
ADD COLUMN IF NOT EXISTS sui_object_hash VARCHAR(64),
ADD COLUMN IF NOT EXISTS solana_proof_hash VARCHAR(64),
ADD COLUMN IF NOT EXISTS bitcoin_genesis_hash VARCHAR(64);

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_nfts_generation ON nfts(generation);
CREATE INDEX IF NOT EXISTS idx_nfts_complexity ON nfts(complexity);
CREATE INDEX IF NOT EXISTS idx_nfts_sui_object ON nfts(sui_object_hash);

-- Update existing rows
UPDATE nfts 
SET blockchain_multi = '{"solana": true}'::jsonb,
    complexity = 'simple',
    generation = 'legacy'
WHERE blockchain_multi IS NULL;

COMMENT ON COLUMN nfts.blockchain_multi IS 'Multi-chain deployment status';
COMMENT ON COLUMN nfts.complexity IS 'Neural complexity: simple, balanced, complex, chaotic';
COMMENT ON COLUMN nfts.generation IS 'NFT generation: genesis, evolved, merged, autonomous';
COMMENT ON COLUMN nfts.sui_object_hash IS 'Hash of living object on Sui blockchain';
COMMENT ON COLUMN nfts.solana_proof_hash IS 'Hash of ownership proof on Solana';
COMMENT ON COLUMN nfts.bitcoin_genesis_hash IS 'Hash of genesis inscription on Bitcoin (genesis only)';
