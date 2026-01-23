-- NFTs Table
CREATE TABLE IF NOT EXISTS nfts (
  id SERIAL PRIMARY KEY,
  token_id VARCHAR(100) UNIQUE NOT NULL,
  type VARCHAR(20) NOT NULL, -- 'car' or 'character'
  name VARCHAR(100) NOT NULL,
  blockchain VARCHAR(20) DEFAULT 'solana',
  mint_address VARCHAR(100),

  attributes JSONB DEFAULT '{}'::jsonb,

  attention_matrix JSONB DEFAULT '{
    "temperature": 0.7,
    "top_p": 0.9,
    "weights": {},
    "personality": ""
  }'::jsonb
);
