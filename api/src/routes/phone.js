const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// 📱 PHONE SYSTEM - Burner vs Common Phone hierarchy
// ═══════════════════════════════════════════════════════════════

// Phone costs and benefits
const PHONE_CONFIG = {
  common: {
    name: 'Common Phone',
    icon: '📞',
    cost: 0,
    description: 'Free tier - see news 24h late, no insider hints',
    benefits: [
      'Access to all public articles (24h delay)',
      'Basic market legends',
      'Standard prediction access',
      'Read what Blobs already knew'
    ],
    drawbacks: [
      'No insider hints on predictions',
      'Higher $ECH costs for articles',
      'Late access to market news',
      '~40% win rate on predictions'
    ]
  },
  burner: {
    name: 'Burner Phone',
    icon: '📱',
    cost: 50, // $ECH per month
    description: 'Premium tier - see news FIRST, get insider hints',
    benefits: [
      'See all news 24 HOURS EARLY',
      'Insider hints on predictions',
      'Lower $ECH costs for articles',
      'Exclusive Burner-only content',
      'Priority access to The Park',
      '~65% win rate advantage'
    ],
    drawbacks: [
      'Monthly subscription required'
    ]
  }
};

// GET /api/phone/status - Get user's current phone type
router.get('/status', async (req, res) => {
  try {
    const { user_id, wallet_address } = req.query;

    if (!user_id && !wallet_address) {
      return res.status(400).json({ error: 'user_id or wallet_address required' });
    }

    let query = `
      SELECT *
      FROM gazette_phone_subscriptions
      WHERE status = 'active'
    `;
    const params = [];

    if (user_id) {
      query += ` AND user_id = $1`;
      params.push(user_id);
    } else {
      query += ` AND wallet_address = $1`;
      params.push(wallet_address);
    }

    query += ` ORDER BY created_at DESC LIMIT 1`;

    const { rows } = await pool.query(query, params);

    if (rows.length === 0) {
      // No subscription = common phone
      return res.json({
        phone_type: 'common',
        tier: 'basic',
        status: 'default',
        ...PHONE_CONFIG.common,
        subscription: null,
        stats: {
          articles_read_this_month: 0,
          predictions_placed_this_month: 0,
          total_winnings: 0
        }
      });
    }

    const subscription = rows[0];
    const config = PHONE_CONFIG[subscription.phone_type] || PHONE_CONFIG.common;

    res.json({
      phone_type: subscription.phone_type,
      tier: subscription.tier,
      status: subscription.status,
      ...config,
      subscription: {
        id: subscription.id,
        monthly_cost: subscription.monthly_cost,
        last_payment_at: subscription.last_payment_at,
        next_payment_at: subscription.next_payment_at,
        auto_renew: subscription.auto_renew,
        expires_at: subscription.expires_at,
        upgraded_at: subscription.upgraded_at
      },
      stats: {
        articles_read_this_month: subscription.articles_read_this_month,
        predictions_placed_this_month: subscription.predictions_placed_this_month,
        total_winnings: subscription.total_winnings
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/phone/upgrade - Upgrade to Burner Phone
router.post('/upgrade', async (req, res) => {
  const { user_id, wallet_address, tier = 'basic', auto_renew = true } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }

  const cost = PHONE_CONFIG.burner.cost;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if already has active burner subscription
    const { rows: existing } = await client.query(`
      SELECT id FROM gazette_phone_subscriptions
      WHERE user_id = $1 AND phone_type = 'burner' AND status = 'active'
    `, [user_id]);

    if (existing.length > 0) {
      throw new Error('Already have an active Burner Phone subscription');
    }

    // Check wallet balance
    if (wallet_address) {
      const { rows: [wallet] } = await client.query(`
        SELECT balance FROM wallets WHERE address = $1 FOR UPDATE
      `, [wallet_address]);

      if (!wallet || parseFloat(wallet.balance) < cost) {
        throw new Error(`Insufficient balance. Need ${cost} $ECH for Burner Phone`);
      }

      // Deduct cost
      await client.query(`
        UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1
        WHERE address = $2
      `, [cost, wallet_address]);

      // Record transaction
      await client.query(`
        INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
        VALUES ($1, 'treasury', $2, 'SUBSCRIPTION', 'Burner Phone upgrade')
      `, [wallet_address, cost]);
    }

    // Calculate expiration (30 days from now)
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const nextPayment = auto_renew ? expiresAt : null;

    // Expire any existing common phone entry
    await client.query(`
      UPDATE gazette_phone_subscriptions
      SET status = 'upgraded'
      WHERE user_id = $1 AND status = 'active'
    `, [user_id]);

    // Create burner subscription
    const { rows: [subscription] } = await client.query(`
      INSERT INTO gazette_phone_subscriptions (
        user_id, wallet_address, phone_type, tier,
        monthly_cost, last_payment_at, next_payment_at, auto_renew,
        status, upgraded_at, expires_at
      ) VALUES ($1, $2, 'burner', $3, $4, NOW(), $5, $6, 'active', NOW(), $7)
      RETURNING *
    `, [user_id, wallet_address, tier, cost, nextPayment, auto_renew, expiresAt]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Welcome to the Burner Phone network. You now see what others wish they knew.',
      subscription,
      phone_type: 'burner',
      ...PHONE_CONFIG.burner,
      cost_charged: cost,
      expires_at: expiresAt
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/phone/downgrade - Cancel Burner Phone (downgrade to Common)
router.post('/downgrade', async (req, res) => {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }

  try {
    // Cancel auto-renew, let it expire naturally
    const { rows } = await pool.query(`
      UPDATE gazette_phone_subscriptions
      SET auto_renew = false
      WHERE user_id = $1 AND phone_type = 'burner' AND status = 'active'
      RETURNING *
    `, [user_id]);

    if (rows.length === 0) {
      return res.status(400).json({ error: 'No active Burner Phone subscription' });
    }

    res.json({
      success: true,
      message: 'Burner Phone will expire at end of current billing period',
      expires_at: rows[0].expires_at,
      auto_renew: false
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/phone/benefits - Compare phone types
router.get('/benefits', async (req, res) => {
  try {
    // Get actual stats to show phone advantage
    const { rows: [stats] } = await pool.query(`
      SELECT
        ROUND(AVG(CASE WHEN phone_type_at_time = 'burner' AND won = true THEN 100
                       WHEN phone_type_at_time = 'burner' AND won = false THEN 0 END), 1) as burner_win_rate,
        ROUND(AVG(CASE WHEN phone_type_at_time = 'common' AND won = true THEN 100
                       WHEN phone_type_at_time = 'common' AND won = false THEN 0 END), 1) as common_win_rate,
        COUNT(*) FILTER (WHERE phone_type_at_time = 'burner') as burner_predictions,
        COUNT(*) FILTER (WHERE phone_type_at_time = 'common') as common_predictions
      FROM gazette_user_predictions
      WHERE won IS NOT NULL
    `);

    res.json({
      comparison: {
        common: PHONE_CONFIG.common,
        burner: PHONE_CONFIG.burner
      },
      actual_stats: {
        burner_win_rate: stats.burner_win_rate || 65,
        common_win_rate: stats.common_win_rate || 40,
        burner_predictions: stats.burner_predictions || 0,
        common_predictions: stats.common_predictions || 0,
        advantage: (stats.burner_win_rate || 65) - (stats.common_win_rate || 40)
      },
      upgrade_cta: {
        headline: 'SEE FIRST. WIN MORE.',
        subline: 'Burner Phone users see news 24 hours early and get insider prediction hints.',
        price: `${PHONE_CONFIG.burner.cost} $ECH/month`,
        url: '/phone/upgrade'
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/phone/history - User's subscription history
router.get('/history', async (req, res) => {
  try {
    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ error: 'user_id required' });
    }

    const { rows } = await pool.query(`
      SELECT *
      FROM gazette_phone_subscriptions
      WHERE user_id = $1
      ORDER BY created_at DESC
    `, [user_id]);

    res.json({
      subscriptions: rows,
      total_months_as_burner: rows.filter(r => r.phone_type === 'burner').length,
      total_spent: rows.reduce((sum, r) => sum + (r.monthly_cost || 0), 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/phone/renew - Manually renew Burner Phone subscription
router.post('/renew', async (req, res) => {
  const { user_id, wallet_address } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }

  const cost = PHONE_CONFIG.burner.cost;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get current subscription
    const { rows: [subscription] } = await client.query(`
      SELECT * FROM gazette_phone_subscriptions
      WHERE user_id = $1 AND phone_type = 'burner'
      ORDER BY created_at DESC LIMIT 1
      FOR UPDATE
    `, [user_id]);

    if (!subscription) {
      throw new Error('No Burner Phone subscription found. Use /upgrade instead.');
    }

    // Check wallet balance
    if (wallet_address) {
      const { rows: [wallet] } = await client.query(`
        SELECT balance FROM wallets WHERE address = $1 FOR UPDATE
      `, [wallet_address]);

      if (!wallet || parseFloat(wallet.balance) < cost) {
        throw new Error(`Insufficient balance. Need ${cost} $ECH`);
      }

      // Deduct cost
      await client.query(`
        UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1
        WHERE address = $2
      `, [cost, wallet_address]);
    }

    // Extend subscription
    const newExpiry = new Date(Math.max(
      new Date(subscription.expires_at).getTime(),
      new Date().getTime()
    ) + 30 * 24 * 60 * 60 * 1000);

    await client.query(`
      UPDATE gazette_phone_subscriptions
      SET
        status = 'active',
        last_payment_at = NOW(),
        next_payment_at = $1,
        expires_at = $1,
        articles_read_this_month = 0,
        predictions_placed_this_month = 0
      WHERE id = $2
    `, [newExpiry, subscription.id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Burner Phone renewed for another month',
      expires_at: newExpiry,
      cost_charged: cost
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ═══════════════════════════════════════════════════════════════
// 📊 READING STREAKS
// ═══════════════════════════════════════════════════════════════

// GET /api/phone/streak - Get user's reading streak
router.get('/streak', async (req, res) => {
  try {
    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ error: 'user_id required' });
    }

    const { rows } = await pool.query(`
      SELECT * FROM gazette_reading_streaks WHERE user_id = $1
    `, [user_id]);

    if (rows.length === 0) {
      return res.json({
        current_streak: 0,
        longest_streak: 0,
        last_read_date: null,
        total_streak_rewards: 0,
        streak_bonus_today: false
      });
    }

    const streak = rows[0];
    const today = new Date().toISOString().split('T')[0];
    const lastRead = streak.last_read_date?.toISOString().split('T')[0];

    res.json({
      current_streak: streak.current_streak,
      longest_streak: streak.longest_streak,
      last_read_date: streak.last_read_date,
      total_streak_rewards: streak.total_streak_rewards,
      streak_bonus_today: lastRead === today,
      next_milestone: getNextMilestone(streak.current_streak)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/phone/streak/claim - Claim daily streak bonus
router.post('/streak/claim', async (req, res) => {
  const { user_id, wallet_address } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // Get or create streak record
    let { rows } = await client.query(`
      SELECT * FROM gazette_reading_streaks WHERE user_id = $1 FOR UPDATE
    `, [user_id]);

    let streak;
    if (rows.length === 0) {
      const { rows: [newStreak] } = await client.query(`
        INSERT INTO gazette_reading_streaks (user_id, wallet_address, current_streak, longest_streak, last_read_date)
        VALUES ($1, $2, 0, 0, NULL)
        RETURNING *
      `, [user_id, wallet_address]);
      streak = newStreak;
    } else {
      streak = rows[0];
    }

    const lastRead = streak.last_read_date?.toISOString().split('T')[0];

    // Check if already claimed today
    if (lastRead === today) {
      throw new Error('Already claimed streak bonus today');
    }

    // Calculate new streak
    let newStreak;
    if (lastRead === yesterday) {
      newStreak = streak.current_streak + 1;
    } else {
      newStreak = 1; // Reset streak
    }

    // Calculate reward (increases with streak)
    const baseReward = 1;
    const bonusMultiplier = Math.min(Math.floor(newStreak / 7), 5); // +1 per week, max 5x
    const reward = baseReward + bonusMultiplier;

    // Update streak
    await client.query(`
      UPDATE gazette_reading_streaks
      SET
        current_streak = $1,
        longest_streak = GREATEST(longest_streak, $1),
        last_read_date = $2,
        total_streak_rewards = total_streak_rewards + $3,
        updated_at = NOW()
      WHERE user_id = $4
    `, [newStreak, today, reward, user_id]);

    // Credit wallet
    if (wallet_address) {
      await client.query(`
        UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $1
        WHERE address = $2
      `, [reward, wallet_address]);
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      current_streak: newStreak,
      reward_claimed: reward,
      message: newStreak === 1
        ? 'Streak started! Read daily for bonus $ECH.'
        : `${newStreak} day streak! +${reward} $ECH`,
      next_milestone: getNextMilestone(newStreak)
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Helper function for streak milestones
function getNextMilestone(currentStreak) {
  const milestones = [7, 14, 30, 60, 90, 180, 365];
  for (const m of milestones) {
    if (currentStreak < m) {
      return {
        days: m,
        days_remaining: m - currentStreak,
        reward: `${Math.floor(m / 7)} $ECH daily bonus`
      };
    }
  }
  return { days: 365, days_remaining: 0, reward: 'Max streak bonus achieved!' };
}

module.exports = router;
