// ... (keep everything the same until the parcel creation part)
// Just change the genesis section:

const bitcoin = require('bitcoinjs-lib');
const axios = require('axios');
const crypto = require('crypto');

const BLOCKSTREAM_API = 'https://blockstream.info/testnet/api';

function hashToCoordinates(txid) {
  const hash = crypto.createHash('sha256').update(txid).digest();
  const x = hash.readUInt32BE(0) % 100000;
  const y = hash.readUInt32BE(4) % 100000;
  const quadrant = parseInt(txid[0], 16) % 4;
  const quadrants = [
    { xMult: 1, yMult: 1 },
    { xMult: -1, yMult: 1 },
    { xMult: -1, yMult: -1 },
    { xMult: 1, yMult: -1 }
  ];
  
  return {
    x: x * quadrants[quadrant].xMult,
    y: y * quadrants[quadrant].yMult,
    quadrant: ['NE', 'NW', 'SW', 'SE'][quadrant]
  };
}

function calculateParcelSize(satoshis) {
  const baseSize = 100;
  const bonus = Math.floor(satoshis / 10000);
  return Math.min(baseSize + bonus, 1000);
}

function determineParcelType(tx) {
  const outputCount = tx.vout.length;
  const inputCount = tx.vin.length;
  
  if (outputCount === 1 && inputCount === 1) return 'residential';
  if (outputCount > 5) return 'commercial';
  if (tx.value > 100000000) return 'industrial';
  if (inputCount > 10) return 'agricultural';
  return 'vacant';
}

