const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spendEch, addEch } = require('./ech');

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
    const { limit = 5, type, ticker, featured } = req.query;

    let query = `
      SELECT
        id, ticker, story_type, headline, narrative, move,
        ceo_name, ceo_alias, sentiment, entities, category,
        price, volume_ratio, location, tension, is_featured,
        logo_url, header_image, article_type, access_level, perspective,
        ech_cost_burner, ech_cost_common, release_burner, release_common,
        parent_id, created_at
      FROM market_legends
      WHERE created_at > NOW() - INTERVAL '48 hours'
        AND (article_type = 'market_legend' OR article_type IS NULL)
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

    if (featured === 'true') {
      query += ` AND is_featured = true`;
    }

    paramCount++;
    query += ` ORDER BY is_featured DESC, created_at DESC LIMIT $${paramCount}`;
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
      price: parseFloat(row.price) || 0,
      volume_ratio: parseFloat(row.volume_ratio) || 0,
      location: row.location || 'Unknown',
      tension: row.tension || 50,
      is_featured: row.is_featured || false,
      logo_url: row.logo_url || null,
      header_image: row.header_image || null,
      // Article ecosystem fields
      article_type: row.article_type || 'market_legend',
      access_level: row.access_level || 'all',
      perspective: row.perspective || 'neutral',
      ech_cost_burner: row.ech_cost_burner || 0,
      ech_cost_common: row.ech_cost_common || 0,
      release_burner: row.release_burner || null,
      release_common: row.release_common || null,
      parent_id: row.parent_id || null,
      created_at: row.created_at
    }));

    res.json(legends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/market-legend/:id - Single market legend by ID
router.get('/market-legend/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await pool.query(`
      SELECT
        id, ticker, story_type, headline, narrative, move,
        ceo_name, ceo_alias, sentiment, entities, category,
        price, volume_ratio, location, tension, is_featured,
        logo_url, header_image, article_type, access_level, perspective,
        ech_cost_burner, ech_cost_common, release_burner, release_common,
        parent_id, created_at
      FROM market_legends
      WHERE id = $1
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const row = rows[0];
    const legend = {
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
      price: parseFloat(row.price) || 0,
      volume_ratio: parseFloat(row.volume_ratio) || 0,
      location: row.location || 'Unknown',
      tension: row.tension || 50,
      is_featured: row.is_featured || false,
      logo_url: row.logo_url || null,
      header_image: row.header_image || null,
      article_type: row.article_type || 'market_legend',
      access_level: row.access_level || 'all',
      perspective: row.perspective || 'neutral',
      ech_cost_burner: row.ech_cost_burner || 0,
      ech_cost_common: row.ech_cost_common || 0,
      release_burner: row.release_burner,
      release_common: row.release_common,
      parent_id: row.parent_id,
      created_at: row.created_at
    };

    res.json(legend);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/articles - All articles with filtering
