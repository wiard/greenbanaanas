require('dotenv').config();
const { ethers } = require('ethers');
const { Pool } = require('pg');

// Database connection
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'greenbanaanas',
    user: process.env.DB_USER || 'greenbanaanas',
    password: process.env.DB_PASSWORD
});

// Blockchain connection
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

const ECHONFT_ABI = [
    'function totalSupply() view returns (uint256)',
    'function ownerOf(uint256 tokenId) view returns (address)',
    'function echoNames(uint256 tokenId) view returns (string)',
    'function echoBirthBlock(uint256 tokenId) view returns (uint256)',
    'function tokenURI(uint256 tokenId) view returns (string)',
    'function getECHOInfo(uint256 tokenId) view returns (address owner, string name, uint256 birthBlock, string uri)',
    'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
    'event ECHOMinted(uint256 indexed tokenId, address indexed owner, string name)'
];

const echonft = new ethers.Contract(
    process.env.ECHO_NFT_ADDRESS,
    ECHONFT_ABI,
    provider
);

// Sync all NFTs to database
async function syncAllNFTs() {
    console.log('🔄 Starting NFT sync...');
    
    try {
        const totalSupply = await echonft.totalSupply();
        console.log(`📊 Total NFTs on-chain: ${totalSupply}`);
        
        for (let tokenId = 1; tokenId <= totalSupply; tokenId++) {
            try {
                const [owner, name, birthBlock, uri] = await echonft.getECHOInfo(tokenId);
                
                console.log(`  Syncing #${tokenId}: ${name} → ${owner.slice(0, 10)}...`);
                
                // Upsert to database
                await pool.query(`
                    INSERT INTO echoes (token_id, owner_address, name, created_at)
                    VALUES ($1, $2, $3, NOW())
                    ON CONFLICT (token_id) 
                    DO UPDATE SET 
                        owner_address = EXCLUDED.owner_address,
                        name = EXCLUDED.name,
                        updated_at = NOW()
                `, [tokenId, owner, name]);
                
            } catch (err) {
                console.error(`  ❌ Error syncing #${tokenId}:`, err.message);
            }
        }
        
        console.log('✅ Sync complete!');
        
    } catch (error) {
        console.error('❌ Sync error:', error);
    }
}

// Listen to Transfer events (real-time ownership updates)
function listenToTransfers() {
    console.log('👂 Listening to Transfer events...');
    
    echonft.on('Transfer', async (from, to, tokenId) => {
        console.log(`\n🔄 Transfer detected: #${tokenId}`);
        console.log(`   From: ${from}`);
        console.log(`   To:   ${to}`);
        
        // Update database
        await pool.query(`
            UPDATE echoes 
            SET owner_address = $1, updated_at = NOW()
            WHERE token_id = $2
        `, [to, tokenId]);
        
        console.log(`   ✅ Database updated!`);
    });
}

// Listen to Mint events
function listenToMints() {
    console.log('👂 Listening to Mint events...');
    
    echonft.on('ECHOMinted', async (tokenId, owner, name) => {
        console.log(`\n🎨 New ECHO minted!`);
        console.log(`   Token ID: ${tokenId}`);
        console.log(`   Owner: ${owner}`);
        console.log(`   Name: ${name}`);
        
        // Insert into database
        await pool.query(`
            INSERT INTO echoes (token_id, owner_address, name, created_at)
            VALUES ($1, $2, $3, NOW())
            ON CONFLICT (token_id) 
            DO UPDATE SET 
                owner_address = EXCLUDED.owner_address,
                name = EXCLUDED.name,
                updated_at = NOW()
        `, [tokenId, owner, name]);
        
        console.log(`   ✅ Added to database!`);
    });
}

// Main function
async function main() {
    console.log('═══════════════════════════════════════════════════');
    console.log('   🔗 GREENBANAANAS NFT SYNC SERVICE');
    console.log('═══════════════════════════════════════════════════');
    console.log(`Contract: ${process.env.ECHO_NFT_ADDRESS}`);
    console.log(`Database: ${process.env.DB_NAME}`);
    console.log('');
    
    // Initial sync
    await syncAllNFTs();
    
    // Start event listeners
    listenToTransfers();
    listenToMints();
    
    console.log('\n🟢 NFT Sync Service running...');
    console.log('   - Syncing ownership in real-time');
    console.log('   - Press Ctrl+C to stop\n');
}

main().catch(console.error);
