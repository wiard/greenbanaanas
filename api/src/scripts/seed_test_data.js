const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const pool = require('../db/connection');

async function seedTestData() {
  try {
    console.log('🌱 Seeding test data...');
    
    // 1. Create test NFTs with different personalities
    const nfts = [
      {
        token_id: 'NFT-001',
        type: 'character',
        name: 'Void Walker',
        attributes: { class: 'stealth', power: 85 },
        attention_matrix: {
          temperature: 0.9,
          top_p: 0.95,
          personality: 'enigmatic',
          weights: { combat: 0.7, stealth: 0.9, puzzle: 0.5 }
        }
      },
      {
        token_id: 'NFT-002',
        type: 'car',
        name: 'Neon Racer',
        attributes: { speed: 95, handling: 80 },
        attention_matrix: {
          temperature: 0.8,
          top_p: 0.9,
          personality: 'aggressive',
          weights: { combat: 0.9, speed: 0.95, exploration: 0.6 }
        }
      },
      {
        token_id: 'NFT-003',
        type: 'character',
        name: 'Data Archaeologist',
        attributes: { intelligence: 92, wisdom: 88 },
        attention_matrix: {
          temperature: 0.6,
          top_p: 0.85,
          personality: 'curious',
          weights: { puzzle: 0.95, exploration: 0.9, social: 0.7 }
        }
      }
    ];
    
    for (const nft of nfts) {
      await pool.query(
        'INSERT INTO nfts (token_id, type, name, attributes, attention_matrix) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (token_id) DO NOTHING',
        [
          nft.token_id,
          nft.type,
          nft.name,
          JSON.stringify(nft.attributes),
          JSON.stringify(nft.attention_matrix)
        ]
      );
      console.log('✓ Created NFT: ' + nft.name);
    }
    
    // 2. Create burner phone mappings (RPO style)
    const phoneMappings = [
      { number: '555-VOID-1337', type: 'combat', portal: 'void', difficulty: { min: 5, max: 8 } },
      { number: '555-VOID-2048', type: 'puzzle', portal: 'void', difficulty: { min: 6, max: 10 } },
      { number: '555-VOID-3141', type: 'exploration', portal: 'void', difficulty: { min: 3, max: 7 } },
      { number: '555-VOID-4242', type: 'social', portal: 'automotoverse', difficulty: { min: 4, max: 6 } }
    ];
    
    for (const mapping of phoneMappings) {
      await pool.query(
        'INSERT INTO phone_scenario_mappings (phone_number, scenario_type, portal, difficulty_range) VALUES ($1, $2, $3, $4) ON CONFLICT (phone_number) DO NOTHING',
        [
          mapping.number,
          mapping.type,
          mapping.portal,
          JSON.stringify(mapping.difficulty)
        ]
      );
      console.log('✓ Created phone mapping: ' + mapping.number + ' -> ' + mapping.type);
    }
    
    console.log('✅ Test data seeded successfully!');
    console.log('\n📞 Available burner phones:');
    phoneMappings.forEach(p => {
      console.log('   ' + p.number + ' - ' + p.type.toUpperCase() + ' scenario');
    });
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await pool.end();
  }
}

seedTestData();
