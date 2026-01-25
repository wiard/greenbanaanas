/**
 * AUTOMOTOVERSE: Driver Management
 * Superhero avatars with status tracking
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
// CREATE DRIVER
// ============================================

async function createDriver(driverData) {
  const {
    name,
    style = 'superhero', // superhero, cyberpunk, classic, futuristic
    nft_id = null,
    costume_hash = null,
    signature_move = null
  } = driverData;
  
  const driver_id = `DRIVER-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  
  console.log(`\n🦸 Creating driver: ${name}`);
  console.log(`   Style: ${style}`);
  console.log(`   ID: ${driver_id}`);
  
  try {
    const result = await pool.query(
      `INSERT INTO automotoverse_drivers 
        (driver_id, name, style, nft_id, costume_hash, signature_move)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [driver_id, name, style, nft_id, costume_hash, signature_move]
    );
    
    console.log(`   ✅ Driver created!`);
    console.log(`   Reputation: ${result.rows[0].reputation}`);
    console.log(`   Rank: Unranked (compete to rank up!)`);
    
    return result.rows[0];
    
  } catch (error) {
    console.error('   ❌ Error creating driver:', error.message);
    return null;
  }
}

// ============================================
// UPDATE STATUS
// ============================================

async function updateDriverStatus(driver_id, updates) {
  const {
    reputation_change = 0,
    best_car_rank = null,
    best_tech_score = null,
    best_time_rank = null,
    best_place_value = null,
    best_style_points = null,
    best_motor_tier = null,
    followers_change = 0
  } = updates;
  
  console.log(`\n📊 Updating status for ${driver_id}`);
  
  const setParts = [];
  const values = [];
  let paramIndex = 1;
  
  // Build dynamic UPDATE query
  if (reputation_change !== 0) {
    setParts.push(`reputation = reputation + $${paramIndex++}`);
    values.push(reputation_change);
  }
  
  if (best_car_rank !== null) {
    setParts.push(`best_car_rank = $${paramIndex++}`);
    values.push(best_car_rank);
  }
  
  if (best_tech_score !== null) {
    setParts.push(`best_tech_score = $${paramIndex++}`);
    values.push(best_tech_score);
  }
  
  if (best_time_rank !== null) {
    setParts.push(`best_time_rank = $${paramIndex++}`);
    values.push(best_time_rank);
  }
  
  if (best_place_value !== null) {
    setParts.push(`best_place_value = $${paramIndex++}`);
    values.push(best_place_value);
  }
  
  if (best_style_points !== null) {
    setParts.push(`best_style_points = $${paramIndex++}`);
    values.push(best_style_points);
  }
  
  if (best_motor_tier !== null) {
    setParts.push(`best_motor_tier = $${paramIndex++}`);
    values.push(best_motor_tier);
  }
  
  if (followers_change !== 0) {
    setParts.push(`followers = followers + $${paramIndex++}`);
    values.push(followers_change);
  }
  
  setParts.push(`updated_at = NOW()`);
  
  values.push(driver_id);
  
  try {
    const result = await pool.query(
      `UPDATE automotoverse_drivers 
       SET ${setParts.join(', ')}
       WHERE driver_id = $${paramIndex}
       RETURNING *`,
      values
    );
    
    if (result.rows.length === 0) {
      console.log('   ❌ Driver not found');
      return null;
    }
    
    const driver = result.rows[0];
    console.log(`   ✅ Status updated!`);
    console.log(`   Reputation: ${driver.reputation} ${reputation_change > 0 ? `(+${reputation_change})` : ''}`);
    console.log(`   Followers: ${driver.followers} ${followers_change > 0 ? `(+${followers_change})` : ''}`);
    
    return driver;
    
  } catch (error) {
    console.error('   ❌ Error updating status:', error.message);
    return null;
  }
}

// ============================================
// GET DRIVER PROFILE
// ============================================

async function getDriverProfile(driver_id) {
  try {
    const result = await pool.query(
      `SELECT 
        d.*,
        n.name as nft_name,
        n.rarity as nft_rarity,
        (SELECT COUNT(*) FROM automotoverse_mods WHERE owner_driver_id = d.driver_id) as owned_mods,
        (SELECT COUNT(*) FROM automotoverse_parcel_bonuses WHERE driver_id = d.driver_id AND active = true) as active_parcels
      FROM automotoverse_drivers d
      LEFT JOIN nfts n ON d.nft_id = n.id
      WHERE d.driver_id = $1`,
      [driver_id]
    );
    
    if (result.rows.length === 0) return null;
    
    return result.rows[0];
    
  } catch (error) {
    console.error('Error fetching driver profile:', error.message);
    return null;
  }
}

// ============================================
// CALCULATE OVERALL RANK
// ============================================

async function calculateOverallRank(driver_id) {
  try {
    // Calculate composite score from all status dimensions
    const result = await pool.query(
      `WITH scores AS (
        SELECT 
          driver_id,
          (reputation * 1.0) +
          (COALESCE(best_tech_score, 0) * 0.5) +
          (COALESCE(best_style_points, 0) * 0.3) +
          (COALESCE(best_motor_tier, 1) * 100) +
          (COALESCE(best_place_value, 0) * 10000) +
          (followers * 0.1) AS total_score
        FROM automotoverse_drivers
      ),
      ranked AS (
        SELECT 
          driver_id,
          total_score,
          ROW_NUMBER() OVER (ORDER BY total_score DESC) as rank
        FROM scores
      )
      UPDATE automotoverse_drivers d
      SET rank = r.rank
      FROM ranked r
      WHERE d.driver_id = r.driver_id
      AND d.driver_id = $1
      RETURNING d.driver_id, d.rank, r.total_score`,
      [driver_id]
    );
    
    return result.rows[0];
    
  } catch (error) {
    console.error('Error calculating rank:', error.message);
    return null;
  }
}

// ============================================
// GET LEADERBOARD
// ============================================

async function getLeaderboard(type = 'overall', limit = 10) {
  let orderBy;
  
  switch(type) {
    case 'overall':
      orderBy = 'rank ASC NULLS LAST';
      break;
    case 'reputation':
      orderBy = 'reputation DESC';
      break;
    case 'tech':
      orderBy = 'best_tech_score DESC NULLS LAST';
      break;
    case 'style':
      orderBy = 'best_style_points DESC NULLS LAST';
      break;
    case 'wealth':
      orderBy = 'best_place_value DESC NULLS LAST';
      break;
    default:
      orderBy = 'rank ASC NULLS LAST';
  }
  
  try {
    const result = await pool.query(
      `SELECT 
        driver_id,
        name,
        style,
        reputation,
        rank,
        best_car_rank,
        best_tech_score,
        best_time_rank,
        best_place_value,
        best_style_points,
        best_motor_tier,
        followers,
        challenges_won,
        challenges_lost
      FROM automotoverse_drivers
      ORDER BY ${orderBy}
      LIMIT $1`,
      [limit]
    );
    
    return result.rows;
    
  } catch (error) {
    console.error('Error fetching leaderboard:', error.message);
    return [];
  }
}

// ============================================
// DEMO
// ============================================

async function demo() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🏎️ AUTOMOTOVERSE: Driver Management Demo');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  // Create some legendary drivers
  const quantum = await createDriver({
    name: 'Quantum Man',
    style: 'superhero',
    signature_move: 'Teleportation Burst'
  });
  
  const shadow = await createDriver({
    name: 'Shadow Runner',
    style: 'cyberpunk',
    signature_move: 'Digital Ghost'
  });
  
  const steel = await createDriver({
    name: 'Steel Rider',
    style: 'classic',
    signature_move: 'Thunder Strike'
  });
  
  // Update statuses (simulate competition results)
  console.log('\n🎮 Simulating competition results...');
  
  await updateDriverStatus(quantum.driver_id, {
    reputation_change: 500,
    best_tech_score: 950,
    best_style_points: 200,
    best_motor_tier: 5,
    followers_change: 150
  });
  
  await updateDriverStatus(shadow.driver_id, {
    reputation_change: 750,
    best_tech_score: 980,
    best_style_points: 300,
    best_motor_tier: 4,
    followers_change: 200
  });
  
  await updateDriverStatus(steel.driver_id, {
    reputation_change: 600,
    best_tech_score: 850,
    best_style_points: 400,
    best_motor_tier: 6,
    followers_change: 180
  });
  
  // Calculate ranks
  console.log('\n📊 Calculating overall ranks...');
  await calculateOverallRank(quantum.driver_id);
  await calculateOverallRank(shadow.driver_id);
  await calculateOverallRank(steel.driver_id);
  
  // Show leaderboard
  console.log('\n🏆 LEADERBOARD (Overall)');
  console.log('═══════════════════════════════════════════════════════════');
  
  const leaderboard = await getLeaderboard('overall', 10);
  leaderboard.forEach((driver, i) => {
    console.log(`\n${i + 1}. ${driver.name} (${driver.style})`);
    console.log(`   Rank: #${driver.rank || 'Unranked'}`);
    console.log(`   Reputation: ${driver.reputation}`);
    console.log(`   Tech Score: ${driver.best_tech_score || 0}`);
    console.log(`   Style Points: ${driver.best_style_points || 0}`);
    console.log(`   Motor Tier: ${driver.best_motor_tier || 1}`);
    console.log(`   Followers: ${driver.followers}`);
    console.log(`   W/L: ${driver.challenges_won}/${driver.challenges_lost}`);
  });
  
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅ DRIVER SYSTEM: WORKING');
  console.log('═══════════════════════════════════════════════════════════');
  
  process.exit(0);
}

module.exports = {
  createDriver,
  updateDriverStatus,
  getDriverProfile,
  calculateOverallRank,
  getLeaderboard,
  pool
};

if (require.main === module) {
  demo().catch(console.error);
}
