const { completeRace } = require('./competition-manager-blockchain');

async function test() {
  console.log("🧪 Testing race reward with blockchain...\n");
  
  // You'll need to create a test race and driver first
  // For now, this shows the structure
  
  try {
    await completeRace('test_race_001', 'test_driver_001', 125.5);
    console.log("\n✅ Test passed!");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

test();
