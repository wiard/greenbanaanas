const { txToParcel, blockToTerritory } = require('./bitcoin-parser');
const { saveParcel, saveTerritory, getTerritoryStats } = require('./database-integration');
const axios = require('axios');

const BLOCKSTREAM_API = 'https://blockstream.info/testnet/api';

async function getLatestBlockHash() {
  const response = await axios.get(`${BLOCKSTREAM_API}/blocks/tip/hash`);
  return response.data;
}

async function discoverAndSaveTerritory(blockHash) {
  console.log('\n🔍 Discovering territory from Bitcoin block...');
  
  // Convert block to territory
  const territory = await blockToTerritory(blockHash);
  
  if (!territory) {
    console.error('❌ Failed to create territory');
    return null;
  }
  
  // Save territory
  console.log('\n💾 Saving to database...');
  await saveTerritory(territory);
  
  // Save each parcel
  for (const parcel of territory.parcels) {
    await saveParcel(parcel);
  }
  
  console.log('\n✅ Territory and parcels saved!');
  
  // Show stats
  const stats = await getTerritoryStats();
  console.log('\n📊 Blockamotoverse Stats:');
  console.log(`   Total Territories: ${stats.total_territories}`);
  console.log(`   Total Parcels: ${stats.total_parcels}`);
  console.log(`   Total Value: ${parseFloat(stats.total_value_btc).toFixed(8)} BTC`);
  console.log(`   Latest Block: ${stats.latest_block}`);
  
  return territory;
}

async function demo() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🍌 BLOCKAMOTOVERSE: Discovery & Storage Demo');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  const latestBlock = await getLatestBlockHash();
  console.log(`📡 Latest Bitcoin testnet block: ${latestBlock.substring(0, 16)}...`);
  
  await discoverAndSaveTerritory(latestBlock);
  
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅ SUCCESS: Bitcoin → Database → Blockamotoverse');
  console.log('═══════════════════════════════════════════════════════════');
}

if (require.main === module) {
  demo().catch(console.error).finally(() => process.exit(0));
}

module.exports = { discoverAndSaveTerritory };
