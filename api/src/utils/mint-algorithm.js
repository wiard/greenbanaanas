const MINT_CONFIG = {
  blob: {
    base_price: 100,
    initial_power: 1.0,
    category_bonus: 0,
    era_bonus: 0,
    rarity_at_mint: 'COMMON',
    max_supply: 10000,
  },
  arb: {
    base_price: 100,
    initial_power: 1.0,
    domain_bonus: 0,
    max_supply: 1200,
  },
  block: {
    base_price: 100,
    initial_value: 1.0,
    position_bonus: 0,
    max_supply: 10000,
  }
};

function getMintPrice(entityType) {
  const config = MINT_CONFIG[entityType];
  if (!config) throw new Error(`Unknown entity type: ${entityType}`);
  return config.base_price;
}

function calculateCurrentValue(entity) {
  const base = MINT_CONFIG[entity.type]?.base_price || 100;
  const factors = {
    scene_participation: (entity.scenes_count || 0) * 0.5,
    wins: (entity.wins || 0) * 2,
    likes: (entity.likes || 0) * 0.1,
    mentions: (entity.mentions || 0) * 0.2,
    ownership_transfers: (entity.times_sold || 0) * 5,
    days_held: Math.min((entity.days_held || 0) * 0.1, 50),
    combinations: (entity.combinations || 0) * 1,
  };
  const totalBonus = Object.values(factors).reduce((a, b) => a + b, 0);
  return Math.round(base + totalBonus);
}

function calculateRarity(entity) {
  const value = calculateCurrentValue(entity);
  const base = MINT_CONFIG[entity.type]?.base_price || 100;
  const multiplier = value / base;
  if (multiplier >= 10) return 'LEGENDARY';
  if (multiplier >= 5) return 'EPIC';
  if (multiplier >= 2.5) return 'RARE';
  if (multiplier >= 1.5) return 'UNCOMMON';
  return 'COMMON';
}

function validateMintFairness(entityType, entityId, position) {
  const config = MINT_CONFIG[entityType];
  return {
    price: config.base_price,
    power: config.initial_power || 1.0,
    rarity: 'COMMON',
    category_bonus: 0,
    position_bonus: 0,
    era_bonus: 0,
    fairness_hash: Buffer.from(`${entityType}-${entityId}-${config.base_price}-EQUAL`).toString('base64').slice(0, 16),
    validated_at: new Date().toISOString(),
  };
}

function calculateResalePrice(entity, marketDemand = 1.0) {
  const currentValue = calculateCurrentValue(entity);
  const marketModifier = Math.max(0.5, Math.min(2.0, marketDemand));
  const grossPrice = Math.round(currentValue * marketModifier);
  const fee = Math.round(grossPrice * 0.10);
  const sellerReceives = grossPrice - fee;
  return {
    list_price: grossPrice,
    seller_receives: sellerReceives,
    treasury_fee: fee,
    current_value: currentValue,
    market_modifier: marketModifier,
  };
}

module.exports = {
  MINT_CONFIG,
  getMintPrice,
  calculateCurrentValue,
  calculateRarity,
  validateMintFairness,
  calculateResalePrice,
};
