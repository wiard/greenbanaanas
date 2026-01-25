/**
 * AUTOMOTOVERSE: Competition & Mods
 * Challenges, car customization, rivalries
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

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// ============================================
// CREATE CAR MOD
// ============================================

async function createMod(modData) {
  const {
    name,
    type, // engine, body, performance, cosmetic
    category, // supercharger, turbo, paint, etc
    rarity = 'common',
    tier = 1,
    stat_effects = {},
    visual_effects = {},
    owner_driver_id = null
  } = modData;
  
  const mod_id = `MOD-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  
  console.log(`\n🔧 Creating mod: ${name}`);
  console.log(`   Type: ${type} (${category})`);
  console.log(`   Rarity: ${rarity}`);
  console.log(`   Effects: ${JSON.stringify(stat_effects)}`);
  
  try {
    const result = await pool.query(
      `INSERT INTO automotoverse_mods 
        (mod_id, name, type, category, rarity, tier, stat_effects, visual_effects, owner_driver_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        mod_id,
        name,
        type,
        category,
        rarity,
        tier,
        JSON.stringify(stat_effects),
        JSON.stringify(visual_effects),
        owner_driver_id
      ]
    );
    
    console.log(`   ✅ Mod created: ${mod_id}`);
    return result.rows[0];
    
  } catch (error) {
    console.error('   ❌ Error creating mod:', error.message);
    return null;
  }
}

// ============================================
// ISSUE CHALLENGE
// ============================================

async function issueChallenge(challengeData) {
  const {
    challenger_id,
    challenged_id,
    stake_type = 'reputation',
    stake_amount = 100
  } = challengeData;
  
  const challenge_id = `CHALLENGE-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  
  console.log(`\n⚔️  Challenge issued!`);
  console.log(`   From: ${challenger_id}`);
  console.log(`   To: ${challenged_id}`);
  console.log(`   Stakes: ${stake_amount} ${stake_type}`);
  
  try {
    const result = await pool.query(
      `INSERT INTO automotoverse_challenges 
        (challenge_id, challenger_id, challenged_id, stake_type, stake_amount, status)
      VALUES ($1, $2, $3, $4, $5, 'pending')
      RETURNING *`,
      [challenge_id, challenger_id, challenged_id, stake_type, stake_amount]
    );
    
    // Update challenger stats
    await pool.query(
      `UPDATE automotoverse_drivers 
       SET challenges_issued = challenges_issued + 1
       WHERE driver_id = $1`,
      [challenger_id]
    );
    
    console.log(`   ✅ Challenge ID: ${challenge_id}`);
    console.log(`   Status: Pending acceptance`);
    
    return result.rows[0];
    
  } catch (error) {
    console.error('   ❌ Error issuing challenge:', error.message);
    return null;
  }
}

// ============================================
// ACCEPT CHALLENGE
// ============================================

async function acceptChallenge(challenge_id) {
  console.log(`\n✅ Accepting challenge: ${challenge_id}`);
  
  try {
    const result = await pool.query(
      `UPDATE automotoverse_challenges 
       SET status = 'accepted', accepted_at = NOW()
       WHERE challenge_id = $1
       RETURNING *`,
      [challenge_id]
    );
    
    if (result.rows.length === 0) {
      console.log('   ❌ Challenge not found');
      return null;
    }
    
    console.log(`   ✅ Challenge accepted! Ready to race!`);
    return result.rows[0];
    
  } catch (error) {
    console.error('   ❌ Error accepting challenge:', error.message);
    return null;
  }
}

// ============================================
// COMPLETE CHALLENGE (Simulate Race)
// ============================================

async function completeChallenge(challenge_id, winner_id, race_data = {}) {
  console.log(`\n🏁 Completing challenge: ${challenge_id}`);
  console.log(`   Winner: ${winner_id}`);
  
  try {
    // Get challenge details
    const challenge = await pool.query(
      'SELECT * FROM automotoverse_challenges WHERE challenge_id = $1',
      [challenge_id]
    );
    
    if (challenge.rows.length === 0) {
      console.log('   ❌ Challenge not found');
      return null;
    }
    
    const { challenger_id, challenged_id, stake_type, stake_amount } = challenge.rows[0];
    const loser_id = winner_id === challenger_id ? challenged_id : challenger_id;
    
    // Update challenge
    await pool.query(
      `UPDATE automotoverse_challenges 
       SET status = 'completed', completed_at = NOW(), winner_id = $1, race_data = $2
       WHERE challenge_id = $3`,
      [winner_id, JSON.stringify(race_data), challenge_id]
    );
    
    // Update driver stats
    await pool.query(
      `UPDATE automotoverse_drivers 
       SET challenges_won = challenges_won + 1,
           reputation = reputation + $1
       WHERE driver_id = $2`,
      [stake_amount, winner_id]
    );
    
    await pool.query(
      `UPDATE automotoverse_drivers 
       SET challenges_lost = challenges_lost + 1,
           reputation = GREATEST(0, reputation - $1)
       WHERE driver_id = $2`,
      [stake_amount, loser_id]
    );
    
    // Check/create rivalry
    await createOrUpdateRivalry(challenger_id, challenged_id, winner_id);
    
    console.log(`   ✅ Challenge complete!`);
    console.log(`   Winner gains: +${stake_amount} reputation`);
    console.log(`   Loser loses: -${stake_amount} reputation`);
    
    return challenge.rows[0];
    
  } catch (error) {
    console.error('   ❌ Error completing challenge:', error.message);
    return null;
  }
}

// ============================================
// CREATE/UPDATE RIVALRY
// ============================================

async function createOrUpdateRivalry(driver1_id, driver2_id, winner_id) {
  // Ensure consistent ordering
  const [d1, d2] = [driver1_id, driver2_id].sort();
  
  try {
    // Check if rivalry exists
    const existing = await pool.query(
      'SELECT * FROM automotoverse_rivalries WHERE driver_1_id = $1 AND driver_2_id = $2',
      [d1, d2]
    );
    
    if (existing.rows.length === 0) {
      // Create new rivalry
      const d1_won = winner_id === d1 ? 1 : 0;
      const d2_won = winner_id === d2 ? 1 : 0;
      
      await pool.query(
        `INSERT INTO automotoverse_rivalries 
          (driver_1_id, driver_2_id, rivalry_level, total_encounters, driver_1_wins, driver_2_wins, rivalry_type)
        VALUES ($1, $2, 1, 1, $3, $4, 'friendly')`,
        [d1, d2, d1_won, d2_won]
      );
      
      console.log(`   🔥 New rivalry created!`);
      
    } else {
      // Update existing rivalry
      const d1_won_inc = winner_id === d1 ? 1 : 0;
      const d2_won_inc = winner_id === d2 ? 1 : 0;
      
      const result = await pool.query(
        `UPDATE automotoverse_rivalries 
         SET total_encounters = total_encounters + 1,
             driver_1_wins = driver_1_wins + $1,
             driver_2_wins = driver_2_wins + $2,
             rivalry_level = LEAST(10, rivalry_level + 1),
             last_encounter = NOW()
         WHERE driver_1_id = $3 AND driver_2_id = $4
         RETURNING *`,
        [d1_won_inc, d2_won_inc, d1, d2]
      );
      
      const rivalry = result.rows[0];
      console.log(`   🔥 Rivalry intensifies! Level ${rivalry.rivalry_level}`);
      console.log(`   Record: ${rivalry.driver_1_wins}-${rivalry.driver_2_wins}`);
      
      // Update rivalry type based on level
      let type = 'friendly';
      if (rivalry.rivalry_level >= 7) type = 'legendary';
      else if (rivalry.rivalry_level >= 4) type = 'nemesis';
      
      if (type !== rivalry.rivalry_type) {
        await pool.query(
          'UPDATE automotoverse_rivalries SET rivalry_type = $1 WHERE id = $2',
          [type, rivalry.id]
        );
        console.log(`   ⚡ Rivalry upgraded to: ${type.toUpperCase()}!`);
      }
    }
    
  } catch (error) {
    console.error('   ❌ Error managing rivalry:', error.message);
  }
}

// ============================================
// GET RIVALRIES
// ============================================

async function getRivalries(driver_id) {
  try {
    const result = await pool.query(
      `SELECT 
        r.*,
        CASE 
          WHEN r.driver_1_id = $1 THEN d2.name
          ELSE d1.name
        END as rival_name,
        CASE 
          WHEN r.driver_1_id = $1 THEN r.driver_1_wins
          ELSE r.driver_2_wins
        END as my_wins,
        CASE 
          WHEN r.driver_1_id = $1 THEN r.driver_2_wins
          ELSE r.driver_1_wins
        END as rival_wins
      FROM automotoverse_rivalries r
      JOIN automotoverse_drivers d1 ON r.driver_1_id = d1.driver_id
      JOIN automotoverse_drivers d2 ON r.driver_2_id = d2.driver_id
      WHERE r.driver_1_id = $1 OR r.driver_2_id = $1
      ORDER BY r.rivalry_level DESC, r.total_encounters DESC`,
      [driver_id]
    );
    
    return result.rows;
    
  } catch (error) {
    console.error('Error fetching rivalries:', error.message);
    return [];
  }
}

// ============================================
// DEMO
// ============================================

async function demo() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('⚔️  AUTOMOTOVERSE: Competition System Demo');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  // Get existing drivers from previous demo
  const drivers = await pool.query(
    'SELECT * FROM automotoverse_drivers ORDER BY created_at DESC LIMIT 3'
  );
  
  if (drivers.rows.length < 2) {
    console.log('❌ Need at least 2 drivers. Run driver-manager.js first!');
    process.exit(1);
  }
  
  const [driver1, driver2, driver3] = drivers.rows;
  
  console.log(`Using drivers:`);
  console.log(`  1. ${driver1.name} (${driver1.driver_id})`);
  console.log(`  2. ${driver2.name} (${driver2.driver_id})`);
  if (driver3) console.log(`  3. ${driver3.name} (${driver3.driver_id})`);
  
  // Create some mods
  console.log('\n🔧 Creating car mods...');
  
  const turbo = await createMod({
    name: 'Twin Turbo V8',
    type: 'engine',
    category: 'turbo',
    rarity: 'epic',
    tier: 4,
    stat_effects: { speed: 15, acceleration: 10 },
    visual_effects: { exhaust_glow: true },
    owner_driver_id: driver1.driver_id
  });
  
  const aero = await createMod({
    name: 'Carbon Fiber Aero Kit',
    type: 'body',
    category: 'aerodynamics',
    rarity: 'rare',
    tier: 3,
    stat_effects: { handling: 12, speed: 5 },
    visual_effects: { body_glow: '#00FF00' },
    owner_driver_id: driver2.driver_id
  });
  
  // Issue challenge
  console.log('\n⚔️  Issuing challenge...');
  
  const challenge = await issueChallenge({
    challenger_id: driver1.driver_id,
    challenged_id: driver2.driver_id,
    stake_type: 'reputation',
    stake_amount: 250
  });
  
  // Accept challenge
  await acceptChallenge(challenge.challenge_id);
  
  // Simulate race and complete
  console.log('\n🏁 Simulating race...');
  const winner = Math.random() > 0.5 ? driver1.driver_id : driver2.driver_id;
  
  await completeChallenge(challenge.challenge_id, winner, {
    winner_time: '1:24.5',
    loser_time: '1:25.2',
    track: 'Downtown Circuit',
    laps: 3
  });
  
  // Another challenge to build rivalry
  if (driver3) {
    console.log('\n⚔️  Second challenge...');
    const challenge2 = await issueChallenge({
      challenger_id: driver1.driver_id,
      challenged_id: driver2.driver_id,
      stake_type: 'reputation',
      stake_amount: 300
    });
    
    await acceptChallenge(challenge2.challenge_id);
    await completeChallenge(challenge2.challenge_id, driver2.driver_id, {
      winner_time: '1:23.8',
      loser_time: '1:24.9'
    });
  }
  
  // Show rivalries
  console.log('\n🔥 RIVALRIES');
  console.log('═══════════════════════════════════════════════════════════');
  
  const rivalries = await getRivalries(driver1.driver_id);
  rivalries.forEach(r => {
    console.log(`\n${r.rival_name}`);
    console.log(`  Type: ${r.rivalry_type.toUpperCase()}`);
    console.log(`  Level: ${r.rivalry_level}/10`);
    console.log(`  Record: ${r.my_wins}-${r.rival_wins}`);
    console.log(`  Total Encounters: ${r.total_encounters}`);
  });
  
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅ COMPETITION SYSTEM: WORKING');
  console.log('═══════════════════════════════════════════════════════════');
  
  process.exit(0);
}

module.exports = {
  createMod,
  issueChallenge,
  acceptChallenge,
  completeChallenge,
  getRivalries,
  pool
};

if (require.main === module) {
  demo().catch(console.error);
}
