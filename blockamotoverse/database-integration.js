/**
 * Database integration for Blockamotoverse
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Load .env from api directory
const envPath = path.join(__dirname, '../api/.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) process.env[key.trim()] = value.trim();
  });
}

// Use environment variables
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'greenbanaanas',
  user: process.env.DB_USER || 'greenbanaanas',
  password: process.env.DB_PASSWORD
});

async function saveParcel(parcel) {
  try {
    const result = await pool.query(
      `INSERT INTO blockamotoverse_parcels 
        (parcel_id, txid, x, y, quadrant, size, owner_address, value_satoshis, value_btc,
         type, block_height, block_hash, block_time, confirmations,
         tx_inputs, tx_outputs, tx_fee, tx_weight, metadata_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      ON CONFLICT (txid) DO UPDATE SET
        updated_at = NOW()
      RETURNING id`,
      [
        parcel.id,
        parcel.txid,
        parcel.coordinates.x,
        parcel.coordinates.y,
        parcel.coordinates.quadrant,
        parcel.size,
        parcel.owner,
        parcel.value_satoshis,
        parcel.value_btc,
        parcel.type,
        parcel.genesis.block_height,
        parcel.genesis.block_hash,
        parcel.genesis.block_time,
        parcel.genesis.confirmations,
        parcel.tx_details.inputs,
        parcel.tx_details.outputs,
        parcel.tx_details.fee,
        parcel.tx_details.weight,
        parcel.extended.metadata_hash
      ]
    );
    
    console.log(`  💾 Saved to database: ID ${result.rows[0].id}`);
    return result.rows[0].id;
    
  } catch (error) {
    console.error('  ❌ Database error:', error.message);
    return null;
  }
}

async function saveTerritory(territory) {
  try {
    const result = await pool.query(
      `INSERT INTO blockamotoverse_territories 
        (territory_id, block_hash, block_height, block_time,
         min_x, max_x, min_y, max_y, total_parcels, total_value_btc,
         residential_count, commercial_count, industrial_count, vacant_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      ON CONFLICT (block_hash) DO UPDATE SET
        discovered_at = NOW()
      RETURNING id`,
      [
        territory.id,
        territory.block_hash,
        territory.block_height,
        territory.timestamp,
        territory.bounds.min_x,
        territory.bounds.max_x,
        territory.bounds.min_y,
        territory.bounds.max_y,
        territory.total_parcels,
        territory.stats.total_value_btc,
        territory.stats.residential,
        territory.stats.commercial,
        territory.stats.industrial,
        territory.stats.vacant
      ]
    );
    
    console.log(`  💾 Territory saved: ID ${result.rows[0].id}`);
    return result.rows[0].id;
    
  } catch (error) {
    console.error('  ❌ Database error:', error.message);
    return null;
  }
}

async function getParcelsInRange(minX, maxX, minY, maxY) {
  const result = await pool.query(
    `SELECT * FROM blockamotoverse_parcels 
     WHERE x BETWEEN $1 AND $2 
     AND y BETWEEN $3 AND $4
     ORDER BY block_height DESC`,
    [minX, maxX, minY, maxY]
  );
  return result.rows;
}

async function getParcelByTxid(txid) {
  const result = await pool.query(
    'SELECT * FROM blockamotoverse_parcels WHERE txid = $1',
    [txid]
  );
  return result.rows[0] || null;
}

async function getTerritoryStats() {
  const result = await pool.query(`
    SELECT 
      COUNT(*) as total_territories,
      SUM(total_parcels) as total_parcels,
      SUM(total_value_btc) as total_value_btc,
      MAX(block_height) as latest_block
    FROM blockamotoverse_territories
  `);
  return result.rows[0];
}

module.exports = {
  saveParcel,
  saveTerritory,
  getParcelsInRange,
  getParcelByTxid,
  getTerritoryStats,
  pool
};
