const hre = require("hardhat");

async function main() {
  console.log("🍌 Minting first $ECH tokens...\n");

  const [signer] = await hre.ethers.getSigners();
  console.log("Minting with:", signer.address);

  // Connect to deployed contract
  const ECHToken = await hre.ethers.getContractFactory("ECHToken");
  const echToken = ECHToken.attach(process.env.ECH_TOKEN_ADDRESS);

  // Mint 10,000 $ECH as test
  const amount = hre.ethers.parseEther("10000");
  
  console.log("Minting 10,000 $ECH...");
  const tx = await echToken.mint(signer.address, amount);
  console.log("Transaction sent:", tx.hash);
  
  console.log("Waiting for confirmation...");
  await tx.wait();
  
  console.log("✅ Mint successful!\n");

  // Check new balance
  const balance = await echToken.balanceOf(signer.address);
  const totalSupply = await echToken.totalSupply();
  
  console.log("💰 Updated Status:");
  console.log("Total Supply:", hre.ethers.formatEther(totalSupply), "ECH");
  console.log("Your Balance:", hre.ethers.formatEther(balance), "ECH");
  console.log();
  
  console.log("🎉 You now have $ECH tokens!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
