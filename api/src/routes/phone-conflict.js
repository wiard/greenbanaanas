/**
 * PHONE CONFLICT INTEGRATION API
 * Endpoints specifically designed for Burner/Common Phone apps
 *
 * Provides:
 * - Current scenario for phone type
 * - Completion submission
 * - Real-time conflict status
 * - Personal war stats
 */

const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const tensionEffects = require('../services/TensionEffects');
const territoryBonuses = require('../services/TerritoryBonuses');

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/phone-conflict/status - Full conflict status for phone app
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/status', async (req, res) => {
  try {
    const { phone_type, phone_number } = req.query;

    if (!phone_type || !['burner', 'common'].includes(phone_type)) {
      return res.status(400).json({ error: 'phone_type required (burner or common)' });
    }

    // Get active conflict
    const { rows: [conflict] } = await pool.query(`
      SELECT c.*, t.display_name as territory_name, t.zone_name as territory_zone
      FROM conflicts c
      LEFT JOIN territories t ON c.territory_stake = t.id
      WHERE c.status = 'active'
      LIMIT 1
    `);

    // Get tension effects
    const effects = await tensionEffects.getEffectsForPhone(phone_type);

    // Get user's completion status if phone_number provided
    let userStatus = null;
    if (phone_number && conflict) {
      const { rows: [completion] } = await pool.query(`
        SELECT * FROM conflict_completions
        WHERE conflict_id = $1 AND phone_number = $2
      `, [conflict.id, phone_number]);

      userStatus = {
        has_completed: !!completion,
        completed_at: completion?.completed_at || null
      };
    }

    // Calculate standings
    let standings = null;
    if (conflict) {
      const burnerWeighted = conflict.burner_completions * 1.5;
      const commonWeighted = conflict.common_completions * 1.0;
      const total = burnerWeighted + commonWeighted || 1;

      standings = {
        blob_percent: Math.round((burnerWeighted / total) * 100),
        arb_percent: Math.round((commonWeighted / total) * 100),
        total_participants: conflict.burner_completions + conflict.common_completions,
        your_faction_ahead: phone_type === 'burner'
          ? burnerWeighted > commonWeighted
          : commonWeighted > burnerWeighted
      };
    }

    // Get time remaining
    let timeRemaining = null;
    if (conflict) {
      const endDate = new Date(conflict.week_end + 'T23:59:59Z');
      const now = new Date();
      const msRemaining = endDate - now;
      if (msRemaining > 0) {
        const hours = Math.floor(msRemaining / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        timeRemaining = {
          days,
          hours: hours % 24,
          total_hours: hours,
          ends_at: endDate.toISOString()
        };
      }
    }

    res.json({
      // Active conflict info
      conflict: conflict ? {
        id: conflict.id,
        name: conflict.name,
        description: conflict.description,
        week_start: conflict.week_start,
        week_end: conflict.week_end,
        territory_at_stake: conflict.territory_name,
        territory_zone: conflict.territory_zone
      } : null,

      // Your scenario
      your_scenario: conflict ? {
        title: phone_type === 'burner' ? conflict.burner_scenario_title : conflict.common_scenario_title,
        description: phone_type === 'burner' ? conflict.burner_scenario_desc : conflict.common_scenario_desc,
        objective: phone_type === 'burner' ? conflict.burner_objective : conflict.common_objective,
        reward: phone_type === 'burner' ? conflict.burner_reward : conflict.common_reward
      } : null,

      // User status
      user_status: userStatus,

      // Live standings (without exact numbers)
      standings,

      // Time info
      time_remaining: timeRemaining,

      // Current world effects
      effects: {
        era: effects.era,
        ech_multiplier: effects.effects.ech_multiplier,
        difficulty: effects.effects.difficulty_label,
        description: effects.effects.description
      },

      // Phone type
      phone_type,
      faction: phone_type === 'burner' ? 'blob' : 'arb'
    });
  } catch (err) {
    console.error('Error fetching phone conflict status:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POST /api/phone-conflict/complete - Submit scenario completion from phone
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/complete', async (req, res) => {
  const { phone_number, phone_type, user_id, wallet_id } = req.body;

  if (!phone_number || !phone_type) {
    return res.status(400).json({ error: 'phone_number and phone_type required' });
  }

  if (!['burner', 'common'].includes(phone_type)) {
    return res.status(400).json({ error: 'phone_type must be burner or common' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get active conflict
    const { rows: [conflict] } = await client.query(`
      SELECT * FROM conflicts WHERE status = 'active' LIMIT 1
    `);

    if (!conflict) {
      throw new Error('No active conflict');
    }

    // Check for existing completion
    const { rows: existing } = await client.query(`
      SELECT id FROM conflict_completions
      WHERE conflict_id = $1 AND phone_number = $2
    `, [conflict.id, phone_number]);

    if (existing.length > 0) {
      throw new Error('Already completed this conflict');
    }

    // Record completion
    await client.query(`
      INSERT INTO conflict_completions
        (conflict_id, user_id, wallet_id, phone_number, phone_type)
      VALUES ($1, $2, $3, $4, $5)
    `, [conflict.id, user_id, wallet_id, phone_number, phone_type]);

    // Update completion count
    const countColumn = phone_type === 'burner' ? 'burner_completions' : 'common_completions';
    const { rows: [updated] } = await client.query(`
      UPDATE conflicts
      SET ${countColumn} = ${countColumn} + 1
      WHERE id = $1
      RETURNING burner_completions, common_completions
    `, [conflict.id]);

    await client.query('COMMIT');

    // Calculate new standings
    const burnerWeighted = updated.burner_completions * 1.5;
    const commonWeighted = updated.common_completions * 1.0;
    const total = burnerWeighted + commonWeighted;

    // Broadcast update
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'conflict_completion',
        data: {
          conflict_id: conflict.id,
          conflict_name: conflict.name,
          phone_type,
          faction: phone_type === 'burner' ? 'blob' : 'arb',
          new_standings: {
            blob_percent: Math.round((burnerWeighted / total) * 100),
            arb_percent: Math.round((commonWeighted / total) * 100),
            total: updated.burner_completions + updated.common_completions
          },
          message: `A ${phone_type === 'burner' ? 'Blob' : 'Arb'} completed their mission!`
        }
      });
    }

    // Get effects for response
    const effects = await tensionEffects.getEffectsForPhone(phone_type);

    res.json({
      success: true,
      message: `Mission complete! Vote cast for ${phone_type === 'burner' ? 'Blobs' : 'Arbs'}`,
      conflict_name: conflict.name,
      your_faction: phone_type === 'burner' ? 'blob' : 'arb',
      standings: {
        blob_percent: Math.round((burnerWeighted / total) * 100),
        arb_percent: Math.round((commonWeighted / total) * 100),
        your_faction_ahead: phone_type === 'burner'
          ? burnerWeighted > commonWeighted
          : commonWeighted > burnerWeighted
      },
      reward_multiplier: effects.effects.ech_multiplier,
      era: effects.era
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
// GET /api/phone-conflict/my-war-record - Personal war statistics
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/my-war-record', async (req, res) => {
  try {
    const { phone_number, phone_type } = req.query;

    if (!phone_number) {
      return res.status(400).json({ error: 'phone_number required' });
    }

    // Get all completions for this phone
    const { rows: completions } = await pool.query(`
      SELECT cc.*, c.name as conflict_name, c.winner, c.status as conflict_status
      FROM conflict_completions cc
      JOIN conflicts c ON cc.conflict_id = c.id
      WHERE cc.phone_number = $1
      ORDER BY cc.completed_at DESC
    `, [phone_number]);

    // Calculate stats
    const totalCompletions = completions.length;
    const resolvedConflicts = completions.filter(c => c.conflict_status === 'resolved');

    const wins = resolvedConflicts.filter(c => {
      const userFaction = c.phone_type === 'burner' ? 'blob' : 'arb';
      return c.winner === userFaction;
    }).length;

    const losses = resolvedConflicts.filter(c => {
      const userFaction = c.phone_type === 'burner' ? 'blob' : 'arb';
      return c.winner && c.winner !== userFaction && c.winner !== 'draw';
    }).length;

    const draws = resolvedConflicts.filter(c => c.winner === 'draw').length;

    // Get territory bonuses
    const bonuses = phone_type
      ? await territoryBonuses.getBonusesForPhone(phone_type)
      : null;

    res.json({
      phone_number: maskPhone(phone_number),
      faction: phone_type === 'burner' ? 'blob' : phone_type === 'common' ? 'arb' : 'unknown',

      // Combat record
      record: {
        total_missions: totalCompletions,
        resolved_conflicts: resolvedConflicts.length,
        wins,
        losses,
        draws,
        win_rate: resolvedConflicts.length > 0
          ? Math.round((wins / resolvedConflicts.length) * 100)
          : 0
      },

      // Recent missions
      recent_missions: completions.slice(0, 5).map(c => ({
        conflict: c.conflict_name,
        completed_at: c.completed_at,
        result: c.conflict_status === 'resolved'
          ? (c.winner === (c.phone_type === 'burner' ? 'blob' : 'arb') ? 'WIN' : c.winner === 'draw' ? 'DRAW' : 'LOSS')
          : 'PENDING'
      })),

      // Active bonuses
      active_bonuses: bonuses
        ? Object.values(bonuses).filter(b => b.active).length
        : 0,

      // Titles based on record
      title: getWarTitle(totalCompletions, wins)
    });
  } catch (err) {
    console.error('Error fetching war record:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/phone-conflict/feed - Activity feed for phone
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/feed', async (req, res) => {
  try {
    const { phone_type, limit = 20 } = req.query;

    // Get recent conflict events
    const events = [];

    // Recent completions (anonymized)
    const { rows: completions } = await pool.query(`
      SELECT cc.phone_type, cc.completed_at, c.name as conflict_name
      FROM conflict_completions cc
      JOIN conflicts c ON cc.conflict_id = c.id
      WHERE c.status = 'active'
      ORDER BY cc.completed_at DESC
      LIMIT 10
    `);

    completions.forEach(c => {
      events.push({
        type: 'completion',
        faction: c.phone_type === 'burner' ? 'blob' : 'arb',
        message: `A ${c.phone_type === 'burner' ? 'Blob' : 'Arb'} completed their mission`,
        conflict: c.conflict_name,
        timestamp: c.completed_at
      });
    });

    // Recent conflict results
    const { rows: results } = await pool.query(`
      SELECT name, winner, gazette_headline, resolved_at
      FROM conflicts
      WHERE status = 'resolved'
      ORDER BY resolved_at DESC
      LIMIT 5
    `);

    results.forEach(r => {
      events.push({
        type: 'conflict_result',
        faction: r.winner,
        message: r.gazette_headline,
        conflict: r.name,
        timestamp: r.resolved_at
      });
    });

    // Sort by timestamp
    events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Get tension status
    const tensionStatus = await tensionEffects.getTensionStatus();

    res.json({
      events: events.slice(0, parseInt(limit)),
      world_status: {
        tension: tensionStatus.level,
        era: tensionStatus.era,
        dominant: tensionStatus.dominant_faction
      },
      your_faction: phone_type === 'burner' ? 'blob' : phone_type === 'common' ? 'arb' : null
    });
  } catch (err) {
    console.error('Error fetching feed:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// WEBSOCKET EVENTS DOCUMENTATION
// These events are broadcast to connected clients
// ═══════════════════════════════════════════════════════════════════════════════
/*
EVENTS BROADCAST BY CONFLICT SYSTEM:

1. conflict_completion
   - When a user completes a scenario
   - Data: { conflict_id, conflict_name, phone_type, faction, new_standings, message }

2. conflict_resolved
   - When a conflict ends and winner is determined
   - Data: { conflict_id, conflict_name, winner, win_margin, tension_change, new_tension, headline, era_change }

3. new_conflict
   - When a new conflict is created
   - Data: { conflict_id, name, week_start, week_end, territory_at_stake }

4. era_change
   - When tension crosses a threshold and era changes
   - Data: { event_type, new_era, headline, description, bonus, tension_before, tension_after }

5. conflict_vote
   - Simple notification that a vote was cast
   - Data: { conflict_id, phone_type, message }

6. territory_change
   - When territory control changes
   - Data: { territory_name, zone, new_owner, conflict_name }

SUBSCRIBE: Connect to WebSocket at ws://localhost:4000
RECEIVE: JSON messages with { type, data } structure
*/

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function maskPhone(phone) {
  if (!phone) return '***-****';
  const parts = phone.split('-');
  if (parts.length >= 2) {
    return `${parts[0]}-****`;
  }
  return phone.slice(0, 3) + '-****';
}

function getWarTitle(completions, wins) {
  if (completions >= 100 && wins >= 50) return 'War Legend';
  if (completions >= 50 && wins >= 25) return 'Veteran Commander';
  if (completions >= 25 && wins >= 10) return 'Battle Hardened';
  if (completions >= 10 && wins >= 5) return 'Proven Warrior';
  if (completions >= 5) return 'Soldier';
  if (completions >= 1) return 'Recruit';
  return 'Civilian';
}

module.exports = router;
