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

module.exports = router;
