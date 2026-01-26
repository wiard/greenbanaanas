const { txToParcel, blockToTerritory } = require('./bitcoin-parser');
const { saveParcel, saveTerritory, getTerritoryStats } = require('./database-integration');
const axios = require('axios');

// === NEW: Blockchain Integration ===
const BlockchainIntegration = require('../integration/BlockchainIntegration');
require('dotenv').config({ path: '../.env' });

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
  console.warn('⚠️  Blockchain integration disabled');
}
// ===================================

const BLOCKSTREAM_API = 'https://blockstream.info/testnet/api';

async function getLatestBlockHash() {
  const response = await axios.get(`${BLOCKSTREAM_API}/blocks/tip/hash`);
  return response.data;
}

async function discoverAndSaveTerritory(blockHash, playerWallet = null) {
  console.log('\n🔍 Discovering territory from Bitcoin block...');
  
  const territory = await blockToTerritory(blockHash);
  
  if (!territory) {
    console.error('❌ Failed to create territory');
    return null;
  }
  
  console.log('\n💾 Saving to database...');
  await saveTerritory(territory);
  
  for (const parcel of territory.parcels) {
    await saveParcel(parcel);
    
    // === NEW: Blockchain Reward for Parcel Stake ===
    if (blockchain && playerWallet) {
      console.log(`\n🏗️ Processing parcel stake reward...`);
      
      const result = await blockchain.onParcelStaked(playerWallet, {
        transaction_id: parcel.transaction_id,
        blockHeight: territory.block_height,
        coordinates: { x: parcel.x, y: parcel.y }
      });
      
      if (result.success) {
        console.log(`✅ Parcel reward: ${result.echAmount} $ECH`);
      }
    }
    // ===========================================
  }
  
  console.log('\n✅ Territory and parcels saved!');
  
  const stats = await getTerritoryStats();
  console.log('\n📊 Blockamotoverse Stats:');
  console.log(`   Total Territories: ${stats.total_territories}`);
  console.log(`   Total Parcels: ${stats.total_parcels}`);
  console.log(`   Total Value: ${parseFloat(stats.total_value_btc).toFixed(8)} BTC`);
  
  return territory;
}

module.exports = { discoverAndSaveTerritory, getLatestBlockHash };
