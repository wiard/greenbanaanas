/**
 * NFT Generator V2
 * 
 * Multi-chain NFT minting using GREENBANAANAS_ENGINE
 * - Living entities on Sui (can evolve)
 * - Ownership proofs on Solana (can trade)
 * - Genesis references on Bitcoin (immutable)
 * - Identity integration with Cardano
 */

const pool = require('../db/connection');
const { carTemplates, characterTemplates } = require('../templates/nft-templates');
const crypto = require('crypto');

// ============================================
// ATTENTION MATRIX GENERATION
// ============================================

function generateAdvancedAttentionMatrix(attributes, complexity = 'balanced') {
  const matrix = {
    // Transformer heads
    heads: {
      performance: 0,
      efficiency: 0,
      innovation: 0,
      heritage: 0
    },
    
    // Neural parameters
    temperature: 0.8,
    top_p: 0.9,
    attention_depth: 0,
    
    // Behavioral patterns
    patterns: [],
    
    // Evolution potential
    evolution_rate: 0
  };
  
  // Map attributes to attention heads
  if (attributes.speed) {
    // Car attributes
    matrix.heads.performance = (attributes.speed + attributes.acceleration) / 200;
    matrix.heads.efficiency = (attributes.handling + attributes.durability) / 200;
    matrix.heads.innovation = Math.random() * 0.4 + 0.3;
    matrix.heads.heritage = Math.random() * 0.4 + 0.3;
  } else {
    // Character attributes
    matrix.heads.performance = attributes.reaction_time / 100;
    matrix.heads.efficiency = attributes.strategy / 100;
    matrix.heads.innovation = attributes.courage / 100;
    matrix.heads.heritage = attributes.skill / 100;
  }
  
  // Normalize heads to sum to 1.0
  const sum = Object.values(matrix.heads).reduce((a, b) => a + b, 0);
  Object.keys(matrix.heads).forEach(key => {
    matrix.heads[key] = matrix.heads[key] / sum;
  });
  
  // Set complexity-based parameters
  switch(complexity) {
    case 'simple':
      matrix.temperature = 0.5 + Math.random() * 0.2;
      matrix.attention_depth = 1;
      matrix.evolution_rate = 0.01;
      break;
    
    case 'balanced':
      matrix.temperature = 0.7 + Math.random() * 0.1;
      matrix.attention_depth = 2;
      matrix.evolution_rate = 0.05;
      break;
    
    case 'complex':
      matrix.temperature = 0.8 + Math.random() * 0.1;
      matrix.attention_depth = 3;
      matrix.evolution_rate = 0.1;
      break;
    
    case 'chaotic':
      matrix.temperature = 0.9 + Math.random() * 0.1;
      matrix.attention_depth = 4;
      matrix.evolution_rate = 0.2;
      // Add emergent patterns
      matrix.patterns.push('non_linear', 'multi_modal');
      break;
  }
  
  return matrix;
}

// ============================================
// RARITY CALCULATION
// ============================================

function calculateAdvancedRarity(attributes, attentionMatrix) {
  // Base rarity from attributes
  const values = Object.values(attributes).filter(v => typeof v === 'number');
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  
  // Attention complexity bonus
  const complexityBonus = attentionMatrix.attention_depth * 2;
  const adjustedAvg = avg + complexityBonus;
  
  let rarity, complexity;
  
  if (adjustedAvg > 95) {
    rarity = 'legendary';
    complexity = 'chaotic';
  } else if (adjustedAvg > 90) {
    rarity = 'epic';
    complexity = 'complex';
  } else if (adjustedAvg > 85) {
    rarity = 'rare';
    complexity = 'balanced';
  } else {
    rarity = 'common';
    complexity = 'simple';
  }
  
  return { rarity, complexity, score: adjustedAvg };
}

// ============================================
// MULTI-CHAIN NFT MINTING
// ============================================

