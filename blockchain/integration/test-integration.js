const BlockchainIntegration = require('./BlockchainIntegration');
require('dotenv').config({ path: '../.env' });

async function test() {
  console.log("🧪 Testing BlockchainIntegration...\n");
  
  const blockchain = new BlockchainIntegration({
    rpcUrl: process.env.SEPOLIA_RPC_URL,
    privateKey: process.env.DEPLOYER_PRIVATE_KEY,
    echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
    echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS
  });
  
  const testWallet = "0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1";
  
  // Test 1: Race win
  console.log("1️⃣ Testing race win reward...");
  await blockchain.onRaceWon(testWallet, {
    raceId: 'race_001',
    difficulty: 'legendary',
    completionTime: 125.5
  });
  
  // Test 2: Parcel stake
  console.log("\n2️⃣ Testing parcel stake...");
  await blockchain.onParcelStaked(testWallet, {
    transaction_id: 'tx_abc123',
    blockHeight: 50000,
    coordinates: { x: 100, y: 200 }
  });
  
  // Test 3: Check balance
  console.log("\n3️⃣ Checking balance...");
  const balance = await blockchain.getBalance(testWallet);
  const resonance = await blockchain.getResonance(testWallet);
  
  console.log(`\n💰 Final Status:`);
  console.log(`Balance: ${balance} $ECH`);
  console.log(`Resonance: ${resonance}/100`);
  
  console.log("\n✅ All tests passed!");
}

test().catch(console.error);
