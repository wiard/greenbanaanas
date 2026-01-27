const { ethers } = require('hardhat');

async function main() {
    console.log('🚀 Deploying ECHONFT...');
    
    const [deployer] = await ethers.getSigners();
    console.log('Deployer:', deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log('Balance:', ethers.formatEther(balance), 'ETH');
    
    // Deploy ECHONFT
    const ECHONFT = await ethers.getContractFactory('ECHONFT');
    const echonft = await ECHONFT.deploy();
    await echonft.waitForDeployment();
    
    const address = await echonft.getAddress();
    console.log('✅ ECHONFT deployed to:', address);
    
    // Mint 3 test ECHOs matching our database
    console.log('\n🎨 Minting test ECHOs...');
    
    const echos = [
        { name: 'Echo Alpha', uri: 'ipfs://QmEchoAlpha' },
        { name: 'Echo Beta', uri: 'ipfs://QmEchoBeta' },
        { name: 'Echo Gamma', uri: 'ipfs://QmEchoGamma' }
    ];
    
    for (let i = 0; i < echos.length; i++) {
        const tx = await echonft.mint(deployer.address, echos[i].name, echos[i].uri);
        await tx.wait();
        console.log(`✅ Minted #${i + 1}: ${echos[i].name}`);
    }
    
    const totalSupply = await echonft.totalSupply();
    console.log('\n📊 Total supply:', totalSupply.toString());
    
    // Save address to .env
    console.log('\n💾 Add to .env:');
    console.log(`ECHO_NFT_ADDRESS=${address}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