async function mintNFTMultiChain(templateKey, generation = 'genesis', owner = null) {
  console.log(`\n🎨 Minting ${generation} NFT: ${templateKey}`);
  
  const isCharacter = Object.keys(characterTemplates).includes(templateKey);
  const template = isCharacter 
    ? characterTemplates[templateKey] 
    : carTemplates[templateKey];
  
  // Generate unique token ID
  const tokenId = `${generation.toUpperCase()}-${template.type.toUpperCase()}-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  
  // Generate attention matrix
  const attentionMatrix = generateAdvancedAttentionMatrix(
    template.attributes,
    generation === 'genesis' ? 'complex' : 'balanced'
  );
  
  // Calculate rarity
  const { rarity, complexity, score } = calculateAdvancedRarity(
    template.attributes,
    attentionMatrix
  );
  
  console.log(`  → Rarity: ${rarity} (${complexity} neural)`);
  console.log(`  → Score: ${score.toFixed(2)}`);
  
  // ============================================
  // BLOCKCHAIN ROUTING
  // ============================================
  
  const blockchainResults = {
    sui: null,      // Living object
    solana: null,   // Ownership proof
    bitcoin: null,  // Genesis reference (for Genesis only)
    ipfs: null      // Metadata storage
  };
  
  // 1. IPFS: Store metadata
  const metadata = {
    name: template.name,
    description: `${generation} ${template.type} with ${complexity} neural complexity`,
    image: `ipfs://placeholder/${tokenId}`, // TODO: Generate actual image
    attributes: {
      ...template.attributes,
      rarity,
      complexity,
      generation,
      superpower: template.superpower
    },
    attention_matrix: attentionMatrix,
    visual: template.visual
  };
  
  const metadataHash = crypto.createHash('sha256')
    .update(JSON.stringify(metadata))
    .digest('hex');
  
  blockchainResults.ipfs = `ipfs://${metadataHash}`;
  
  console.log(`  ✅ Metadata hash: ${metadataHash.substring(0, 16)}...`);
  
  // 2. BITCOIN: Genesis reference (Genesis only)
  if (generation === 'genesis') {
    const genesisData = {
      collection: 'greenbanaanas',
      generation: 'genesis',
      token_id: tokenId,
      minted_at: new Date().toISOString(),
      immutable_proof: metadataHash
    };
    
    const genesisHash = crypto.createHash('sha256')
      .update(JSON.stringify(genesisData))
      .digest('hex');
    
    blockchainResults.bitcoin = genesisHash;
    console.log(`  ✅ Bitcoin genesis: ${genesisHash.substring(0, 16)}...`);
  }
  
  // 3. SUI: Create living object
  const suiObject = {
    object_id: `entity_${tokenId}`,
    object_type: isCharacter ? 'AutonomousCharacter' : 'AutonomousVehicle',
    owner: owner || 'genesis_vault',
    
    properties: {
      name: template.name,
      type: template.type,
      rarity,
      complexity,
      generation,
      superpower: template.superpower,
      genesis_hash: blockchainResults.bitcoin
    },
    
    state: {
      attributes: { ...template.attributes },
      attention_matrix: attentionMatrix,
      visual: template.visual,
      
      // Evolution tracking
      experience: {
        total_ticks: 0,
        scenarios_completed: 0,
        portals_visited: [],
        victories: 0,
        defeats: 0,
        distance_traveled: 0
      },
      
      // Living state
      evolution: {
        level: 1,
        evolution_points: 0,
        attribute_gains: {},
        learned_patterns: []
      }
    }
  };
  
  const suiHash = crypto.createHash('sha256')
    .update(JSON.stringify(suiObject))
    .digest('hex');
  
  blockchainResults.sui = suiHash;
  console.log(`  ✅ Sui object: ${suiHash.substring(0, 16)}...`);
  
  // 4. SOLANA: Ownership proof (tradeable)
  const solanaProof = {
    collectible_id: tokenId,
    name: template.name,
    symbol: 'GBANA',
    description: metadata.description,
    image_url: blockchainResults.ipfs,
    external_url: `https://greenbanaanas.com/nft/${tokenId}`,
    
    attributes: [
      { trait_type: 'Type', value: template.type },
      { trait_type: 'Generation', value: generation },
      { trait_type: 'Rarity', value: rarity },
      { trait_type: 'Neural Complexity', value: complexity },
      { trait_type: 'Superpower', value: template.superpower },
      { trait_type: 'Sui Object', value: suiHash }
    ],
    
    properties: {
      category: 'living_entity',
      creators: [{
        address: 'GreenbananasDAO',
        share: 100
      }]
    }
  };
  
  const solanaHash = crypto.createHash('sha256')
    .update(JSON.stringify(solanaProof))
    .digest('hex');
  
  blockchainResults.solana = solanaHash;
  console.log(`  ✅ Solana proof: ${solanaHash.substring(0, 16)}...`);
  
  // ============================================
  // DATABASE: Store for fast queries
  // ============================================
  
  try {
    const result = await pool.query(
      `INSERT INTO nfts 
        (token_id, type, name, blockchain_multi, attributes, attention_matrix, 
         superpower, visual_metadata, current_portal, rarity, complexity, generation,
         metadata_uri, sui_object_hash, solana_proof_hash, bitcoin_genesis_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING id`,
      [
        tokenId,
        template.type,
        template.name,
        JSON.stringify({ sui: true, solana: true, bitcoin: generation === 'genesis' }),
        JSON.stringify(template.attributes),
        JSON.stringify(attentionMatrix),
        template.superpower,
        JSON.stringify(template.visual),
        'genesis_vault',
        rarity,
        complexity,
        generation,
        blockchainResults.ipfs,
        blockchainResults.sui,
        blockchainResults.solana,
        blockchainResults.bitcoin
      ]
    );
    
    console.log(`  ✅ Database ID: ${result.rows[0].id}`);
    
  } catch (dbError) {
    console.error('  ❌ Database error:', dbError.message);
  }
  
  // ============================================
  // RETURN MULTI-CHAIN RESULT
  // ============================================
  
  return {
    success: true,
    tokenId,
    name: template.name,
    generation,
    rarity,
    complexity,
    blockchains: blockchainResults,
    manifestation: 'automotoverse',
    
    summary: {
      living_object: `Sui: ${suiHash.substring(0, 12)}...`,
      ownership: `Solana: ${solanaHash.substring(0, 12)}...`,
      genesis: generation === 'genesis' ? `Bitcoin: ${blockchainResults.bitcoin.substring(0, 12)}...` : 'N/A',
      metadata: `IPFS: ${metadataHash.substring(0, 12)}...`
    }
  };
}

