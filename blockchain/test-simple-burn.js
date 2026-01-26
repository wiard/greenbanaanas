const { ethers } = require('ethers');
require('dotenv').config();

async function test() {
  console.log("🔍 Debugging burn issue...\n");
  
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
  
  const echToken = new ethers.Contract(
    process.env.ECH_TOKEN_ADDRESS,
    [
      "function balanceOf(address) view returns (uint256)",
      "function allowance(address owner, address spender) view returns (uint256)",
      "function hasRole(bytes32 role, address account) view returns (bool)",
      "function BURNER_ROLE() view returns (bytes32)"
    ],
    wallet
  );
  
  const landRegistry = process.env.LAND_REGISTRY_ADDRESS;
  const burnerPhone = process.env.BURNER_PHONE_ADDRESS;
  
  console.log("Checking permissions...");
  
  const burnerRole = await echToken.BURNER_ROLE();
  console.log("BURNER_ROLE:", burnerRole);
  
  const landHasRole = await echToken.hasRole(burnerRole, landRegistry);
  const phoneHasRole = await echToken.hasRole(burnerRole, burnerPhone);
  
  console.log("LandRegistry has BURNER_ROLE:", landHasRole);
  console.log("BurnerPhone has BURNER_ROLE:", phoneHasRole);
  
  const balance = await echToken.balanceOf(wallet.address);
  console.log("\nBalance:", ethers.formatEther(balance), "$ECH");
  
  const landAllowance = await echToken.allowance(wallet.address, landRegistry);
  const phoneAllowance = await echToken.allowance(wallet.address, burnerPhone);
  
  console.log("Allowance for LandRegistry:", ethers.formatEther(landAllowance));
  console.log("Allowance for BurnerPhone:", ethers.formatEther(phoneAllowance));
}

test().catch(console.error);
