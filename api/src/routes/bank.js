const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// ═══════════════════════════════════════════════════════════════
// 🏦 DeFi BANK API
// ═══════════════════════════════════════════════════════════════

// GET /api/bank/pools - All staking pools
router.get('/pools', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM staking_pools WHERE is_active = true ORDER BY apy DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bank/stakes/:wallet - User's stakes
router.get('/stakes/:wallet', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT s.*, p.name as pool_name, p.apy, p.lock_days
      FROM stakes s
      JOIN staking_pools p ON s.pool_id = p.id
      WHERE s.wallet = $1 AND s.is_active = true
    `, [req.params.wallet]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/bank/stake - Stake tokens
router.post('/stake', async (req, res) => {
  const { wallet, pool_id, amount } = req.body;
  if (!wallet || !pool_id || !amount) {
    return res.status(400).json({ error: 'wallet, pool_id, and amount required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get pool info
    const { rows: [stakingPool] } = await client.query(
      'SELECT * FROM staking_pools WHERE id = $1 AND is_active = true', [pool_id]
    );
    if (!stakingPool) throw new Error('Pool not found');
    if (amount < parseFloat(stakingPool.min_stake)) {
      throw new Error(`Minimum stake is ${stakingPool.min_stake} $ECH`);
    }

    // Check balance
    const { rows: [user] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!user || parseFloat(user.balance) < amount) {
      throw new Error('Insufficient balance');
    }

    // Deduct from wallet
    await client.query(
      'UPDATE wallets SET balance = balance - $1 WHERE address = $2',
      [amount, wallet]
    );

    // Calculate unlock date
    const unlockAt = stakingPool.lock_days > 0 
      ? new Date(Date.now() + stakingPool.lock_days * 24 * 60 * 60 * 1000)
      : null;

    // Create stake
    const { rows: [stake] } = await client.query(`
      INSERT INTO stakes (pool_id, wallet, amount, unlock_at)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [pool_id, wallet, amount, unlockAt]);

    // Update pool total
    await client.query(
      'UPDATE staking_pools SET total_staked = total_staked + $1 WHERE id = $2',
      [amount, pool_id]
    );

    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, 'bank', $2, 'STAKE', $3)
    `, [wallet, amount, `Staked in ${stakingPool.name}`]);

    await client.query('COMMIT');
    res.json({ success: true, stake, message: `Staked ${amount} $ECH in ${stakingPool.name}` });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/bank/unstake - Unstake tokens
router.post('/unstake', async (req, res) => {
  const { wallet, stake_id } = req.body;
  if (!wallet || !stake_id) {
    return res.status(400).json({ error: 'wallet and stake_id required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get stake
    const { rows: [stake] } = await client.query(`
      SELECT s.*, p.name as pool_name, p.apy, p.lock_days
      FROM stakes s
      JOIN staking_pools p ON s.pool_id = p.id
      WHERE s.id = $1 AND s.wallet = $2 AND s.is_active = true
    `, [stake_id, wallet]);
    
    if (!stake) throw new Error('Stake not found');
    
    // Check lock period
    if (stake.unlock_at && new Date(stake.unlock_at) > new Date()) {
      throw new Error(`Locked until ${new Date(stake.unlock_at).toLocaleDateString()}`);
    }

    // Calculate rewards
    const daysStaked = Math.floor((Date.now() - new Date(stake.staked_at).getTime()) / (24 * 60 * 60 * 1000));
    const dailyRate = parseFloat(stake.apy) / 365 / 100;
    const rewards = parseFloat(stake.amount) * dailyRate * daysStaked;
    const totalReturn = parseFloat(stake.amount) + rewards;

    // Return to wallet
    await client.query(
      'UPDATE wallets SET balance = balance + $1, total_earned = total_earned + $2 WHERE address = $3',
      [totalReturn, rewards, wallet]
    );

    // Deactivate stake
    await client.query(
      'UPDATE stakes SET is_active = false, rewards_earned = $1 WHERE id = $2',
      [rewards, stake_id]
    );

    // Update pool total
    await client.query(
      'UPDATE staking_pools SET total_staked = total_staked - $1 WHERE id = $2',
      [stake.amount, stake.pool_id]
    );

    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ('bank', $1, $2, 'UNSTAKE', $3)
    `, [wallet, totalReturn, `Unstaked from ${stake.pool_name} (+${rewards.toFixed(2)} rewards)`]);

    await client.query('COMMIT');
    res.json({ 
      success: true, 
      principal: parseFloat(stake.amount),
      rewards: rewards,
      total: totalReturn,
      days_staked: daysStaked
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/bank/stats - Bank statistics
router.get('/stats', async (req, res) => {
  try {
    const { rows: [stats] } = await pool.query(`
      SELECT 
        (SELECT COALESCE(SUM(total_staked), 0) FROM staking_pools) as total_staked,
        (SELECT COUNT(*) FROM stakes WHERE is_active = true) as active_stakes,
        (SELECT COUNT(DISTINCT wallet) FROM stakes WHERE is_active = true) as unique_stakers,
        (SELECT COALESCE(SUM(amount), 0) FROM loans WHERE is_repaid = false) as total_borrowed
    `);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/bank/loan - Borrow against Blob collateral
router.post('/loan', async (req, res) => {
  const { wallet, blob_id, amount } = req.body;
  if (!wallet || !blob_id || !amount) {
    return res.status(400).json({ error: 'wallet, blob_id, and amount required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check blob ownership
    const { rows: [ownership] } = await client.query(
      'SELECT * FROM blob_ownership WHERE blob_id = $1 AND owner_wallet = $2',
      [blob_id, wallet]
    );
    if (!ownership) throw new Error('You do not own this Blob');

    // Check no existing loan on this blob
    const { rows: [existingLoan] } = await client.query(
      'SELECT * FROM loans WHERE collateral_blob_id = $1 AND is_repaid = false',
      [blob_id]
    );
    if (existingLoan) throw new Error('This Blob is already used as collateral');

    // Max loan is 50% of blob purchase price
    const maxLoan = parseFloat(ownership.purchase_price) * 0.5;
    if (amount > maxLoan) throw new Error(`Max loan against this Blob is ${maxLoan.toFixed(0)} $ECH`);

    // Create loan (due in 30 days)
    const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const { rows: [loan] } = await client.query(`
      INSERT INTO loans (borrower_wallet, amount, collateral_blob_id, due_date)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [wallet, amount, blob_id, dueDate]);

    // Add to wallet
    await client.query(
      'UPDATE wallets SET balance = balance + $1 WHERE address = $2',
      [amount, wallet]
    );

    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ('bank', $1, $2, 'LOAN', $3)
    `, [wallet, amount, `Loan against Blob #${blob_id}`]);

    await client.query('COMMIT');
    res.json({ success: true, loan, due_date: dueDate });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/bank/repay - Repay loan
router.post('/repay', async (req, res) => {
  const { wallet, loan_id } = req.body;
  if (!wallet || !loan_id) {
    return res.status(400).json({ error: 'wallet and loan_id required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get loan
    const { rows: [loan] } = await client.query(
      'SELECT * FROM loans WHERE id = $1 AND borrower_wallet = $2 AND is_repaid = false',
      [loan_id, wallet]
    );
    if (!loan) throw new Error('Loan not found');

    // Calculate repayment (principal + 5% interest)
    const interest = parseFloat(loan.amount) * parseFloat(loan.interest_rate) / 100;
    const totalRepay = parseFloat(loan.amount) + interest;

    // Check balance
    const { rows: [user] } = await client.query(
      'SELECT balance FROM wallets WHERE address = $1 FOR UPDATE', [wallet]
    );
    if (!user || parseFloat(user.balance) < totalRepay) {
      throw new Error(`Need ${totalRepay.toFixed(2)} $ECH to repay`);
    }

    // Deduct from wallet
    await client.query(
      'UPDATE wallets SET balance = balance - $1, total_spent = total_spent + $1 WHERE address = $2',
      [totalRepay, wallet]
    );

    // Mark loan repaid
    await client.query('UPDATE loans SET is_repaid = true WHERE id = $1', [loan_id]);

    // Record transaction
    await client.query(`
      INSERT INTO transactions (from_wallet, to_wallet, amount, tx_type, description)
      VALUES ($1, 'bank', $2, 'REPAY', $3)
    `, [wallet, totalRepay, `Repaid loan #${loan_id}`]);

    await client.query('COMMIT');
    res.json({ success: true, principal: parseFloat(loan.amount), interest, total_paid: totalRepay });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/bank/loans/:wallet - User's loans
router.get('/loans/:wallet', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT l.*, b.name as blob_name
      FROM loans l
      LEFT JOIN blobs b ON l.collateral_blob_id = b.id
      WHERE l.borrower_wallet = $1
      ORDER BY l.created_at DESC
    `, [req.params.wallet]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