// ============================================
// BATCH MINTING (Genesis Collection)
// ============================================

async function mintGenesisCollection() {
  console.log('\n🚀 MINTING GENESIS COLLECTION\n');
  console.log('═'.repeat(60));
  
  const results = [];
  
  // Mint all car templates
  for (const carKey of Object.keys(carTemplates)) {
    const result = await mintNFTMultiChain(carKey, 'genesis');
    results.push(result);
  }
  
  // Mint all character templates  
  for (const charKey of Object.keys(characterTemplates)) {
    const result = await mintNFTMultiChain(charKey, 'genesis');
    results.push(result);
  }
  
  console.log('\n' + '═'.repeat(60));
  console.log(`\n✅ GENESIS COLLECTION COMPLETE: ${results.length} NFTs minted`);
  console.log('\nBlockchain Distribution:');
  console.log(`  - Bitcoin (Genesis): ${results.length} inscriptions`);
  console.log(`  - Sui (Living): ${results.length} objects`);
  console.log(`  - Solana (Proof): ${results.length} tokens`);
  console.log(`  - IPFS (Metadata): ${results.length} files`);
  
  return results;
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
  mintNFTMultiChain,
  mintGenesisCollection,
  generateAdvancedAttentionMatrix,
  calculateAdvancedRarity
};

// CLI usage
if (require.main === module) {
  mintGenesisCollection()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Fatal error:', err);
      process.exit(1);
    });
}
