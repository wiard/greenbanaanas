const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const tensionEffects = require('../services/TensionEffects');

// ═══════════════════════════════════════════════════════════════
// $ECH INTERNAL POINTS SYSTEM
// NOT crypto, NOT blockchain - just database points
// SECURED: No Blob = No $ECH
// ═══════════════════════════════════════════════════════════════

// Default rates (fallback if DB not available)
const DEFAULT_RATES = {
  signup_bonus: 100,
  daily_login: 5,
  daily_login_streak_7: 10,
  daily_login_streak_30: 25,
  article_read_free: 0,
  article_read_basic: 1,
  article_read_premium: 5,
  article_read_exclusive: 10,
  prediction_min_bet: 5,
  prediction_max_bet: 1000,
  burner_monthly: 50,
  referral_bonus: 25,
  correct_tip: 20,
  streak_bonus_base: 1
};

// Rate limit config
const RATE_LIMITS = {
  earn: { maxRequests: 10, windowHours: 1 },
  spend: { maxRequests: 50, windowHours: 1 },
  transfer: { maxRequests: 20, windowHours: 1 }
};

// ═══════════════════════════════════════════════════════════════
// SECURITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════

// Check if wallet can earn $ECH (must own a Blob)
async function canEarnEch(walletId) {
  const { rows } = await pool.query(
    'SELECT has_blob, blob_verified_at FROM wallets WHERE id = $1',
    [walletId]
  );

  if (rows.length === 0) return { allowed: false, reason: 'Wallet not found' };

  const wallet = rows[0];

  // Must own a Blob NFT
  if (!wallet.has_blob) {
    return { allowed: false, reason: 'No Blob NFT owned. Get a Blob to earn $ECH.' };
  }

  return { allowed: true };
}

// Check rate limit for endpoint
async function checkRateLimit(walletId, endpoint) {
  const config = RATE_LIMITS[endpoint] || { maxRequests: 100, windowHours: 1 };
  const windowMs = config.windowHours * 60 * 60 * 1000;

  const client = await pool.connect();
  try {
    // Get or create rate limit record
    const { rows } = await client.query(`
      INSERT INTO ech_rate_limits (wallet_id, endpoint, request_count, window_start)
      VALUES ($1, $2, 1, NOW())
      ON CONFLICT (wallet_id, endpoint) DO UPDATE SET
        request_count = CASE
          WHEN ech_rate_limits.window_start < NOW() - INTERVAL '${config.windowHours} hours'
          THEN 1
          ELSE ech_rate_limits.request_count + 1
        END,
        window_start = CASE
          WHEN ech_rate_limits.window_start < NOW() - INTERVAL '${config.windowHours} hours'
          THEN NOW()
          ELSE ech_rate_limits.window_start
        END
      RETURNING request_count, window_start
    `, [walletId, endpoint]);

    const { request_count } = rows[0];

    if (request_count > config.maxRequests) {
      return {
        allowed: false,
        reason: `Rate limit exceeded. Max ${config.maxRequests} requests per ${config.windowHours}h.`,
        retryAfter: config.windowHours * 60 * 60
      };
    }

    return { allowed: true, remaining: config.maxRequests - request_count };
  } finally {
    client.release();
  }
}

