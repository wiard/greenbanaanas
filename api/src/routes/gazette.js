const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Image upload config
const uploadDir = '/home/greenbanaanas/greenbanaanas/uploads/scenes';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  }
});

// ═══════════════════════════════════════════════════════════════
// 📰 GAZETTE: De Krant
// ═══════════════════════════════════════════════════════════════

// Get all news (resolved scenes with images)
router.get('/news', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        s.*,
        l.name as location_name,
        w.name as winner_name,
        (SELECT COUNT(*) FROM scene_images WHERE scene_id = s.id) as image_count,
        (SELECT COUNT(*) FROM scene_bets WHERE scene_id = s.id) as bet_count,
        (SELECT json_agg(json_build_object(
          'id', si.id,
          'image_url', si.image_url,
          'caption', si.caption,
          'likes', si.likes,
          'uploader_name', si.uploader_name,
          'is_featured', si.is_featured
        )) FROM scene_images si WHERE si.scene_id = s.id AND si.is_featured = true LIMIT 1) as featured_image
      FROM scenes s
      LEFT JOIN blobs l ON s.location_blob_id = l.id
      LEFT JOIN blobs w ON s.winner_blob_id = w.id
      ORDER BY s.created_at DESC
      LIMIT 20
    `);
    res.json(rows);
  } catch (err) {
    console.error('Gazette news error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get single story with all images
router.get('/story/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get scene
    const { rows: [scene] } = await pool.query(`
      SELECT 
        s.*,
        l.name as location_name,
        l.category as location_category,
        w.name as winner_name
      FROM scenes s
      LEFT JOIN blobs l ON s.location_blob_id = l.id
      LEFT JOIN blobs w ON s.winner_blob_id = w.id
      WHERE s.id = $1
    `, [id]);
    
    if (!scene) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    // Get participants
    const { rows: participants } = await pool.query(`
      SELECT * FROM blobs WHERE id = ANY($1)
    `, [scene.participants || []]);
    
    // Get images
    const { rows: images } = await pool.query(`
      SELECT * FROM scene_images 
      WHERE scene_id = $1 
      ORDER BY is_featured DESC, likes DESC, created_at DESC
    `, [id]);
    
    // Get bets summary
    const { rows: [betStats] } = await pool.query(`
      SELECT 
        COUNT(*) as total_bets,
        SUM(amount) as total_pool,
        json_agg(DISTINCT prediction) as predictions
      FROM scene_bets 
      WHERE scene_id = $1
    `, [id]);
    
    res.json({ ...scene, participants, images, betStats });
  } catch (err) {
    console.error('Gazette story error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// 📸 IMAGES: Upload en like
// ═══════════════════════════════════════════════════════════════

// Upload image to scene
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    const { scene_id, wallet, caption, uploader_name } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }
    
    const image_url = `/uploads/scenes/${req.file.filename}`;
    
    const { rows: [image] } = await pool.query(`
      INSERT INTO scene_images (scene_id, uploader_wallet, uploader_name, image_url, caption)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [scene_id, wallet, uploader_name || 'Anonymous', image_url, caption]);
    
    res.json(image);
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Like an image
router.post('/image/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const { wallet } = req.body;
    
    // Check if already liked
    const { rows: existing } = await pool.query(`
      SELECT id FROM image_likes WHERE image_id = $1 AND wallet = $2
    `, [id, wallet]);
    
    if (existing.length > 0) {
      // Unlike
      await pool.query(`DELETE FROM image_likes WHERE image_id = $1 AND wallet = $2`, [id, wallet]);
      await pool.query(`UPDATE scene_images SET likes = likes - 1 WHERE id = $1`, [id]);
      return res.json({ liked: false });
    }
    
    // Like
    await pool.query(`INSERT INTO image_likes (image_id, wallet) VALUES ($1, $2)`, [id, wallet]);
    await pool.query(`UPDATE scene_images SET likes = likes + 1 WHERE id = $1`, [id]);
    
    res.json({ liked: true });
  } catch (err) {
    console.error('Like error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get images for a scene
router.get('/scene/:id/images', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT * FROM scene_images 
      WHERE scene_id = $1 
      ORDER BY likes DESC, created_at DESC
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// 💹 FINANCIAL NEWS (News Analyzer Integration)
// ═══════════════════════════════════════════════════════════════

// GET /api/gazette/financial-news - Geanalyseerd financieel nieuws
router.get('/financial-news', async (req, res) => {
  try {
    const { source, impact, limit = 20 } = req.query;

    let query = `
      SELECT
        id, title, link, source,
        sentiment_score, market_impact, key_entities,
        ai_summary, published_at, analyzed_at
      FROM financial_news
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (source) {
      paramCount++;
      query += ` AND source = $${paramCount}`;
      params.push(source);
    }

    if (impact) {
      paramCount++;
      query += ` AND market_impact = $${paramCount}`;
      params.push(impact);
    }

    paramCount++;
    query += ` ORDER BY analyzed_at DESC LIMIT $${paramCount}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/market-sentiment - Sentiment summary
router.get('/market-sentiment', async (req, res) => {
  try {
    const { rows: [stats] } = await pool.query(`
      SELECT
        ROUND(AVG(sentiment_score)::numeric, 3) as avg_sentiment,
        MIN(sentiment_score) as min_sentiment,
        MAX(sentiment_score) as max_sentiment,
        COUNT(*) as total_articles,
        SUM(CASE WHEN sentiment_score > 0.3 THEN 1 ELSE 0 END) as bullish_count,
        SUM(CASE WHEN sentiment_score < -0.3 THEN 1 ELSE 0 END) as bearish_count,
        SUM(CASE WHEN sentiment_score BETWEEN -0.3 AND 0.3 THEN 1 ELSE 0 END) as neutral_count,
        SUM(CASE WHEN market_impact = 'high' THEN 1 ELSE 0 END) as high_impact_count
      FROM financial_news
      WHERE analyzed_at > NOW() - INTERVAL '24 hours'
    `);

    // Bepaal markt mood
    let mood = 'neutral';
    if (stats.avg_sentiment > 0.2) mood = 'bullish';
    else if (stats.avg_sentiment < -0.2) mood = 'bearish';

    res.json({
      ...stats,
      mood,
      period: '24h'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/market-legends - Epic stock narratives
router.get('/market-legends', async (req, res) => {
  try {
    const { limit = 5, type, ticker } = req.query;

    let query = `
      SELECT
        id, ticker, story_type, headline, narrative, move,
        ceo_name, ceo_alias, sentiment, entities, category,
        price, volume_ratio, created_at
      FROM market_legends
      WHERE created_at > NOW() - INTERVAL '48 hours'
    `;
    const params = [];
    let paramCount = 0;

    if (type) {
      paramCount++;
      query += ` AND story_type = $${paramCount}`;
      params.push(type);
    }

    if (ticker) {
      paramCount++;
      query += ` AND ticker = $${paramCount}`;
      params.push(ticker.toUpperCase());
    }

    paramCount++;
    query += ` ORDER BY created_at DESC LIMIT $${paramCount}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);

    // Format response
    const legends = rows.map(row => ({
      id: row.id,
      ticker: row.ticker,
      story_type: row.story_type,
      headline: row.headline,
      narrative: row.narrative,
      move: row.move,
      ceo: row.ceo_name ? { name: row.ceo_name, alias: row.ceo_alias } : null,
      sentiment: row.sentiment,
      entities: row.entities || [],
      category: row.category,
      price: parseFloat(row.price),
      volume_ratio: parseFloat(row.volume_ratio),
      created_at: row.created_at
    }));

    res.json(legends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

// ═══════════════════════════════════════════════════════════════
// 📰 GAZETTE SECTIONS & POSTS
// ═══════════════════════════════════════════════════════════════

// GET /api/gazette/sections - All sections
router.get('/sections', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM gazette_sections ORDER BY sort_order');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/section/:slug - Posts in a section
router.get('/section/:slug', async (req, res) => {
  try {
    const { rows: [section] } = await pool.query(
      'SELECT * FROM gazette_sections WHERE slug = $1', [req.params.slug]
    );
    if (!section) return res.status(404).json({ error: 'Section not found' });
    
    const { rows: posts } = await pool.query(`
      SELECT p.*, w.username as author_display
      FROM gazette_posts p
      LEFT JOIN wallets w ON p.author_wallet = w.address
      WHERE p.section_id = $1 AND p.is_approved = true
      ORDER BY p.is_featured DESC, p.created_at DESC
      LIMIT 50
    `, [section.id]);
    
    // Get ads for this section
    const { rows: ads } = await pool.query(`
      SELECT * FROM gazette_ads 
      WHERE is_active = true AND (section_target = $1 OR section_target IS NULL)
      ORDER BY RANDOM() LIMIT 3
    `, [req.params.slug]);
    
    res.json({ section, posts, ads });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/post - Create a post (costs $ECH)
router.post('/post', async (req, res) => {
  const { wallet, section_slug, title, content, image_url, post_type } = req.body;
  if (!wallet || !content) return res.status(400).json({ error: 'Wallet and content required' });
  
  const POST_COSTS = { article: 10, social: 2, mini: 1, toktok: 5 };
  const cost = POST_COSTS[post_type] || 5;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check balance
    const { rows: [user] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!user || parseFloat(user.balance) < cost) {
      throw new Error(`Insufficient balance. Need ${cost} $ECH`);
    }
    
    // Deduct cost
    await client.query(
      'UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2',
      [cost, wallet]
    );
    
    // Get section
    const { rows: [section] } = await client.query(
      'SELECT id FROM gazette_sections WHERE slug = $1', [section_slug || 'social']
    );
    
    // Create post
    const { rows: [post] } = await client.query(`
      INSERT INTO gazette_posts (section_id, author_wallet, title, content, image_url, post_type, is_approved)
      VALUES ($1, $2, $3, $4, $5, $6, true)
      RETURNING *
    `, [section?.id || 7, wallet, title, content, image_url, post_type || 'social']);
    
    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, 'treasury', $2, 'POST', $3)
    `, [wallet, cost, `Posted: ${title || content.slice(0, 30)}...`]);
    
    await client.query('COMMIT');
    res.json({ success: true, post, cost });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/gazette/ad - Create an advertisement
router.post('/ad', async (req, res) => {
  const { wallet, title, content, image_url, link_url, section_target, days } = req.body;
  if (!wallet || !title) return res.status(400).json({ error: 'Wallet and title required' });
  
  const COST_PER_DAY = 50; // $ECH
  const totalCost = COST_PER_DAY * (days || 1);
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Check balance
    const { rows: [user] } = await client.query(
      'SELECT balance, username FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!user || parseFloat(user.balance) < totalCost) {
      throw new Error(`Insufficient balance. Need ${totalCost} $ECH`);
    }
    
    // Deduct cost
    await client.query(
      'UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2',
      [totalCost, wallet]
    );
    
    // Create ad
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + (days || 1));
    
    const { rows: [ad] } = await client.query(`
      INSERT INTO gazette_ads (advertiser_wallet, advertiser_name, title, content, image_url, link_url, section_target, cost_per_day, total_spent, end_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `, [wallet, user.username, title, content, image_url, link_url, section_target, COST_PER_DAY, totalCost, endDate]);
    
    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, 'treasury', $2, 'AD', $3)
    `, [wallet, totalCost, `Ad: ${title} (${days || 1} days)`]);
    
    await client.query('COMMIT');
    res.json({ success: true, ad, total_cost: totalCost });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/gazette/post/:id/like - Like a post
router.post('/post/:id/like', async (req, res) => {
  try {
    await pool.query('UPDATE gazette_posts SET likes = likes + 1 WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/ads/active - Get active ads
router.get('/ads/active', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT * FROM gazette_ads 
      WHERE is_active = true AND (end_date IS NULL OR end_date > NOW())
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
