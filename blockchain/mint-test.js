require('dotenv').config();
const { ethers } = require('ethers');

async function main() {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
    
    const ECHONFT_ABI = [
        'function mint(address to, string memory name, string memory tokenURI) returns (uint256)',
        'function totalSupply() view returns (uint256)'
    ];
    
    const echonft = new ethers.Contract(
        process.env.ECHO_NFT_ADDRESS,
        ECHONFT_ABI,
        wallet
    );
    
    console.log('🎨 Minting new ECHO NFT...');
    console.log('   Contract:', process.env.ECHO_NFT_ADDRESS);
    
    const tx = await echonft.mint(
        wallet.address,
        'Echo Delta',
        'ipfs://QmEchoDelta'
    );
    
    console.log('   TX:', tx.hash);
    console.log('   Waiting for confirmation...');
    
    await tx.wait();
    
    const totalSupply = await echonft.totalSupply();
    console.log('✅ Minted! Total supply now:', totalSupply.toString());
    console.log('');
    console.log('🔄 NFT Sync Service should auto-detect this!');
    console.log('   Check database in ~10 seconds...');
}

main().catch(console.error);
