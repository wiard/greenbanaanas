const hre = require("hardhat");

async function main() {
  console.log("🍌 Recording first ECHO...\n");

  const [signer] = await hre.ethers.getSigners();
  const ECHORegistry = await hre.ethers.getContractFactory("ECHORegistry");
  const registry = ECHORegistry.attach(process.env.ECHO_REGISTRY_ADDRESS);

  // Record a test ECHO (legendary victory)
  const tx = await registry.recordECHO(
    signer.address,
    hre.ethers.parseEther("1000"),
    3, // ECHOType.LEGENDARY_VICTORY
    4, // Rarity.LEGENDARY
    JSON.stringify({ action: "test_race_win", race_id: "test_001" }),
    [hre.ethers.keccak256(hre.ethers.toUtf8Bytes("test_proof"))]
  );

  console.log("Transaction:", tx.hash);
  await tx.wait();
  console.log("✅ ECHO recorded!");

  // Check resonance
  const resonance = await registry.playerResonance(signer.address);
  console.log("Your Resonance:", resonance.toString());
}

main().catch(console.error);
