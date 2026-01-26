const BlockamotoverseIntegration = require('./integration/BlockamotoverseIntegration');
require('dotenv').config();

async function testLiveEvent() {
  console.log('🧪 Testing live blockchain event...\n');
  
  const config = {
    rpcUrl: process.env.SEPOLIA_RPC_URL,
    privateKey: process.env.DEPLOYER_PRIVATE_KEY,
    landRegistryAddress: process.env.LAND_REGISTRY_ADDRESS
  };
  
  const blockamoto = new BlockamotoverseIntegration(config);
  
  // Register a parcel
  const testParcel = {
    id: `PARCEL-live-test-${Date.now()}`,
    txid: `test_${Date.now()}`,
    coordinates: { x: 99999, y: 88888 },
    size: 500,
    type: 'residential',
    genesis: { block_height: 50000 },
    value_satoshis: 50000000
  };
  
  console.log('1️⃣ Registering test parcel...');
  await blockamoto.registerParcelFromBitcoin(testParcel);
  
  console.log('\n2️⃣ Claiming parcel (this will emit blockchain event!)...');
  const userWallet = '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1';
  const result = await blockamoto.claimParcel(testParcel.id, userWallet);
  
  if (result.success) {
    console.log('\n✅ SUCCESS!');
    console.log('📡 Event emitted on blockchain!');
    console.log('🎧 Event listener should pick this up!');
    console.log('📊 Check your dashboard at dashboard.greenbanaanas.com');
    console.log(`\nTX Hash: ${result.txHash}`);
  }
}

testLiveEvent().catch(console.error);
