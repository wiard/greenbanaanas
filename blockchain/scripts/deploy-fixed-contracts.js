const hre = require("hardhat");

async function main() {
  console.log("🔥 Redeploying Fixed Contracts...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "ETH\n");

  const ECH_TOKEN = process.env.ECH_TOKEN_ADDRESS;
  const ECHO_REGISTRY = process.env.ECHO_REGISTRY_ADDRESS;
  
  console.log("Using existing:");
  console.log("ECHToken:      ", ECH_TOKEN);
  console.log("ECHORegistry:  ", ECHO_REGISTRY);
  console.log();

  // Deploy LandRegistry
  console.log("1️⃣ Deploying LandRegistry (FIXED)...");
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistry.deploy(ECH_TOKEN, ECHO_REGISTRY);
  await landRegistry.waitForDeployment();
  const landAddress = await landRegistry.getAddress();
  console.log("✅ LandRegistry:", landAddress);

  // Deploy BurnerPhoneRegistry
  console.log("\n2️⃣ Deploying BurnerPhoneRegistry (FIXED)...");
  const BurnerPhoneRegistry = await hre.ethers.getContractFactory("BurnerPhoneRegistry");
  const burnerPhone = await BurnerPhoneRegistry.deploy(ECH_TOKEN, ECHO_REGISTRY);
  await burnerPhone.waitForDeployment();
  const phoneAddress = await burnerPhone.getAddress();
  console.log("✅ BurnerPhoneRegistry:", phoneAddress);

  // Grant permissions
  console.log("\n3️⃣ Setting up permissions...");
  const echToken = await hre.ethers.getContractAt("ECHToken", ECH_TOKEN);
  const BURNER_ROLE = await echToken.BURNER_ROLE();
  
  const grantLand = await echToken.grantRole(BURNER_ROLE, landAddress);
  await grantLand.wait();
  console.log("✅ Granted BURNER_ROLE to LandRegistry");
  
  const grantPhone = await echToken.grantRole(BURNER_ROLE, phoneAddress);
  await grantPhone.wait();
  console.log("✅ Granted BURNER_ROLE to BurnerPhoneRegistry");

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("🎉 DEPLOYMENT COMPLETE!");
  console.log("═══════════════════════════════════════════════════════════");
  console.log("LandRegistry:         ", landAddress);
  console.log("BurnerPhoneRegistry:  ", phoneAddress);
  console.log("ECHToken:             ", ECH_TOKEN);
  console.log("ECHORegistry:         ", ECHO_REGISTRY);
  console.log("═══════════════════════════════════════════════════════════\n");
  
  console.log("Update your .env:");
  console.log(`LAND_REGISTRY_ADDRESS=${landAddress}`);
  console.log(`BURNER_PHONE_ADDRESS=${phoneAddress}`);
  console.log();
  console.log("🔥 Both contracts now use transfer-then-burn pattern!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
