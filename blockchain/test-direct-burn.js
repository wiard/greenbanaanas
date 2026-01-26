const { ethers } = require('ethers');
require('dotenv').config();

async function test() {
  console.log("🔥 Testing direct burn from contract...\n");
  
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
  
  const landRegistryAbi = [
    "function claimParcel(string parcelId) external"
  ];
  
  const blockamotoAbi = [
    "function registerParcel(string parcelId, string txid, int256 x, int256 y, uint256 size, uint256 blockHeight, uint256 valueSatoshis, uint8 parcelType) external"
  ];
  
  const blockamoto = new ethers.Contract(
    process.env.LAND_REGISTRY_ADDRESS,
    blockamotoAbi.concat(landRegistryAbi),
    wallet
  );
  
  // First register a test parcel
  console.log("1️⃣ Registering test parcel...");
  const testParcelId = `TEST-${Date.now()}`;
  
  try {
    const registerTx = await blockamoto.registerParcel(
      testParcelId,
      "test_tx_123",
      1000,
      2000,
      500,
      50000,
      50000000,
      1 // RESIDENTIAL
    );
    await registerTx.wait();
    console.log("✅ Parcel registered\n");
  } catch (error) {
    console.log("⚠️  Parcel might already exist\n");
  }
  
  // Now try to claim it
  console.log("2️⃣ Claiming parcel (this should work now)...");
  
  try {
    const claimTx = await blockamoto.claimParcel(testParcelId);
    console.log("TX sent, waiting for confirmation...");
    
    const receipt = await claimTx.wait();
    console.log("✅ SUCCESS! Parcel claimed!");
    console.log("TX:", receipt.hash);
    console.log("Gas used:", receipt.gasUsed.toString());
    
  } catch (error) {
    console.error("❌ Failed:", error.message);
    
    // Try to get more details
    if (error.data) {
      console.log("\nError data:", error.data);
    }
  }
}

test().catch(console.error);
