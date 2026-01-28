const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const crypto = require('crypto');

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password + 'greenbanaanas_salt').digest('hex');
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, username } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: existing } = await client.query('SELECT address FROM wallets WHERE email = $1', [email.toLowerCase()]);
    if (existing.length > 0) throw new Error('Email already registered');

    const address = '0x' + crypto.randomBytes(20).toString('hex');
    const passwordHash = hashPassword(password);

    await client.query(`
      INSERT INTO wallets (address, email, password_hash, username, balance, role, is_verified, created_at)
      VALUES ($1, $2, $3, $4, 100, 'reader', false, NOW())
    `, [address, email.toLowerCase(), passwordHash, username || email.split('@')[0]]);

    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ('treasury', $1, 100, 'WELCOME', 'Welcome bonus')
    `, [address]);

    await client.query('COMMIT');
    res.json({ success: true, address, role: 'reader', balance: 100, message: 'Welcome! You received 100 $ECH' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const passwordHash = hashPassword(password);
    const { rows: [user] } = await pool.query(`
      SELECT address, username, balance, role, is_verified, login_streak, last_login, chronicle_count, total_likes_received
      FROM wallets WHERE email = $1 AND password_hash = $2
    `, [email.toLowerCase(), passwordHash]);

    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    await pool.query('UPDATE wallets SET last_login = NOW() WHERE address = $1', [user.address]);

    res.json({
      success: true,
      address: user.address,
      username: user.username,
      balance: parseFloat(user.balance),
      role: user.role,
      is_verified: user.is_verified,
      chronicle_count: user.chronicle_count,
      total_likes: user.total_likes_received
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me/:address
router.get('/me/:address', async (req, res) => {
  try {
    const { rows: [user] } = await pool.query(`
      SELECT address, username, email, balance, role, is_verified, chronicle_count, total_likes_received, login_streak, created_at
      FROM wallets WHERE address = $1
    `, [req.params.address]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
