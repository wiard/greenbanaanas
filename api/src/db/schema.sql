-- Phones table
CREATE TABLE IF NOT EXISTS phones (
  number VARCHAR(20) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT NOW(),
  burned BOOLEAN DEFAULT false,
  scenarios_received INTEGER DEFAULT 0
);

-- Scenarios table
CREATE TABLE IF NOT EXISTS scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  caller VARCHAR(50) NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  payment INTEGER NOT NULL,
  risk INTEGER CHECK (risk IN (1, 2, 3)),
  chain VARCHAR(20),
  required_persona VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  active BOOLEAN DEFAULT true
);

-- Scenario deliveries (inbox)
CREATE TABLE IF NOT EXISTS scenario_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  phone_number VARCHAR(20) REFERENCES phones(number) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending',
  delivered_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- AI suggestions (optional, for rich data)
CREATE TABLE IF NOT EXISTS ai_suggestions (
  scenario_id UUID PRIMARY KEY REFERENCES scenarios(id) ON DELETE CASCADE,
  action VARCHAR(20),
  reasoning TEXT,
  confidence DECIMAL(3,2)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_phones_burned ON phones(burned);
CREATE INDEX IF NOT EXISTS idx_scenarios_active ON scenarios(active);
CREATE INDEX IF NOT EXISTS idx_deliveries_phone ON scenario_deliveries(phone_number);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON scenario_deliveries(status);
