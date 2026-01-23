const pool = require('../db/connection');

async function checkUsage() {
  const today = new Date().toISOString().split('T')[0];
  
  const result = await pool.query(
    "SELECT COUNT(*) as count FROM quest_scenarios WHERE created_at::date = $1",
    [today]
  );
  
  const count = parseInt(result.rows[0].count);
  const estimatedCost = count * 0.02; // $0.02 per scenario
  
  console.log(`📊 Today's usage: ${count} scenarios = ~$${estimatedCost.toFixed(2)}`);
  
  if (count > 50) {
    console.log('⚠️  WARNING: High usage today!');
  }
}

checkUsage().then(() => process.exit());
