const { Pool } = require('pg');
const cron = require('node-cron');

// Database connection
const pool = new Pool({
  user: 'greenbanaanas',
  host: 'localhost',
  database: 'greenbanaanas',
  password: 'greenbanaanas2026',
  port: 5432,
});

// ═══════════════════════════════════════════════════════════════
// ⬛ BITCOIN BLOB ORACLE - Physical Assets
// ═══════════════════════════════════════════════════════════════

async function bitcoinOracle() {
  console.log('\n⬛ Bitcoin Oracle running...');
  
  try {
    // Fetch Bitcoin price as base value anchor
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,eur');
    const data = await response.json();
    
    const btcPrice = {
      usd: data.bitcoin.usd,
      eur: data.bitcoin.eur,
      timestamp: new Date().toISOString()
    };
    
    console.log('  BTC Price: $' + btcPrice.usd + ' / €' + btcPrice.eur);
    
    // Update all Bitcoin Blobs with new anchor value
    const result = await pool.query(`
      UPDATE blobs 
      SET 
        anchor_value = $1,
        anchor_data = $2,
        updated_at = NOW()
      WHERE chain = 'bitcoin'
      RETURNING id, name
    `, [btcPrice.usd, JSON.stringify(btcPrice)]);
    
    console.log('  Updated ' + result.rowCount + ' Bitcoin Blobs');
    
    // Log oracle event
    await pool.query(`
      INSERT INTO oracle_events (oracle_type, data, blobs_affected)
      VALUES ('bitcoin', $1, $2)
    `, [JSON.stringify(btcPrice), result.rowCount]);
    
    return btcPrice;
  } catch (err) {
    console.error('  ❌ Bitcoin Oracle error:', err.message);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════
// 🔷 ETHEREUM BLOB ORACLE - Human Capital
// ═══════════════════════════════════════════════════════════════

async function ethereumOracle() {
  console.log('\n🔷 Ethereum Oracle running...');
  
  try {
    // Fetch Ethereum price
    const priceResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd,eur');
    const priceData = await priceResponse.json();
    
    const ethPrice = {
      usd: priceData.ethereum.usd,
      eur: priceData.ethereum.eur,
      timestamp: new Date().toISOString()
    };
    
    console.log('  ETH Price: $' + ethPrice.usd + ' / €' + ethPrice.eur);
    
    // For human capital, we also track activity metrics
    // This could connect to GitHub, StackOverflow, etc.
    const humanMetrics = {
      base_price: ethPrice,
      // Example: GitHub contribution score multiplier
      contribution_multiplier: 1.0,
      // Example: Reputation score from community
      reputation_factor: 1.0,
      timestamp: new Date().toISOString()
    };
    
    // Update all Ethereum Blobs
    const result = await pool.query(`
      UPDATE blobs 
      SET 
        anchor_value = $1,
        anchor_data = $2,
        updated_at = NOW()
      WHERE chain = 'ethereum'
      RETURNING id, name
    `, [ethPrice.usd, JSON.stringify(humanMetrics)]);
    
    console.log('  Updated ' + result.rowCount + ' Ethereum Blobs');
    
    // Log oracle event
    await pool.query(`
      INSERT INTO oracle_events (oracle_type, data, blobs_affected)
      VALUES ('ethereum', $1, $2)
    `, [JSON.stringify(humanMetrics), result.rowCount]);
    
    return humanMetrics;
  } catch (err) {
    console.error('  ❌ Ethereum Oracle error:', err.message);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════
// 🔺 SOLANA BLOB ORACLE - Technical Capacity
// ═══════════════════════════════════════════════════════════════

async function solanaOracle() {
  console.log('\n🔺 Solana Oracle running...');
  
  try {
    // Fetch Solana price
    const priceResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd,eur');
    const priceData = await priceResponse.json();
    
    const solPrice = {
      usd: priceData.solana.usd,
      eur: priceData.solana.eur,
      timestamp: new Date().toISOString()
    };
    
    console.log('  SOL Price: $' + solPrice.usd + ' / €' + solPrice.eur);
    
    // Measure local server metrics (technical capacity)
    const os = require('os');
    const serverMetrics = {
      base_price: solPrice,
      cpu_count: os.cpus().length,
      total_memory_gb: (os.totalmem() / 1024 / 1024 / 1024).toFixed(2),
      free_memory_gb: (os.freemem() / 1024 / 1024 / 1024).toFixed(2),
      uptime_hours: (os.uptime() / 3600).toFixed(2),
      load_average: os.loadavg()[0].toFixed(2),
      timestamp: new Date().toISOString()
    };
    
    console.log('  Server: ' + serverMetrics.cpu_count + ' CPUs, ' + serverMetrics.free_memory_gb + '/' + serverMetrics.total_memory_gb + ' GB free');
    console.log('  Uptime: ' + serverMetrics.uptime_hours + ' hours, Load: ' + serverMetrics.load_average);
    
    // Update all Solana Blobs
    const result = await pool.query(`
      UPDATE blobs 
      SET 
        anchor_value = $1,
        anchor_data = $2,
        updated_at = NOW()
      WHERE chain = 'solana'
      RETURNING id, name
    `, [solPrice.usd, JSON.stringify(serverMetrics)]);
    
    console.log('  Updated ' + result.rowCount + ' Solana Blobs');
    
    // Log oracle event
    await pool.query(`
      INSERT INTO oracle_events (oracle_type, data, blobs_affected)
      VALUES ('solana', $1, $2)
    `, [JSON.stringify(serverMetrics), result.rowCount]);
    
    return serverMetrics;
  } catch (err) {
    console.error('  ❌ Solana Oracle error:', err.message);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════
// 🔮 MASTER ORACLE - Runs All
// ═══════════════════════════════════════════════════════════════

async function runAllOracles() {
  console.log('\n════════════════════════════════════════');
  console.log('🔮 GREENBANAANAS ORACLES - ' + new Date().toISOString());
  console.log('════════════════════════════════════════');
  
  const results = {
    bitcoin: await bitcoinOracle(),
    ethereum: await ethereumOracle(),
    solana: await solanaOracle()
  };
  
  console.log('\n✅ All oracles complete\n');
  return results;
}

// ═══════════════════════════════════════════════════════════════
// 🗄️ DATABASE SETUP
// ═══════════════════════════════════════════════════════════════

async function setupDatabase() {
  console.log('🗄️ Setting up oracle tables...');
  
  // Create blobs table if not exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS blobs (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      chain VARCHAR(50) NOT NULL,
      blob_type VARCHAR(50),
      anchor_value DECIMAL(20, 8),
      anchor_data JSONB,
      state JSONB DEFAULT '{}',
      history JSONB DEFAULT '[]',
      owner_address VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
  
  // Create oracle_events table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS oracle_events (
      id SERIAL PRIMARY KEY,
      oracle_type VARCHAR(50) NOT NULL,
      data JSONB,
      blobs_affected INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  
  // Create some sample blobs if none exist
  const { rows } = await pool.query('SELECT COUNT(*) FROM blobs');
  if (parseInt(rows[0].count) === 0) {
    console.log('📦 Creating sample blobs...');
    
    await pool.query(`
      INSERT INTO blobs (name, chain, blob_type) VALUES
      ('Genesis Land', 'bitcoin', 'land'),
      ('Block 0 Territory', 'bitcoin', 'territory'),
      ('Founder Factory', 'bitcoin', 'asset'),
      ('Pioneer', 'ethereum', 'human'),
      ('Builder', 'ethereum', 'human'),
      ('Mentor', 'ethereum', 'human'),
      ('Main Server', 'solana', 'compute'),
      ('Storage Node', 'solana', 'storage'),
      ('Network Hub', 'solana', 'bandwidth')
    `);
    
    console.log('✅ Sample blobs created');
  }
  
  console.log('✅ Database ready\n');
}

// ═══════════════════════════════════════════════════════════════
// 🚀 MAIN
// ═══════════════════════════════════════════════════════════════

async function main() {
  console.log('🍌 Greenbanaanas Oracle System Starting...\n');
  
  await setupDatabase();
  
  // Run once immediately
  await runAllOracles();
    const { runRealityEngine } = require("./engine.js");
    await runRealityEngine();;
  
  // Schedule: Every hour
  cron.schedule('0 * * * *', async () => {
    await runAllOracles();
    const { runRealityEngine } = require("./engine.js");
    await runRealityEngine();;
  });
  
  console.log('⏰ Scheduled: Oracles run every hour');
  console.log('🔮 Oracle system online!\n');
}

main().catch(console.error);

// Run Reality Engine after Oracle updates
const { runRealityEngine } = require('./engine.js');

// Add to the end of runAllOracles:
async function runAllOraclesWithEngine() {
  await runAllOracles();
    const { runRealityEngine } = require("./engine.js");
    await runRealityEngine();;
  await runRealityEngine();
}
