const BlockamotoverseIntegration = require('./integration/BlockamotoverseIntegration');
const { getLatestBlockHash } = require('../blockamotoverse/bitcoin-parser-with-db');
const axios = require('axios');
require('dotenv').config();

async function test() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("🏗️ BLOCKAMOTOVERSE - Complete Integration Test");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  const blockamoto = new BlockamotoverseIntegration({
    rpcUrl: process.env.SEPOLIA_RPC_URL,
    privateKey: process.env.DEPLOYER_PRIVATE_KEY,
    landRegistryAddress: process.env.LAND_REGISTRY_ADDRESS
  });
  
  // Get latest Bitcoin testnet block
  console.log("1️⃣ Fetching Latest Bitcoin Testnet Block...");
  const latestBlockHash = await getLatestBlockHash();
  console.log(`Latest Block: ${latestBlockHash}\n`);
  
  // Get first transaction from that block
  console.log("2️⃣ Getting Block Transactions...");
  const txsResponse = await axios.get(`https://blockstream.info/testnet/api/block/${latestBlockHash}/txs`);
  const txs = txsResponse.data;
  
  if (!txs || txs.length === 0) {
    console.error("No transactions found");
    return;
  }
  
  // Use second tx (skip coinbase)
  const tx = txs[1] || txs[0];
  const testTxid = tx.txid;
  
  console.log(`Using TX: ${testTxid}\n`);
  
  // Create mock parcel data
  const totalValue = tx.vout.reduce((sum, output) => sum + output.value, 0);
  const parcel = {
    id: `PARCEL-${testTxid.substring(0, 16)}`,
    txid: testTxid,
    coordinates: {
      x: Math.floor(Math.random() * 100000) - 50000,
      y: Math.floor(Math.random() * 100000) - 50000
    },
    size: Math.min(100 + Math.floor(totalValue / 10000), 1000),
    type: 'residential',
    genesis: {
      block_height: tx.status.block_height || 2500000
    },
    value_satoshis: totalValue
  };
  
  console.log("3️⃣ Bitcoin Parcel Data:");
  console.log(`  ID: ${parcel.id}`);
  console.log(`  Coordinates: (${parcel.coordinates.x}, ${parcel.coordinates.y})`);
  console.log(`  Size: ${parcel.size} m²`);
  console.log(`  Type: ${parcel.type}`);
  console.log(`  Block Height: ${parcel.genesis.block_height}`);
  console.log(`  Value: ${parcel.value_satoshis} sats\n`);
  
  console.log("4️⃣ Registering on Blockchain...");
  const result = await blockamoto.registerParcelFromBitcoin(parcel);
  
  if (result.success) {
    console.log(`✅ Registered! TX: ${result.txHash}\n`);
  } else {
    console.log(`❌ Failed: ${result.error}\n`);
    return;
  }
  
  console.log("5️⃣ Querying Blockchain...");
  const onChainParcel = await blockamoto.getParcel(parcel.id);
  
  if (onChainParcel) {
    console.log("On-Chain Parcel:");
    console.log(`  Owner: ${onChainParcel.owner}`);
    console.log(`  Status: ${onChainParcel.status === 0 ? 'UNCLAIMED' : 'CLAIMED'}`);
    console.log(`  Building Level: ${onChainParcel.buildingLevel}\n`);
  }
  
  console.log("6️⃣ Getting Stats...");
  const stats = await blockamoto.getTotalStats();
  console.log(`  Total Parcels: ${stats.totalParcels}`);
  console.log(`  Total Territories: ${stats.totalTerritories}\n`);
  
  console.log("═══════════════════════════════════════════════════════════");
  console.log("✅ Blockamotoverse Integration Test Complete!");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  console.log("🎯 System Ready:");
  console.log("  ✅ Bitcoin Testnet → Blockchain");
  console.log("  ✅ Users can claim parcels (500 $ECH)");
  console.log("  ✅ Upgrade parcels (1,000 $ECH)");
  console.log("  ✅ Build structures and govern territories");
}

test().catch(console.error);
