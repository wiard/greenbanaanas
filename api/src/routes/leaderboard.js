/**
 * CONFLICT LEADERBOARD API
 * Rankings, stats, and achievements for the war between Blobs and Arbs
 */

const express = require('express');
const router = express.Router();
const pool = require('../db/connection');

// Point values (can be overridden from DB)
const POINT_VALUES = {
  completion: 10,
  win_bonus: 15,
  dominant_win_bonus: 25,
  underdog_win_bonus: 30,
  streak_bonus: 5,
  territory_win_bonus: 20,
  era_change_bonus: 50
};

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/top - Top participants overall
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/top', async (req, res) => {
  try {
    const { limit = 20, faction, sort_by = 'points' } = req.query;

    const validSortFields = ['total_points', 'total_wins', 'total_completions', 'win_streak'];
    const sortField = validSortFields.includes(sort_by) ? sort_by : 'total_points';

    let query = `
      SELECT
        user_id, wallet_id, phone_number,
        primary_faction,
        total_completions, burner_completions, common_completions,
        total_wins, total_losses, win_streak, best_win_streak,
        conflicts_participated, consecutive_weeks,
        total_points,
        RANK() OVER (ORDER BY ${sortField} DESC) as rank
      FROM user_conflict_stats
      WHERE total_completions > 0
    `;

    const params = [];
    if (faction && ['blob', 'arb'].includes(faction)) {
      params.push(faction);
      query += ` AND primary_faction = $${params.length}`;
    }

    query += ` ORDER BY ${sortField} DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const { rows } = await pool.query(query, params);

    res.json({
      leaderboard: rows,
      sort_by: sortField,
      faction_filter: faction || 'all',
      total_shown: rows.length
    });
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/weekly - Weekly leaderboard
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/weekly', async (req, res) => {
  try {
    const { week_start, limit = 20 } = req.query;

    // Get current week if not specified
    let targetWeek = week_start;
    if (!targetWeek) {
      const { rows: [activeConflict] } = await pool.query(`
        SELECT week_start FROM conflicts WHERE status = 'active' LIMIT 1
      `);
      targetWeek = activeConflict?.week_start || new Date().toISOString().split('T')[0];
    }

    const { rows } = await pool.query(`
      SELECT * FROM weekly_leaderboard
      WHERE week_start = $1
      ORDER BY rank ASC
      LIMIT $2
    `, [targetWeek, parseInt(limit)]);

    res.json({
      week: targetWeek,
      leaderboard: rows,
      total_shown: rows.length
    });
  } catch (err) {
    console.error('Error fetching weekly leaderboard:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/faction-stats - Faction comparison
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/faction-stats', async (req, res) => {
  try {
    const { rows: factions } = await pool.query(`
      SELECT * FROM faction_stats ORDER BY faction
    `);

    // Get current world state
    const { rows: [worldState] } = await pool.query(`
      SELECT tension_level, blob_wins, arb_wins, draws, total_conflicts_resolved
      FROM world_state WHERE id = 1
    `);

    // Get territory counts
    const { rows: territories } = await pool.query(`
      SELECT controlled_by, COUNT(*) as count
      FROM territories
      WHERE controlled_by IN ('blob', 'arb')
      GROUP BY controlled_by
    `);

    const territoryMap = {};
    territories.forEach(t => territoryMap[t.controlled_by] = parseInt(t.count));

    // Calculate win rates
    const blobFaction = factions.find(f => f.faction === 'blob') || {};
    const arbFaction = factions.find(f => f.faction === 'arb') || {};

    const blobTotal = (blobFaction.total_wins || 0) + (blobFaction.total_losses || 0);
    const arbTotal = (arbFaction.total_wins || 0) + (arbFaction.total_losses || 0);

    res.json({
      blob: {
        ...blobFaction,
        win_rate: blobTotal > 0 ? Math.round((blobFaction.total_wins / blobTotal) * 100) : 0,
        territories: territoryMap.blob || 0
      },
      arb: {
        ...arbFaction,
        win_rate: arbTotal > 0 ? Math.round((arbFaction.total_wins / arbTotal) * 100) : 0,
        territories: territoryMap.arb || 0
      },
      world_state: {
        tension: worldState?.tension_level || 50,
        total_conflicts: worldState?.total_conflicts_resolved || 0,
        blob_wins: worldState?.blob_wins || 0,
        arb_wins: worldState?.arb_wins || 0,
        draws: worldState?.draws || 0
      },
      advantage: worldState?.tension_level < 50 ? 'blob' : worldState?.tension_level > 50 ? 'arb' : 'balanced'
    });
  } catch (err) {
    console.error('Error fetching faction stats:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/my-stats - Personal stats
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/my-stats', async (req, res) => {
  try {
    const { user_id, wallet_id, phone_number } = req.query;

    if (!user_id && !wallet_id && !phone_number) {
      return res.status(400).json({ error: 'user_id, wallet_id, or phone_number required' });
    }

    let query = 'SELECT * FROM user_conflict_stats WHERE ';
    let param;
    if (user_id) {
      query += 'user_id = $1';
      param = user_id;
    } else if (wallet_id) {
      query += 'wallet_id = $1';
      param = wallet_id;
    } else {
      query += 'phone_number = $1';
      param = phone_number;
    }

    const { rows: [stats] } = await pool.query(query, [param]);

    if (!stats) {
      return res.json({
        exists: false,
        message: 'No conflict participation yet',
        stats: {
          total_completions: 0,
          total_wins: 0,
          total_losses: 0,
          win_streak: 0,
          total_points: 0
        }
      });
    }

    // Get rank
    const { rows: [rankInfo] } = await pool.query(`
      SELECT COUNT(*) + 1 as rank
      FROM user_conflict_stats
      WHERE total_points > $1
    `, [stats.total_points]);

    // Get recent completions
    const { rows: recentCompletions } = await pool.query(`
      SELECT cc.*, c.name as conflict_name, c.winner
      FROM conflict_completions cc
      JOIN conflicts c ON cc.conflict_id = c.id
      WHERE cc.user_id = $1 OR cc.wallet_id = $1 OR cc.phone_number = $1
      ORDER BY cc.completed_at DESC
      LIMIT 5
    `, [param]);

    // Get achievements
    const { rows: achievements } = await pool.query(`
      SELECT ca.*, ua.earned_at
      FROM user_achievements ua
      JOIN conflict_achievements ca ON ua.achievement_id = ca.id
      WHERE ua.user_id = $1 OR ua.wallet_id = $1 OR ua.phone_number = $1
      ORDER BY ua.earned_at DESC
    `, [param]);

    res.json({
      exists: true,
      stats,
      rank: parseInt(rankInfo.rank),
      win_rate: (stats.total_wins + stats.total_losses) > 0
        ? Math.round((stats.total_wins / (stats.total_wins + stats.total_losses)) * 100)
        : 0,
      recent_completions: recentCompletions,
      achievements,
      achievements_count: achievements.length
    });
  } catch (err) {
    console.error('Error fetching personal stats:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/achievements - List all achievements
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/achievements', async (req, res) => {
  try {
    const { rows: achievements } = await pool.query(`
      SELECT * FROM conflict_achievements ORDER BY requirement_value ASC
    `);

    // Group by type
    const grouped = {
      completions: achievements.filter(a => a.requirement_type === 'completions'),
      wins: achievements.filter(a => a.requirement_type === 'wins'),
      streak: achievements.filter(a => a.requirement_type === 'streak'),
      participation: achievements.filter(a => a.requirement_type === 'participation')
    };

    res.json({
      all: achievements,
      by_type: grouped,
      total: achievements.length
    });
  } catch (err) {
    console.error('Error fetching achievements:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/leaderboard/update-stats - Update user stats after completion
// Called internally after conflict completion
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/update-stats', async (req, res) => {
  const { user_id, wallet_id, phone_number, phone_type, conflict_id, won } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Upsert user stats
    const { rows: [stats] } = await client.query(`
      INSERT INTO user_conflict_stats (
        user_id, wallet_id, phone_number, primary_faction,
        total_completions, burner_completions, common_completions,
        total_wins, total_losses, win_streak,
        conflicts_participated, total_points,
        first_completion_at, last_completion_at
      ) VALUES (
        $1, $2, $3, $4,
        1, $5, $6,
        $7, $8, $9,
        1, $10,
        NOW(), NOW()
      )
      ON CONFLICT (COALESCE(user_id, -1)) DO UPDATE SET
        total_completions = user_conflict_stats.total_completions + 1,
        burner_completions = user_conflict_stats.burner_completions + $5,
        common_completions = user_conflict_stats.common_completions + $6,
        total_wins = user_conflict_stats.total_wins + $7,
        total_losses = user_conflict_stats.total_losses + $8,
        win_streak = CASE WHEN $7 = 1 THEN user_conflict_stats.win_streak + 1 ELSE 0 END,
        best_win_streak = GREATEST(user_conflict_stats.best_win_streak,
          CASE WHEN $7 = 1 THEN user_conflict_stats.win_streak + 1 ELSE user_conflict_stats.win_streak END),
        total_points = user_conflict_stats.total_points + $10,
        last_completion_at = NOW(),
        updated_at = NOW()
      RETURNING *
    `, [
      user_id, wallet_id, phone_number,
      phone_type === 'burner' ? 'blob' : 'arb',
      phone_type === 'burner' ? 1 : 0,
      phone_type === 'common' ? 1 : 0,
      won ? 1 : 0,
      won ? 0 : 1,
      won ? 1 : 0,
      POINT_VALUES.completion + (won ? POINT_VALUES.win_bonus : 0)
    ]);

    // Check for new achievements
    const newAchievements = await checkAchievements(client, stats, conflict_id);

    await client.query('COMMIT');

    res.json({
      success: true,
      stats,
      new_achievements: newAchievements
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error updating stats:', err);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/leaderboard/live - Live conflict standings
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/live', async (req, res) => {
  try {
    // Get active conflict
    const { rows: [conflict] } = await pool.query(`
      SELECT * FROM conflicts WHERE status = 'active' LIMIT 1
    `);

    if (!conflict) {
      return res.json({ active: false, message: 'No active conflict' });
    }

    // Get top completers for this conflict
    const { rows: topBurner } = await pool.query(`
      SELECT phone_number, completed_at
      FROM conflict_completions
      WHERE conflict_id = $1 AND phone_type = 'burner'
      ORDER BY completed_at DESC
      LIMIT 5
    `, [conflict.id]);

    const { rows: topCommon } = await pool.query(`
      SELECT phone_number, completed_at
      FROM conflict_completions
      WHERE conflict_id = $1 AND phone_type = 'common'
      ORDER BY completed_at DESC
      LIMIT 5
    `, [conflict.id]);

    // Calculate current standings
    const burnerWeighted = conflict.burner_completions * 1.5;
    const commonWeighted = conflict.common_completions * 1.0;
    const totalWeighted = burnerWeighted + commonWeighted || 1;

    res.json({
      active: true,
      conflict: {
        id: conflict.id,
        name: conflict.name,
        week_start: conflict.week_start,
        week_end: conflict.week_end
      },
      standings: {
        blob: {
          completions: conflict.burner_completions,
          weighted_votes: burnerWeighted,
          percentage: Math.round((burnerWeighted / totalWeighted) * 100)
        },
        arb: {
          completions: conflict.common_completions,
          weighted_votes: commonWeighted,
          percentage: Math.round((commonWeighted / totalWeighted) * 100)
        },
        total_participants: conflict.burner_completions + conflict.common_completions,
        leading: burnerWeighted > commonWeighted ? 'blob' : commonWeighted > burnerWeighted ? 'arb' : 'tied'
      },
      recent_activity: {
        burner: topBurner.map(t => ({ phone: maskPhone(t.phone_number), at: t.completed_at })),
        common: topCommon.map(t => ({ phone: maskPhone(t.phone_number), at: t.completed_at }))
      }
    });
  } catch (err) {
    console.error('Error fetching live standings:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

async function checkAchievements(client, stats, conflictId) {
  const newAchievements = [];

  // Get all achievements user doesn't have
  const { rows: available } = await client.query(`
    SELECT ca.* FROM conflict_achievements ca
    WHERE ca.id NOT IN (
      SELECT achievement_id FROM user_achievements
      WHERE user_id = $1 OR wallet_id = $2 OR phone_number = $3
    )
  `, [stats.user_id, stats.wallet_id, stats.phone_number]);

  for (const achievement of available) {
    let earned = false;

    switch (achievement.requirement_type) {
      case 'completions':
        earned = stats.total_completions >= achievement.requirement_value;
        break;
      case 'wins':
        earned = stats.total_wins >= achievement.requirement_value;
        break;
      case 'streak':
        earned = stats.win_streak >= achievement.requirement_value ||
                 stats.best_win_streak >= achievement.requirement_value;
        break;
      case 'participation':
        earned = stats.consecutive_weeks >= achievement.requirement_value;
        break;
    }

    if (earned) {
      await client.query(`
        INSERT INTO user_achievements (user_id, wallet_id, phone_number, achievement_id, conflict_id)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT DO NOTHING
      `, [stats.user_id, stats.wallet_id, stats.phone_number, achievement.id, conflictId]);

      newAchievements.push(achievement);
    }
  }

  return newAchievements;
}

function maskPhone(phone) {
  if (!phone) return '***-****';
  const parts = phone.split('-');
  if (parts.length >= 2) {
    return `${parts[0]}-****`;
  }
  return phone.slice(0, 3) + '-****';
}

module.exports = router;
