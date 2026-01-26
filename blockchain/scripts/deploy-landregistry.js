const hre = require("hardhat");

async function main() {
  console.log("🏗️ Deploying Blockamotoverse LandRegistry...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Get existing contracts
  const ECH_TOKEN = process.env.ECH_TOKEN_ADDRESS;
  const ECHO_REGISTRY = process.env.ECHO_REGISTRY_ADDRESS;
  
  console.log("Using existing contracts:");
  console.log("ECHToken:      ", ECH_TOKEN);
  console.log("ECHORegistry:  ", ECHO_REGISTRY);
  console.log();

  // Deploy LandRegistry
  console.log("Deploying LandRegistry...");
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistry.deploy(ECH_TOKEN, ECHO_REGISTRY);
  await landRegistry.waitForDeployment();
  
  const landAddress = await landRegistry.getAddress();
  console.log("✅ LandRegistry deployed to:", landAddress);
  console.log();

  // Grant BURNER_ROLE to LandRegistry on ECHToken
  console.log("Setting up permissions...");
  const echToken = await hre.ethers.getContractAt("ECHToken", ECH_TOKEN);
  const BURNER_ROLE = await echToken.BURNER_ROLE();
  
  const grantTx = await echToken.grantRole(BURNER_ROLE, landAddress);
  await grantTx.wait();
  console.log("✅ Granted BURNER_ROLE to LandRegistry");
  console.log();

  // Summary
  console.log("🎉 Deployment Summary:");
  console.log("═══════════════════════════════════════");
  console.log("LandRegistry:  ", landAddress);
  console.log("ECHToken:      ", ECH_TOKEN);
  console.log("ECHORegistry:  ", ECHO_REGISTRY);
  console.log("═══════════════════════════════════════");
  console.log();
  console.log("Add to your .env:");
  console.log(`LAND_REGISTRY_ADDRESS=${landAddress}`);
  console.log();
  
  console.log("📊 Claiming Costs:");
  console.log("  Claim Parcel:  500 $ECH");
  console.log("  Upgrade:       1,000 $ECH");
  console.log("  Merge:         2,000 $ECH");
  console.log("  Governance:    10,000 $ECH");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