async function fetchTransaction(txid) {
  try {
    const response = await axios.get(`${BLOCKSTREAM_API}/tx/${txid}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching transaction:', error.message);
    return null;
  }
}

async function fetchBlock(blockHash) {
  try {
    const response = await axios.get(`${BLOCKSTREAM_API}/block/${blockHash}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching block:', error.message);
    return null;
  }
}

async function fetchBlockTransactions(blockHash) {
  try {
    const response = await axios.get(`${BLOCKSTREAM_API}/block/${blockHash}/txs`);
    return response.data;
  } catch (error) {
    console.error('Error fetching block txs:', error.message);
    return null;
  }
}

async function getLatestBlockHash() {
  try {
    const response = await axios.get(`${BLOCKSTREAM_API}/blocks/tip/hash`);
    return response.data;
  } catch (error) {
    console.error('Error fetching latest block:', error.message);
    return null;
  }
}

async function txToParcel(txid) {
  console.log(`\n🔍 Converting transaction to parcel: ${txid}`);
  
  const tx = await fetchTransaction(txid);
  if (!tx) return null;
  
  const totalValue = tx.vout.reduce((sum, output) => sum + output.value, 0);
  const owner = tx.vout[0]?.scriptpubkey_address || 'unknown';
  const coords = hashToCoordinates(txid);
  const size = calculateParcelSize(totalValue);
  const type = determineParcelType(tx);
  
  let block = null;
  let blockHeight = null;
  
  // Handle unconfirmed transactions
  if (tx.status.confirmed && tx.status.block_hash) {
    block = await fetchBlock(tx.status.block_hash);
    blockHeight = block?.height || null;
  }
  
  const parcel = {
    id: `PARCEL-${txid.substring(0, 16)}`,
    txid: txid,
    coordinates: coords,
    size: size,
    owner: owner,
    value_satoshis: totalValue,
    value_btc: (totalValue / 100000000).toFixed(8),
    type: type,
    
    genesis: {
      block_height: blockHeight,  // Can be null for unconfirmed
      block_hash: tx.status.block_hash || null,
      block_time: block?.timestamp || null,
      confirmations: tx.status.confirmed ? 'confirmed' : 'pending'
    },
    
    tx_details: {
      inputs: tx.vin.length,
      outputs: tx.vout.length,
      fee: tx.fee,
      weight: tx.weight
    },
    
    neighbors: [],
    
    extended: {
      buildings: null,
      customization: null,
      metadata_hash: crypto.createHash('sha256')
        .update(JSON.stringify({ txid, coords, size, type }))
        .digest('hex')
    }
  };
  
  console.log(`  ✅ Parcel created:`);
  console.log(`     Location: (${coords.x}, ${coords.y}) ${coords.quadrant}`);
  console.log(`     Size: ${size} units`);
  console.log(`     Type: ${type}`);
  console.log(`     Owner: ${owner.substring(0, 20)}...`);
  console.log(`     Value: ${parcel.value_btc} BTC`);
  console.log(`     Block: ${blockHeight || 'pending'}`);
  
  return parcel;
}

async function blockToTerritory(blockHash) {
  console.log(`\n🏗️  Converting block to territory: ${blockHash.substring(0, 16)}...`);
  
  const block = await fetchBlock(blockHash);
  if (!block) return null;
  
  const txs = await fetchBlockTransactions(blockHash);
  if (!txs) return null;
  
  console.log(`  Processing ${txs.length} transactions...`);
  
  const parcels = [];
  for (let i = 0; i < Math.min(10, txs.length); i++) {
    const parcel = await txToParcel(txs[i].txid);
    if (parcel) parcels.push(parcel);
  }
  
  const xs = parcels.map(p => p.coordinates.x);
  const ys = parcels.map(p => p.coordinates.y);
  
  const territory = {
    id: `TERRITORY-${block.height}`,
    block_hash: blockHash,
    block_height: block.height,
    timestamp: block.timestamp,
    
    bounds: {
      min_x: Math.min(...xs),
      max_x: Math.max(...xs),
      min_y: Math.min(...ys),
      max_y: Math.max(...ys)
    },
    
    parcels: parcels,
    total_parcels: txs.length,
    
    stats: {
      total_value_btc: parcels.reduce((sum, p) => sum + parseFloat(p.value_btc), 0).toFixed(8),
      residential: parcels.filter(p => p.type === 'residential').length,
      commercial: parcels.filter(p => p.type === 'commercial').length,
      industrial: parcels.filter(p => p.type === 'industrial').length,
      vacant: parcels.filter(p => p.type === 'vacant').length
    }
  };
  
  console.log(`\n  ✅ Territory created:`);
  console.log(`     Block Height: ${territory.block_height}`);
  console.log(`     Parcels: ${parcels.length}/${txs.length} (showing first 10)`);
  console.log(`     Total Value: ${territory.stats.total_value_btc} BTC`);
  console.log(`     Types: ${territory.stats.residential}R, ${territory.stats.commercial}C, ${territory.stats.industrial}I, ${territory.stats.vacant}V`);
  
  return territory;
}

async function demo() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🍌 BLOCKAMOTOVERSE: Bitcoin → Territory Converter');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');
  console.log('Concept: Bitcoin transactions become virtual land parcels');
  console.log('Method: Direct use of Bitcoin structure (NOT Ordinals)');
  console.log('Network: Bitcoin Testnet');
  console.log('');
  
  console.log('📡 Fetching latest Bitcoin testnet block...');
  const latestBlockHash = await getLatestBlockHash();
  
  if (!latestBlockHash) {
    console.error('❌ Failed to fetch latest block');
    return;
  }
  
  console.log(`✅ Latest block: ${latestBlockHash}`);
  
  const territory = await blockToTerritory(latestBlockHash);
  
  if (!territory) {
    console.error('❌ Failed to convert block to territory');
    return;
  }
  
  console.log('\n📍 Example Parcels:');
  console.log('═══════════════════════════════════════════════════════════');
  
  territory.parcels.slice(0, 3).forEach((parcel, i) => {
    console.log(`\n${i + 1}. ${parcel.id}`);
    console.log(`   Location: (${parcel.coordinates.x}, ${parcel.coordinates.y})`);
    console.log(`   Size: ${parcel.size} units`);
    console.log(`   Type: ${parcel.type}`);
    console.log(`   Value: ${parcel.value_btc} BTC`);
    console.log(`   TXID: ${parcel.txid}`);
  });
  
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅ BLOCKAMOTOVERSE PROOF OF CONCEPT: SUCCESS');
  console.log('═══════════════════════════════════════════════════════════');
}

module.exports = {
  txToParcel,
  blockToTerritory,
  hashToCoordinates,
  calculateParcelSize
};

if (require.main === module) {
  demo().catch(console.error);
}
