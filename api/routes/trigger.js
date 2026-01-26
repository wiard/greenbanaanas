const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');

// Test wallet
const TEST_WALLET = process.env.DEPLOYER_PRIVATE_KEY;

// Mint tokens: +100 $ECH (simpelste om te testen)
router.post('/mint-tokens', async (req, res) => {
  try {
    console.log('💰 Triggering token mint...');
    
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    const wallet = new ethers.Wallet(TEST_WALLET, provider);
    
    const echToken = new ethers.Contract(
      process.env.ECH_TOKEN_ADDRESS,
      ['function mint(address to, uint256 amount, string reason) external'],
      wallet
    );
    
    const tx = await echToken.mint(
      '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1',
      ethers.parseEther('100'),
      'dashboard_trigger'
    );
    
    const receipt = await tx.wait();
    
    console.log('✅ Minted! TX:', receipt.hash);
    res.json({ success: true, txHash: receipt.hash });
  } catch (error) {
    console.error('Mint error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
