/**
 * WORLD STATE API
 * Tension meter, territories, and global state
 *
 * Tracks the ongoing war between Blobs and Arbs
 */

const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const tensionEffects = require('../services/TensionEffects');

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/state - Get full world state
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/state', async (req, res) => {
  try {
    // Get world state
    const { rows: [state] } = await pool.query(`
      SELECT * FROM world_state WHERE id = 1
    `);

    // Get territories
    const { rows: territories } = await pool.query(`
      SELECT * FROM territories ORDER BY zone_number
    `);

    // Get active conflict if any
    const { rows: [activeConflict] } = await pool.query(`
      SELECT id, name, week_start, week_end, burner_completions, common_completions
      FROM conflicts
      WHERE status = 'active'
      LIMIT 1
    `);

    // Determine current era based on tension
    const era = getEraFromTension(state?.tension_level || 50);

    res.json({
      tension: {
        level: state?.tension_level || 50,
        era: era.name,
        description: era.description,
        effects: era.effects
      },
      territories: territories.map(t => ({
        id: t.id,
        name: t.display_name || t.zone_name,
        zone: t.zone_name,
        controlled_by: t.controlled_by,
        contested: t.contested,
        bonuses: {
          blob: t.blob_bonus,
          arb: t.arb_bonus
        }
      })),
      stats: {
        total_conflicts: state?.total_conflicts_resolved || 0,
        blob_wins: state?.blob_wins || 0,
        arb_wins: state?.arb_wins || 0,
        draws: state?.draws || 0,
        blob_territories: state?.blob_territory_count || 0,
        arb_territories: state?.arb_territory_count || 0
      },
      active_conflict: activeConflict || null,
      last_updated: state?.last_updated
    });
  } catch (err) {
    console.error('Error fetching world state:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/tension - Get current tension level
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/tension', async (req, res) => {
  try {
    const { rows: [state] } = await pool.query(`
      SELECT tension_level, last_updated FROM world_state WHERE id = 1
    `);

    const tension = state?.tension_level || 50;
    const era = getEraFromTension(tension);

    // Get recent tension history
    const { rows: history } = await pool.query(`
      SELECT tension_before, tension_after, change_amount, change_reason, created_at
      FROM tension_history
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json({
      level: tension,
      era: era.name,
      description: era.description,
      effects: era.effects,
      visual: generateTensionVisual(tension),
      history: history,
      last_updated: state?.last_updated
    });
  } catch (err) {
    console.error('Error fetching tension:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/territories - Get all territories
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/territories', async (req, res) => {
  try {
    const { rows: territories } = await pool.query(`
      SELECT
        t.*,
        c.name as last_conflict_name
      FROM territories t
      LEFT JOIN conflicts c ON t.last_conflict_id = c.id
      ORDER BY t.zone_number
    `);

    // Count by faction
    const counts = {
      blob: territories.filter(t => t.controlled_by === 'blob').length,
      arb: territories.filter(t => t.controlled_by === 'arb').length,
      neutral: territories.filter(t => t.controlled_by === 'neutral').length,
      contested: territories.filter(t => t.contested).length
    };

    res.json({
      territories: territories.map(t => ({
        id: t.id,
        zone_name: t.zone_name,
        display_name: t.display_name,
        description: t.description,
        controlled_by: t.controlled_by,
        contested: t.contested,
        control_strength: t.control_strength,
        times_changed: t.times_changed_hands,
        last_changed: t.last_changed,
        last_conflict: t.last_conflict_name,
        bonuses: {
          blob: t.blob_bonus,
          arb: t.arb_bonus
        }
      })),
      counts,
      map: generateTerritoryMap(territories)
    });
  } catch (err) {
    console.error('Error fetching territories:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/territory/:zone - Get specific territory
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/territory/:zone', async (req, res) => {
  try {
    const { zone } = req.params;

    const { rows: [territory] } = await pool.query(`
      SELECT t.*, c.name as last_conflict_name
      FROM territories t
      LEFT JOIN conflicts c ON t.last_conflict_id = c.id
      WHERE t.zone_name = $1 OR t.id::text = $1
    `, [zone]);

    if (!territory) {
      return res.status(404).json({ error: 'Territory not found' });
    }

    // Get conflict history for this territory
    const { rows: conflictHistory } = await pool.query(`
      SELECT id, name, winner, win_margin, resolved_at
      FROM conflicts
      WHERE territory_stake = $1 AND status = 'resolved'
      ORDER BY resolved_at DESC
      LIMIT 5
    `, [territory.id]);

    res.json({
      territory: {
        id: territory.id,
        zone_name: territory.zone_name,
        display_name: territory.display_name,
        description: territory.description,
        controlled_by: territory.controlled_by,
        contested: territory.contested,
        control_strength: territory.control_strength,
        times_changed: territory.times_changed_hands,
        last_changed: territory.last_changed,
        bonuses: {
          blob: territory.blob_bonus,
          arb: territory.arb_bonus
        }
      },
      conflict_history: conflictHistory
    });
  } catch (err) {
    console.error('Error fetching territory:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/effects - Get current world effects based on tension
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/effects', async (req, res) => {
  try {
    const { phone_type } = req.query;

    if (phone_type && ['burner', 'common'].includes(phone_type)) {
      // Use TensionEffects service for detailed effects
      const effects = await tensionEffects.getEffectsForPhone(phone_type);
      res.json(effects);
    } else {
      // Return general tension status
      const status = await tensionEffects.getTensionStatus();
      res.json(status);
    }
  } catch (err) {
    console.error('Error fetching world effects:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET /api/world/meter - Visual tension meter for UI display
// ═══════════════════════════════════════════════════════════════════════════════
router.get('/meter', async (req, res) => {
  try {
    const status = await tensionEffects.getTensionStatus();

    // Generate ASCII art meter
    const level = status.level;
    const segments = 10;
    const filledSegments = Math.round((level / 100) * segments);

    // Color-coded segments (for terminal/UI)
    let meterSegments = [];
    for (let i = 0; i < segments; i++) {
      if (i < filledSegments) {
        // Filled - color based on position
        if (i < 2.5) meterSegments.push({ filled: true, color: 'green', faction: 'blob' });
        else if (i < 5) meterSegments.push({ filled: true, color: 'lime', faction: 'blob' });
        else if (i < 7.5) meterSegments.push({ filled: true, color: 'orange', faction: 'arb' });
        else meterSegments.push({ filled: true, color: 'red', faction: 'arb' });
      } else {
        meterSegments.push({ filled: false, color: 'gray', faction: 'none' });
      }
    }

    res.json({
      level: level,
      percentage: `${level}%`,
      era: status.era,
      dominant: status.dominant_faction,

      // Visual representations
      ascii: {
        simple: status.visual.bar,
        detailed: `BLOB [${meterSegments.map(s => s.filled ? '█' : '░').join('')}] ARB`,
        arrow: level < 50 ? '◄── BLOB DOMINANCE' : level > 50 ? 'ARB UPRISING ──►' : '●── BALANCE ──●'
      },

      // For UI rendering
      segments: meterSegments,

      // Thresholds for visual indicators
      zones: {
        blob_golden: { start: 0, end: 25, active: level <= 25 },
        blob_advantage: { start: 25, end: 50, active: level > 25 && level < 50 },
        balance: { start: 50, end: 50, active: level === 50 },
        arb_rising: { start: 50, end: 75, active: level > 50 && level <= 75 },
        arb_revolution: { start: 75, end: 100, active: level > 75 }
      },

      // Descriptions
      effects: status.effects_summary
    });
  } catch (err) {
    console.error('Error generating tension meter:', err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function getEraFromTension(tension) {
  if (tension <= 25) {
    return {
      name: 'Blob Golden Age',
      description: 'The Blobs reign supreme. Information flows freely to the chosen.',
      effects: {
        burner_advantage: 'high',
        common_disadvantage: 'high',
        economy: 'blob_favored'
      }
    };
  } else if (tension <= 50) {
    return {
      name: 'Blob Advantage',
      description: 'The Blobs hold the edge, but the Arbs are organizing.',
      effects: {
        burner_advantage: 'moderate',
        common_disadvantage: 'moderate',
        economy: 'slightly_blob_favored'
      }
    };
  } else if (tension === 50) {
    return {
      name: 'The Balance',
      description: 'Neither side dominates. The war hangs in perfect tension.',
      effects: {
        burner_advantage: 'none',
        common_disadvantage: 'none',
        economy: 'balanced'
      }
    };
  } else if (tension <= 75) {
    return {
      name: 'Arb Rising',
      description: 'The Common Phone users gain ground. The tide is turning.',
      effects: {
        burner_advantage: 'low',
        common_advantage: 'moderate',
        economy: 'slightly_arb_favored'
      }
    };
  } else {
    return {
      name: 'Arb Revolution',
      description: 'The people rise! Chaos reigns as the old order crumbles.',
      effects: {
        burner_advantage: 'none',
        common_advantage: 'high',
        economy: 'arb_favored'
      }
    };
  }
}

function generateTensionVisual(tension) {
  const totalBars = 20;
  const filledBars = Math.round((tension / 100) * totalBars);

  let visual = 'BLOB ';
  for (let i = 0; i < totalBars; i++) {
    if (i < filledBars) {
      visual += '█';
    } else {
      visual += '░';
    }
  }
  visual += ' ARB';

  return {
    bar: visual,
    percentage: tension,
    label: tension < 50 ? 'Blob Dominance' : tension > 50 ? 'Arb Uprising' : 'Perfect Balance'
  };
}

function generateTerritoryMap(territories) {
  const map = {};
  territories.forEach(t => {
    let icon;
    if (t.contested) {
      icon = '⚔️';
    } else if (t.controlled_by === 'blob') {
      icon = '🟢';
    } else if (t.controlled_by === 'arb') {
      icon = '🟠';
    } else {
      icon = '⚪';
    }
    map[t.zone_name] = {
      name: t.display_name,
      icon,
      controlled_by: t.controlled_by
    };
  });
  return map;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TERRITORY SYSTEM - Enhanced Endpoints
// ═══════════════════════════════════════════════════════════════════════════════

const territoryBonuses = require('../services/TerritoryBonuses');

// GET /api/world/map - Full visual territory map
router.get('/map', async (req, res) => {
  try {
    const { rows: territories } = await pool.query(`
      SELECT t.*, c.name as last_conflict_name, c.winner as last_conflict_winner
      FROM territories t
      LEFT JOIN conflicts c ON t.last_conflict_id = c.id
      ORDER BY t.zone_number
    `);

    const { rows: [worldState] } = await pool.query(
      'SELECT tension_level, blob_territory_count, arb_territory_count FROM world_state WHERE id = 1'
    );

    // Build ASCII map
    const asciiMap = generateAsciiMap(territories);

    // Build grid for UI
    const grid = [
      [territories[0], territories[1], territories[2]],  // Park, Bank, Mint
      [territories[3], territories[4], territories[5]]   // Gazette, Void Hub, World
    ];

    res.json({
      // ASCII representation
      ascii: asciiMap,

      // Grid for UI rendering
      grid: grid.map(row => row.map(t => ({
        id: t.id,
        zone: t.zone_name,
        name: t.display_name,
        icon: getZoneIcon(t),
        controlled_by: t.controlled_by,
        contested: t.contested,
        capturable: !['the_gazette', 'the_void_hub'].includes(t.zone_name),
        last_battle: t.last_conflict_name,
        last_winner: t.last_conflict_winner
      }))),

      // Summary stats
      control: {
        blob: territories.filter(t => t.controlled_by === 'blob').length,
        arb: territories.filter(t => t.controlled_by === 'arb').length,
        contested: territories.filter(t => t.contested).length,
        neutral: territories.filter(t => t.controlled_by === 'neutral').length
      },

      // Current tension
      tension: worldState?.tension_level || 50,

      // Legend
      legend: {
        '🟢': 'Blob Controlled',
        '🟠': 'Arb Controlled',
        '⚔️': 'Contested',
        '⚪': 'Neutral',
        '🔒': 'Cannot be captured'
      }
    });
  } catch (err) {
    console.error('Error generating map:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/world/territory/:zone/bonuses - Get bonuses for a zone
router.get('/territory/:zone/bonuses', async (req, res) => {
  try {
    const { zone } = req.params;
    const { phone_type } = req.query;

    if (!phone_type || !['burner', 'common'].includes(phone_type)) {
      // Return bonuses for both phone types
      const burnerBonus = await territoryBonuses.getZoneBonus(zone, 'burner');
      const commonBonus = await territoryBonuses.getZoneBonus(zone, 'common');

      res.json({
        zone,
        controlled_by: burnerBonus.controlled_by,
        bonuses: {
          burner: burnerBonus,
          common: commonBonus
        }
      });
    } else {
      const bonus = await territoryBonuses.getZoneBonus(zone, phone_type);
      res.json(bonus);
    }
  } catch (err) {
    console.error('Error getting zone bonuses:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/world/my-bonuses - Get all bonuses for a phone type
router.get('/my-bonuses', async (req, res) => {
  try {
    const { phone_type } = req.query;

    if (!phone_type || !['burner', 'common'].includes(phone_type)) {
      return res.status(400).json({ error: 'phone_type required (burner or common)' });
    }

    const bonuses = await territoryBonuses.getBonusesForPhone(phone_type);
    const summary = await territoryBonuses.getControlSummary();

    // Calculate total active bonuses
    const activeZones = Object.values(bonuses).filter(b => b.active);
    const totalDiscount = activeZones.reduce((sum, b) => sum + (b.your_bonus.discount_percent || 0), 0);
    const avgEchMultiplier = activeZones.length > 0
      ? activeZones.reduce((sum, b) => sum + (b.your_bonus.ech_multiplier || 1), 0) / activeZones.length
      : 1;

    res.json({
      phone_type,
      zones: bonuses,
      summary: {
        active_bonus_zones: activeZones.length,
        total_zones: Object.keys(bonuses).length,
        total_discount_available: totalDiscount,
        average_ech_multiplier: Math.round(avgEchMultiplier * 100) / 100
      },
      control: summary.counts,
      faction_zones: phone_type === 'burner' ? summary.blob : summary.arb
    });
  } catch (err) {
    console.error('Error getting bonuses:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/world/territory/:zone/history - Territory battle history
router.get('/territory/:zone/history', async (req, res) => {
  try {
    const { zone } = req.params;
    const { limit = 10 } = req.query;

    // Get territory info
    const { rows: [territory] } = await pool.query(`
      SELECT * FROM territories WHERE zone_name = $1 OR id::text = $1
    `, [zone]);

    if (!territory) {
      return res.status(404).json({ error: 'Territory not found' });
    }

    // Get conflicts that had this territory at stake
    const { rows: conflicts } = await pool.query(`
      SELECT
        c.id, c.name, c.winner, c.win_margin,
        c.burner_completions, c.common_completions,
        c.week_start, c.week_end, c.resolved_at
      FROM conflicts c
      WHERE c.territory_stake = $1 AND c.status = 'resolved'
      ORDER BY c.resolved_at DESC
      LIMIT $2
    `, [territory.id, parseInt(limit)]);

    // Calculate control timeline
    let controlChanges = [];
    let currentOwner = null;
    for (const conflict of conflicts.reverse()) {
      if (conflict.winner !== currentOwner && conflict.winner !== 'draw') {
        controlChanges.push({
          date: conflict.resolved_at,
          new_owner: conflict.winner,
          conflict: conflict.name,
          margin: conflict.win_margin
        });
        currentOwner = conflict.winner;
      }
    }

    res.json({
      territory: {
        id: territory.id,
        zone: territory.zone_name,
        name: territory.display_name,
        current_owner: territory.controlled_by,
        times_changed: territory.times_changed_hands,
        last_changed: territory.last_changed
      },
      battles: conflicts,
      control_timeline: controlChanges.reverse(),
      stats: {
        total_battles: conflicts.length,
        blob_wins: conflicts.filter(c => c.winner === 'blob').length,
        arb_wins: conflicts.filter(c => c.winner === 'arb').length,
        draws: conflicts.filter(c => c.winner === 'draw').length
      }
    });
  } catch (err) {
    console.error('Error getting territory history:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/world/calculate-price - Calculate price with territory discount
router.get('/calculate-price', async (req, res) => {
  try {
    const { base_price, zone, phone_type } = req.query;

    if (!base_price || !zone || !phone_type) {
      return res.status(400).json({ error: 'base_price, zone, and phone_type required' });
    }

    const result = await territoryBonuses.calculatePrice(
      parseFloat(base_price),
      zone,
      phone_type
    );

    res.json(result);
  } catch (err) {
    console.error('Error calculating price:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/world/calculate-ech - Calculate ECH reward with territory bonus
router.get('/calculate-ech', async (req, res) => {
  try {
    const { base_amount, zone, phone_type } = req.query;

    if (!base_amount || !zone || !phone_type) {
      return res.status(400).json({ error: 'base_amount, zone, and phone_type required' });
    }

    const result = await territoryBonuses.calculateEchReward(
      parseFloat(base_amount),
      zone,
      phone_type
    );

    res.json(result);
  } catch (err) {
    console.error('Error calculating ECH:', err);
    res.status(500).json({ error: err.message });
  }
});

// Helper: Generate ASCII map
function generateAsciiMap(territories) {
  const getIcon = (t) => {
    if (t.contested) return '⚔️ ';
    if (t.controlled_by === 'blob') return '🟢';
    if (t.controlled_by === 'arb') return '🟠';
    return '⚪';
  };

  const t = {};
  territories.forEach(ter => {
    t[ter.zone_name] = { ...ter, icon: getIcon(ter) };
  });

  return `
┌─────────────────────────────────────────────────────┐
│              GREENBANAANAS TERRITORY MAP            │
├─────────────────────────────────────────────────────┤
│                                                     │
│   ${t.the_park?.icon || '?'} THE PARK      ${t.the_bank?.icon || '?'} THE BANK     ${t.the_mint?.icon || '?'} THE MINT   │
│   Predictions     Trading        Minting           │
│   ${(t.the_park?.controlled_by || 'unknown').padEnd(12)}  ${(t.the_bank?.controlled_by || 'unknown').padEnd(12)} ${(t.the_mint?.controlled_by || 'unknown').padEnd(12)}│
│                                                     │
│   ${t.the_gazette?.icon || '?'} GAZETTE      ${t.the_void_hub?.icon || '?'} VOID HUB    ${t.the_world?.icon || '?'} THE WORLD  │
│   Information     Voting         Reality           │
│   🔒 neutral      🔒 neutral      ${(t.the_world?.controlled_by || 'unknown').padEnd(12)}│
│                                                     │
├─────────────────────────────────────────────────────┤
│ 🟢 Blob  🟠 Arb  ⚔️  Contested  ⚪ Neutral  🔒 Locked │
└─────────────────────────────────────────────────────┘`;
}

// Helper: Get zone icon
function getZoneIcon(t) {
  if (['the_gazette', 'the_void_hub'].includes(t.zone_name)) return '🔒';
  if (t.contested) return '⚔️';
  if (t.controlled_by === 'blob') return '🟢';
  if (t.controlled_by === 'arb') return '🟠';
  return '⚪';
}

module.exports = router;
