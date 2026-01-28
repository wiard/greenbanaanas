const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const { 
  MINT_CONFIG, 
  getMintPrice, 
  validateMintFairness,
  calculateCurrentValue,
  calculateRarity,
  calculateResalePrice 
} = require('../utils/mint-algorithm');

// ═══════════════════════════════════════════════════════════════
// 🎰 MINT API - EQUAL VALUE MINTING
// ═══════════════════════════════════════════════════════════════

// GET /api/mint/config - Public mint configuration
router.get('/config', (req, res) => {
  res.json({
    config: MINT_CONFIG,
    message: 'All entities start with EQUAL value. No early-bird advantage.',
    fairness: 'Price is identical regardless of mint order, category, or position.'
  });
});

// GET /api/mint/price/:type - Get mint price for entity type
router.get('/price/:type', (req, res) => {
  try {
    const price = getMintPrice(req.params.type);
    res.json({ 
      type: req.params.type, 
      price,
      currency: '$ECH',
      note: 'Same price for ALL entities of this type'
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/mint/blob - Mint a new blob
router.post('/blob', async (req, res) => {
  const { wallet, name, category, era } = req.body;
  if (!wallet || !name) {
    return res.status(400).json({ error: 'wallet and name required' });
  }

  const price = getMintPrice('blob');
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Check balance
    const { rows: [user] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!user || parseFloat(user.balance) < price) {
      throw new Error(`Need ${price} $ECH to mint`);
    }

    // Deduct price
    await client.query(
      'UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2',
      [price, wallet]
    );

    // Create blob with EQUAL starting values
    const { rows: [blob] } = await client.query(`
      INSERT INTO blobs (name, category, era, popularity, current_price)
      VALUES ($1, $2, $3, 0, $4)
      RETURNING *
    `, [name, category || 'STAR', era || 'MODERN', price]);

    // Record ownership
    await client.query(`
      INSERT INTO blob_ownership (blob_id, owner_wallet, purchase_price)
      VALUES ($1, $2, $3)
    `, [blob.id, wallet, price]);

    // Validate fairness
    const fairness = validateMintFairness('blob', blob.id, null);

    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, 'treasury', $2, 'MINT', $3)
    `, [wallet, price, `Minted Blob: ${name}`]);

    await client.query('COMMIT');
    
    res.json({ 
      success: true, 
      blob,
      price,
      fairness,
      message: `Minted ${name} for ${price} $ECH. Value grows with activity!`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/mint/value/:type/:id - Calculate current value
router.get('/value/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  
  try {
    let entity;
    
    if (type === 'blob') {
      const { rows: [blob] } = await pool.query(`
        SELECT b.*, 
          (SELECT COUNT(*) FROM scene_blobs WHERE blob_id = b.id) as scenes_count,
          (SELECT COUNT(*) FROM blob_ownership WHERE blob_id = b.id) - 1 as times_sold
        FROM blobs b WHERE b.id = $1
      `, [id]);
      if (!blob) return res.status(404).json({ error: 'Blob not found' });
      entity = { ...blob, type: 'blob' };
    } else if (type === 'arb') {
      const { rows: [arb] } = await pool.query('SELECT * FROM arbs WHERE id = $1', [id]);
      if (!arb) return res.status(404).json({ error: 'Arb not found' });
      entity = { ...arb, type: 'arb' };
    } else {
      return res.status(400).json({ error: 'Unknown type' });
    }

    const currentValue = calculateCurrentValue(entity);
    const rarity = calculateRarity(entity);
    const resale = calculateResalePrice(entity);

    res.json({
      entity,
      mint_price: MINT_CONFIG[type].base_price,
      current_value: currentValue,
      value_increase: `${((currentValue / MINT_CONFIG[type].base_price - 1) * 100).toFixed(1)}%`,
      rarity,
      resale_info: resale
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mint/stats - Mint statistics
router.get('/stats', async (req, res) => {
  try {
    const { rows: [stats] } = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM blobs) as total_blobs,
        (SELECT COUNT(*) FROM arbs) as total_arbs,
        (SELECT COUNT(*) FROM transactions WHERE tx_type = 'MINT') as total_mints,
        (SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE tx_type = 'MINT') as total_mint_volume
    `);
    
    res.json({
      ...stats,
      blob_config: MINT_CONFIG.blob,
      arb_config: MINT_CONFIG.arb,
      block_config: MINT_CONFIG.block
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
