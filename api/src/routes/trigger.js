const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');

const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);

// Contract ABIs (minimaal)
const ECHO_REGISTRY_ABI = [
  'function registerECHO(address echoAddress, string echoId, string metadata) external',
  'function mintReward(address to, uint256 amount, string reason) external returns (uint256)'
];

const LAND_REGISTRY_ABI = [
  'function registerParcel(string parcelId, string metadata) external',
  'function claimParcel(string parcelId, address claimer) external'
];

const BURNER_PHONE_ABI = [
  'function registerPhone(string phoneId, string metadata) external',
  'function mintPhone(string phoneId, address to) external returns (uint256)'
];

// 1. Race Win: +1000 $ECH
router.post('/race-win', async (req, res) => {
  try {
    console.log('🏎️ Race win triggered...');
    
    const echoRegistry = new ethers.Contract(
      process.env.ECHO_REGISTRY_ADDRESS,
      ECHO_REGISTRY_ABI,
      wallet
    );
    
    const tx = await echoRegistry.mintReward(
      '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1',
      ethers.parseEther('1000'),
      `race-${Date.now()}`
    );
    
    const receipt = await tx.wait();
    console.log('✅ Race win complete:', receipt.hash);
    
    res.json({ success: true, txHash: receipt.hash });
  } catch (error) {
    console.error('Race win error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 2. Claim Parcel: -500 $ECH
router.post('/claim-parcel', async (req, res) => {
  try {
    console.log('🏗️ Parcel claim triggered...');
    
    const landRegistry = new ethers.Contract(
      process.env.LAND_REGISTRY_ADDRESS,
      LAND_REGISTRY_ABI,
      wallet
    );
    
    const parcelId = `PARCEL-${Date.now()}`;
    
    // Register first
    await landRegistry.registerParcel(
      parcelId,
      JSON.stringify({ type: 'residential', size: 500 })
    );
    
    // Then claim
    const tx = await landRegistry.claimParcel(
      parcelId,
      '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1'
    );
    
    const receipt = await tx.wait();
    console.log('✅ Parcel claimed:', receipt.hash);
    
    res.json({ success: true, txHash: receipt.hash });
  } catch (error) {
    console.error('Claim error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 3. Mint Phone: -500 $ECH
router.post('/mint-phone', async (req, res) => {
  try {
    console.log('📱 Phone mint triggered...');
    
    const burnerPhone = new ethers.Contract(
      process.env.BURNER_PHONE_ADDRESS,
      BURNER_PHONE_ABI,
      wallet
    );
    
    const phoneId = `PHONE-${Date.now()}`;
    
    // Register first
    await burnerPhone.registerPhone(
      phoneId,
      JSON.stringify({ type: 'basic', tier: 1 })
    );
    
    // Then mint
    const tx = await burnerPhone.mintPhone(
      phoneId,
      '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1'
    );
    
    const receipt = await tx.wait();
    console.log('✅ Phone minted:', receipt.hash);
    
    res.json({ success: true, txHash: receipt.hash });
  } catch (error) {
    console.error('Mint phone error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
