const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// ⚖️ ARBS API - Power & Control
// ═══════════════════════════════════════════════════════════════

// GET /api/arbs - All arbs with ownership status
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT a.*, 
        (SELECT COUNT(*) FROM arb_activations WHERE arb_id = a.id) as times_used
      FROM arbs a 
      ORDER BY a.type, a.price
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/arbs/:id - Single arb details
router.get('/:id', async (req, res) => {
  try {
    const { rows: [arb] } = await pool.query(`
      SELECT a.*,
        (SELECT COUNT(*) FROM arb_activations WHERE arb_id = a.id) as times_used,
        (SELECT json_agg(aa.*) FROM arb_activations aa WHERE aa.arb_id = a.id ORDER BY activated_at DESC LIMIT 10) as recent_activations
      FROM arbs a WHERE a.id = $1
    `, [req.params.id]);
    
    if (!arb) return res.status(404).json({ error: 'Arb not found' });
    res.json(arb);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/arbs/:id/buy - Purchase an arb
router.post('/:id/buy', async (req, res) => {
  const { wallet } = req.body;
  if (!wallet) return res.status(400).json({ error: 'Wallet required' });
  
  try {
    const { rows: [arb] } = await pool.query('SELECT * FROM arbs WHERE id = $1', [req.params.id]);
    if (!arb) return res.status(404).json({ error: 'Arb not found' });
    
    if (arb.owner_wallet) {
      // Already owned - price increases 20%
      const newPrice = parseFloat(arb.price) * 1.2;
      await pool.query(`
        UPDATE arbs SET owner_wallet = $1, price = $2 WHERE id = $3
      `, [wallet, newPrice, arb.id]);
      
      res.json({ 
        success: true, 
        message: `You now own ${arb.name}!`,
        paid: arb.price,
        new_price: newPrice,
        previous_owner: arb.owner_wallet
      });
    } else {
      // First purchase
      await pool.query(`
        UPDATE arbs SET owner_wallet = $1 WHERE id = $2
      `, [wallet, arb.id]);
      
      res.json({ 
        success: true, 
        message: `You are the first owner of ${arb.name}!`,
        paid: arb.price
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/arbs/:id/activate - Use an arb
router.post('/:id/activate', async (req, res) => {
  const { wallet, target_blob_id, target_scene_id } = req.body;
  if (!wallet) return res.status(400).json({ error: 'Wallet required' });
  
  try {
    const { rows: [arb] } = await pool.query('SELECT * FROM arbs WHERE id = $1', [req.params.id]);
    if (!arb) return res.status(404).json({ error: 'Arb not found' });
    
    // Check ownership
    if (arb.owner_wallet !== wallet) {
      return res.status(403).json({ error: 'You do not own this Arb' });
    }
    
    // Check cooldown
    if (arb.last_used) {
      const hoursSince = (Date.now() - new Date(arb.last_used).getTime()) / (1000 * 60 * 60);
      if (hoursSince < arb.cooldown_hours) {
        return res.status(400).json({ 
          error: `Arb on cooldown. ${Math.ceil(arb.cooldown_hours - hoursSince)}h remaining` 
        });
      }
    }
    
    // Execute arb effect
    let effect = {};
    
    switch (arb.subtype) {
      case 'TAXATION':
        effect = { type: 'TAXATION', rate: 0.1, target: target_blob_id || target_scene_id };
        break;
      case 'INFLATION':
        effect = { type: 'INFLATION', devalue: 0.2, scene_id: target_scene_id };
        break;
      case 'PROTECTION':
        if (!target_blob_id) return res.status(400).json({ error: 'Target blob required' });
        await pool.query(`
          UPDATE blobs SET traits = traits || '{"protected_until": "${new Date(Date.now() + 48*60*60*1000).toISOString()}"}'
          WHERE id = $1
        `, [target_blob_id]);
        effect = { type: 'PROTECTION', blob_id: target_blob_id, duration: '48h' };
        break;
      case 'EMBARGO':
        if (!target_blob_id) return res.status(400).json({ error: 'Target blob required' });
        await pool.query(`
          UPDATE blobs SET traits = traits || '{"embargoed_until": "${new Date(Date.now() + 24*60*60*1000).toISOString()}"}'
          WHERE id = $1
        `, [target_blob_id]);
        effect = { type: 'EMBARGO', blob_id: target_blob_id, duration: '24h' };
        break;
      case 'CHAOS':
        if (!target_blob_id) return res.status(400).json({ error: 'Target blob required' });
        const newTraits = {
          charisma: Math.random(),
          temperament: ['wild', 'calculated', 'passionate', 'stoic'][Math.floor(Math.random() * 4)],
          ambition: Math.random(),
          romantic: Math.random() > 0.5
        };
        await pool.query('UPDATE blobs SET traits = $1 WHERE id = $2', [newTraits, target_blob_id]);
        effect = { type: 'CHAOS', blob_id: target_blob_id, new_traits: newTraits };
        break;
      case 'DESTRUCTION':
        if (!target_blob_id) return res.status(400).json({ error: 'Target blob required' });
        await pool.query('DELETE FROM blobs WHERE id = $1', [target_blob_id]);
        effect = { type: 'DESTRUCTION', blob_id: target_blob_id, permanent: true };
        break;
      default:
        effect = { type: arb.subtype, target: target_blob_id || target_scene_id };
    }
    
    // Record activation
    await pool.query(`
      INSERT INTO arb_activations (arb_id, activator_wallet, target_blob_id, target_scene_id, effect)
      VALUES ($1, $2, $3, $4, $5)
    `, [arb.id, wallet, target_blob_id || null, target_scene_id || null, effect]);
    
    // Update cooldown
    await pool.query('UPDATE arbs SET last_used = NOW() WHERE id = $1', [arb.id]);
    
    res.json({
      success: true,
      message: `${arb.name} activated!`,
      effect
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/arbs/owned/:wallet - Arbs owned by wallet
router.get('/owned/:wallet', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT * FROM arbs WHERE owner_wallet = $1
    `, [req.params.wallet]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/arbs/history - Recent activations
router.get('/history/recent', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT aa.*, a.name as arb_name, a.type, a.subtype,
        b.name as target_blob_name
      FROM arb_activations aa
      JOIN arbs a ON aa.arb_id = a.id
      LEFT JOIN blobs b ON aa.target_blob_id = b.id
      ORDER BY aa.activated_at DESC
      LIMIT 20
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
