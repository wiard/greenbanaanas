const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
require('dotenv').config({ path: require('path').join(__dirname, '../../../blockchain/.env') });

const ECHONFT_ADDRESS = '0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5';
const ECHONFT_ABI = [
    'function mint(address to, string memory name, string memory tokenURI) returns (uint256)',
    'function totalSupply() view returns (uint256)'
];

// Public mint endpoint (server signs with deployer key)
router.post('/echo', async (req, res) => {
    const { name, toAddress } = req.body;
    
    if (!name || !toAddress) {
        return res.status(400).json({ error: 'Name and toAddress required' });
    }
    
    if (name.length > 20) {
        return res.status(400).json({ error: 'Name too long (max 20)' });
    }
    
    if (!ethers.isAddress(toAddress)) {
        return res.status(400).json({ error: 'Invalid address' });
    }
    
    try {
        const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
        const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
        const contract = new ethers.Contract(ECHONFT_ADDRESS, ECHONFT_ABI, wallet);
        
        console.log(`🎨 Minting ECHO "${name}" for ${toAddress}...`);
        
        const tokenURI = `ipfs://QmEcho${Date.now()}`;
        const tx = await contract.mint(toAddress, name, tokenURI);
        
        console.log(`📝 TX: ${tx.hash}`);
        
        const receipt = await tx.wait();
        
        const supply = await contract.totalSupply();
        
        res.json({
            success: true,
            tokenId: Number(supply),
            name: name,
            owner: toAddress,
            txHash: tx.hash
        });
        
    } catch (error) {
        console.error('Mint error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get total supply
router.get('/supply', async (req, res) => {
    try {
        const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
        const contract = new ethers.Contract(ECHONFT_ADDRESS, ECHONFT_ABI, provider);
        const supply = await contract.totalSupply();
        res.json({ totalSupply: Number(supply) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
