const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// List all echoes
router.get('/echoes', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT * FROM echoes
            ORDER BY reputation DESC, level DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching echoes:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get specific echo
router.get('/echo/:tokenId', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const result = await pool.query(`
            SELECT * FROM echoes WHERE token_id = $1
        `, [tokenId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Echo not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Perform action
router.post('/echo/:tokenId/action', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const { action, data } = req.body;
        
        const echo = await pool.query(`
            SELECT * FROM echoes WHERE token_id = $1
        `, [tokenId]);
        
        if (echo.rows.length === 0) {
            return res.status(404).json({ error: 'Echo not found' });
        }
        
        const result = await req.gameEngine.executeAction(echo.rows[0].id, {
            type: action,
            data: data || {}
        });
        
        res.json(result);
    } catch (error) {
        console.error('Action error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update attention profile
router.put('/echo/:tokenId/attention', async (req, res) => {
    try {
        const { tokenId } = req.params;
        const { profile } = req.body;
        
        const total = Object.values(profile).reduce((a, b) => a + b, 0);
        const normalized = {};
        for (const [key, value] of Object.entries(profile)) {
            normalized[key] = value / total;
        }
        
        await pool.query(`
            UPDATE echoes
            SET attention_profile = $1, updated_at = NOW()
            WHERE token_id = $2
        `, [JSON.stringify(normalized), tokenId]);
        
        res.json({ success: true, profile: normalized });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// List quests
router.get('/quests', async (req, res) => {
    try {
        const { zone, type, status = 'active' } = req.query;
        
        let query = `SELECT * FROM quests WHERE status = $1`;
        const params = [status];
        
        if (zone) {
            params.push(zone);
            query += ` AND generated_by_zone = $${params.length}`;
        }
        
        if (type) {
            params.push(type);
            query += ` AND type = $${params.length}`;
        }
        
        query += ` ORDER BY created_at DESC LIMIT 50`;
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Join quest
router.post('/quest/:questId/join', async (req, res) => {
    try {
        const { questId } = req.params;
        const { echoId } = req.body;
        
        const result = await req.gameEngine.joinQuest(echoId, questId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Stats
router.get('/stats', async (req, res) => {
    try {
        const stats = await req.gameEngine.getGameStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Recent actions
router.get('/actions/recent', async (req, res) => {
    try {
        const { limit = 20 } = req.query;
        const result = await pool.query(`
            SELECT 
                ea.*,
                e.token_id,
                e.name as echo_name
            FROM echo_actions ea
            JOIN echoes e ON ea.echo_id = e.id
            ORDER BY ea.created_at DESC
            LIMIT $1
        `, [limit]);
        
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