router.get('/articles', async (req, res) => {
  try {
    const {
      limit = 20,
      type,           // article_type filter
      perspective,    // blob, arb, neutral, insider
      access,         // burner, common, all
      ticker
    } = req.query;

    let query = `
      SELECT
        id, ticker, story_type, headline, narrative, move,
        ceo_name, ceo_alias, sentiment, entities, category,
        price, volume_ratio, location, tension, is_featured,
        logo_url, header_image, article_type, access_level, perspective,
        ech_cost_burner, ech_cost_common, release_burner, release_common,
        parent_id, created_at
      FROM market_legends
      WHERE created_at > NOW() - INTERVAL '7 days'
    `;
    const params = [];
    let paramCount = 0;

    if (type) {
      paramCount++;
      query += ` AND article_type = $${paramCount}`;
      params.push(type);
    }

    if (perspective) {
      paramCount++;
      query += ` AND perspective = $${paramCount}`;
      params.push(perspective);
    }

    if (access) {
      paramCount++;
      query += ` AND access_level = $${paramCount}`;
      params.push(access);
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

    const articles = rows.map(row => ({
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
      price: parseFloat(row.price) || 0,
      volume_ratio: parseFloat(row.volume_ratio) || 0,
      location: row.location || 'Unknown',
      tension: row.tension || 50,
      is_featured: row.is_featured || false,
      logo_url: row.logo_url,
      header_image: row.header_image,
      article_type: row.article_type || 'market_legend',
      access_level: row.access_level || 'all',
      perspective: row.perspective || 'neutral',
      ech_cost_burner: row.ech_cost_burner || 0,
      ech_cost_common: row.ech_cost_common || 0,
      release_burner: row.release_burner,
      release_common: row.release_common,
      parent_id: row.parent_id,
      created_at: row.created_at
    }));

    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/accessible - Articles user can see based on phone type
router.get('/accessible', async (req, res) => {
  try {
    const { user_id, phone_type = 'common', limit = 20 } = req.query;
    const now = new Date().toISOString();

    // Determine which articles are visible based on phone type
    let releaseColumn = phone_type === 'burner' ? 'release_burner' : 'release_common';
    let costColumn = phone_type === 'burner' ? 'ech_cost_burner' : 'ech_cost_common';

    let query = `
      SELECT
        id, ticker, story_type, headline,
        CASE WHEN access_level = 'burner' AND $1 != 'burner'
             THEN LEFT(narrative, 100) || '... [BURNER EXCLUSIVE]'
             ELSE narrative END as narrative,
        move, ceo_name, ceo_alias, sentiment, entities, category,
        price, volume_ratio, location, tension, is_featured,
        logo_url, header_image, article_type, access_level, perspective,
        ${costColumn} as ech_cost,
        ${releaseColumn} as release_time,
        parent_id, created_at,
        CASE WHEN access_level = 'burner' AND $1 != 'burner' THEN true ELSE false END as locked
      FROM market_legends
      WHERE ${releaseColumn} <= $2
      ORDER BY created_at DESC
      LIMIT $3
    `;

    const { rows } = await pool.query(query, [phone_type, now, parseInt(limit)]);

    // If user_id provided, mark which articles they've read
    let readArticles = [];
    if (user_id) {
      const readResult = await pool.query(
        'SELECT article_id FROM user_article_reads WHERE user_id = $1',
        [user_id]
      );
      readArticles = readResult.rows.map(r => r.article_id);
    }

    const articles = rows.map(row => ({
      id: row.id,
      ticker: row.ticker,
      story_type: row.story_type,
      headline: row.headline,
      narrative: row.narrative,
      move: row.move,
      ceo: row.ceo_name ? { name: row.ceo_name, alias: row.ceo_alias } : null,
      sentiment: row.sentiment,
      category: row.category,
      article_type: row.article_type,
      access_level: row.access_level,
      perspective: row.perspective,
      ech_cost: row.ech_cost,
      locked: row.locked,
      read: readArticles.includes(row.id),
      logo_url: row.logo_url,
      header_image: row.header_image,
      created_at: row.created_at
    }));

    res.json({
      phone_type,
      articles,
      count: articles.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/read/:article_id - Mark article as read (deduct $ECH if needed)
router.post('/read/:article_id', async (req, res) => {
  try {
    const { article_id } = req.params;
    const { wallet_id, phone_type = 'common' } = req.body;

    if (!wallet_id) {
      return res.status(400).json({ error: 'wallet_id required' });
    }

    // Get article info
    const articleResult = await pool.query(
      'SELECT access_level, ech_cost_burner, ech_cost_common FROM market_legends WHERE id = $1',
      [article_id]
    );

    if (articleResult.rows.length === 0) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const article = articleResult.rows[0];
    const echCost = phone_type === 'burner' ? (article.ech_cost_burner || 0) : (article.ech_cost_common || 0);

    // Check if already read
    const readCheck = await pool.query(
      'SELECT id FROM user_article_reads WHERE user_id = $1 AND article_id = $2',
      [wallet_id, article_id]
    );

    if (readCheck.rows.length > 0) {
      return res.json({ success: true, message: 'Already read', ech_charged: 0 });
    }

    // Spend $ECH if article has a cost
    if (echCost > 0) {
      await spendEch(wallet_id, echCost, 'article_read', `Read article #${article_id}`, parseInt(article_id), 'article');
    }

    // Record the read
    await pool.query(
      'INSERT INTO user_article_reads (user_id, article_id, ech_paid) VALUES ($1, $2, $3)',
      [wallet_id, article_id, echCost]
    );

    res.json({
      success: true,
      article_id: parseInt(article_id),
      ech_charged: echCost,
      message: echCost > 0 ? `Charged ${echCost} $ECH` : 'Free article'
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/gazette/blob-reports - All Blob perspective articles
router.get('/blob-reports', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const { rows } = await pool.query(`
      SELECT * FROM market_legends
      WHERE article_type = 'blob_report' OR perspective = 'blob'
      ORDER BY created_at DESC LIMIT $1
    `, [parseInt(limit)]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/arb-alerts - All Arb perspective articles
router.get('/arb-alerts', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const { rows } = await pool.query(`
      SELECT * FROM market_legends
      WHERE article_type = 'arb_alert' OR perspective = 'arb'
      ORDER BY created_at DESC LIMIT $1
    `, [parseInt(limit)]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/burner-exclusives - Burner Phone only content
router.get('/burner-exclusives', async (req, res) => {
  try {
    const { limit = 10, phone_type = 'common' } = req.query;

    if (phone_type !== 'burner') {
      return res.json({
        message: 'Burner Phone required for this content',
        locked: true,
        preview: []
      });
    }

    const { rows } = await pool.query(`
      SELECT * FROM market_legends
      WHERE access_level = 'burner' OR article_type = 'burner_exclusive'
      ORDER BY created_at DESC LIMIT $1
    `, [parseInt(limit)]);
    res.json({ articles: rows, locked: false });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// ⚔️ CONFLICT WAR REPORTS
// ═══════════════════════════════════════════════════════════════

const conflictGazette = require('../services/ConflictGazette');

// GET /api/gazette/war-reports - Get conflict result articles
router.get('/war-reports', async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;

    const { rows } = await pool.query(`
      SELECT * FROM gazette_articles
      WHERE type IN ('conflict_result', 'era_change', 'territory_update', 'weekly_recap')
      ORDER BY published_at DESC
      LIMIT $1 OFFSET $2
    `, [parseInt(limit), parseInt(offset)]);

    const { rows: [{ count }] } = await pool.query(`
      SELECT COUNT(*) FROM gazette_articles
      WHERE type IN ('conflict_result', 'era_change', 'territory_update', 'weekly_recap')
    `);

    res.json({
      articles: rows,
      total: parseInt(count),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/war-reports/latest - Get latest war report
router.get('/war-reports/latest', async (req, res) => {
  try {
    const { rows: [article] } = await pool.query(`
      SELECT * FROM gazette_articles
      WHERE type = 'conflict_result'
      ORDER BY published_at DESC
      LIMIT 1
    `);

    if (!article) {
      return res.json({ article: null, message: 'No war reports yet' });
    }

    res.json({ article });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/war-reports/weekly-recap - Generate weekly recap (admin)
router.post('/war-reports/weekly-recap', async (req, res) => {
  try {
    const { week_start, week_end } = req.body;

    if (!week_start || !week_end) {
      return res.status(400).json({ error: 'week_start and week_end required' });
    }

    const article = await conflictGazette.postWeeklyRecap(week_start, week_end);

    res.json({
      success: true,
      article
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/era-status - Current era status with recent changes
router.get('/era-status', async (req, res) => {
  try {
    const { rows: [worldState] } = await pool.query(
      'SELECT tension_level, current_era FROM world_state WHERE id = 1'
    );

    // Get most recent era change article
    const { rows: [latestEraChange] } = await pool.query(`
      SELECT * FROM gazette_articles
      WHERE type = 'era_change'
      ORDER BY published_at DESC
      LIMIT 1
    `);

    // Get tension history
    const { rows: tensionHistory } = await pool.query(`
      SELECT * FROM tension_history
      ORDER BY created_at DESC
      LIMIT 5
    `);

    res.json({
      current_tension: worldState?.tension_level || 50,
      current_era: worldState?.current_era || 'The Balance',
      latest_era_change: latestEraChange || null,
      recent_tension_changes: tensionHistory
    });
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

// GET /api/gazette/post/:id - Get a single post by ID
router.get('/post/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await pool.query(`
      SELECT
        p.*,
        w.username as author_name,
        s.name as section_name,
        s.slug as section_slug,
        json_build_object('id', s.id, 'name', s.name, 'slug', s.slug) as section
      FROM gazette_posts p
      LEFT JOIN wallets w ON p.author_wallet = w.address
      LEFT JOIN gazette_sections s ON p.section_id = s.id
      WHERE p.id = $1
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = rows[0];
    res.json({
      id: post.id,
      title: post.title,
      content: post.content,
      image_url: post.image_url,
      author_wallet: post.author_wallet,
      author_name: post.author_name || 'Anonymous',
      section: post.section,
      post_type: post.post_type,
      likes: post.likes || 0,
      views: post.views || 0,
      is_featured: post.is_featured || false,
      created_at: post.created_at
    });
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

// ═══════════════════════════════════════════════════════════════
// 🎰 GAZETTE PREDICTIONS (The Park betting system)
// ═══════════════════════════════════════════════════════════════

// GET /api/gazette/predictions - List active predictions
router.get('/predictions', async (req, res) => {
  try {
    const { type, status = 'open', phone_type = 'common', limit = 20 } = req.query;
    const now = new Date().toISOString();

    // Determine which predictions are visible based on phone type
    const opensColumn = phone_type === 'burner' ? 'opens_burner' : 'opens_common';

    let query = `
      SELECT
        p.*,
        CASE WHEN $1 = 'burner' THEN p.hint_burner ELSE NULL END as hint,
        (SELECT COUNT(*) FROM gazette_user_predictions WHERE prediction_id = p.id) as total_bets,
        (SELECT COALESCE(SUM(amount_ech), 0) FROM gazette_user_predictions WHERE prediction_id = p.id) as total_pool
      FROM gazette_predictions p
      WHERE ${opensColumn} <= $2
    `;
    const params = [phone_type, now];
    let paramCount = 2;

    if (status) {
      paramCount++;
      query += ` AND p.status = $${paramCount}`;
      params.push(status);
    }

    if (type) {
      paramCount++;
      query += ` AND p.type = $${paramCount}`;
      params.push(type);
    }

    paramCount++;
    query += ` ORDER BY p.is_featured DESC, p.closes_at ASC LIMIT $${paramCount}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);

    res.json({
      phone_type,
      predictions: rows,
      count: rows.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/predictions/:id - Single prediction
router.get('/predictions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { phone_type = 'common' } = req.query;

    const { rows } = await pool.query(`
      SELECT
        p.*,
        CASE WHEN $1 = 'burner' THEN p.hint_burner ELSE NULL END as hint,
        (SELECT COUNT(*) FROM gazette_user_predictions WHERE prediction_id = p.id) as total_bets,
        (SELECT COALESCE(SUM(amount_ech), 0) FROM gazette_user_predictions WHERE prediction_id = p.id) as total_pool
      FROM gazette_predictions p
      WHERE p.id = $2
    `, [phone_type, id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Prediction not found' });
    }

    // Get odds breakdown per option
    const prediction = rows[0];
    const options = prediction.options || [];

    const { rows: bets } = await pool.query(`
      SELECT
        choice,
        COUNT(*) as bet_count,
        COALESCE(SUM(amount_ech), 0) as bet_amount
      FROM gazette_user_predictions
      WHERE prediction_id = $1
      GROUP BY choice
    `, [id]);

    const totalPool = bets.reduce((sum, b) => sum + parseFloat(b.bet_amount), 0);

    const oddsBreakdown = options.map(opt => {
      const betData = bets.find(b => b.choice === opt.id) || { bet_count: 0, bet_amount: 0 };
      const amount = parseFloat(betData.bet_amount);
      return {
        ...opt,
        bet_count: parseInt(betData.bet_count),
        bet_amount: amount,
        odds: totalPool > 0 && amount > 0 ? (totalPool / amount).toFixed(2) : '∞',
        percentage: totalPool > 0 ? ((amount / totalPool) * 100).toFixed(1) : '0'
      };
    });

    res.json({
      ...prediction,
      odds_breakdown: oddsBreakdown,
      total_pool: totalPool
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/predict - Place a prediction bet
router.post('/predict', async (req, res) => {
  const { wallet_id, prediction_id, choice, amount } = req.body;

  if (!wallet_id || !prediction_id || !choice || !amount) {
    return res.status(400).json({ error: 'wallet_id, prediction_id, choice, and amount required' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be positive' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get prediction and check if open
    const { rows: [prediction] } = await client.query(`
      SELECT * FROM gazette_predictions WHERE id = $1 FOR UPDATE
    `, [prediction_id]);

    if (!prediction) {
      throw new Error('Prediction not found');
    }

    if (prediction.status !== 'open') {
      throw new Error(`Prediction is ${prediction.status}, not accepting bets`);
    }

    const now = new Date();
    if (new Date(prediction.closes_at) < now) {
      throw new Error('Prediction has closed');
    }

    // Validate choice is valid option
    const validOptions = (prediction.options || []).map(o => o.id);
    if (!validOptions.includes(choice)) {
      throw new Error(`Invalid choice. Valid options: ${validOptions.join(', ')}`);
    }

    // Check if user already bet
    const { rows: existingBet } = await client.query(`
      SELECT id FROM gazette_user_predictions WHERE user_id = $1 AND prediction_id = $2
    `, [wallet_id, prediction_id]);

    if (existingBet.length > 0) {
      throw new Error('Already placed a bet on this prediction');
    }

    // Get user's phone type
    const { rows: [subscription] } = await client.query(`
      SELECT phone_type FROM gazette_phone_subscriptions
      WHERE user_id = $1 AND status = 'active'
      ORDER BY created_at DESC LIMIT 1
    `, [wallet_id]);

    const phoneType = subscription?.phone_type || 'common';

    // Calculate current odds
    const { rows: [poolStats] } = await client.query(`
      SELECT
        COALESCE(SUM(amount_ech), 0) as total_pool,
        COALESCE(SUM(CASE WHEN choice = $1 THEN amount_ech ELSE 0 END), 0) as choice_pool
      FROM gazette_user_predictions WHERE prediction_id = $2
    `, [choice, prediction_id]);

    const totalPool = parseFloat(poolStats.total_pool) + amount;
    const choicePool = parseFloat(poolStats.choice_pool) + amount;
    const oddsAtTime = totalPool / choicePool;

    // Spend $ECH for the bet (uses spendEch helper)
    await spendEch(wallet_id, amount, 'prediction_bet', `Bet on prediction #${prediction_id}: ${choice}`, prediction_id, 'prediction');

    // Get wallet address for recording
    const { rows: [wallet] } = await client.query(`SELECT address FROM wallets WHERE id = $1`, [wallet_id]);

    // Place the bet
    const { rows: [bet] } = await client.query(`
      INSERT INTO gazette_user_predictions
        (user_id, wallet_address, prediction_id, choice, amount_ech, phone_type_at_time, odds_at_time)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [wallet_id, wallet?.address, prediction_id, choice, amount, phoneType, oddsAtTime.toFixed(2)]);

    // Update prediction total pool
    await client.query(`
      UPDATE gazette_predictions SET total_pool = total_pool + $1 WHERE id = $2
    `, [amount, prediction_id]);

    // Update phone subscription stats
    await client.query(`
      UPDATE gazette_phone_subscriptions
      SET predictions_placed_this_month = predictions_placed_this_month + 1
      WHERE user_id = $1 AND status = 'active'
    `, [wallet_id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      bet,
      odds_at_time: oddsAtTime.toFixed(2),
      message: `Bet placed: ${amount} $ECH on "${choice}"`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/gazette/my-predictions - User's prediction history
router.get('/my-predictions', async (req, res) => {
  try {
    const { wallet_id, status } = req.query;

    if (!wallet_id) {
      return res.status(400).json({ error: 'wallet_id required' });
    }

    let query = `
      SELECT
        up.*,
        p.event_name,
        p.type as prediction_type,
        p.status as prediction_status,
        p.outcome,
        p.closes_at,
        p.resolves_at
      FROM gazette_user_predictions up
      JOIN gazette_predictions p ON up.prediction_id = p.id
      WHERE up.user_id = $1
    `;
    const params = [wallet_id];
    let paramCount = 1;

    if (status === 'pending') {
      query += ` AND up.won IS NULL`;
    } else if (status === 'resolved') {
      query += ` AND up.won IS NOT NULL`;
    }

    query += ` ORDER BY up.placed_at DESC`;

    const { rows } = await pool.query(query, params);

    // Calculate stats
    const stats = {
      total_bets: rows.length,
      pending: rows.filter(r => r.won === null).length,
      wins: rows.filter(r => r.won === true).length,
      losses: rows.filter(r => r.won === false).length,
      total_wagered: rows.reduce((sum, r) => sum + parseFloat(r.amount_ech), 0),
      total_winnings: rows.reduce((sum, r) => sum + (r.payout || 0), 0)
    };
    stats.win_rate = stats.wins + stats.losses > 0
      ? ((stats.wins / (stats.wins + stats.losses)) * 100).toFixed(1)
      : '0';
    stats.net_profit = stats.total_winnings - stats.total_wagered;

    res.json({
      predictions: rows,
      stats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/prediction-leaderboard - Top predictors
router.get('/prediction-leaderboard', async (req, res) => {
  try {
    const { limit = 20, period = 'all' } = req.query;

    let timeFilter = '';
    if (period === 'week') {
      timeFilter = 'AND up.placed_at > NOW() - INTERVAL \'7 days\'';
    } else if (period === 'month') {
      timeFilter = 'AND up.placed_at > NOW() - INTERVAL \'30 days\'';
    }

    const { rows } = await pool.query(`
      SELECT
        up.user_id,
        up.wallet_address,
        w.username,
        COUNT(*) as total_predictions,
        COUNT(*) FILTER (WHERE up.won = true) as correct_predictions,
        COUNT(*) FILTER (WHERE up.won = false) as incorrect_predictions,
        COALESCE(SUM(up.amount_ech), 0) as total_wagered,
        COALESCE(SUM(up.payout), 0) as total_winnings,
        COALESCE(SUM(up.payout), 0) - COALESCE(SUM(up.amount_ech), 0) as net_profit,
        CASE
          WHEN COUNT(*) FILTER (WHERE up.won IS NOT NULL) > 0
          THEN ROUND((COUNT(*) FILTER (WHERE up.won = true)::DECIMAL /
                      COUNT(*) FILTER (WHERE up.won IS NOT NULL)::DECIMAL) * 100, 2)
          ELSE 0
        END as win_rate
      FROM gazette_user_predictions up
      LEFT JOIN wallets w ON up.wallet_address = w.address
      WHERE up.won IS NOT NULL ${timeFilter}
      GROUP BY up.user_id, up.wallet_address, w.username
      HAVING COUNT(*) >= 3
      ORDER BY net_profit DESC, win_rate DESC
      LIMIT $1
    `, [parseInt(limit)]);

    // Add rank
    const leaderboard = rows.map((row, index) => ({
      rank: index + 1,
      ...row
    }));

    res.json({
      period,
      leaderboard
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/prediction-results - Recent resolved predictions
router.get('/prediction-results', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const { rows } = await pool.query(`
      SELECT
        p.*,
        (SELECT COUNT(*) FROM gazette_user_predictions WHERE prediction_id = p.id) as total_bets,
        (SELECT COUNT(*) FROM gazette_user_predictions WHERE prediction_id = p.id AND won = true) as winners,
        (SELECT COALESCE(SUM(payout), 0) FROM gazette_user_predictions WHERE prediction_id = p.id AND won = true) as total_payout
      FROM gazette_predictions p
      WHERE p.status = 'resolved'
      ORDER BY p.resolves_at DESC
      LIMIT $1
    `, [parseInt(limit)]);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/predictions/resolve/:id - Admin: Resolve a prediction
router.post('/predictions/resolve/:id', async (req, res) => {
  const { id } = req.params;
  const { outcome, outcome_details } = req.body;

  if (!outcome) {
    return res.status(400).json({ error: 'outcome required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get prediction
    const { rows: [prediction] } = await client.query(`
      SELECT * FROM gazette_predictions WHERE id = $1 FOR UPDATE
    `, [id]);

    if (!prediction) {
      throw new Error('Prediction not found');
    }

    if (prediction.status === 'resolved') {
      throw new Error('Already resolved');
    }

    // Get pool totals
    const { rows: [pools] } = await client.query(`
      SELECT
        COALESCE(SUM(amount_ech), 0) as total_pool,
        COALESCE(SUM(CASE WHEN choice = $1 THEN amount_ech ELSE 0 END), 0) as winner_pool
      FROM gazette_user_predictions WHERE prediction_id = $2
    `, [outcome, id]);

    const totalPool = parseFloat(pools.total_pool);
    const winnerPool = parseFloat(pools.winner_pool);

    // Calculate and assign payouts
    if (winnerPool > 0) {
      const multiplier = totalPool / winnerPool;

      await client.query(`
        UPDATE gazette_user_predictions
        SET
          won = (choice = $1),
          payout = CASE WHEN choice = $1 THEN ROUND(amount_ech * $2) ELSE 0 END,
          resolved_at = NOW()
        WHERE prediction_id = $3
      `, [outcome, multiplier, id]);

      // Credit winners' wallets using addEch
      const { rows: winners } = await client.query(`
        SELECT user_id, payout FROM gazette_user_predictions
        WHERE prediction_id = $1 AND won = true AND user_id IS NOT NULL
      `, [id]);

      for (const winner of winners) {
        await addEch(winner.user_id, winner.payout, 'prediction_win', `Won prediction #${id}`, parseInt(id), 'prediction');
      }

      // Update phone subscription stats for winners
      await client.query(`
        UPDATE gazette_phone_subscriptions ps
        SET total_winnings = total_winnings + up.payout
        FROM gazette_user_predictions up
        WHERE ps.user_id = up.user_id
          AND up.prediction_id = $1
          AND up.won = true
      `, [id]);
    } else {
      // No winners - mark all as lost
      await client.query(`
        UPDATE gazette_user_predictions
        SET won = false, payout = 0, resolved_at = NOW()
        WHERE prediction_id = $1
      `, [id]);
    }

    // Update prediction
    await client.query(`
      UPDATE gazette_predictions
      SET status = 'resolved', outcome = $1, outcome_details = $2, resolves_at = NOW()
      WHERE id = $3
    `, [outcome, JSON.stringify(outcome_details || {}), id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      outcome,
      total_pool: totalPool,
      winner_pool: winnerPool,
      payout_multiplier: winnerPool > 0 ? (totalPool / winnerPool).toFixed(2) : 0
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/gazette/predictions/create - Admin: Create a new prediction
router.post('/predictions/create', async (req, res) => {
  try {
    const {
      type,
      event_name,
      description,
      options,
      hint_burner,
      opens_burner,
      opens_common,
      closes_at,
      oracle_source,
      oracle_data,
      is_featured,
      tags
    } = req.body;

    if (!type || !event_name || !options || !opens_burner || !opens_common || !closes_at) {
      return res.status(400).json({
        error: 'type, event_name, options, opens_burner, opens_common, and closes_at required'
      });
    }

    const { rows: [prediction] } = await pool.query(`
      INSERT INTO gazette_predictions (
        type, event_name, description, options, hint_burner,
        opens_burner, opens_common, closes_at, oracle_source, oracle_data,
        is_featured, tags, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'upcoming')
      RETURNING *
    `, [
      type, event_name, description, JSON.stringify(options), hint_burner,
      opens_burner, opens_common, closes_at, oracle_source, JSON.stringify(oracle_data || {}),
      is_featured || false, JSON.stringify(tags || [])
    ]);

    res.json({ success: true, prediction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/prediction-stats - Overall prediction statistics
router.get('/prediction-stats', async (req, res) => {
  try {
    const { rows: [stats] } = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM gazette_predictions) as total_predictions,
        (SELECT COUNT(*) FROM gazette_predictions WHERE status = 'open') as active_predictions,
        (SELECT COUNT(*) FROM gazette_predictions WHERE status = 'resolved') as resolved_predictions,
        (SELECT COALESCE(SUM(total_pool), 0) FROM gazette_predictions) as total_volume,
        (SELECT COUNT(DISTINCT user_id) FROM gazette_user_predictions) as unique_bettors,
        (SELECT COUNT(*) FROM gazette_user_predictions) as total_bets
    `);

    // Get phone type stats
    const { rows: [phoneStats] } = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE phone_type_at_time = 'burner') as burner_bets,
        COUNT(*) FILTER (WHERE phone_type_at_time = 'common') as common_bets,
        ROUND(AVG(CASE WHEN phone_type_at_time = 'burner' AND won = true THEN 100
                       WHEN phone_type_at_time = 'burner' AND won = false THEN 0 END), 2) as burner_win_rate,
        ROUND(AVG(CASE WHEN phone_type_at_time = 'common' AND won = true THEN 100
                       WHEN phone_type_at_time = 'common' AND won = false THEN 0 END), 2) as common_win_rate
      FROM gazette_user_predictions WHERE won IS NOT NULL
    `);

    res.json({
      ...stats,
      phone_advantage: phoneStats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// 📝 USER POSTS - Paid posts with $ECH
// ═══════════════════════════════════════════════════════════════

const crypto = require('crypto');

// Post pricing
const POST_PRICES = {
  advertisement: 50,   // per day
  tip: 10,            // one-time
  bounty: 0,          // user sets amount
  announcement: 25,   // one-time
  opinion: 20         // one-time, requires approval
};

// Auto-approve types (no moderation needed)
const AUTO_APPROVE_TYPES = ['advertisement', 'tip', 'bounty', 'announcement'];

// POST /api/gazette/posts - Create a new post (returns confirmation token)
router.post('/posts', async (req, res) => {
  try {
    const { wallet_id, type, title, content, duration_days = 1, bounty_amount = 0 } = req.body;

    if (!wallet_id || !type || !content) {
      return res.status(400).json({ error: 'wallet_id, type, and content required' });
    }

    if (!POST_PRICES.hasOwnProperty(type)) {
      return res.status(400).json({ error: `Invalid type. Valid types: ${Object.keys(POST_PRICES).join(', ')}` });
    }

    // Calculate cost
    let totalCost = POST_PRICES[type];
    if (type === 'advertisement') {
      totalCost = POST_PRICES[type] * Math.max(1, duration_days);
    } else if (type === 'bounty') {
      if (bounty_amount < 10) {
        return res.status(400).json({ error: 'Bounty amount must be at least 10 $ECH' });
      }
      totalCost = bounty_amount;
    }

    // Check wallet balance
    const { rows: [wallet] } = await pool.query(
      'SELECT balance FROM wallets WHERE id = $1',
      [wallet_id]
    );

    if (!wallet || parseFloat(wallet.balance) < totalCost) {
      return res.status(400).json({
        error: `Insufficient balance. Need ${totalCost} $ECH, have ${wallet?.balance || 0}`,
        cost: totalCost,
        balance: parseFloat(wallet?.balance || 0)
      });
    }

    // Generate confirmation token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    // Store pending confirmation
    await pool.query(`
      INSERT INTO gazette_post_confirmations (token, wallet_id, post_data, total_cost, expires_at)
      VALUES ($1, $2, $3, $4, $5)
    `, [token, wallet_id, JSON.stringify({ type, title, content, duration_days, bounty_amount }), totalCost, expiresAt]);

    res.json({
      success: true,
      cost: totalCost,
      type,
      duration_days: type === 'advertisement' ? duration_days : null,
      confirm_token: token,
      confirm_url: `/api/gazette/posts/confirm/${token}`,
      expires_in_minutes: 15,
      message: `Confirm to spend ${totalCost} $ECH on this ${type}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/posts/confirm/:token - Confirm and pay for post
router.post('/posts/confirm/:token', async (req, res) => {
  const { token } = req.params;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get and lock confirmation
    const { rows: [confirmation] } = await client.query(`
      SELECT * FROM gazette_post_confirmations
      WHERE token = $1 AND confirmed = false AND expires_at > NOW()
      FOR UPDATE
    `, [token]);

    if (!confirmation) {
      throw new Error('Invalid or expired confirmation token');
    }

    const postData = confirmation.post_data;
    const { type, title, content, duration_days, bounty_amount } = postData;

    // Spend $ECH
    await spendEch(
      confirmation.wallet_id,
      confirmation.total_cost,
      `gazette_post_${type}`,
      `Gazette ${type}: ${title || content.slice(0, 30)}...`
    );

    // Calculate expiration
    const expiresAt = type === 'advertisement'
      ? new Date(Date.now() + duration_days * 24 * 60 * 60 * 1000)
      : null;

    // Determine initial status
    const initialStatus = AUTO_APPROVE_TYPES.includes(type) ? 'active' : 'pending';

    // Create post
    const { rows: [post] } = await client.query(`
      INSERT INTO gazette_user_posts (
        wallet_id, type, title, content, ech_paid,
        bounty_amount, duration_days, expires_at, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [
      confirmation.wallet_id, type, title, content, confirmation.total_cost,
      bounty_amount || 0, duration_days, expiresAt, initialStatus
    ]);

    // Mark confirmation as used
    await client.query(`
      UPDATE gazette_post_confirmations SET confirmed = true WHERE id = $1
    `, [confirmation.id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      post,
      ech_spent: confirmation.total_cost,
      status: initialStatus,
      message: initialStatus === 'active'
        ? 'Your post is now live!'
        : 'Your post is pending review'
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/gazette/posts - Get active posts (optionally by type)
router.get('/posts', async (req, res) => {
  try {
    const { type, limit = 20 } = req.query;

    let query = `
      SELECT
        p.*,
        w.username,
        w.address as wallet_address
      FROM gazette_user_posts p
      JOIN wallets w ON p.wallet_id = w.id
      WHERE p.status = 'active'
        AND (p.expires_at IS NULL OR p.expires_at > NOW())
    `;
    const params = [];

    if (type) {
      params.push(type);
      query += ` AND p.type = $${params.length}`;
    }

    params.push(parseInt(limit));
    query += ` ORDER BY p.created_at DESC LIMIT $${params.length}`;

    const { rows } = await pool.query(query, params);

    // Update view counts
    if (rows.length > 0) {
      const ids = rows.map(r => r.id);
      await pool.query(`
        UPDATE gazette_user_posts SET views = views + 1 WHERE id = ANY($1)
      `, [ids]);
    }

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/posts/my - Get user's own posts
router.get('/posts/my', async (req, res) => {
  try {
    const { wallet_id } = req.query;

    if (!wallet_id) {
      return res.status(400).json({ error: 'wallet_id required' });
    }

    const { rows } = await pool.query(`
      SELECT * FROM gazette_user_posts
      WHERE wallet_id = $1
      ORDER BY created_at DESC
    `, [wallet_id]);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/posts/prices - Get post pricing
router.get('/posts/prices', (req, res) => {
  res.json({
    prices: POST_PRICES,
    auto_approve: AUTO_APPROVE_TYPES,
    notes: {
      advertisement: 'Price is per day',
      bounty: 'You set the bounty amount (min 10 $ECH)',
      opinion: 'Requires moderator approval'
    }
  });
});

// POST /api/gazette/posts/:id/click - Track click
router.post('/posts/:id/click', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`
      UPDATE gazette_user_posts SET clicks = clicks + 1 WHERE id = $1
    `, [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/bounties/:id/claim - Claim a bounty
router.post('/bounties/:id/claim', async (req, res) => {
  const { id } = req.params;
  const { wallet_id, proof } = req.body;

  if (!wallet_id || !proof) {
    return res.status(400).json({ error: 'wallet_id and proof required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get bounty
    const { rows: [bounty] } = await client.query(`
      SELECT * FROM gazette_user_posts
      WHERE id = $1 AND type = 'bounty' AND status = 'active'
      FOR UPDATE
    `, [id]);

    if (!bounty) {
      throw new Error('Bounty not found or not active');
    }

    if (bounty.bounty_claimed_by) {
      throw new Error('Bounty already claimed');
    }

    // Mark as claimed (pending verification)
    await client.query(`
      UPDATE gazette_user_posts
      SET bounty_claimed_by = $1, bounty_claimed_at = NOW(), status = 'pending'
      WHERE id = $2
    `, [wallet_id, id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Bounty claim submitted. Awaiting verification.',
      bounty_amount: bounty.bounty_amount
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/gazette/bounties/:id/approve - Approve bounty claim (admin)
router.post('/bounties/:id/approve', async (req, res) => {
  const { id } = req.params;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get bounty
    const { rows: [bounty] } = await client.query(`
      SELECT * FROM gazette_user_posts
      WHERE id = $1 AND type = 'bounty' AND bounty_claimed_by IS NOT NULL
      FOR UPDATE
    `, [id]);

    if (!bounty) {
      throw new Error('Bounty not found or not claimed');
    }

    // Pay out bounty
    await addEch(
      bounty.bounty_claimed_by,
      bounty.bounty_amount,
      'bounty_reward',
      `Bounty reward: ${bounty.title || 'Bounty #' + bounty.id}`
    );

    // Mark as completed
    await client.query(`
      UPDATE gazette_user_posts SET status = 'completed' WHERE id = $1
    `, [id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Bounty approved and paid out',
      amount_paid: bounty.bounty_amount,
      paid_to: bounty.bounty_claimed_by
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/gazette/posts/:id/approve - Approve pending post (admin)
router.post('/posts/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;

    const { rows: [post] } = await pool.query(`
      UPDATE gazette_user_posts
      SET status = 'active', approved_at = NOW()
      WHERE id = $1 AND status = 'pending'
      RETURNING *
    `, [id]);

    if (!post) {
      return res.status(404).json({ error: 'Post not found or not pending' });
    }

    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/gazette/posts/:id/reject - Reject pending post (admin)
router.post('/posts/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const { rows: [post] } = await pool.query(`
      UPDATE gazette_user_posts
      SET status = 'rejected', rejected_reason = $2
      WHERE id = $1 AND status = 'pending'
      RETURNING *
    `, [id, reason || 'No reason provided']);

    if (!post) {
      return res.status(404).json({ error: 'Post not found or not pending' });
    }

    // Refund $ECH for rejected posts
    await addEch(
      post.wallet_id,
      post.ech_paid,
      'post_refund',
      `Refund for rejected ${post.type}`
    );

    res.json({
      success: true,
      post,
      refunded: post.ech_paid
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// 📱 SOCIAL FEED - Discord & Twitter integration
// ═══════════════════════════════════════════════════════════════

// GET /api/gazette/social - All social posts
router.get('/social', async (req, res) => {
  try {
    const { platform, limit = 20 } = req.query;

    let query = `
      SELECT * FROM social_posts
      WHERE is_visible = true
    `;
    const params = [];

    if (platform) {
      params.push(platform);
      query += ` AND platform = $${params.length}`;
    }

    query += ` ORDER BY posted_at DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/social/discord - Discord posts only
router.get('/social/discord', async (req, res) => {
  try {
    const { limit = 20, channel } = req.query;

    let query = `
      SELECT * FROM social_posts
      WHERE platform = 'discord' AND is_visible = true
    `;
    const params = [];

    if (channel) {
      params.push(channel);
      query += ` AND channel = $${params.length}`;
    }

    query += ` ORDER BY posted_at DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/gazette/social/stats - Social feed statistics
router.get('/social/stats', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        platform,
        COUNT(*) as post_count,
        MAX(posted_at) as latest_post
      FROM social_posts
      WHERE is_visible = true
      GROUP BY platform
    `);

    res.json({
      platforms: rows,
      total: rows.reduce((sum, r) => sum + parseInt(r.post_count), 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
