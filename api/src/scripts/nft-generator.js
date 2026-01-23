const pool = require('../db/connection');
const { carTemplates, characterTemplates } = require('../templates/nft-templates');

function generateAttentionMatrix(attributes) {
  // Convert attributes to attention weights
  const normalized = {};
  
  if (attributes.speed) {
    normalized.racing_aggression = attributes.speed / 100;
    normalized.risk_tolerance = attributes.acceleration / 100;
    normalized.strategic_thinking = attributes.handling / 100;
    normalized.endurance = attributes.durability / 100;
  } else {
    normalized.decision_speed = attributes.reaction_time / 100;
    normalized.risk_analysis = attributes.strategy / 100;
    normalized.skill_precision = attributes.skill / 100;
    normalized.mental_fortitude = attributes.courage / 100;
  }
  
  normalized.temperature = 0.8;
  normalized.top_p = 0.9;
  
  return normalized;
}

function calculateRarity(attributes) {
  const values = Object.values(attributes).filter(v => typeof v === 'number');
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  
  if (avg > 95) return 'legendary';
  if (avg > 90) return 'epic';
  if (avg > 85) return 'rare';
  return 'common';
}

async function generateNFT(templateKey, blockchain = 'solana') {
  const isCharacter = Object.keys(characterTemplates).includes(templateKey);
  const template = isCharacter 
    ? characterTemplates[templateKey] 
    : carTemplates[templateKey];
  
  const tokenId = `${template.type.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  
  const attentionMatrix = generateAttentionMatrix(template.attributes);
  const rarity = calculateRarity(template.attributes);
  
  try {
    const result = await pool.query(
      `INSERT INTO nfts 
        (token_id, type, name, blockchain, attributes, attention_matrix, superpower, visual_metadata, current_portal, rarity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        tokenId,
        template.type,
        template.name,
        blockchain,
        JSON.stringify(template.attributes),
        JSON.stringify(attentionMatrix),
        template.superpower,
        JSON.stringify(template.visual),
        'automotion',
        rarity
      ]
    );
    
    return result.rows[0];
  } catch (error) {
    console.error('Error generating NFT:', error);
    throw error;
  }
}

module.exports = { generateNFT, carTemplates, characterTemplates };
