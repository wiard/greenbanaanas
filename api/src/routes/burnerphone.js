const express = require('express');
const router = express.Router();
const BlockchainIntegration = require('../../../integration/BlockchainIntegration');
require('dotenv').config({ path: '../../../.env' });

const blockchain = new BlockchainIntegration({
  rpcUrl: process.env.SEPOLIA_RPC_URL,
  privateKey: process.env.MINTER_PRIVATE_KEY,
  echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
  echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS
});

// Mint burner phone
router.post('/mint', async (req, res) => {
  try {
    const { playerWallet, phoneId } = req.body;
    
    console.log(`📱 Minting burner phone for ${playerWallet}...`);
    
    const result = await blockchain.onBurnerPhoneMinted(playerWallet, {
      phoneId: phoneId || `PHONE-${Date.now()}`
    });
    
    if (result.success) {
      res.json({
        success: true,
        burned: result.burned,
        message: `Burner phone minted! ${result.burned} $ECH burned`
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Burner phone mint error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Check if player can afford burner phone
router.get('/can-afford/:wallet', async (req, res) => {
  try {
    const balance = await blockchain.getBalance(req.params.wallet);
    const canAfford = parseFloat(balance) >= 500;
    
    res.json({
      balance,
      required: 500,
      canAfford
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
