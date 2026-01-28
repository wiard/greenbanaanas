const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// 💰 ECONOMY API - Test $ECH System
// ═══════════════════════════════════════════════════════════════

// GET /api/economy/wallet/:address - Get wallet info
router.get('/wallet/:address', async (req, res) => {
  try {
    let { rows: [wallet] } = await pool.query(
      'SELECT * FROM wallets WHERE address = $1', [req.params.address]
    );
    
    // Auto-create wallet if doesn't exist (with 100 $ECH starter bonus)
    if (!wallet) {
      const { rows: [newWallet] } = await pool.query(`
        INSERT INTO wallets (address, balance, total_earned)
        VALUES ($1, 100, 100) RETURNING *
      `, [req.params.address]);
      
      // Record the mint
      await pool.query(`
        INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
        VALUES ('treasury', $1, 100, 'MINT', 'Welcome bonus for new player')
      `, [req.params.address]);
      
      // Deduct from treasury
      await pool.query(`UPDATE wallets SET balance = balance - 100 WHERE address = 'treasury'`);
      
      wallet = newWallet;
    }
    
    // Get recent transactions
    const { rows: transactions } = await pool.query(`
      SELECT * FROM transactions 
      WHERE from_wallet = $1 OR to_wallet = $1
      ORDER BY created_at DESC LIMIT 20
    `, [req.params.address]);
    
    // Get owned blobs
    const { rows: ownedBlobs } = await pool.query(`
      SELECT b.*, bo.purchased_at, bo.purchase_price
      FROM blob_ownership bo
      JOIN blobs b ON bo.blob_id = b.id
      WHERE bo.owner_wallet = $1
    `, [req.params.address]);
    
    // Get owned arbs
    const { rows: ownedArbs } = await pool.query(`
      SELECT * FROM arbs WHERE owner_wallet = $1
    `, [req.params.address]);
    
    res.json({ wallet, transactions, ownedBlobs, ownedArbs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/economy/transfer - Transfer $ECH between wallets
router.post('/transfer', async (req, res) => {
  const { from, to, amount, description } = req.body;
  if (!from || !to || !amount) {
    return res.status(400).json({ error: 'from, to, and amount required' });
  }
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check balance
    const { rows: [sender] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [from]
    );
    if (!sender || sender.balance < amount) {
      throw new Error('Insufficient balance');
    }
    
    // Deduct from sender
    await client.query(`
      UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1, last_active = NOW()
      WHERE address = $2
    `, [amount, from]);
    
    // Add to receiver (create if needed)
    await client.query(`
      INSERT INTO wallets (address, balance, total_earned)
      VALUES ($1, $2, $2)
      ON CONFLICT (address) DO UPDATE SET 
        balance = wallets.balance + $2,
        total_earned = wallets.total_earned + $2,
        last_active = NOW()
    `, [to, amount]);
    
    // Record transaction
    const { rows: [tx] } = await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, $2, $3, 'TRANSFER', $4) RETURNING *
    `, [from, to, amount, description || 'Transfer']);
    
    await client.query('COMMIT');
    res.json({ success: true, transaction: tx });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/economy/blob/:id/buy - Buy a blob
router.post('/blob/:id/buy', async (req, res) => {
  const { wallet } = req.body;
  if (!wallet) return res.status(400).json({ error: 'Wallet required' });
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Get blob
    const { rows: [blob] } = await client.query('SELECT * FROM blobs WHERE id = $1', [req.params.id]);
    if (!blob) throw new Error('Blob not found');
    
    // Check if already owned
    const { rows: [existing] } = await client.query(
      'SELECT * FROM blob_ownership WHERE blob_id = $1', [req.params.id]
    );
    
    // Calculate price (base 50 + popularity bonus)
    const { rows: [stats] } = await client.query(`
      SELECT COUNT(*) as scenes FROM scenes WHERE $1 = ANY(participants)
    `, [req.params.id]);
    const basePrice = 50;
    const popularityBonus = parseInt(stats.scenes) * 10;
    const price = existing ? (parseFloat(existing.purchase_price) * 1.5) : (basePrice + popularityBonus);
    
    // Check balance
    const { rows: [buyer] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!buyer || buyer.balance < price) throw new Error('Insufficient balance');
    
    // Deduct from buyer
    await client.query(`
      UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2
    `, [price, wallet]);
    
    // Pay previous owner (if any)
    if (existing) {
      await client.query(`
        UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $1 WHERE address = $2
      `, [price * 0.9, existing.owner_wallet]); // 90% to prev owner, 10% fee
    }
    
    // Transfer ownership
    await client.query(`
      INSERT INTO blob_ownership (blob_id, owner_wallet, purchase_price)
      VALUES ($1, $2, $3)
      ON CONFLICT (blob_id) DO UPDATE SET owner_wallet = $2, purchased_at = NOW(), purchase_price = $3
    `, [req.params.id, wallet, price]);
    
    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, reference_id, description)
      VALUES ($1, $2, $3, 'BUY_BLOB', $4, $5)
    `, [wallet, existing?.owner_wallet || 'treasury', price, req.params.id, `Purchased ${blob.name}`]);
    
    await client.query('COMMIT');
    res.json({ 
      success: true, 
      message: `You now own ${blob.name}!`,
      paid: price,
      next_price: price * 1.5
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/economy/arb/:id/buy - Buy an arb (updates existing arbs route)
router.post('/arb/:id/buy', async (req, res) => {
  const { wallet } = req.body;
  if (!wallet) return res.status(400).json({ error: 'Wallet required' });
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { rows: [arb] } = await client.query('SELECT * FROM arbs WHERE id = $1', [req.params.id]);
    if (!arb) throw new Error('Arb not found');
    
    const price = parseFloat(arb.price);
    
    // Check balance
    const { rows: [buyer] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!buyer || buyer.balance < price) throw new Error('Insufficient balance');
    
    // Deduct from buyer
    await client.query(`
      UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2
    `, [price, wallet]);
    
    // Pay previous owner
    if (arb.owner_wallet) {
      await client.query(`
        UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $1 WHERE address = $2
      `, [price * 0.9, arb.owner_wallet]);
    }
    
    // Update arb ownership and increase price
    const newPrice = price * 1.2;
    await client.query(`
      UPDATE arbs SET owner_wallet = $1, price = $2 WHERE id = $3
    `, [wallet, newPrice, arb.id]);
    
    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, reference_id, description)
      VALUES ($1, $2, $3, 'BUY_ARB', $4, $5)
    `, [wallet, arb.owner_wallet || 'treasury', price, arb.id, `Purchased ${arb.name}`]);
    
    await client.query('COMMIT');
    res.json({ 
      success: true, 
      message: `You now control ${arb.name}!`,
      paid: price,
      next_price: newPrice
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/economy/leaderboard - Top players
router.get('/leaderboard', async (req, res) => {
  try {
    const { rows: richest } = await pool.query(`
      SELECT address, username, balance, total_earned, total_spent
      FROM wallets WHERE address != 'treasury'
      ORDER BY balance DESC LIMIT 10
    `);
    
    const { rows: mostBlobs } = await pool.query(`
      SELECT bo.owner_wallet as address, COUNT(*) as blob_count,
        COALESCE(w.username, bo.owner_wallet) as username
      FROM blob_ownership bo
      LEFT JOIN wallets w ON bo.owner_wallet = w.address
      GROUP BY bo.owner_wallet, w.username
      ORDER BY blob_count DESC LIMIT 10
    `);
    
    const { rows: mostArbs } = await pool.query(`
      SELECT owner_wallet as address, COUNT(*) as arb_count
      FROM arbs WHERE owner_wallet IS NOT NULL
      GROUP BY owner_wallet
      ORDER BY arb_count DESC LIMIT 10
    `);
    
    res.json({ richest, mostBlobs, mostArbs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/economy/stats - Overall economy stats
router.get('/stats', async (req, res) => {
  try {
    const { rows: [stats] } = await pool.query(`
      SELECT 
        (SELECT balance FROM wallets WHERE address = 'treasury') as treasury_balance,
        (SELECT COUNT(*) FROM wallets WHERE address != 'treasury') as total_players,
        (SELECT COALESCE(SUM(balance), 0) FROM wallets WHERE address != 'treasury') as circulating_supply,
        (SELECT COUNT(*) FROM blob_ownership) as owned_blobs,
        (SELECT COUNT(*) FROM arbs WHERE owner_wallet IS NOT NULL) as owned_arbs,
        (SELECT COUNT(*) FROM transactions) as total_transactions
    `);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

// GET /api/economy/profile/:address - Public profile
router.get('/profile/:address', async (req, res) => {
  try {
    const { address } = req.params;
    
    // Get wallet
    const { rows: [wallet] } = await pool.query(
      'SELECT * FROM wallets WHERE address = $1', [address]
    );
    if (!wallet) return res.status(404).json({ error: 'Profile not found' });
    
    // Get owned blobs
    const { rows: blobs } = await pool.query(`
      SELECT b.*, bo.purchase_price FROM blob_ownership bo
      JOIN blobs b ON bo.blob_id = b.id WHERE bo.owner_wallet = $1
    `, [address]);
    
    // Get owned arbs
    const { rows: arbs } = await pool.query(
      'SELECT * FROM arbs WHERE owner_wallet = $1', [address]
    );
    
    // Get chronicles (uploaded images)
    const { rows: chronicles } = await pool.query(`
      SELECT * FROM scene_images WHERE uploader_wallet = $1 ORDER BY created_at DESC LIMIT 10
    `, [address]);
    
    // Calculate chronicle score (likes on images)
    const { rows: [score] } = await pool.query(`
      SELECT COALESCE(SUM(likes), 0) as total_likes FROM scene_images WHERE uploader_wallet = $1
    `, [address]);
    
    // Get activity
    const { rows: activity } = await pool.query(`
      SELECT * FROM transactions WHERE from_wallet = $1 OR to_wallet = $1
      ORDER BY created_at DESC LIMIT 20
    `, [address]);
    
    // Calculate rank
    let rank = 'Newcomer';
    const totalValue = parseFloat(wallet.balance) + blobs.length * 100 + arbs.length * 200 + parseInt(score.total_likes) * 10;
    if (totalValue >= 10000) rank = 'Legend';
    else if (totalValue >= 5000) rank = 'Veteran';
    else if (totalValue >= 1000) rank = 'Rising';
    
    res.json({
      username: wallet.username,
      balance: wallet.balance,
      total_earned: wallet.total_earned,
      total_spent: wallet.total_spent,
      created_at: wallet.created_at,
      blobs_owned: blobs.length,
      arbs_controlled: arbs.length,
      chronicle_score: parseInt(score.total_likes),
      rank,
      blobs,
      arbs,
      chronicles,
      activity
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/economy/wallet/:address/username - Set username
router.post('/wallet/:address/username', async (req, res) => {
  const { username } = req.body;
  if (!username || username.length < 2 || username.length > 20) {
    return res.status(400).json({ error: 'Username must be 2-20 characters' });
  }
  try {
    await pool.query('UPDATE wallets SET username = $1 WHERE address = $2', [username, req.params.address]);
    res.json({ success: true, username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
