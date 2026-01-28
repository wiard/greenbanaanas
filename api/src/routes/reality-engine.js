const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// ⚡ REALITY ENGINE API
// ═══════════════════════════════════════════════════════════════

// GET /api/reality/state - Current world state
router.get('/state', async (req, res) => {
  try {
    const { rows: [state] } = await pool.query('SELECT * FROM world_state ORDER BY id DESC LIMIT 1');
    
    // Get pending phone triggers
    const { rows: pendingPhones } = await pool.query(
      `SELECT COUNT(*) as count FROM phone_triggers WHERE status = 'pending'`
    );

    // Get active probability weights
    const { rows: weights } = await pool.query(`
      SELECT blob_id, SUM(weight) as total_weight 
      FROM probability_weights 
      WHERE expires_at > NOW() OR expires_at IS NULL
      GROUP BY blob_id 
      ORDER BY total_weight DESC 
      LIMIT 10
    `);

    res.json({
      ...state,
      pending_triggers: parseInt(pendingPhones[0].count),
      hot_blobs: weights,
      time_to_next_cycle: state?.next_cycle_at ? 
        Math.max(0, new Date(state.next_cycle_at) - new Date()) : null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reality/add-stress - Add stress to the system
router.post('/add-stress', async (req, res) => {
  const { amount, source } = req.body;
  try {
    await pool.query(`
      UPDATE world_state 
      SET stress_level = LEAST(stress_level + $1, 100),
          updated_at = NOW()
    `, [amount || 1]);

    const { rows: [state] } = await pool.query('SELECT stress_level FROM world_state ORDER BY id DESC LIMIT 1');
    
    // Check for black swan threshold
    if (parseFloat(state.stress_level) >= 90) {
      res.json({ 
        stress_level: state.stress_level, 
        warning: 'BLACK SWAN IMMINENT',
        source 
      });
    } else {
      res.json({ stress_level: state.stress_level, source });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reality/add-weight - Add probability weight
router.post('/add-weight', async (req, res) => {
  const { blob_id, location_id, weight, source, duration_hours } = req.body;
  try {
    const expiresAt = duration_hours ? 
      new Date(Date.now() + duration_hours * 60 * 60 * 1000) : null;

    await pool.query(`
      INSERT INTO probability_weights (blob_id, location_id, weight, source, expires_at)
      VALUES ($1, $2, $3, $4, $5)
    `, [blob_id, location_id, weight || 1, source, expiresAt]);

    res.json({ success: true, blob_id, weight, source });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reality/probabilities - Current probability field
router.get('/probabilities', async (req, res) => {
  try {
    // Blob probabilities
    const { rows: blobProbs } = await pool.query(`
      SELECT b.id, b.name, b.category, 
             COALESCE(SUM(pw.weight), 0) + b.popularity * 0.1 as probability
      FROM blobs b
      LEFT JOIN probability_weights pw ON b.id = pw.blob_id 
        AND (pw.expires_at > NOW() OR pw.expires_at IS NULL)
      GROUP BY b.id
      ORDER BY probability DESC
      LIMIT 20
    `);

    // Location probabilities
    const { rows: locationProbs } = await pool.query(`
      SELECT l.id, l.name, l.city,
             COALESCE(SUM(pw.weight), 0) as probability
      FROM locations l
      LEFT JOIN probability_weights pw ON l.id = pw.location_id
        AND (pw.expires_at > NOW() OR pw.expires_at IS NULL)
      GROUP BY l.id
      ORDER BY probability DESC
      LIMIT 10
    `);

    res.json({ blobs: blobProbs, locations: locationProbs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reality/cycle - Manually trigger a reality cycle (admin only)
router.post('/cycle', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get current state
    const { rows: [state] } = await client.query(
      'SELECT * FROM world_state ORDER BY id DESC LIMIT 1 FOR UPDATE'
    );

    // Get pending phone triggers
    const { rows: triggers } = await client.query(`
      SELECT * FROM phone_triggers 
      WHERE status = 'pending' AND (process_at <= NOW() OR process_at IS NULL)
      ORDER BY priority DESC, created_at ASC
      LIMIT 5
    `);

    // Get probability-weighted blobs
    const { rows: hotBlobs } = await client.query(`
      SELECT b.id, b.name, b.category,
             COALESCE(SUM(pw.weight), 0) + b.popularity * 0.1 + RANDOM() * 10 as score
      FROM blobs b
      LEFT JOIN probability_weights pw ON b.id = pw.blob_id
        AND (pw.expires_at > NOW() OR pw.expires_at IS NULL)
      GROUP BY b.id
      ORDER BY score DESC
      LIMIT 4
    `);

    // Get probability-weighted location
    const { rows: [location] } = await client.query(`
      SELECT l.id, l.name, l.city
      FROM locations l
      LEFT JOIN probability_weights pw ON l.id = pw.location_id
        AND (pw.expires_at > NOW() OR pw.expires_at IS NULL)
      GROUP BY l.id
      ORDER BY COALESCE(SUM(pw.weight), 0) + RANDOM() * 5 DESC
      LIMIT 1
    `);

    // Determine scene type based on stress
    let sceneType = 'meeting';
    const stress = parseFloat(state.stress_level);
    if (stress > 70) sceneType = 'confrontation';
    else if (stress > 50) sceneType = Math.random() > 0.5 ? 'confrontation' : 'meeting';
    else if (stress > 30) sceneType = 'meeting';
    else sceneType = 'celebration';

    // Process phone triggers
    for (const trigger of triggers) {
      if (trigger.trigger_type === 'meeting' && trigger.target_blobs) {
        // Force specific blobs
        hotBlobs.length = 0;
        for (const blobId of trigger.target_blobs) {
          const { rows: [blob] } = await client.query('SELECT * FROM blobs WHERE id = $1', [blobId]);
          if (blob) hotBlobs.push(blob);
        }
      }
      if (trigger.event_type) {
        sceneType = trigger.event_type;
      }
      
      await client.query(
        `UPDATE phone_triggers SET status = 'processed', processed_at = NOW() WHERE id = $1`,
        [trigger.id]
      );
    }

    // Create scene
    const selectedBlobs = hotBlobs.slice(0, Math.min(hotBlobs.length, 3));
    const blobNames = selectedBlobs.map(b => b.name).join(' meets ');
    const title = `${sceneType.toUpperCase()}: ${blobNames} in ${location?.name || 'Unknown'}`;

    const { rows: [scene] } = await client.query(`
      INSERT INTO scenes (location_id, title, narrative, mood, tension, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      RETURNING *
    `, [
      location?.id,
      title,
      `A ${sceneType} unfolds as ${blobNames} converge at ${location?.name || 'an unknown location'}...`,
      sceneType.toUpperCase(),
      stress / 100
    ]);

    // Link blobs to scene
    for (const blob of selectedBlobs) {
      await client.query(
        'INSERT INTO scene_blobs (scene_id, blob_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [scene.id, blob.id]
      );
    }

    // Reduce stress
    const stressRelease = Math.min(stress, 20 + selectedBlobs.length * 5);
    
    // Update world state
    await client.query(`
      UPDATE world_state SET 
        stress_level = GREATEST(stress_level - $1, 0),
        last_cycle_at = NOW(),
        next_cycle_at = NOW() + INTERVAL '6 hours',
        cycle_number = cycle_number + 1,
        updated_at = NOW()
    `, [stressRelease]);

    // Clear expired weights
    await client.query('DELETE FROM probability_weights WHERE expires_at < NOW()');

    await client.query('COMMIT');

    res.json({
      success: true,
      cycle_number: state.cycle_number + 1,
      scene,
      blobs: selectedBlobs,
      location,
      scene_type: sceneType,
      stress_released: stressRelease,
      triggers_processed: triggers.length
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
