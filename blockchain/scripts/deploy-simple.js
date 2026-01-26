const hre = require("hardhat");

async function main() {
  console.log("🔥 Deploying SIMPLE contracts...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const ECH_TOKEN = process.env.ECH_TOKEN_ADDRESS;
  const ECHO_REGISTRY = process.env.ECHO_REGISTRY_ADDRESS;

  // Deploy LandRegistry
  console.log("1️⃣ Deploying LandRegistry (SIMPLE)...");
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const land = await LandRegistry.deploy(ECH_TOKEN, ECHO_REGISTRY);
  await land.waitForDeployment();
  const landAddr = await land.getAddress();
  console.log("✅ LandRegistry:", landAddr);

  // Deploy BurnerPhone
  console.log("\n2️⃣ Deploying BurnerPhone (SIMPLE)...");
  const BurnerPhone = await hre.ethers.getContractFactory("BurnerPhoneRegistry");
  const phone = await BurnerPhone.deploy(ECH_TOKEN);
  await phone.waitForDeployment();
  const phoneAddr = await phone.getAddress();
  console.log("✅ BurnerPhone:", phoneAddr);

  // Grant BURNER_ROLE
  console.log("\n3️⃣ Granting permissions...");
  const ech = await hre.ethers.getContractAt("ECHToken", ECH_TOKEN);
  const BURNER_ROLE = await ech.BURNER_ROLE();
  
  await (await ech.grantRole(BURNER_ROLE, landAddr)).wait();
  console.log("✅ Land has BURNER_ROLE");
  
  await (await ech.grantRole(BURNER_ROLE, phoneAddr)).wait();
  console.log("✅ Phone has BURNER_ROLE");

  console.log("\n🎉 DONE!");
  console.log("LandRegistry:  ", landAddr);
  console.log("BurnerPhone:   ", phoneAddr);
  console.log(`\nLAND_REGISTRY_ADDRESS=${landAddr}`);
  console.log(`BURNER_PHONE_ADDRESS=${phoneAddr}`);
}

main().then(() => process.exit(0)).catch(console.error);
