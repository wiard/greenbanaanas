/**
 * CONFLICT SYSTEM API
 * Burner Phone vs Common Phone - The War for Reality
 *
 * Weekly faction conflicts where scenario completions = votes
 */

const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const tensionEffects = require('../services/TensionEffects');
const conflictGazette = require('../services/ConflictGazette');
const territoryBonuses = require('../services/TerritoryBonuses');

// Voting weights (can be overridden from DB)
const DEFAULT_WEIGHTS = {
  burner: 1.5,
  common: 1.0
};

// Era threshold events
const ERA_EVENTS = {
  blob_golden: {
    enter: {
      headline: 'THE BLOB GOLDEN AGE BEGINS',
      description: 'The Blobs have achieved total dominance. Information flows freely to the chosen.',
      bonus: { burner: 'double_ech_24h', common: null }
    },
    exit: {
      headline: 'THE GOLDEN AGE FADES',
      description: 'Cracks appear in Blob dominance. The Arbs organize.',
      bonus: null
    }
  },
  arb_revolution: {
    enter: {
      headline: 'THE ARB REVOLUTION HAS BEGUN!',
      description: 'The people rise! The old order crumbles as a new era dawns.',
      bonus: { burner: null, common: 'double_ech_24h' }
    },
    exit: {
      headline: 'THE REVOLUTION FALTERS',
      description: 'The Blobs strike back. Order begins to restore.',
      bonus: null
    }
  },
  balance: {
    enter: {
      headline: 'PERFECT BALANCE ACHIEVED',
      description: 'Neither faction dominates. A rare moment of equilibrium.',
      bonus: { burner: 'bonus_10_ech', common: 'bonus_10_ech' }
    },
    exit: null // Balance can exit in either direction, handled separately
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/active - Get current active conflict
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/active', async (req, res) => {
  try {
    const { phone_type } = req.query;

    const { rows } = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.description,
        c.week_start,
        c.week_end,
        c.status,
        c.burner_completions,
        c.common_completions,
        CASE
          WHEN $1 = 'burner' THEN c.burner_scenario_title
          WHEN $1 = 'common' THEN c.common_scenario_title
          ELSE NULL
        END as scenario_title,
        CASE
          WHEN $1 = 'burner' THEN c.burner_scenario_desc
          WHEN $1 = 'common' THEN c.common_scenario_desc
          ELSE NULL
        END as scenario_desc,
        CASE
          WHEN $1 = 'burner' THEN c.burner_objective
          WHEN $1 = 'common' THEN c.common_objective
          ELSE NULL
        END as objective,
        CASE
          WHEN $1 = 'burner' THEN c.burner_reward
          WHEN $1 = 'common' THEN c.common_reward
          ELSE NULL
        END as reward,
        t.zone_name as territory_at_stake,
        t.display_name as territory_name
      FROM conflicts c
      LEFT JOIN territories t ON c.territory_stake = t.id
      WHERE c.status = 'active'
      ORDER BY c.week_start DESC
      LIMIT 1
    `, [phone_type || null]);

    if (rows.length === 0) {
      return res.json({ active: false, message: 'No active conflict this week' });
    }

    const conflict = rows[0];

    // Calculate current vote standings (without revealing exact numbers to maintain suspense)
    const totalCompletions = conflict.burner_completions + conflict.common_completions;
    let momentum = 'balanced';
    if (totalCompletions > 10) {
      const burnerWeighted = conflict.burner_completions * DEFAULT_WEIGHTS.burner;
      const commonWeighted = conflict.common_completions * DEFAULT_WEIGHTS.common;
      const ratio = burnerWeighted / (burnerWeighted + commonWeighted || 1);

      if (ratio > 0.6) momentum = 'blob_leading';
      else if (ratio < 0.4) momentum = 'arb_leading';
    }

    res.json({
      active: true,
      conflict: {
        ...conflict,
        momentum,
        total_participants: totalCompletions
      }
    });
  } catch (err) {
    console.error('Error fetching active conflict:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/:id - Get specific conflict details
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { phone_type } = req.query;

    const { rows } = await pool.query(`
      SELECT
        c.*,
        t.zone_name as territory_at_stake,
        t.display_name as territory_name,
        t.controlled_by as territory_current_owner
      FROM conflicts c
      LEFT JOIN territories t ON c.territory_stake = t.id
      WHERE c.id = $1
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Conflict not found' });
    }

    const conflict = rows[0];

    // If conflict is resolved, include full results
    if (conflict.status === 'resolved') {
      res.json({
        conflict,
        results: {
          winner: conflict.winner,
          win_margin: conflict.win_margin,
          burner_completions: conflict.burner_completions,
          common_completions: conflict.common_completions,
          burner_weighted: conflict.burner_weighted_votes,
          common_weighted: conflict.common_weighted_votes,
          tension_change: conflict.tension_change,
          gazette_headline: conflict.gazette_headline
        }
      });
    } else {
      // Active conflict - show appropriate scenario for phone type
      const response = { conflict };
      if (phone_type === 'burner') {
        response.your_scenario = {
          title: conflict.burner_scenario_title,
          description: conflict.burner_scenario_desc,
          objective: conflict.burner_objective,
          reward: conflict.burner_reward
        };
      } else if (phone_type === 'common') {
        response.your_scenario = {
          title: conflict.common_scenario_title,
          description: conflict.common_scenario_desc,
          objective: conflict.common_objective,
          reward: conflict.common_reward
        };
      }
      res.json(response);
    }
  } catch (err) {
    console.error('Error fetching conflict:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/conflict/complete - Log a scenario completion (cast a vote)
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/complete', async (req, res) => {
  const { conflict_id, user_id, wallet_id, phone_number, phone_type, quality } = req.body;

  if (!phone_type || !['burner', 'common'].includes(phone_type)) {
    return res.status(400).json({ error: 'Invalid phone_type. Must be "burner" or "common"' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify conflict is active
    const { rows: [conflict] } = await client.query(
      'SELECT id, status FROM conflicts WHERE id = $1',
      [conflict_id]
    );

    if (!conflict) {
      throw new Error('Conflict not found');
    }
    if (conflict.status !== 'active') {
      throw new Error('Conflict is not active');
    }

    // Check for existing completion (prevent double voting)
    const { rows: existing } = await client.query(`
      SELECT id FROM conflict_completions
      WHERE conflict_id = $1
        AND (user_id = $2 OR wallet_id = $3 OR phone_number = $4)
    `, [conflict_id, user_id, wallet_id, phone_number]);

    if (existing.length > 0) {
      throw new Error('Already completed this conflict scenario');
    }

    // Record completion
    const { rows: [completion] } = await client.query(`
      INSERT INTO conflict_completions
        (conflict_id, user_id, wallet_id, phone_number, phone_type, completion_quality)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [conflict_id, user_id, wallet_id, phone_number, phone_type, quality || 1.0]);

    // Update completion count on conflict
    const countColumn = phone_type === 'burner' ? 'burner_completions' : 'common_completions';
    await client.query(`
      UPDATE conflicts
      SET ${countColumn} = ${countColumn} + 1
      WHERE id = $1
    `, [conflict_id]);

    await client.query('COMMIT');

    // Broadcast vote to connected clients
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'conflict_vote',
        data: {
          conflict_id,
          phone_type,
          // Don't reveal exact counts, just that a vote was cast
          message: `A ${phone_type === 'burner' ? 'Blob' : 'Arb'} has completed their mission`
        }
      });
    }

    res.json({
      success: true,
      message: `Vote cast for ${phone_type === 'burner' ? 'Blobs' : 'Arbs'}!`,
      completion_id: completion.id
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error completing conflict:', err);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/conflict/resolve - Resolve a conflict and determine winner
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/resolve', async (req, res) => {
  const { conflict_id } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get conflict
    const { rows: [conflict] } = await client.query(
      'SELECT * FROM conflicts WHERE id = $1',
      [conflict_id]
    );

    if (!conflict) {
      throw new Error('Conflict not found');
    }
    if (conflict.status === 'resolved') {
      throw new Error('Conflict already resolved');
    }

    // Get voting weights from config
    const { rows: weights } = await client.query(
      'SELECT key, value FROM voting_config WHERE key IN ($1, $2)',
      ['burner_weight', 'common_weight']
    );

    const weightMap = {};
    weights.forEach(w => weightMap[w.key] = parseFloat(w.value));
    const burnerWeight = weightMap.burner_weight || DEFAULT_WEIGHTS.burner;
    const commonWeight = weightMap.common_weight || DEFAULT_WEIGHTS.common;

    // Calculate votes
    const burnerWeighted = conflict.burner_completions * burnerWeight;
    const commonWeighted = conflict.common_completions * commonWeight;
    const totalWeighted = burnerWeighted + commonWeighted;

    let winner, winMargin;
    if (totalWeighted === 0) {
      winner = 'draw';
      winMargin = 0;
    } else if (burnerWeighted > commonWeighted) {
      winner = 'blob';
      winMargin = burnerWeighted / totalWeighted;
    } else if (commonWeighted > burnerWeighted) {
      winner = 'arb';
      winMargin = commonWeighted / totalWeighted;
    } else {
      winner = 'draw';
      winMargin = 0.5;
    }

    // Calculate tension change
    let tensionChange = 0;
    if (winner === 'blob') {
      tensionChange = -Math.round(10 * winMargin);
    } else if (winner === 'arb') {
      tensionChange = Math.round(10 * winMargin);
    }

    // Generate gazette headline
    const gazetteHeadline = generateHeadline(conflict, winner, winMargin);
    const gazetteArticle = generateArticle(conflict, winner, winMargin, {
      burner_completions: conflict.burner_completions,
      common_completions: conflict.common_completions
    });

    // Update conflict
    await client.query(`
      UPDATE conflicts SET
        status = 'resolved',
        burner_weighted_votes = $2,
        common_weighted_votes = $3,
        winner = $4,
        win_margin = $5,
        tension_change = $6,
        gazette_headline = $7,
        gazette_article = $8,
        resolved_at = NOW()
      WHERE id = $1
    `, [
      conflict_id,
      burnerWeighted,
      commonWeighted,
      winner,
      winMargin,
      tensionChange,
      gazetteHeadline,
      gazetteArticle
    ]);

    // Update world tension
    const { rows: [worldState] } = await client.query(
      'SELECT tension_level FROM world_state WHERE id = 1'
    );
    const currentTension = worldState?.tension_level || 50;
    const newTension = Math.max(0, Math.min(100, currentTension + tensionChange));

    await client.query(`
      UPDATE world_state SET
        tension_level = $1,
        total_conflicts_resolved = total_conflicts_resolved + 1,
        blob_wins = blob_wins + $2,
        arb_wins = arb_wins + $3,
        draws = draws + $4,
        last_updated = NOW()
      WHERE id = 1
    `, [
      newTension,
      winner === 'blob' ? 1 : 0,
      winner === 'arb' ? 1 : 0,
      winner === 'draw' ? 1 : 0
    ]);

    // Log tension change
    await client.query(`
      INSERT INTO tension_history
        (tension_before, tension_after, change_amount, change_reason, conflict_id)
      VALUES ($1, $2, $3, $4, $5)
    `, [currentTension, newTension, tensionChange, `${conflict.name} - ${winner} victory`, conflict_id]);

    // Update territory if applicable
    if (conflict.territory_stake && winner !== 'draw') {
      await client.query(`
        UPDATE territories SET
          controlled_by = $1,
          contested = false,
          times_changed_hands = times_changed_hands + 1,
          last_changed = NOW(),
          last_conflict_id = $2
        WHERE id = $3
      `, [winner === 'blob' ? 'blob' : 'arb', conflict_id, conflict.territory_stake]);

      // Invalidate territory cache after control change
      territoryBonuses.invalidateCache();
    } else if (conflict.territory_stake && winner === 'draw') {
      // Draw - territory remains contested, just clear the contested flag
      await client.query(`
        UPDATE territories SET contested = false WHERE id = $1
      `, [conflict.territory_stake]);
      territoryBonuses.invalidateCache();
    }

    await client.query('COMMIT');

    // Invalidate tension cache after change
    tensionEffects.invalidateCache();

    // Check for era threshold crossings
    const thresholdCrossings = await tensionEffects.checkThresholdCrossing(currentTension, newTension);
    let eraChangeEvent = null;

    for (const crossing of thresholdCrossings) {
      let eventType = null;

      // Entering Blob Golden Age (crossing below 25)
      if (crossing.threshold === 25 && crossing.direction === 'down') {
        eventType = 'enter_blob_golden';
        eraChangeEvent = ERA_EVENTS.blob_golden.enter;
      }
      // Exiting Blob Golden Age (crossing above 25)
      else if (crossing.threshold === 25 && crossing.direction === 'up') {
        eventType = 'exit_blob_golden';
        eraChangeEvent = ERA_EVENTS.blob_golden.exit;
      }
      // Entering Arb Revolution (crossing above 75)
      else if (crossing.threshold === 75 && crossing.direction === 'up') {
        eventType = 'enter_arb_revolution';
        eraChangeEvent = ERA_EVENTS.arb_revolution.enter;
      }
      // Exiting Arb Revolution (crossing below 75)
      else if (crossing.threshold === 75 && crossing.direction === 'down') {
        eventType = 'exit_arb_revolution';
        eraChangeEvent = ERA_EVENTS.arb_revolution.exit;
      }
      // Reaching perfect balance (crossing to 50)
      else if (crossing.threshold === 50 && newTension === 50) {
        eventType = 'enter_balance';
        eraChangeEvent = ERA_EVENTS.balance.enter;
      }

      // Broadcast era change event
      if (eventType && eraChangeEvent && req.app.locals.broadcast) {
        req.app.locals.broadcast({
          type: 'era_change',
          data: {
            event_type: eventType,
            new_era: crossing.newEra,
            headline: eraChangeEvent.headline,
            description: eraChangeEvent.description,
            bonus: eraChangeEvent.bonus,
            triggered_by_conflict: conflict_id,
            tension_before: currentTension,
            tension_after: newTension
          }
        });
      }
    }

    // Broadcast conflict result
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'conflict_resolved',
        data: {
          conflict_id,
          conflict_name: conflict.name,
          winner,
          win_margin: winMargin,
          tension_change: tensionChange,
          new_tension: newTension,
          headline: gazetteHeadline,
          era_change: eraChangeEvent ? {
            new_era: thresholdCrossings[0]?.newEra,
            headline: eraChangeEvent.headline
          } : null
        }
      });
    }

    // ═══════════════════════════════════════════════════════════════════════════════
    // AUTO-POST TO GAZETTE
    // ═══════════════════════════════════════════════════════════════════════════════

    let postedConflictArticle = null;
    let postedEraArticle = null;
    let postedTerritoryArticle = null;

    try {
      // Post conflict result article
      postedConflictArticle = await conflictGazette.postConflictResult(conflict, winner, {
        burner_completions: conflict.burner_completions,
        common_completions: conflict.common_completions,
        burner_weighted: burnerWeighted,
        common_weighted: commonWeighted,
        win_margin: winMargin,
        tension_change: tensionChange,
        new_tension: newTension
      });

      // Post era change article if threshold crossed
      if (thresholdCrossings.length > 0 && eraChangeEvent) {
        const eraCode = thresholdCrossings[0].threshold === 25
          ? (thresholdCrossings[0].direction === 'down' ? 'blob_golden' : 'exit_blob_golden')
          : thresholdCrossings[0].threshold === 75
          ? (thresholdCrossings[0].direction === 'up' ? 'arb_revolution' : 'exit_arb_revolution')
          : 'balance';

        postedEraArticle = await conflictGazette.postEraChange(eraCode, newTension, conflict_id);
      }

      // Post territory change article if territory changed hands
      if (conflict.territory_stake && winner !== 'draw') {
        const { rows: [territory] } = await pool.query(
          'SELECT * FROM territories WHERE id = $1',
          [conflict.territory_stake]
        );
        if (territory) {
          postedTerritoryArticle = await conflictGazette.postTerritoryChange(
            territory,
            winner === 'blob' ? 'blob' : 'arb',
            conflict
          );
        }
      }

      console.log(`📰 Gazette: Posted ${postedConflictArticle ? 1 : 0} conflict article, ${postedEraArticle ? 1 : 0} era article, ${postedTerritoryArticle ? 1 : 0} territory article`);
    } catch (gazetteErr) {
      console.error('Error posting to Gazette (non-fatal):', gazetteErr.message);
    }

    res.json({
      success: true,
      results: {
        conflict_id,
        name: conflict.name,
        winner,
        win_margin: winMargin,
        burner_completions: conflict.burner_completions,
        common_completions: conflict.common_completions,
        burner_weighted: burnerWeighted,
        common_weighted: commonWeighted,
        tension_change: tensionChange,
        new_tension: newTension,
        gazette_headline: gazetteHeadline
      },
      gazette: {
        conflict_article_id: postedConflictArticle?.id,
        era_article_id: postedEraArticle?.id,
        territory_article_id: postedTerritoryArticle?.id
      }
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error resolving conflict:', err);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/results/:id - Get results of a resolved conflict
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/results/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await pool.query(`
      SELECT
        c.*,
        t.zone_name as territory_at_stake,
        t.display_name as territory_name,
        t.controlled_by as territory_new_owner
      FROM conflicts c
      LEFT JOIN territories t ON c.territory_stake = t.id
      WHERE c.id = $1 AND c.status = 'resolved'
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Resolved conflict not found' });
    }

    const conflict = rows[0];
    const totalVotes = conflict.burner_weighted_votes + conflict.common_weighted_votes;

    res.json({
      conflict_id: conflict.id,
      name: conflict.name,
      week: `${conflict.week_start} to ${conflict.week_end}`,

      // Scenarios
      scenarios: {
        burner: {
          title: conflict.burner_scenario_title,
          objective: conflict.burner_objective
        },
        common: {
          title: conflict.common_scenario_title,
          objective: conflict.common_objective
        }
      },

      // Results
      results: {
        winner: conflict.winner,
        win_margin: conflict.win_margin,
        win_percentage: Math.round(conflict.win_margin * 100),

        burner: {
          completions: conflict.burner_completions,
          weighted_votes: conflict.burner_weighted_votes,
          vote_share: totalVotes > 0 ? Math.round((conflict.burner_weighted_votes / totalVotes) * 100) : 0
        },
        common: {
          completions: conflict.common_completions,
          weighted_votes: conflict.common_weighted_votes,
          vote_share: totalVotes > 0 ? Math.round((conflict.common_weighted_votes / totalVotes) * 100) : 0
        }
      },

      // Consequences
      consequences: {
        tension_change: conflict.tension_change,
        territory_changed: conflict.territory_stake ? true : false,
        territory_new_owner: conflict.territory_new_owner,
        reality_changes: conflict.reality_changes
      },

      // Gazette coverage
      gazette: {
        headline: conflict.gazette_headline,
        article: conflict.gazette_article
      },

      resolved_at: conflict.resolved_at
    });
  } catch (err) {
    console.error('Error fetching conflict results:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/history - Get past conflicts
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/history', async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;

    const { rows } = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.week_start,
        c.week_end,
        c.status,
        c.winner,
        c.win_margin,
        c.burner_completions,
        c.common_completions,
        c.tension_change,
        c.gazette_headline,
        t.display_name as territory_name
      FROM conflicts c
      LEFT JOIN territories t ON c.territory_stake = t.id
      WHERE c.status = 'resolved'
      ORDER BY c.resolved_at DESC
      LIMIT $1 OFFSET $2
    `, [parseInt(limit), parseInt(offset)]);

    const { rows: [{ count }] } = await pool.query(
      'SELECT COUNT(*) FROM conflicts WHERE status = $1',
      ['resolved']
    );

    res.json({
      conflicts: rows,
      total: parseInt(count),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (err) {
    console.error('Error fetching conflict history:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/analytics - Comprehensive war analytics
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/analytics', async (req, res) => {
  try {
    // Overall stats
    const { rows: [overall] } = await pool.query(`
      SELECT
        COUNT(*) as total_conflicts,
        SUM(CASE WHEN winner = 'blob' THEN 1 ELSE 0 END) as blob_wins,
        SUM(CASE WHEN winner = 'arb' THEN 1 ELSE 0 END) as arb_wins,
        SUM(CASE WHEN winner = 'draw' THEN 1 ELSE 0 END) as draws,
        SUM(burner_completions) as total_burner_completions,
        SUM(common_completions) as total_common_completions,
        AVG(burner_completions) as avg_burner_per_conflict,
        AVG(common_completions) as avg_common_per_conflict
      FROM conflicts
      WHERE status = 'resolved'
    `);

    // Monthly trends (last 6 months)
    const { rows: monthlyTrends } = await pool.query(`
      SELECT
        DATE_TRUNC('month', resolved_at) as month,
        COUNT(*) as conflicts,
        SUM(CASE WHEN winner = 'blob' THEN 1 ELSE 0 END) as blob_wins,
        SUM(CASE WHEN winner = 'arb' THEN 1 ELSE 0 END) as arb_wins,
        SUM(burner_completions + common_completions) as total_participants,
        AVG(CASE WHEN winner = 'blob' THEN win_margin ELSE NULL END) as avg_blob_margin,
        AVG(CASE WHEN winner = 'arb' THEN win_margin ELSE NULL END) as avg_arb_margin
      FROM conflicts
      WHERE status = 'resolved' AND resolved_at > NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', resolved_at)
      ORDER BY month DESC
    `);

    // Tension history
    const { rows: tensionTrends } = await pool.query(`
      SELECT
        DATE_TRUNC('week', created_at) as week,
        MIN(tension_after) as min_tension,
        MAX(tension_after) as max_tension,
        AVG(tension_after) as avg_tension
      FROM tension_history
      WHERE created_at > NOW() - INTERVAL '3 months'
      GROUP BY DATE_TRUNC('week', created_at)
      ORDER BY week DESC
      LIMIT 12
    `);

    // Territory control history
    const { rows: territoryStats } = await pool.query(`
      SELECT
        t.display_name,
        t.zone_name,
        t.controlled_by,
        t.times_changed_hands,
        COUNT(c.id) as times_contested
      FROM territories t
      LEFT JOIN conflicts c ON c.territory_stake = t.id AND c.status = 'resolved'
      GROUP BY t.id, t.display_name, t.zone_name, t.controlled_by, t.times_changed_hands
      ORDER BY t.zone_number
    `);

    // Current world state
    const { rows: [worldState] } = await pool.query(`
      SELECT * FROM world_state WHERE id = 1
    `);

    // Participation rates by day of week
    const { rows: dayOfWeekStats } = await pool.query(`
      SELECT
        EXTRACT(DOW FROM completed_at) as day_of_week,
        COUNT(*) as completions,
        COUNT(DISTINCT conflict_id) as conflicts
      FROM conflict_completions
      GROUP BY EXTRACT(DOW FROM completed_at)
      ORDER BY day_of_week
    `);

    // Calculate win rates
    const totalResolved = parseInt(overall.total_conflicts) || 1;
    const blobWinRate = Math.round((parseInt(overall.blob_wins) / totalResolved) * 100);
    const arbWinRate = Math.round((parseInt(overall.arb_wins) / totalResolved) * 100);

    res.json({
      // Overall summary
      summary: {
        total_conflicts_resolved: parseInt(overall.total_conflicts),
        blob_wins: parseInt(overall.blob_wins),
        arb_wins: parseInt(overall.arb_wins),
        draws: parseInt(overall.draws),
        blob_win_rate: blobWinRate,
        arb_win_rate: arbWinRate,
        total_participants: parseInt(overall.total_burner_completions) + parseInt(overall.total_common_completions),
        avg_participants_per_conflict: Math.round(
          (parseFloat(overall.avg_burner_per_conflict) + parseFloat(overall.avg_common_per_conflict)) || 0
        )
      },

      // Trends over time
      monthly_trends: monthlyTrends.map(m => ({
        month: m.month,
        conflicts: parseInt(m.conflicts),
        blob_wins: parseInt(m.blob_wins),
        arb_wins: parseInt(m.arb_wins),
        participants: parseInt(m.total_participants),
        blob_dominance: m.avg_blob_margin ? Math.round(parseFloat(m.avg_blob_margin) * 100) : null,
        arb_dominance: m.avg_arb_margin ? Math.round(parseFloat(m.avg_arb_margin) * 100) : null
      })),

      // Tension history
      tension_trends: tensionTrends.map(t => ({
        week: t.week,
        min: parseInt(t.min_tension),
        max: parseInt(t.max_tension),
        avg: Math.round(parseFloat(t.avg_tension))
      })),

      // Territory data
      territories: territoryStats.map(t => ({
        name: t.display_name,
        zone: t.zone_name,
        current_owner: t.controlled_by,
        times_changed: t.times_changed_hands,
        times_contested: parseInt(t.times_contested)
      })),

      // Activity by day
      activity_by_day: dayOfWeekStats.map(d => ({
        day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][parseInt(d.day_of_week)],
        completions: parseInt(d.completions)
      })),

      // Current state
      current_state: {
        tension: worldState?.tension_level || 50,
        era: getEraName(worldState?.tension_level || 50),
        blob_territories: worldState?.blob_territory_count || 0,
        arb_territories: worldState?.arb_territory_count || 0
      }
    });
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ error: err.message });
  }
});

// Helper for analytics
function getEraName(tension) {
  if (tension <= 25) return 'Blob Golden Age';
  if (tension < 50) return 'Blob Advantage';
  if (tension === 50) return 'The Balance';
  if (tension <= 75) return 'Arb Rising';
  return 'Arb Revolution';
}

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/conflict/participation-rate - Participation metrics
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/participation-rate', async (req, res) => {
  try {
    const { conflict_id } = req.query;

    if (conflict_id) {
      // Specific conflict
      const { rows: [conflict] } = await pool.query(`
        SELECT * FROM conflicts WHERE id = $1
      `, [conflict_id]);

      if (!conflict) {
        return res.status(404).json({ error: 'Conflict not found' });
      }

      // Hourly breakdown
      const { rows: hourly } = await pool.query(`
        SELECT
          DATE_TRUNC('hour', completed_at) as hour,
          phone_type,
          COUNT(*) as completions
        FROM conflict_completions
        WHERE conflict_id = $1
        GROUP BY DATE_TRUNC('hour', completed_at), phone_type
        ORDER BY hour
      `, [conflict_id]);

      res.json({
        conflict_id: parseInt(conflict_id),
        name: conflict.name,
        total_burner: conflict.burner_completions,
        total_common: conflict.common_completions,
        total: conflict.burner_completions + conflict.common_completions,
        hourly_breakdown: hourly
      });
    } else {
      // Overall participation trends
      const { rows: trends } = await pool.query(`
        SELECT
          c.id,
          c.name,
          c.week_start,
          c.burner_completions,
          c.common_completions,
          (c.burner_completions + c.common_completions) as total,
          c.winner
        FROM conflicts c
        WHERE c.status = 'resolved'
        ORDER BY c.week_start DESC
        LIMIT 20
      `);

      const avgParticipation = trends.length > 0
        ? Math.round(trends.reduce((sum, t) => sum + t.total, 0) / trends.length)
        : 0;

      res.json({
        average_participation: avgParticipation,
        recent_conflicts: trends,
        trend: trends.length > 1
          ? (trends[0].total > trends[trends.length - 1].total ? 'increasing' : 'decreasing')
          : 'stable'
      });
    }
  } catch (err) {
    console.error('Error fetching participation rate:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/conflict/create - Create a new conflict (admin)
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/create', async (req, res) => {
  const {
    name,
    description,
    week_start,
    week_end,
    burner_scenario_title,
    burner_scenario_desc,
    burner_objective,
    burner_reward,
    common_scenario_title,
    common_scenario_desc,
    common_objective,
    common_reward,
    territory_stake
  } = req.body;

  if (!name || !week_start || !week_end) {
    return res.status(400).json({ error: 'name, week_start, and week_end are required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check for overlapping active conflicts
    const { rows: overlapping } = await client.query(`
      SELECT id FROM conflicts
      WHERE status = 'active'
        AND (
          (week_start <= $1 AND week_end >= $1)
          OR (week_start <= $2 AND week_end >= $2)
          OR (week_start >= $1 AND week_end <= $2)
        )
    `, [week_start, week_end]);

    if (overlapping.length > 0) {
      throw new Error('A conflict already exists for this time period');
    }

    // Validate territory if staked
    let stakedTerritory = null;
    if (territory_stake) {
      const { rows: [territory] } = await client.query(
        'SELECT * FROM territories WHERE id = $1 OR zone_name = $1',
        [territory_stake]
      );

      if (!territory) {
        throw new Error('Territory not found');
      }

      // Check if territory can be captured
      const uncapturableZones = ['the_gazette', 'the_void_hub'];
      if (uncapturableZones.includes(territory.zone_name)) {
        throw new Error(`${territory.display_name} cannot be captured (neutral zone)`);
      }

      // Check if territory is already contested in another active conflict
      const { rows: existingStake } = await client.query(`
        SELECT id, name FROM conflicts
        WHERE territory_stake = $1 AND status = 'active'
      `, [territory.id]);

      if (existingStake.length > 0) {
        throw new Error(`${territory.display_name} is already at stake in conflict: ${existingStake[0].name}`);
      }

      stakedTerritory = territory;
    }

    // Create conflict (use validated territory ID if available)
    const territoryId = stakedTerritory ? stakedTerritory.id : null;

    const { rows: [conflict] } = await client.query(`
      INSERT INTO conflicts (
        name, description, week_start, week_end,
        burner_scenario_title, burner_scenario_desc, burner_objective, burner_reward,
        common_scenario_title, common_scenario_desc, common_objective, common_reward,
        territory_stake, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'active')
      RETURNING *
    `, [
      name, description, week_start, week_end,
      burner_scenario_title, burner_scenario_desc, burner_objective, burner_reward,
      common_scenario_title, common_scenario_desc, common_objective, common_reward,
      territoryId
    ]);

    // If territory is staked, mark it as contested
    if (stakedTerritory) {
      await client.query(`
        UPDATE territories SET contested = true WHERE id = $1
      `, [stakedTerritory.id]);

      // Invalidate territory cache
      territoryBonuses.invalidateCache();
    }

    await client.query('COMMIT');

    // Broadcast new conflict
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'new_conflict',
        data: {
          conflict_id: conflict.id,
          name: conflict.name,
          week_start: conflict.week_start,
          week_end: conflict.week_end,
          territory_at_stake: stakedTerritory ? {
            id: stakedTerritory.id,
            name: stakedTerritory.display_name,
            zone: stakedTerritory.zone_name,
            current_owner: stakedTerritory.controlled_by
          } : null
        }
      });
    }

    res.json({
      success: true,
      conflict,
      territory_at_stake: stakedTerritory ? {
        id: stakedTerritory.id,
        name: stakedTerritory.display_name,
        zone: stakedTerritory.zone_name,
        current_owner: stakedTerritory.controlled_by,
        message: `${stakedTerritory.display_name} is now contested! Winner takes control.`
      } : null
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating conflict:', err);
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function generateHeadline(conflict, winner, margin) {
  if (winner === 'blob') {
    const headlines = [
      `The Blobs Strike Again: ${conflict.name} Succeeds`,
      `Blob Victory: ${conflict.burner_scenario_title}`,
      `The Shadows Win: Blobs Dominate ${conflict.name}`,
      `Information is Power: Blob Triumph in ${conflict.name}`
    ];
    return headlines[Math.floor(Math.random() * headlines.length)];
  } else if (winner === 'arb') {
    const headlines = [
      `The Line Holds: Arbs Defend in ${conflict.name}`,
      `Arb Victory: ${conflict.common_scenario_title}`,
      `The People Prevail: Arbs Win ${conflict.name}`,
      `Patience Pays: Arb Triumph in ${conflict.name}`
    ];
    return headlines[Math.floor(Math.random() * headlines.length)];
  } else {
    return `Stalemate: ${conflict.name} Ends in Draw`;
  }
}

function generateArticle(conflict, winner, margin, stats) {
  const burnerRate = stats.burner_completions + stats.common_completions > 0
    ? Math.round((stats.burner_completions / (stats.burner_completions + stats.common_completions)) * 100)
    : 0;
  const commonRate = 100 - burnerRate;

  if (winner === 'blob') {
    return `The shadows moved first. By the time Common Phone users received their alerts, it was already too late.

Burner Phone completion rate: ${burnerRate}%
Common Phone completion rate: ${commonRate}%

${conflict.burner_reward ? `CONSEQUENCE: ${conflict.burner_reward}` : ''}

"They knew before we even started." - Anonymous Arb`;
  } else if (winner === 'arb') {
    return `Against all odds, the Common Phone army held their ground. The Blobs, for once, were too slow.

Burner Phone completion rate: ${burnerRate}%
Common Phone completion rate: ${commonRate}%

${conflict.common_reward ? `CONSEQUENCE: ${conflict.common_reward}` : ''}

"We waited in line. And we won." - Anonymous Arb`;
  } else {
    return `Neither side could claim victory. The conflict ends in stalemate.

Burner Phone completion rate: ${burnerRate}%
Common Phone completion rate: ${commonRate}%

The tension remains unchanged. The war continues.`;
  }
}

module.exports = router;
