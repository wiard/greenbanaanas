#!/bin/bash
while true; do
  clear
  echo "🔄 Checking balance... (Ctrl+C to stop)"
  echo ""
  node << 'SCRIPT'
const { ethers } = require('ethers');
require('dotenv').config();

async function checkBalance() {
  try {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
    const balance = await provider.getBalance(wallet.address);
    
    console.log("Wallet:", wallet.address);
    console.log("Balance:", ethers.formatEther(balance), "ETH");
    console.log("");
    
    if (parseFloat(ethers.formatEther(balance)) >= 0.05) {
      console.log("✅ Ready to deploy!");
      console.log("");
      console.log("Run: npx hardhat run scripts/deploy.js --network sepolia");
    } else {
      console.log("⏳ Waiting for faucet...");
      console.log("");
      console.log("Get testnet ETH from:");
      console.log("- https://www.alchemy.com/faucets/ethereum-sepolia");
      console.log("- https://cloud.google.com/application/web3/faucet/ethereum/sepolia");
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

checkBalance();
SCRIPT
  sleep 10
done
