const { ethers } = require('ethers');
require('dotenv').config();

async function quickTest() {
  console.log('🧪 Quick burn test...\n');
  
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
  
  const echToken = new ethers.Contract(
    process.env.ECH_TOKEN_ADDRESS,
    ["function mint(address to, uint256 amount, string reason) external"],
    wallet
  );
  
  console.log('💰 Minting 100 $ECH (this will emit event!)...');
  const tx = await echToken.mint(
    wallet.address,
    ethers.parseEther('100'),
    'test_mint'
  );
  
  console.log('⏳ Waiting for confirmation...');
  await tx.wait();
  
  console.log('✅ Minted! Event emitted!');
  console.log('📊 Check dashboard NOW!');
  console.log('TX:', tx.hash);
}

quickTest().catch(console.error);
