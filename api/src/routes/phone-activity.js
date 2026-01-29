const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// GET /api/phone-activity/feed - Get latest phone activities
router.get('/feed', async (req, res) => {
  try {
    const { limit = 20, phone_type } = req.query;

    let query = `
      SELECT
        id,
        user_id,
        phone_number,
        phone_type,
        activity_type,
        content,
        metadata,
        created_at
      FROM phone_activity
    `;

    const params = [];
    if (phone_type) {
      query += ` WHERE phone_type = $1`;
      params.push(phone_type);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);

    res.json({
      success: true,
      activities: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Phone activity feed error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/phone-activity/log - Log a phone activity
router.post('/log', async (req, res) => {
  try {
    const { user_id, phone_number, phone_type = 'common', activity_type, content, metadata = {} } = req.body;

    if (!activity_type) {
      return res.status(400).json({ success: false, error: 'activity_type is required' });
    }

    const result = await pool.query(`
      INSERT INTO phone_activity (user_id, phone_number, phone_type, activity_type, content, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [user_id, phone_number, phone_type, activity_type, content, JSON.stringify(metadata)]);

    const activity = result.rows[0];

    // Broadcast to WebSocket clients
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'phone_activity',
        data: activity
      });
    }

    res.json({
      success: true,
      activity
    });
  } catch (error) {
    console.error('Phone activity log error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/phone-activity/stats - Get activity statistics
router.get('/stats', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        phone_type,
        activity_type,
        COUNT(*) as count
      FROM phone_activity
      WHERE created_at > NOW() - INTERVAL '24 hours'
      GROUP BY phone_type, activity_type
      ORDER BY count DESC
    `);

    const totalResult = await pool.query(`
      SELECT
        COUNT(*) as total_24h,
        COUNT(DISTINCT phone_number) as unique_phones
      FROM phone_activity
      WHERE created_at > NOW() - INTERVAL '24 hours'
    `);

    res.json({
      success: true,
      stats: result.rows,
      totals: totalResult.rows[0]
    });
  } catch (error) {
    console.error('Phone activity stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
