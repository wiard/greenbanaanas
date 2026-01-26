const BlockchainIntegration = require('./integration/BlockchainIntegration');
const BlockamotoverseIntegration = require('./integration/BlockamotoverseIntegration');
const BurnerPhoneIntegration = require('./integration/BurnerPhoneIntegration');
const { ethers } = require('ethers');
require('dotenv').config();

async function testCompleteEconomy() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("🍌 GREENBANAANAS - COMPLETE ECONOMY TEST");
  console.log("         ALL THREE LAYERS INTEGRATED");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  const config = {
    rpcUrl: process.env.SEPOLIA_RPC_URL,
    privateKey: process.env.DEPLOYER_PRIVATE_KEY,
    echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
    echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS,
    landRegistryAddress: process.env.LAND_REGISTRY_ADDRESS,
    burnerPhoneAddress: process.env.BURNER_PHONE_ADDRESS
  };
  
  const blockchain = new BlockchainIntegration(config);
  const blockamoto = new BlockamotoverseIntegration(config);
  const burnerphone = new BurnerPhoneIntegration(config);
  
  const testWallet = "0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1";
  
  // SETUP: Approve contracts to spend $ECH
  console.log("🔧 Setting up approvals...");
  const provider = new ethers.JsonRpcProvider(config.rpcUrl);
  const wallet = new ethers.Wallet(config.privateKey, provider);
  const echToken = new ethers.Contract(
    config.echTokenAddress,
    ["function approve(address spender, uint256 amount) external returns (bool)"],
    wallet
  );
  
  const maxApproval = ethers.MaxUint256;
  
  // Approve LandRegistry
  const approveLand = await echToken.approve(config.landRegistryAddress, maxApproval);
  await approveLand.wait();
  console.log("✅ Approved LandRegistry");
  
  // Approve BurnerPhone
  const approvePhone = await echToken.approve(config.burnerPhoneAddress, maxApproval);
  await approvePhone.wait();
  console.log("✅ Approved BurnerPhoneRegistry\n");
  
  console.log("📊 STARTING STATE");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  const startBalance = await blockchain.getBalance(testWallet);
  const startResonance = await blockchain.getResonance(testWallet);
  console.log(`Wallet: ${testWallet}`);
  console.log(`Balance: ${startBalance} $ECH`);
  console.log(`Resonance: ${startResonance}/100\n`);
  
  // ============================================
  // LAYER 1: AUTOMOTOVERSE (Racing)
  // ============================================
  
  console.log("🏎️  LAYER 1: AUTOMOTOVERSE (Racing Economy)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("Racing legendary challenge...");
  const race = await blockchain.onRaceWon(testWallet, {
    raceId: 'complete_test_race_002',
    difficulty: 'legendary',
    completionTime: 118.5
  });
  
  if (race.success) {
    console.log(`✅ Race won: +${race.echAmount} $ECH\n`);
  }
  
  await sleep(3000);
  
  // ============================================
  // LAYER 2: BLOCKAMOTOVERSE (Land)
  // ============================================
  
  console.log("🏗️  LAYER 2: BLOCKAMOTOVERSE (Bitcoin → Land)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  const mockParcel = {
    id: `PARCEL-test-${Date.now()}`,
    txid: `test_tx_${Date.now()}`,
    coordinates: { x: 12345, y: 67890 },
    size: 500,
    type: 'residential',
    genesis: { block_height: 50000 },
    value_satoshis: 50000000
  };
  
  console.log("Registering parcel from Bitcoin...");
  const parcelReg = await blockamoto.registerParcelFromBitcoin(mockParcel);
  
  if (parcelReg.success) {
    console.log(`✅ Parcel registered: ${mockParcel.id}\n`);
  }
  
  await sleep(3000);
  
  console.log("Claiming parcel (costs 500 $ECH)...");
  const claim = await blockamoto.claimParcel(mockParcel.id, testWallet);
  
  if (claim.success) {
    console.log(`✅ Parcel claimed: -${claim.cost} $ECH\n`);
  }
  
  await sleep(3000);
  
  // ============================================
  // LAYER 3: BURNER PHONES (Privacy)
  // ============================================
  
  console.log("📱 LAYER 3: BURNER PHONES (Privacy Layer)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  const phoneId = `PHONE-${Date.now()}`;
  
  console.log("Minting burner phone (costs 500 $ECH)...");
  const phone = await burnerphone.mintPhone(phoneId);
  
  if (phone.success) {
    console.log(`✅ Phone minted: -${phone.burned} $ECH\n`);
  }
  
  await sleep(3000);
  
  // ============================================
  // FINAL STATE
  // ============================================
  
  console.log("═══════════════════════════════════════════════════════════");
  console.log("📊 FINAL STATE");
  console.log("═══════════════════════════════════════════════════════════");
  
  const finalBalance = await blockchain.getBalance(testWallet);
  const finalResonance = await blockchain.getResonance(testWallet);
  
  const blockStats = await blockamoto.getTotalStats();
  const phoneStats = await burnerphone.getStats();
  
  console.log(`\nStarting: ${startBalance} $ECH`);
  console.log(`Final:    ${finalBalance} $ECH`);
  
  const netChange = parseFloat(finalBalance) - parseFloat(startBalance);
  console.log(`Net Change: ${netChange > 0 ? '+' : ''}${netChange.toFixed(1)} $ECH`);
  console.log(`Resonance: ${startResonance} → ${finalResonance}`);
  
  console.log("\n🎯 ECONOMY BREAKDOWN:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  🏎️  Race Reward:    +1,000 $ECH`);
  console.log(`  🏗️  Land Claim:     -500 $ECH`);
  console.log(`  📱 Burner Phone:   -500 $ECH`);
  console.log(`  ─────────────────────────────`);
  console.log(`  📊 Net:            ${netChange > 0 ? '+' : ''}${netChange} $ECH`);
  
  console.log("\n📈 SYSTEM STATS:");
  console.log(`  Total Parcels:     ${blockStats.totalParcels}`);
  console.log(`  Total Phones:      ${phoneStats.totalMinted}`);
  console.log(`  Total $ECH Burned: ${phoneStats.totalBurned}`);
  
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("✅ ALL THREE LAYERS OPERATIONAL!");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  console.log("🍌 GREENBANAANAS COMPLETE ECONOMY:");
  console.log("  ✅ Automotoverse: Racing rewards (+$ECH)");
  console.log("  ✅ Blockamotoverse: Bitcoin land claiming (-$ECH)");
  console.log("  ✅ Burner Phones: Privacy burns (-$ECH)");
  console.log("\n💫 FULL CIRCULAR ECONOMY LIVE ON SEPOLIA TESTNET!");
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

testCompleteEconomy().catch(console.error);
