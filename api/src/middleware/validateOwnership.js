const pool = require('../db/connection');

// Middleware: Check if user owns the ECHO
async function validateOwnership(req, res, next) {
    const { tokenId } = req.params;
    const userWallet = req.headers['x-wallet-address'];
    
    if (!userWallet) {
        return res.status(401).json({ 
            error: 'No wallet connected',
            message: 'Connect your wallet to perform actions'
        });
    }
    
    try {
        // Check database ownership (synced from blockchain)
        const result = await pool.query(`
            SELECT owner_address FROM echoes WHERE token_id = $1
        `, [tokenId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'ECHO not found' });
        }
        
        const owner = result.rows[0].owner_address.toLowerCase();
        const user = userWallet.toLowerCase();
        
        if (owner !== user) {
            return res.status(403).json({ 
                error: 'Not your ECHO',
                message: 'You can only control NFTs you own',
                owner: owner,
                yourWallet: user
            });
        }
        
        // User owns this ECHO, proceed
        req.echoOwner = owner;
        next();
        
    } catch (error) {
        console.error('Ownership check error:', error);
        res.status(500).json({ error: error.message });
    }
}

module.exports = validateOwnership;
