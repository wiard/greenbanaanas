const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// Generate new burner phone
router.post('/generate', async (req, res) => {
  try {
    const suffix = Math.floor(Math.random() * 9000) + 1000;
    const number = `555-VOID-${suffix}`;
    
    // Check if exists
    const existing = await pool.query(
      'SELECT number FROM phones WHERE number = $1',
      [number]
    );
    
    if (existing.rows.length > 0) {
      // Recursive if collision (rare)
      return res.redirect(307, '/api/phones/generate');
    }
    
    // Insert new phone
    await pool.query(
      'INSERT INTO phones (number) VALUES ($1)',
      [number]
    );
    
    res.json({
      success: true,
      phone: {
        number,
        created: new Date(),
        burned: false,
        scenariosReceived: 0
      }
    });
    
  } catch (error) {
    console.error('Error generating phone:', error);
    res.status(500).json({ error: 'Failed to generate phone' });
  }
});

// Get phone info
router.get('/:number', async (req, res) => {
  try {
    const { number } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM phones WHERE number = $1 AND burned = false',
      [number]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Phone not found or burned' });
    }
    
    res.json({
      success: true,
      phone: result.rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching phone:', error);
    res.status(500).json({ error: 'Failed to fetch phone' });
  }
});

// Burn phone
router.delete('/:number', async (req, res) => {
  try {
    const { number } = req.params;
    
    await pool.query(
      'UPDATE phones SET burned = true WHERE number = $1',
      [number]
    );
    
    res.json({
      success: true,
      message: 'Phone burned successfully'
    });
    
  } catch (error) {
    console.error('Error burning phone:', error);
    res.status(500).json({ error: 'Failed to burn phone' });
  }
});

module.exports = router;
