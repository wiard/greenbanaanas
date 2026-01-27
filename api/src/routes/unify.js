const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// GET /api/scenes - Get all active scenes
router.get('/scenes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, b.name as location_name 
      FROM scenes s
      LEFT JOIN blobs b ON s.location_blob_id = b.id
      WHERE s.resolved_at IS NULL
      ORDER BY s.created_at DESC
      LIMIT 20
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching scenes:', error);
    res.json([]);
  }
});

// GET /api/blobs - Get all blobs with category
router.get('/blobs', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, category, era, origin, traits, state
      FROM blobs
      WHERE category IS NOT NULL
      ORDER BY category, name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching blobs:', error);
    res.json([]);
  }
});

// GET /api/relations - Get all blob relations
router.get('/relations', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, 
             a.name as blob_a_name, a.category as blob_a_category,
             b.name as blob_b_name, b.category as blob_b_category
      FROM blob_relations r
      JOIN blobs a ON r.blob_a = a.id
      JOIN blobs b ON r.blob_b = b.id
      ORDER BY r.intensity DESC
      LIMIT 50
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching relations:', error);
    res.json([]);
  }
});

// POST /api/scenes - Create a new scene
router.post('/scenes', async (req, res) => {
  const { title, location_blob_id, mood, tension, narrative, participants } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO scenes (title, location_blob_id, mood, tension, narrative, participants)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [title, location_blob_id, mood || 'REVELATION', tension || 0.5, narrative, participants || []]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating scene:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/blobs/:id/category - Set blob category
router.post('/blobs/:id/category', async (req, res) => {
  const { id } = req.params;
  const { category, era, origin, traits } = req.body;
  try {
    const result = await pool.query(`
      UPDATE blobs 
      SET category = $2, era = $3, origin = $4, traits = $5
      WHERE id = $1
      RETURNING *
    `, [id, category, era, origin, traits || {}]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating blob:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/relations - Create a relation
router.post('/relations', async (req, res) => {
  const { blob_a, blob_b, relation_type, intensity, origin_scene } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO blob_relations (blob_a, blob_b, relation_type, intensity, origin_scene)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (blob_a, blob_b, relation_type) 
      DO UPDATE SET intensity = $4
      RETURNING *
    `, [blob_a, blob_b, relation_type, intensity || 0.5, origin_scene]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating relation:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
