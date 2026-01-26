/**
 * AUTOMOTOVERSE: Competition & Mods (WITH BLOCKCHAIN)
 */

const { Pool } = require('pg');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Load .env
const envPath = path.join(__dirname, '../api/.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) process.env[key.trim()] = value.trim();
  });
}

// === NEW: Blockchain Integration ===
const BlockchainIntegration = require('../integration/BlockchainIntegration');

let blockchain = null;
try {
  blockchain = new BlockchainIntegration({
    rpcUrl: process.env.SEPOLIA_RPC_URL,
    privateKey: process.env.MINTER_PRIVATE_KEY,
    echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
    echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS
  });
  console.log('✅ Blockchain integration enabled');
} catch (error) {
  console.warn('⚠️  Blockchain integration disabled:', error.message);
}
// ===================================

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// ============================================
// COMPLETE RACE (WITH BLOCKCHAIN REWARD)
// ============================================

async function completeRace(raceId, winnerId, completionTime) {
  console.log(`\n🏁 Completing race ${raceId}...`);
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Get race details
    const raceRes = await client.query(
      'SELECT * FROM races WHERE race_id = $1',
      [raceId]
    );
    
    if (raceRes.rows.length === 0) {
      throw new Error('Race not found');
    }
    
    const race = raceRes.rows[0];
    
    // Get winner
    const driverRes = await client.query(
      'SELECT * FROM drivers WHERE driver_id = $1',
      [winnerId]
    );
    
    const winner = driverRes.rows[0];
    
    // Update race
    await client.query(
      'UPDATE races SET winner_id = $1, completion_time = $2, status = $3 WHERE race_id = $4',
      [winnerId, completionTime, 'completed', raceId]
    );
    
    // Update driver reputation
    const repBonus = race.difficulty === 'legendary' ? 100 : 50;
    await client.query(
      'UPDATE drivers SET reputation = reputation + $1 WHERE driver_id = $2',
      [repBonus, winnerId]
    );
    
    await client.query('COMMIT');
    
    console.log(`✅ Race completed! Winner: ${winner.driver_name}`);
    
    // === NEW: Blockchain Reward ===
    if (blockchain && winner.wallet_address) {
      console.log(`\n💰 Processing blockchain reward...`);
      
      const result = await blockchain.onRaceWon(winner.wallet_address, {
        raceId: raceId,
        difficulty: race.difficulty,
        completionTime: completionTime
      });
      
      if (result.success) {
        console.log(`✅ Blockchain reward: ${result.echAmount} $ECH`);
        
        // Store reward reference in database (optional)
        await client.query(
          'INSERT INTO ech_rewards (driver_id, amount, source, tx_hash) VALUES ($1, $2, $3, $4)',
          [winnerId, result.echAmount, 'race_victory', result.txHash]
        ).catch(() => {}); // Ignore if table doesn't exist yet
      } else {
        console.warn('⚠️  Blockchain reward failed:', result.error);
      }
    }
    // ============================
    
    return { success: true, winner: winner.driver_name };
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error completing race:', error);
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  completeRace,
  // ... add other exports as needed
};