// Log action for audit
async function logAudit(walletId, action, details, req = null, flagged = false, flagReason = null) {
  try {
    await pool.query(`
      INSERT INTO ech_audit_log (wallet_id, action, details, ip_address, user_agent, flagged, flag_reason)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      walletId,
      action,
      JSON.stringify(details),
      req?.ip || req?.headers?.['x-forwarded-for'] || null,
      req?.headers?.['user-agent'] || null,
      flagged,
      flagReason
    ]);
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

// Verify Blob ownership on-chain (or from cache)
async function verifyBlobOwnership(walletAddress) {
  // Check blob_ownership table first (primary source)
  const { rows } = await pool.query(`
    SELECT bo.blob_id, b.name
    FROM blob_ownership bo
    JOIN blobs b ON b.id = bo.blob_id
    WHERE bo.owner_wallet = $1
    LIMIT 1
  `, [walletAddress]);

  if (rows.length > 0) {
    return { hasBlob: true, blobId: rows[0].blob_id, blobName: rows[0].name };
  }

  // Fallback: check blobs.owner_address
  const { rows: fallback } = await pool.query(`
    SELECT id, name FROM blobs WHERE owner_address = $1 LIMIT 1
  `, [walletAddress]);

  return fallback.length > 0
    ? { hasBlob: true, blobId: fallback[0].id, blobName: fallback[0].name }
    : { hasBlob: false };
}

// Update wallet's Blob status
async function updateBlobStatus(walletId, walletAddress) {
  const ownership = await verifyBlobOwnership(walletAddress);

  await pool.query(`
    UPDATE wallets SET
      has_blob = $1,
      blob_token_id = $2,
      blob_verified_at = NOW()
    WHERE id = $3
  `, [ownership.hasBlob, ownership.blobId || null, walletId]);

  return ownership;
}

// ═══════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════

async function getRate(rateKey) {
  try {
    const { rows } = await pool.query(
      'SELECT amount FROM ech_rates WHERE rate_key = $1 AND is_active = true',
      [rateKey]
    );
    return rows[0]?.amount ?? DEFAULT_RATES[rateKey] ?? 0;
  } catch {
    return DEFAULT_RATES[rateKey] ?? 0;
  }
}

async function addEch(walletId, amount, type, description, referenceId = null, referenceType = null) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Update balance and total_earned
    const { rows: [wallet] } = await client.query(`
      UPDATE wallets
      SET balance = balance + $1, total_earned = total_earned + $1
      WHERE id = $2
      RETURNING balance
    `, [amount, walletId]);

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    // Log transaction
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, reference_id, reference_type, balance_after)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [walletId, amount, type, description, referenceId, referenceType, wallet.balance]);

    await client.query('COMMIT');
    return { balance: parseFloat(wallet.balance), amount };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function spendEch(walletId, amount, type, description, referenceId = null, referenceType = null) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check balance
    const { rows: [wallet] } = await client.query(
      'SELECT balance FROM wallets WHERE id = $1 FOR UPDATE',
      [walletId]
    );

    if (!wallet) {
      throw new Error('Wallet not found');
    }

    if (parseFloat(wallet.balance) < amount) {
      throw new Error(`Insufficient $ECH balance. Need ${amount}, have ${wallet.balance}`);
    }

    // Deduct balance, add to total_spent
    const { rows: [updated] } = await client.query(`
      UPDATE wallets
      SET balance = balance - $1, total_spent = total_spent + $1
      WHERE id = $2
      RETURNING balance
    `, [amount, walletId]);

    // Log transaction (negative amount)
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, reference_id, reference_type, balance_after)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [walletId, -amount, type, description, referenceId, referenceType, updated.balance]);

    await client.query('COMMIT');
    return { balance: parseFloat(updated.balance), spent: amount };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// ═══════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════

// GET /api/ech/balance - Get wallet's current balance
router.get('/balance', async (req, res) => {
  try {
    const { wallet_id, address } = req.query;

    if (!wallet_id && !address) {
      return res.status(400).json({ error: 'wallet_id or address required' });
    }

    let query = 'SELECT id, address, username, balance, total_earned, total_spent FROM wallets WHERE ';
    const param = wallet_id ? wallet_id : address;
    query += wallet_id ? 'id = $1' : 'address = $1';

    const { rows } = await pool.query(query, [param]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    res.json({
      wallet_id: rows[0].id,
      address: rows[0].address,
      username: rows[0].username,
      balance: parseFloat(rows[0].balance),
      total_earned: parseFloat(rows[0].total_earned),
      total_spent: parseFloat(rows[0].total_spent),
      currency: '$ECH'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ech/earn - Add ECH to wallet (SECURED)
router.post('/earn', async (req, res) => {
  try {
    const { wallet_id, type, amount, description, reference_id, reference_type } = req.body;

    if (!wallet_id || !type) {
      return res.status(400).json({ error: 'wallet_id and type required' });
    }

    // SECURITY: Check rate limit
    const rateCheck = await checkRateLimit(wallet_id, 'earn');
    if (!rateCheck.allowed) {
      await logAudit(wallet_id, 'rate_limit_exceeded', { endpoint: 'earn', type }, req, true, 'Rate limit');
      return res.status(429).json({ error: rateCheck.reason, retry_after: rateCheck.retryAfter });
    }

    // SECURITY: Must own a Blob to earn $ECH
    const canEarn = await canEarnEch(wallet_id);
    if (!canEarn.allowed) {
      await logAudit(wallet_id, 'earn_denied', { type, reason: canEarn.reason }, req, true, 'No Blob');
      return res.status(403).json({ error: canEarn.reason, code: 'NO_BLOB' });
    }

    // Get rate from DB or use provided amount
    const baseAmount = amount ?? await getRate(type);

    if (baseAmount <= 0) {
      return res.status(400).json({ error: 'Invalid earn amount' });
    }

    // Apply tension effects based on phone type
    const phoneType = req.body.phone_type || 'common'; // Default to common if not specified
    const tensionReward = await tensionEffects.calculateEchReward(baseAmount, phoneType);
    const earnAmount = tensionReward.final_amount;

    const result = await addEch(
      wallet_id,
      earnAmount,
      type,
      description || `Earned ${earnAmount} $ECH: ${type}`,
      reference_id,
      reference_type
    );

    // Log successful earn
    await logAudit(wallet_id, 'earn', {
      type,
      base_amount: baseAmount,
      tension_multiplier: tensionReward.multiplier,
      final_amount: earnAmount,
      era: tensionReward.era,
      balance: result.balance
    }, req);

    res.json({
      success: true,
      earned: earnAmount,
      base_amount: baseAmount,
      tension_bonus: tensionReward.bonus,
      tension_multiplier: tensionReward.multiplier,
      era: tensionReward.era,
      balance: result.balance,
      type,
      message: tensionReward.bonus > 0
        ? `+${earnAmount} $ECH (${tensionReward.era} bonus: +${tensionReward.bonus})`
        : tensionReward.bonus < 0
        ? `+${earnAmount} $ECH (${tensionReward.era} penalty: ${tensionReward.bonus})`
        : `+${earnAmount} $ECH`
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/ech/spend - Deduct ECH from wallet (with rate limiting)
router.post('/spend', async (req, res) => {
  try {
    const { wallet_id, type, amount, description, reference_id, reference_type } = req.body;

    if (!wallet_id || !type) {
      return res.status(400).json({ error: 'wallet_id and type required' });
    }

    // Rate limit check
    const rateCheck = await checkRateLimit(wallet_id, 'spend');
    if (!rateCheck.allowed) {
      await logAudit(wallet_id, 'rate_limit_exceeded', { endpoint: 'spend', type }, req, true, 'Rate limit');
      return res.status(429).json({ error: rateCheck.reason, retry_after: rateCheck.retryAfter });
    }

    // Get rate from DB or use provided amount
    const spendAmount = amount ?? await getRate(type);

    if (spendAmount <= 0) {
      return res.status(400).json({ error: 'Invalid spend amount' });
    }

    const result = await spendEch(
      wallet_id,
      spendAmount,
      type,
      description || `Spent ${spendAmount} $ECH: ${type}`,
      reference_id,
      reference_type
    );

    // Audit log
    await logAudit(wallet_id, 'spend', { type, amount: spendAmount, balance: result.balance }, req);

    res.json({
      success: true,
      spent: spendAmount,
      balance: result.balance,
      type,
      message: `-${spendAmount} $ECH`
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/ech/history - Transaction history
router.get('/history', async (req, res) => {
  try {
    const { wallet_id, limit = 50, offset = 0, type } = req.query;

    if (!wallet_id) {
      return res.status(400).json({ error: 'wallet_id required' });
    }

    let query = `
      SELECT id, amount, type, description, reference_id, reference_type, balance_after, created_at
      FROM ech_transactions
      WHERE wallet_id = $1
    `;
    const params = [wallet_id];
    let paramCount = 1;

    if (type) {
      paramCount++;
      query += ` AND type = $${paramCount}`;
      params.push(type);
    }

    paramCount++;
    query += ` ORDER BY created_at DESC LIMIT $${paramCount}`;
    params.push(parseInt(limit));

    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(parseInt(offset));

    const { rows } = await pool.query(query, params);

    // Calculate stats
    const { rows: [stats] } = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) as total_earned,
        COALESCE(SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END), 0) as total_spent,
        COUNT(*) as total_transactions
      FROM ech_transactions
      WHERE wallet_id = $1
    `, [wallet_id]);

    res.json({
      transactions: rows.map(r => ({ ...r, amount: parseFloat(r.amount), balance_after: parseFloat(r.balance_after) })),
      stats: {
        total_earned: parseFloat(stats.total_earned),
        total_spent: parseFloat(stats.total_spent),
        net: parseFloat(stats.total_earned) - parseFloat(stats.total_spent),
        total_transactions: parseInt(stats.total_transactions)
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ech/daily-claim - Claim daily login bonus (SECURED)
router.post('/daily-claim', async (req, res) => {
  const { wallet_id } = req.body;

  if (!wallet_id) {
    return res.status(400).json({ error: 'wallet_id required' });
  }

  // SECURITY: Must own a Blob to earn $ECH
  const canEarn = await canEarnEch(wallet_id);
  if (!canEarn.allowed) {
    await logAudit(wallet_id, 'daily_claim_denied', { reason: canEarn.reason }, req, true, 'No Blob');
    return res.status(403).json({ error: canEarn.reason, code: 'NO_BLOB' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // SECURITY: Check 24h cooldown using last_daily_claim column
    const { rows: [walletData] } = await client.query(
      'SELECT last_daily_claim, address FROM wallets WHERE id = $1 FOR UPDATE',
      [wallet_id]
    );

    if (walletData?.last_daily_claim) {
      const hoursSince = (Date.now() - new Date(walletData.last_daily_claim).getTime()) / (1000 * 60 * 60);
      if (hoursSince < 24) {
        const hoursRemaining = Math.ceil(24 - hoursSince);
        await client.query('ROLLBACK');
        await logAudit(wallet_id, 'daily_claim_cooldown', { hours_since: hoursSince.toFixed(1) }, req, true, 'Cooldown');
        return res.status(400).json({
          error: `Daily bonus already claimed. Try again in ${hoursRemaining} hours.`,
          claimed: true,
          next_claim_in_hours: hoursRemaining
        });
      }
    }

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // Check yesterday for streak
    const { rows: yesterdayClaim } = await client.query(
      'SELECT streak_day FROM ech_daily_claims WHERE wallet_id = $1 AND claim_date = $2',
      [wallet_id, yesterday]
    );

    const streakDay = yesterdayClaim.length > 0 ? yesterdayClaim[0].streak_day + 1 : 1;

    // Calculate bonus
    let bonus = await getRate('daily_login');
    if (streakDay >= 30) {
      bonus += await getRate('daily_login_streak_30');
    } else if (streakDay >= 7) {
      bonus += await getRate('daily_login_streak_7');
    }

    // Record claim
    await client.query(`
      INSERT INTO ech_daily_claims (wallet_id, claim_date, amount, streak_day)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (wallet_id, claim_date) DO NOTHING
    `, [wallet_id, today, bonus, streakDay]);

    // Update last_daily_claim timestamp
    const { rows: [wallet] } = await client.query(`
      UPDATE wallets SET
        balance = balance + $1,
        total_earned = total_earned + $1,
        last_daily_claim = NOW()
      WHERE id = $2
      RETURNING balance
    `, [bonus, wallet_id]);

    // Log transaction
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, balance_after)
      VALUES ($1, $2, 'daily_login', $3, $4)
    `, [wallet_id, bonus, `Day ${streakDay} streak bonus`, wallet.balance]);

    await client.query('COMMIT');

    // Audit log
    await logAudit(wallet_id, 'daily_claim', { streak_day: streakDay, bonus, balance: parseFloat(wallet.balance) }, req);

    res.json({
      success: true,
      earned: bonus,
      balance: parseFloat(wallet.balance),
      streak_day: streakDay,
      message: streakDay > 1
        ? `+${bonus} $ECH (${streakDay} day streak!)`
        : `+${bonus} $ECH`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/ech/referral - Process referral bonus (SECURED: 7-day wait required)
router.post('/referral', async (req, res) => {
  const { referrer_wallet_id, referred_wallet_id } = req.body;

  if (!referrer_wallet_id || !referred_wallet_id) {
    return res.status(400).json({ error: 'referrer_wallet_id and referred_wallet_id required' });
  }

  // SECURITY: Referrer must own a Blob
  const canEarn = await canEarnEch(referrer_wallet_id);
  if (!canEarn.allowed) {
    await logAudit(referrer_wallet_id, 'referral_denied', { reason: canEarn.reason, referred: referred_wallet_id }, req, true, 'No Blob');
    return res.status(403).json({ error: canEarn.reason, code: 'NO_BLOB' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if referral already exists
    const { rows: existing } = await client.query(
      'SELECT id, bonus_paid, referred_active_since, bonus_eligible_at FROM ech_referrals WHERE referred_wallet_id = $1',
      [referred_wallet_id]
    );

    if (existing.length > 0 && existing[0].bonus_paid) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Referral bonus already paid' });
    }

    // SECURITY: Check if referred user has been active for 7 days
    const { rows: [referredWallet] } = await client.query(
      'SELECT created_at, has_blob FROM wallets WHERE id = $1',
      [referred_wallet_id]
    );

    if (!referredWallet) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Referred wallet not found' });
    }

    const daysSinceCreation = (Date.now() - new Date(referredWallet.created_at).getTime()) / (1000 * 60 * 60 * 24);
    const eligibleAt = new Date(new Date(referredWallet.created_at).getTime() + 7 * 24 * 60 * 60 * 1000);

    // Record or update referral with tracking
    if (existing.length === 0) {
      await client.query(`
        INSERT INTO ech_referrals (referrer_wallet_id, referred_wallet_id, bonus_paid, referred_active_since, bonus_eligible_at)
        VALUES ($1, $2, false, $3, $4)
      `, [referrer_wallet_id, referred_wallet_id, referredWallet.created_at, eligibleAt]);
    }

    // SECURITY: Must wait 7 days
    if (daysSinceCreation < 7) {
      const daysRemaining = Math.ceil(7 - daysSinceCreation);
      await client.query('ROLLBACK');
      await logAudit(referrer_wallet_id, 'referral_too_early', {
        referred: referred_wallet_id,
        days_since: daysSinceCreation.toFixed(1),
        days_remaining: daysRemaining
      }, req, true, '7-day wait');
      return res.status(400).json({
        error: `Referred user must be active for 7 days. ${daysRemaining} days remaining.`,
        code: 'REFERRAL_TOO_EARLY',
        days_remaining: daysRemaining,
        eligible_at: eligibleAt.toISOString()
      });
    }

    // SECURITY: Referred user must also own a Blob
    if (!referredWallet.has_blob) {
      await client.query(`
        UPDATE ech_referrals SET bonus_denied_reason = 'referred_no_blob' WHERE referred_wallet_id = $1
      `, [referred_wallet_id]);
      await client.query('ROLLBACK');
      await logAudit(referrer_wallet_id, 'referral_denied', { referred: referred_wallet_id, reason: 'Referred has no Blob' }, req, true, 'Referred no Blob');
      return res.status(400).json({
        error: 'Referred user must own a Blob NFT to complete referral.',
        code: 'REFERRED_NO_BLOB'
      });
    }

    const bonus = await getRate('referral_bonus');

    // Mark referral as paid
    await client.query(`
      UPDATE ech_referrals SET bonus_paid = true, bonus_amount = $1 WHERE referred_wallet_id = $2
    `, [bonus, referred_wallet_id]);

    // Add bonus to referrer
    const { rows: [wallet] } = await client.query(`
      UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $1 WHERE id = $2 RETURNING balance
    `, [bonus, referrer_wallet_id]);

    // Log transaction
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, reference_id, reference_type, balance_after)
      VALUES ($1, $2, 'referral', 'Referral bonus', $3, 'wallet', $4)
    `, [referrer_wallet_id, bonus, referred_wallet_id, wallet.balance]);

    await client.query('COMMIT');

    // Audit log
    await logAudit(referrer_wallet_id, 'referral_success', { referred: referred_wallet_id, bonus, balance: parseFloat(wallet.balance) }, req);

    res.json({
      success: true,
      earned: bonus,
      balance: parseFloat(wallet.balance),
      message: `+${bonus} $ECH referral bonus`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/ech/leaderboard - Top ECH holders
router.get('/leaderboard', async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const { rows } = await pool.query(`
      SELECT
        w.id as wallet_id,
        w.address,
        w.username,
        w.balance as ech_balance,
        w.total_earned,
        RANK() OVER (ORDER BY w.balance DESC) as rank
      FROM wallets w
      WHERE w.balance > 0
      ORDER BY w.balance DESC
      LIMIT $1
    `, [parseInt(limit)]);

    res.json({
      leaderboard: rows.map(r => ({
        ...r,
        ech_balance: parseFloat(r.ech_balance),
        total_earned: parseFloat(r.total_earned)
      })),
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/ech/rates - Get current ECH rates
router.get('/rates', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT rate_key, amount, description FROM ech_rates WHERE is_active = true'
    );

    const rates = {};
    rows.forEach(row => {
      rates[row.rate_key] = { amount: row.amount, description: row.description };
    });

    res.json({ rates, defaults: DEFAULT_RATES });
  } catch (err) {
    res.status(500).json({ error: err.message, defaults: DEFAULT_RATES });
  }
});

// POST /api/ech/verify-blob - Verify Blob ownership for a wallet
router.post('/verify-blob', async (req, res) => {
  try {
    const { wallet_id } = req.body;

    if (!wallet_id) {
      return res.status(400).json({ error: 'wallet_id required' });
    }

    // Get wallet address
    const { rows: [wallet] } = await pool.query(
      'SELECT address FROM wallets WHERE id = $1',
      [wallet_id]
    );

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    // Verify ownership
    const ownership = await updateBlobStatus(wallet_id, wallet.address);

    await logAudit(wallet_id, 'blob_verify', { has_blob: ownership.hasBlob, blob_id: ownership.blobId }, req);

    res.json({
      wallet_id,
      has_blob: ownership.hasBlob,
      blob_id: ownership.blobId || null,
      blob_name: ownership.blobName || null,
      verified_at: new Date().toISOString(),
      can_earn_ech: ownership.hasBlob
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ech/signup-bonus - Claim one-time signup bonus (SECURED)
router.post('/signup-bonus', async (req, res) => {
  const { wallet_id } = req.body;

  if (!wallet_id) {
    return res.status(400).json({ error: 'wallet_id required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get wallet info
    const { rows: [wallet] } = await client.query(
      'SELECT address, has_blob, signup_bonus_claimed FROM wallets WHERE id = $1 FOR UPDATE',
      [wallet_id]
    );

    if (!wallet) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Wallet not found' });
    }

    // SECURITY: Check if already claimed
    if (wallet.signup_bonus_claimed) {
      await client.query('ROLLBACK');
      await logAudit(wallet_id, 'signup_bonus_duplicate', {}, req, true, 'Already claimed');
      return res.status(400).json({ error: 'Signup bonus already claimed', code: 'ALREADY_CLAIMED' });
    }

    // SECURITY: Must own a Blob
    // First, refresh Blob status
    const ownership = await verifyBlobOwnership(wallet.address);
    await client.query(`
      UPDATE wallets SET has_blob = $1, blob_token_id = $2, blob_verified_at = NOW() WHERE id = $3
    `, [ownership.hasBlob, ownership.blobId || null, wallet_id]);

    if (!ownership.hasBlob) {
      await client.query('ROLLBACK');
      await logAudit(wallet_id, 'signup_bonus_denied', { reason: 'No Blob' }, req, true, 'No Blob');
      return res.status(403).json({
        error: 'Must own a Blob NFT to claim signup bonus.',
        code: 'NO_BLOB',
        hint: 'Get a Blob at greenbanaanas.com/blobs'
      });
    }

    const bonus = await getRate('signup_bonus');

    // Mark as claimed and add bonus
    const { rows: [updated] } = await client.query(`
      UPDATE wallets SET
        signup_bonus_claimed = true,
        balance = balance + $1,
        total_earned = total_earned + $1
      WHERE id = $2
      RETURNING balance
    `, [bonus, wallet_id]);

    // Log transaction
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, balance_after)
      VALUES ($1, $2, 'signup_bonus', 'Welcome to Greenbanaanas! Blob holder bonus.', $3)
    `, [wallet_id, bonus, updated.balance]);

    await client.query('COMMIT');

    // Audit log
    await logAudit(wallet_id, 'signup_bonus', { bonus, blob_id: ownership.blobId, balance: parseFloat(updated.balance) }, req);

    res.json({
      success: true,
      earned: bonus,
      balance: parseFloat(updated.balance),
      blob_name: ownership.blobName,
      message: `Welcome! +${bonus} $ECH signup bonus for Blob holders.`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/ech/transfer - Transfer ECH between wallets (with rate limiting)
router.post('/transfer', async (req, res) => {
  const { from_wallet_id, to_wallet_id, amount, message } = req.body;

  if (!from_wallet_id || !to_wallet_id || !amount) {
    return res.status(400).json({ error: 'from_wallet_id, to_wallet_id, and amount required' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be positive' });
  }

  if (from_wallet_id === to_wallet_id) {
    return res.status(400).json({ error: 'Cannot transfer to yourself' });
  }

  // Rate limit check
  const rateCheck = await checkRateLimit(from_wallet_id, 'transfer');
  if (!rateCheck.allowed) {
    await logAudit(from_wallet_id, 'rate_limit_exceeded', { endpoint: 'transfer', to: to_wallet_id, amount }, req, true, 'Rate limit');
    return res.status(429).json({ error: rateCheck.reason, retry_after: rateCheck.retryAfter });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check sender balance
    const { rows: [sender] } = await client.query(
      'SELECT balance FROM wallets WHERE id = $1 FOR UPDATE',
      [from_wallet_id]
    );

    if (!sender || parseFloat(sender.balance) < amount) {
      throw new Error('Insufficient balance');
    }

    // Deduct from sender
    const { rows: [updatedSender] } = await client.query(`
      UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE id = $2 RETURNING balance
    `, [amount, from_wallet_id]);

    // Add to receiver
    const { rows: [updatedReceiver] } = await client.query(`
      UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $1 WHERE id = $2 RETURNING balance
    `, [amount, to_wallet_id]);

    // Log both transactions
    await client.query(`
      INSERT INTO ech_transactions (wallet_id, amount, type, description, reference_id, reference_type, balance_after)
      VALUES
        ($1, $2, 'transfer_out', $3, $4, 'wallet', $5),
        ($4, $6, 'transfer_in', $7, $1, 'wallet', $8)
    `, [
      from_wallet_id, -amount, message || 'Transfer sent', to_wallet_id, updatedSender.balance,
      amount, message || 'Transfer received', updatedReceiver.balance
    ]);

    await client.query('COMMIT');

    // Audit log
    await logAudit(from_wallet_id, 'transfer', { to: to_wallet_id, amount, balance: parseFloat(updatedSender.balance) }, req);

    res.json({
      success: true,
      transferred: amount,
      from_balance: parseFloat(updatedSender.balance),
      to_wallet_id,
      message: `Sent ${amount} $ECH`
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Export helper functions for use in other routes
module.exports = router;
module.exports.addEch = addEch;
module.exports.spendEch = spendEch;
module.exports.getRate = getRate;
module.exports.canEarnEch = canEarnEch;
module.exports.checkRateLimit = checkRateLimit;
module.exports.logAudit = logAudit;
module.exports.verifyBlobOwnership = verifyBlobOwnership;
module.exports.updateBlobStatus = updateBlobStatus;
