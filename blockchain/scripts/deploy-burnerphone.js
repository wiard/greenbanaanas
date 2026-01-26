const hre = require("hardhat");

async function main() {
  console.log("📱 Deploying BurnerPhoneRegistry...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "ETH\n");

  const ECH_TOKEN = process.env.ECH_TOKEN_ADDRESS;
  const ECHO_REGISTRY = process.env.ECHO_REGISTRY_ADDRESS;
  
  console.log("Using existing contracts:");
  console.log("ECHToken:      ", ECH_TOKEN);
  console.log("ECHORegistry:  ", ECHO_REGISTRY);
  console.log();

  console.log("Deploying BurnerPhoneRegistry...");
  const BurnerPhoneRegistry = await hre.ethers.getContractFactory("BurnerPhoneRegistry");
  const burnerPhone = await BurnerPhoneRegistry.deploy(ECH_TOKEN, ECHO_REGISTRY);
  await burnerPhone.waitForDeployment();
  
  const phoneAddress = await burnerPhone.getAddress();
  console.log("✅ BurnerPhoneRegistry deployed to:", phoneAddress);
  console.log();

  console.log("Setting up permissions...");
  const echToken = await hre.ethers.getContractAt("ECHToken", ECH_TOKEN);
  const BURNER_ROLE = await echToken.BURNER_ROLE();
  
  const grantTx = await echToken.grantRole(BURNER_ROLE, phoneAddress);
  await grantTx.wait();
  console.log("✅ Granted BURNER_ROLE to BurnerPhoneRegistry");
  console.log();

  console.log("🎉 Deployment Summary:");
  console.log("═══════════════════════════════════════");
  console.log("BurnerPhone:   ", phoneAddress);
  console.log("ECHToken:      ", ECH_TOKEN);
  console.log("ECHORegistry:  ", ECHO_REGISTRY);
  console.log("═══════════════════════════════════════");
  console.log();
  console.log("Add to your .env:");
  console.log(`BURNER_PHONE_ADDRESS=${phoneAddress}`);
  console.log();
  
  console.log("📊 Burner Phone Costs:");
  console.log("  Mint Phone:    500 $ECH (burned)");
  console.log("  Lifetime:      30 days");
  console.log("  Features:      Anonymous identity, private comms");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
