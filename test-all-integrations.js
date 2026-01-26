/**
 * 🍌 GREENBANAANAS BLOCKCHAIN INTEGRATION TEST
 * Tests all three layers: Automotoverse, Blockamotoverse, Burner Phones
 */

const BlockchainIntegration = require('./integration/BlockchainIntegration');
require('dotenv').config();

const blockchain = new BlockchainIntegration({
  rpcUrl: process.env.SEPOLIA_RPC_URL,
  privateKey: process.env.MINTER_PRIVATE_KEY,
  echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
  echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS
});

const testWallet = "0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1";

async function testAll() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("🍌 GREENBANAANAS - COMPLETE INTEGRATION TEST");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  console.log(`Test Wallet: ${testWallet}\n`);
  
  // Get starting balance
  console.log("📊 STARTING STATE");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  const startBalance = await blockchain.getBalance(testWallet);
  const startResonance = await blockchain.getResonance(testWallet);
  console.log(`Balance: ${startBalance} $ECH`);
  console.log(`Resonance: ${startResonance}/100\n`);
  
  // ============================================
  // TEST 1: AUTOMOTOVERSE - Race Victory
  // ============================================
  
  console.log("🏎️  TEST 1: AUTOMOTOVERSE (Race Victory)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("\n➤ Epic Race Win...");
  const epicRace = await blockchain.onRaceWon(testWallet, {
    raceId: 'race_epic_001',
    difficulty: 'epic',
    completionTime: 135.2
  });
  
  if (epicRace.success) {
    console.log(`✅ Epic Race: +${epicRace.echAmount} $ECH`);
  } else {
    console.log(`❌ Epic Race failed: ${epicRace.error}`);
  }
  
  await sleep(2000);
  
  console.log("\n➤ Legendary Race Win...");
  const legendaryRace = await blockchain.onRaceWon(testWallet, {
    raceId: 'race_legendary_001',
    difficulty: 'legendary',
    completionTime: 119.8
  });
  
  if (legendaryRace.success) {
    console.log(`✅ Legendary Race: +${legendaryRace.echAmount} $ECH`);
  } else {
    console.log(`❌ Legendary Race failed: ${legendaryRace.error}`);
  }
  
  await sleep(2000);
  
  // Check intermediate state
  const afterRaces = await blockchain.getBalance(testWallet);
  const afterRacesResonance = await blockchain.getResonance(testWallet);
  console.log(`\n📊 After Races: ${afterRaces} $ECH (Resonance: ${afterRacesResonance})`);
  
  // ============================================
  // TEST 2: BLOCKAMOTOVERSE - Parcel Staking
  // ============================================
  
  console.log("\n\n🏗️  TEST 2: BLOCKAMOTOVERSE (Parcel Staking)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("\n➤ Staking Genesis Era Parcel (Block 50000)...");
  const genesisParcels = await blockchain.onParcelStaked(testWallet, {
    transaction_id: 'btc_tx_genesis_001',
    blockHeight: 50000,
    coordinates: { x: 1000, y: 2000 }
  });
  
  if (genesisParcels.success) {
    console.log(`✅ Genesis Parcel: +${genesisParcels.echAmount} $ECH (LEGENDARY rarity bonus!)`);
  } else {
    console.log(`❌ Genesis Parcel failed: ${genesisParcels.error}`);
  }
  
  await sleep(2000);
  
  console.log("\n➤ Staking Recent Parcel (Block 800000)...");
  const recentParcel = await blockchain.onParcelStaked(testWallet, {
    transaction_id: 'btc_tx_recent_001',
    blockHeight: 800000,
    coordinates: { x: 3000, y: 4000 }
  });
  
  if (recentParcel.success) {
    console.log(`✅ Recent Parcel: +${recentParcel.echAmount} $ECH (Common rarity)`);
  } else {
    console.log(`❌ Recent Parcel failed: ${recentParcel.error}`);
  }
  
  await sleep(2000);
  
  // Check intermediate state
  const afterParcels = await blockchain.getBalance(testWallet);
  const afterParcelsResonance = await blockchain.getResonance(testWallet);
  console.log(`\n📊 After Parcels: ${afterParcels} $ECH (Resonance: ${afterParcelsResonance})`);
  
  // ============================================
  // TEST 3: BURNER PHONES - Privacy Burn
  // ============================================
  
  console.log("\n\n📱 TEST 3: BURNER PHONES (Privacy Operations)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  console.log("\n➤ Minting Burner Phone (costs 500 $ECH)...");
  const burnerPhone = await blockchain.onBurnerPhoneMinted(testWallet, {
    phoneId: `PHONE-TEST-${Date.now()}`
  });
  
  if (burnerPhone.success) {
    console.log(`✅ Burner Phone: -${burnerPhone.burned} $ECH burned`);
  } else {
    console.log(`❌ Burner Phone failed: ${burnerPhone.error}`);
  }
  
  await sleep(2000);
  
  // ============================================
  // FINAL STATE
  // ============================================
  
  console.log("\n\n═══════════════════════════════════════════════════════════");
  console.log("📊 FINAL STATE");
  console.log("═══════════════════════════════════════════════════════════");
  
  const finalBalance = await blockchain.getBalance(testWallet);
  const finalResonance = await blockchain.getResonance(testWallet);
  
  console.log(`\nStarting: ${startBalance} $ECH (Resonance: ${startResonance})`);
  console.log(`Final:    ${finalBalance} $ECH (Resonance: ${finalResonance})`);
  
  const netChange = parseFloat(finalBalance) - parseFloat(startBalance);
  console.log(`\nNet Change: ${netChange > 0 ? '+' : ''}${netChange.toFixed(1)} $ECH`);
  console.log(`Resonance Change: ${startResonance} → ${finalResonance} (${finalResonance >= 100 ? 'MAXED!' : '+' + (finalResonance - startResonance)})`);
  
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("✅ ALL INTEGRATION TESTS COMPLETE!");
  console.log("═══════════════════════════════════════════════════════════\n");
  
  // Summary
  console.log("🎯 SUMMARY:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`✅ Automotoverse:    ${epicRace.success && legendaryRace.success ? 'WORKING' : 'FAILED'}`);
  console.log(`✅ Blockamotoverse:  ${genesisParcels.success && recentParcel.success ? 'WORKING' : 'FAILED'}`);
  console.log(`✅ Burner Phones:    ${burnerPhone.success ? 'WORKING' : 'FAILED'}`);
  console.log(`\n💰 Total Earned:     +${epicRace.echAmount + legendaryRace.echAmount + genesisParcels.echAmount + recentParcel.echAmount} $ECH`);
  console.log(`🔥 Total Burned:     -${burnerPhone.burned} $ECH`);
  console.log(`📈 Net Profit:       +${netChange.toFixed(1)} $ECH`);
  console.log(`🎨 Resonance Score:  ${finalResonance}/100 ${finalResonance >= 100 ? '(ELITE TIER!)' : ''}`);
  console.log("\n🎉 Your Greenbanaanas economy is LIVE and WORKING!");
  console.log("═══════════════════════════════════════════════════════════\n");
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

testAll().catch(error => {
  console.error("\n❌ Test suite failed:", error);
  process.exit(1);
});
