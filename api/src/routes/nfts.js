const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// Get all NFTs
router.get('/', async (req, res) => {
  try {
    const { type, portal, blockchain } = req.query;
    
    let query = 'SELECT * FROM nfts WHERE active = true';
    const params = [];
    
    if (type) {
      params.push(type);
      query += ` AND type = $${params.length}`;
    }
    
    if (portal) {
      params.push(portal);
      query += ` AND current_portal = $${params.length}`;
    }
    
    if (blockchain) {
      params.push(blockchain);
      query += ` AND blockchain = $${params.length}`;
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      count: result.rows.length,
      nfts: result.rows
    });
    
  } catch (error) {
    console.error('Error fetching NFTs:', error);
    res.status(500).json({ error: 'Failed to fetch NFTs' });
  }
});

// Get single NFT
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM nfts WHERE id = $1 OR token_id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NFT not found' });
    }
    
    // Get evolution history
    const history = await pool.query(
      'SELECT * FROM nft_evolution WHERE nft_id = $1 ORDER BY timestamp DESC LIMIT 20',
      [result.rows[0].id]
    );
    
    res.json({
      success: true,
      nft: {
        ...result.rows[0],
        history: history.rows
      }
    });
    
  } catch (error) {
    console.error('Error fetching NFT:', error);
    res.status(500).json({ error: 'Failed to fetch NFT' });
  }
});

// Create/Mint NFT
router.post('/', async (req, res) => {
  try {
    const {
      token_id,
      type,
      name,
      blockchain,
      mint_address,
      attributes,
      attention_matrix,
      current_portal
    } = req.body;
    
    if (!token_id || !type || !name || !blockchain) {
      return res.status(400).json({ 
        error: 'token_id, type, name, and blockchain required' 
      });
    }
    
    const result = await pool.query(
      `INSERT INTO nfts 
        (token_id, type, name, blockchain, mint_address, attributes, attention_matrix, current_portal)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        token_id,
        type,
        name,
        blockchain,
        mint_address || null,
        JSON.stringify(attributes || {}),
        JSON.stringify(attention_matrix || {}),
        current_portal || 'void'
      ]
    );
    
    // Log creation event
    await pool.query(
      `INSERT INTO nft_evolution (nft_id, event_type, data)
       VALUES ($1, $2, $3)`,
      [
        result.rows[0].id,
        'minted',
        JSON.stringify({ blockchain, mint_address })
      ]
    );
    
    // Broadcast to WebSocket clients
    req.app.locals.broadcast({
      type: 'nft_minted',
      data: result.rows[0]
    });
    
    console.log(`🎨 NFT Minted: ${type} - ${name} (${token_id})`);
    
    res.json({
      success: true,
      nft: result.rows[0]
    });
    
  } catch (error) {
    console.error('Error creating NFT:', error);
    res.status(500).json({ error: 'Failed to create NFT' });
  }
});

// Update NFT portal/location
router.patch('/:id/portal', async (req, res) => {
  try {
    const { id } = req.params;
    const { portal } = req.body;
    
    if (!portal) {
      return res.status(400).json({ error: 'portal required' });
    }
    
    const result = await pool.query(
      `UPDATE nfts 
       SET current_portal = $1, updated_at = NOW()
       WHERE id = $2 OR token_id = $2
       RETURNING *`,
      [portal, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NFT not found' });
    }
    
    // Log portal change
    await pool.query(
      `INSERT INTO nft_evolution (nft_id, event_type, data)
       VALUES ($1, $2, $3)`,
      [result.rows[0].id, 'portal_changed', JSON.stringify({ portal })]
    );
    
    // Broadcast
    req.app.locals.broadcast({
      type: 'nft_portal_changed',
      data: result.rows[0]
    });
    
    res.json({
      success: true,
      nft: result.rows[0]
    });
    
  } catch (error) {
    console.error('Error updating NFT portal:', error);
    res.status(500).json({ error: 'Failed to update NFT portal' });
  }
});

// Update attention matrix
router.patch('/:id/attention', async (req, res) => {
  try {
    const { id } = req.params;
    const { attention_matrix } = req.body;
    
    if (!attention_matrix) {
      return res.status(400).json({ error: 'attention_matrix required' });
    }
    
    const result = await pool.query(
      `UPDATE nfts 
       SET attention_matrix = $1, updated_at = NOW()
       WHERE id = $2 OR token_id = $2
       RETURNING *`,
      [JSON.stringify(attention_matrix), id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NFT not found' });
    }
    
    // Log evolution
    await pool.query(
      `INSERT INTO nft_evolution (nft_id, event_type, data)
       VALUES ($1, $2, $3)`,
      [result.rows[0].id, 'attention_evolved', JSON.stringify({ attention_matrix })]
    );
    
    res.json({
      success: true,
      nft: result.rows[0]
    });
    
  } catch (error) {
    console.error('Error updating attention matrix:', error);
    res.status(500).json({ error: 'Failed to update attention matrix' });
  }
});

module.exports = router;
