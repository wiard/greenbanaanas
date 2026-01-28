const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// 🌳 PARK: Het Spel - Betting System
// ═══════════════════════════════════════════════════════════════

// Get active scenes (open for betting)
router.get('/active', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        s.*,
        l.name as location_name,
        (SELECT json_agg(json_build_object(
          'id', b.id,
          'name', b.name,
          'category', b.category,
          'traits', b.traits,
          'bet_count', (SELECT COUNT(*) FROM scene_bets WHERE scene_id = s.id AND prediction = b.id),
          'bet_amount', (SELECT COALESCE(SUM(amount), 0) FROM scene_bets WHERE scene_id = s.id AND prediction = b.id)
        )) FROM blobs b WHERE b.id = ANY(s.participants)) as participants,
        (SELECT COUNT(*) FROM scene_bets WHERE scene_id = s.id) as total_bets,
        (SELECT COALESCE(SUM(amount), 0) FROM scene_bets WHERE scene_id = s.id) as total_pool
      FROM scenes s
      LEFT JOIN blobs l ON s.location_blob_id = l.id
      WHERE s.status = 'active' AND s.resolved_at IS NULL
      ORDER BY s.tension DESC, s.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Park active error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Place a bet
router.post('/bet', async (req, res) => {
  try {
    const { scene_id, wallet, prediction, amount } = req.body;
    
    // Validate scene is active
    const { rows: [scene] } = await pool.query(`
      SELECT * FROM scenes WHERE id = $1 AND status = 'active'
    `, [scene_id]);
    
    if (!scene) {
      return res.status(400).json({ error: 'Scene is not active' });
    }
    
    // Validate prediction is a participant
    if (!scene.participants.includes(prediction)) {
      return res.status(400).json({ error: 'Invalid prediction - not a participant' });
    }
    
    // Calculate odds based on current bets
    const { rows: [stats] } = await pool.query(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_pool,
        COALESCE(SUM(CASE WHEN prediction = $1 THEN amount ELSE 0 END), 0) as prediction_pool
      FROM scene_bets WHERE scene_id = $2
    `, [prediction, scene_id]);
    
    const totalPool = parseFloat(stats.total_pool) + parseFloat(amount);
    const predictionPool = parseFloat(stats.prediction_pool) + parseFloat(amount);
    const odds = totalPool / predictionPool;
    
    // Place bet
    const { rows: [bet] } = await pool.query(`
      INSERT INTO scene_bets (scene_id, wallet, prediction, amount, odds)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [scene_id, wallet, prediction, amount, odds.toFixed(2)]);
    
    // Update scene total pool
    await pool.query(`
      UPDATE scenes SET total_pool = total_pool + $1 WHERE id = $2
    `, [amount, scene_id]);
    
    res.json(bet);
  } catch (err) {
    console.error('Bet error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get odds for a scene
router.get('/odds/:scene_id', async (req, res) => {
  try {
    const { scene_id } = req.params;
    
    const { rows: scene } = await pool.query(`
      SELECT participants FROM scenes WHERE id = $1
    `, [scene_id]);
    
    if (!scene.length) {
      return res.status(404).json({ error: 'Scene not found' });
    }
    
    const { rows } = await pool.query(`
      SELECT 
        b.id,
        b.name,
        COUNT(sb.id) as bet_count,
        COALESCE(SUM(sb.amount), 0) as total_amount
      FROM blobs b
      LEFT JOIN scene_bets sb ON sb.prediction = b.id AND sb.scene_id = $1
      WHERE b.id = ANY($2)
      GROUP BY b.id, b.name
    `, [scene_id, scene[0].participants]);
    
    const totalPool = rows.reduce((sum, r) => sum + parseFloat(r.total_amount), 0);
    
    const odds = rows.map(r => ({
      ...r,
      odds: totalPool > 0 && parseFloat(r.total_amount) > 0 
        ? (totalPool / parseFloat(r.total_amount)).toFixed(2)
        : '∞',
      percentage: totalPool > 0 
        ? ((parseFloat(r.total_amount) / totalPool) * 100).toFixed(1)
        : '0'
    }));
    
    res.json({ totalPool, odds });
  } catch (err) {
    console.error('Odds error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Resolve a scene (pick winner)
router.post('/resolve/:scene_id', async (req, res) => {
  try {
    const { scene_id } = req.params;
    const { winner_blob_id } = req.body;
    
    // Update scene
    await pool.query(`
      UPDATE scenes 
      SET status = 'resolved', winner_blob_id = $1, resolved_at = NOW()
      WHERE id = $2
    `, [winner_blob_id, scene_id]);
    
    // Get total pool and winner pool
    const { rows: [pools] } = await pool.query(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_pool,
        COALESCE(SUM(CASE WHEN prediction = $1 THEN amount ELSE 0 END), 0) as winner_pool
      FROM scene_bets WHERE scene_id = $2
    `, [winner_blob_id, scene_id]);
    
    const totalPool = parseFloat(pools.total_pool);
    const winnerPool = parseFloat(pools.winner_pool);
    
    // Calculate and assign payouts
    if (winnerPool > 0) {
      await pool.query(`
        UPDATE scene_bets 
        SET 
          resolved = true,
          won = (prediction = $1),
          payout = CASE 
            WHEN prediction = $1 THEN amount * ($2 / $3)
            ELSE 0 
          END,
          resolved_at = NOW()
        WHERE scene_id = $4
      `, [winner_blob_id, totalPool, winnerPool, scene_id]);
    } else {
      // No one bet on winner - return all bets
      await pool.query(`
        UPDATE scene_bets 
        SET resolved = true, won = false, payout = amount, resolved_at = NOW()
        WHERE scene_id = $1
      `, [scene_id]);
    }
    
    res.json({ success: true, totalPool, winnerPool });
  } catch (err) {
    console.error('Resolve error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get user's bets
router.get('/mybets/:wallet', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        sb.*,
        s.title as scene_title,
        s.status as scene_status,
        b.name as prediction_name,
        w.name as winner_name
      FROM scene_bets sb
      JOIN scenes s ON sb.scene_id = s.id
      JOIN blobs b ON sb.prediction = b.id
      LEFT JOIN blobs w ON s.winner_blob_id = w.id
      WHERE sb.wallet = $1
      ORDER BY sb.created_at DESC
    `, [req.params.wallet]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fear Index
router.get('/fear-index', async (req, res) => {
  try {
    // Calculate fear index based on:
    // - Active scenes tension
    // - Recent betrayals
    // - Pending arb auctions
    // - Market volatility
    
    const { rows: [stats] } = await pool.query(`
      SELECT 
        AVG(tension) as avg_tension,
        COUNT(*) as active_scenes,
        SUM(total_pool) as total_at_stake
      FROM scenes 
      WHERE status = 'active'
    `);
    
    const { rows: [betrayals] } = await pool.query(`
      SELECT COUNT(*) as count FROM scenes 
      WHERE mood = 'BETRAYAL' AND created_at > NOW() - INTERVAL '24 hours'
    `);
    
    // Fear index: 0-100
    const baseFear = parseFloat(stats.avg_tension || 0) * 40;
    const sceneFear = Math.min(stats.active_scenes * 5, 20);
    const betrayalFear = Math.min(betrayals.count * 10, 30);
    const stakeFear = Math.min(parseFloat(stats.total_at_stake || 0) / 100, 10);
    
    const fearIndex = Math.min(Math.round(baseFear + sceneFear + betrayalFear + stakeFear), 100);
    
    res.json({
      index: fearIndex,
      level: fearIndex < 30 ? 'LOW' : fearIndex < 60 ? 'RISING' : fearIndex < 80 ? 'HIGH' : 'MAXIMUM',
      components: {
        tension: Math.round(baseFear),
        activity: sceneFear,
        betrayals: betrayalFear,
        stakes: stakeFear
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
