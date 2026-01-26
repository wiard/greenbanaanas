const hre = require("hardhat");

async function main() {
  console.log("🍌 Deploying Greenbanaanas ECH Economy...\n");

  // Get deployer
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());
  console.log();

  // Deploy ECHToken
  console.log("Deploying ECHToken...");
  const ECHToken = await hre.ethers.getContractFactory("ECHToken");
  const echToken = await ECHToken.deploy();
  await echToken.waitForDeployment();
  const echAddress = await echToken.getAddress();
  console.log("✅ ECHToken deployed to:", echAddress);
  console.log();

  // Deploy ECHORegistry
  console.log("Deploying ECHORegistry...");
  const ECHORegistry = await hre.ethers.getContractFactory("ECHORegistry");
  const echoRegistry = await ECHORegistry.deploy();
  await echoRegistry.waitForDeployment();
  const echoAddress = await echoRegistry.getAddress();
  console.log("✅ ECHORegistry deployed to:", echoAddress);
  console.log();

  // Setup roles
  console.log("Setting up roles...");
  const MINTER_ROLE = await echToken.MINTER_ROLE();
  const BURNER_ROLE = await echToken.BURNER_ROLE();
  const RECORDER_ROLE = await echoRegistry.RECORDER_ROLE();

  // Grant roles to deployer (for testing)
  await echToken.grantRole(MINTER_ROLE, deployer.address);
  await echToken.grantRole(BURNER_ROLE, deployer.address);
  await echoRegistry.grantRole(RECORDER_ROLE, deployer.address);
  
  console.log("✅ Roles granted to deployer");
  console.log();

  // Summary
  console.log("🎉 Deployment Summary:");
  console.log("═══════════════════════════════════════");
  console.log("ECHToken:       ", echAddress);
  console.log("ECHORegistry:   ", echoAddress);
  console.log("Deployer:       ", deployer.address);
  console.log("═══════════════════════════════════════");
  console.log();
  console.log("Add these to your .env:");
  console.log(`ECH_TOKEN_ADDRESS=${echAddress}`);
  console.log(`ECHO_REGISTRY_ADDRESS=${echoAddress}`);
  console.log();

  // Verify initial state
  console.log("Verifying initial state...");
  const maxSupply = await echToken.MAX_SUPPLY();
  const dailyEmission = await echToken.YEAR_1_DAILY();
  console.log("Max Supply:", hre.ethers.formatEther(maxSupply), "ECH");
  console.log("Year 1 Daily:", hre.ethers.formatEther(dailyEmission), "ECH");
  console.log();
  
  console.log("✅ All done! Ready to integrate with Greenbanaanas.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
