/**
 * CONFLICT GAZETTE SERVICE
 * Auto-generates Gazette articles from conflict results
 *
 * Article types:
 * - conflict_result: Posted when a conflict resolves
 * - era_change: Posted when tension crosses a threshold
 * - weekly_recap: Weekly summary of the war
 * - territory_update: When territory changes hands
 */

const pool = require('../db/connection');

// Headline templates by winner
const HEADLINE_TEMPLATES = {
  blob: [
    'BLOB VICTORY: {name}',
    'The Shadows Triumph: {name} Complete',
    'Information Wins: Blobs Secure {name}',
    'Burner Network Dominates {name}',
    '{name}: Another Blob Success Story',
    'The Chosen Prevail in {name}'
  ],
  arb: [
    'ARB VICTORY: {name}',
    'The Line Holds: Arbs Win {name}',
    'People Power: Common Phones Triumph in {name}',
    'Against the Odds: Arbs Secure {name}',
    '{name}: The People Have Spoken',
    'Unity Wins: Arbs Take {name}'
  ],
  draw: [
    'STALEMATE: {name} Ends in Draw',
    'No Victor: {name} Reaches Impasse',
    'Deadlock: Neither Side Claims {name}',
    'The Balance Holds: {name} Undecided'
  ]
};

// Narrative templates
const NARRATIVE_TEMPLATES = {
  blob_dominant: `The outcome was never in doubt.

From the moment the conflict began, Burner Phone users moved with precision. Their information network, always one step ahead, made short work of the opposition.

**Final Results:**
- Burner completions: {burner_count} ({burner_percent}%)
- Common completions: {common_count} ({common_percent}%)
- Margin of victory: {margin}%

The Blobs strengthen their grip. {consequence}

*"Information is power. We simply had more of it."* — Anonymous Blob`,

  blob_close: `A hard-fought victory for the shadows.

The Arbs put up a valiant fight, but in the end, the Burner network's information advantage proved decisive. Every percentage point was contested.

**Final Results:**
- Burner completions: {burner_count} ({burner_percent}%)
- Common completions: {common_count} ({common_percent}%)
- Margin of victory: {margin}%

{consequence}

*"They made us work for it. Next time might be different."* — Anonymous Blob`,

  arb_dominant: `The people have spoken—loudly.

In a stunning display of collective action, Common Phone users overwhelmed the Blob network. No amount of insider information could counter their numbers.

**Final Results:**
- Common completions: {common_count} ({common_percent}%)
- Burner completions: {burner_count} ({burner_percent}%)
- Margin of victory: {margin}%

The tide turns. {consequence}

*"They thought they knew everything. They didn't know us."* — Anonymous Arb`,

  arb_close: `Against all odds, the line held.

The Blobs came with their usual advantages, but the Arbs refused to break. In a nail-biter that came down to the final hours, the Common Phone army secured victory.

**Final Results:**
- Common completions: {common_count} ({common_percent}%)
- Burner completions: {burner_count} ({burner_percent}%)
- Margin of victory: {margin}%

{consequence}

*"We waited. We held. We won."* — Common Phone #{phone_number}`,

  draw: `Neither side could claim victory.

In a rare occurrence, the conflict ended in perfect deadlock. Both factions gave everything, but the scales refused to tip.

**Final Results:**
- Burner completions: {burner_count}
- Common completions: {common_count}
- Result: Draw

The tension remains unchanged. The war continues.

*"Sometimes the only winning move is to not lose."* — The Void Hub`
};

// Era change article templates
const ERA_CHANGE_TEMPLATES = {
  blob_golden: {
    headline: '🌟 THE BLOB GOLDEN AGE HAS BEGUN',
    narrative: `A new era dawns in Greenbanaanas.

The tension meter has dropped below 25%, signaling complete Blob dominance. The information network now operates without resistance.

**What This Means:**

**For Burner Phone Users:**
- +50% ECH on all rewards
- Scenarios are easier
- The Park predictions become more accurate
- "This is our time. Use it wisely."

**For Common Phone Users:**
- -30% ECH on all rewards
- Scenarios are harder
- Information arrives later than ever
- "Dark times. Stay patient. Organize."

The Golden Age will last until the Arbs can push tension back above 25%.

*Current Tension: {tension}%*`
  },

  arb_revolution: {
    headline: '🔥 THE ARB REVOLUTION HAS BEGUN!',
    narrative: `THE PEOPLE RISE!

The tension meter has exceeded 75%, marking the start of a full Arb Revolution. The old order crumbles as Common Phone users seize control.

**What This Means:**

**For Common Phone Users:**
- +50% ECH on all rewards
- Scenarios are easier
- Your voice carries weight
- "Our time has come!"

**For Burner Phone Users:**
- -30% ECH on all rewards
- Scenarios are harder
- Information networks disrupted
- "Chaos everywhere. Adapt or fall."

The Revolution continues until Blobs push tension back below 75%.

*Current Tension: {tension}%*`
  },

  balance: {
    headline: '⚖️ PERFECT BALANCE ACHIEVED',
    narrative: `A rare moment of equilibrium.

The tension meter has reached exactly 50%—perfect balance between Blob and Arb forces. Neither side dominates.

**What This Means:**

- All effects normalized
- Both factions receive fair treatment
- The next conflict will be decisive
- Special bonus: +10 ECH for all participants

This moment won't last. Enjoy the calm before the storm.

*Current Tension: 50%*`
  },

  exit_blob_golden: {
    headline: 'THE GOLDEN AGE FADES',
    narrative: `The Blob dominance shows cracks.

Tension has risen above 25%, ending the Blob Golden Age. The Arbs have organized, and the playing field begins to level.

Burner advantages are reduced. The war continues.

*Current Tension: {tension}%*`
  },

  exit_arb_revolution: {
    headline: 'THE REVOLUTION FALTERS',
    narrative: `Order begins to restore.

Tension has dropped below 75%, ending the Arb Revolution. The Blobs have struck back, and their influence grows once more.

Common advantages are reduced. The war continues.

*Current Tension: {tension}%*`
  }
};

class ConflictGazette {

  /**
   * Generate and post a conflict result article
   */
  async postConflictResult(conflict, winner, results) {
    const {
      burner_completions,
      common_completions,
      burner_weighted,
      common_weighted,
      win_margin,
      tension_change,
      new_tension
    } = results;

    const total = burner_completions + common_completions;
    const burnerPercent = total > 0 ? Math.round((burner_completions / total) * 100) : 0;
    const commonPercent = total > 0 ? Math.round((common_completions / total) * 100) : 0;
    const marginPercent = Math.round(win_margin * 100);

    // Select headline
    const headlines = HEADLINE_TEMPLATES[winner] || HEADLINE_TEMPLATES.draw;
    const headline = headlines[Math.floor(Math.random() * headlines.length)]
      .replace('{name}', conflict.name);

    // Determine narrative template
    let narrativeTemplate;
    if (winner === 'draw') {
      narrativeTemplate = NARRATIVE_TEMPLATES.draw;
    } else if (winner === 'blob') {
      narrativeTemplate = marginPercent > 65 ? NARRATIVE_TEMPLATES.blob_dominant : NARRATIVE_TEMPLATES.blob_close;
    } else {
      narrativeTemplate = marginPercent > 65 ? NARRATIVE_TEMPLATES.arb_dominant : NARRATIVE_TEMPLATES.arb_close;
    }

    // Build consequence text
    let consequence = '';
    if (tension_change !== 0) {
      const direction = tension_change < 0 ? 'decreased' : 'increased';
      consequence = `TENSION ${direction} by ${Math.abs(tension_change)} points to ${new_tension}%.`;
    }
    if (conflict.territory_stake) {
      consequence += ` Territory control may have shifted.`;
    }

    // Generate random phone number for quotes
    const phoneNumber = `555-${Math.floor(1000 + Math.random() * 9000)}`;

    // Fill in narrative
    const narrative = narrativeTemplate
      .replace('{burner_count}', burner_completions)
      .replace('{common_count}', common_completions)
      .replace('{burner_percent}', burnerPercent)
      .replace('{common_percent}', commonPercent)
      .replace('{margin}', marginPercent)
      .replace('{consequence}', consequence)
      .replace('{phone_number}', phoneNumber);

    // Create summary
    const summary = `${winner === 'draw' ? 'Stalemate' : winner === 'blob' ? 'Blob victory' : 'Arb victory'} in ${conflict.name}. ` +
      `Burner: ${burner_completions}, Common: ${common_completions}. ` +
      `Tension now at ${new_tension}%.`;

    // Insert article
    const article = await this.insertArticle({
      type: 'conflict_result',
      headline,
      narrative,
      summary,
      access_level: 'all',
      perspective: winner === 'draw' ? 'neutral' : winner,
      tags: ['conflict', 'war', winner, conflict.name.toLowerCase().replace(/\s+/g, '_')],
      entities: [
        { type: 'conflict', id: conflict.id, name: conflict.name },
        { type: 'faction', name: winner }
      ],
      is_featured: true,
      reference_id: conflict.id,
      reference_type: 'conflict'
    });

    return article;
  }

  /**
   * Generate and post an era change article
   */
  async postEraChange(eraCode, tension, triggeredByConflict = null) {
    const template = ERA_CHANGE_TEMPLATES[eraCode];
    if (!template) {
      console.warn(`No template for era: ${eraCode}`);
      return null;
    }

    const headline = template.headline;
    const narrative = template.narrative.replace(/{tension}/g, tension);

    const article = await this.insertArticle({
      type: 'era_change',
      headline,
      narrative,
      summary: `World tension has shifted. A new era begins: ${eraCode.replace(/_/g, ' ').toUpperCase()}`,
      access_level: 'all',
      perspective: eraCode.includes('blob') ? 'blob' : eraCode.includes('arb') ? 'arb' : 'neutral',
      tags: ['era_change', 'tension', eraCode],
      entities: [
        { type: 'era', name: eraCode },
        { type: 'tension', value: tension }
      ],
      is_featured: true,
      reference_id: triggeredByConflict,
      reference_type: triggeredByConflict ? 'conflict' : null
    });

    return article;
  }

  /**
   * Generate weekly recap article
   */
  async postWeeklyRecap(weekStart, weekEnd) {
    // Get all conflicts from this week
    const { rows: conflicts } = await pool.query(`
      SELECT * FROM conflicts
      WHERE week_start >= $1 AND week_end <= $2 AND status = 'resolved'
      ORDER BY resolved_at
    `, [weekStart, weekEnd]);

    // Get tension history for the week
    const { rows: tensionHistory } = await pool.query(`
      SELECT * FROM tension_history
      WHERE created_at >= $1 AND created_at <= $2
      ORDER BY created_at
    `, [weekStart, weekEnd]);

    // Get current world state
    const { rows: [worldState] } = await pool.query(
      'SELECT * FROM world_state WHERE id = 1'
    );

    // Get territory changes
    const { rows: territoryChanges } = await pool.query(`
      SELECT t.*, c.name as conflict_name
      FROM territories t
      LEFT JOIN conflicts c ON t.last_conflict_id = c.id
      WHERE t.last_changed >= $1 AND t.last_changed <= $2
    `, [weekStart, weekEnd]);

    // Calculate stats
    const blobWins = conflicts.filter(c => c.winner === 'blob').length;
    const arbWins = conflicts.filter(c => c.winner === 'arb').length;
    const draws = conflicts.filter(c => c.winner === 'draw').length;

    const totalBurnerCompletions = conflicts.reduce((sum, c) => sum + c.burner_completions, 0);
    const totalCommonCompletions = conflicts.reduce((sum, c) => sum + c.common_completions, 0);

    const tensionStart = tensionHistory[0]?.tension_before ?? 50;
    const tensionEnd = worldState?.tension_level ?? 50;
    const tensionChange = tensionEnd - tensionStart;

    // Determine overall winner
    let weekWinner = 'draw';
    if (blobWins > arbWins) weekWinner = 'blob';
    else if (arbWins > blobWins) weekWinner = 'arb';

    // Build headline
    let headline;
    if (weekWinner === 'blob') {
      headline = `📊 WEEKLY RECAP: Blobs Dominate (${blobWins}-${arbWins})`;
    } else if (weekWinner === 'arb') {
      headline = `📊 WEEKLY RECAP: Arbs Strike Back (${arbWins}-${blobWins})`;
    } else {
      headline = `📊 WEEKLY RECAP: Stalemate Week (${blobWins}-${arbWins})`;
    }

    // Build narrative
    let narrative = `# Weekly War Report
*${weekStart} to ${weekEnd}*

## This Week's Conflicts

`;

    for (const conflict of conflicts) {
      const winnerIcon = conflict.winner === 'blob' ? '🟢' : conflict.winner === 'arb' ? '🟠' : '⚪';
      narrative += `${winnerIcon} **${conflict.name}**: ${conflict.winner === 'draw' ? 'Draw' : conflict.winner.toUpperCase() + ' victory'}\n`;
      narrative += `   Burner: ${conflict.burner_completions} | Common: ${conflict.common_completions}\n\n`;
    }

    narrative += `## Statistics

| Metric | Value |
|--------|-------|
| Total Conflicts | ${conflicts.length} |
| Blob Victories | ${blobWins} |
| Arb Victories | ${arbWins} |
| Draws | ${draws} |
| Total Participants | ${totalBurnerCompletions + totalCommonCompletions} |
| Burner Completions | ${totalBurnerCompletions} |
| Common Completions | ${totalCommonCompletions} |

## Tension Movement

**Start of Week:** ${tensionStart}%
**End of Week:** ${tensionEnd}%
**Net Change:** ${tensionChange > 0 ? '+' : ''}${tensionChange}%

`;

    if (territoryChanges.length > 0) {
      narrative += `## Territory Changes\n\n`;
      for (const territory of territoryChanges) {
        narrative += `- **${territory.display_name}** now controlled by ${territory.controlled_by.toUpperCase()} (from ${territory.conflict_name})\n`;
      }
      narrative += '\n';
    }

    narrative += `---
*The war continues. Choose your side wisely.*`;

    const summary = `Week of ${weekStart}: ${conflicts.length} conflicts, ${blobWins} Blob wins, ${arbWins} Arb wins. Tension ${tensionChange >= 0 ? '+' : ''}${tensionChange}% to ${tensionEnd}%.`;

    const article = await this.insertArticle({
      type: 'weekly_recap',
      headline,
      narrative,
      summary,
      access_level: 'all',
      perspective: 'neutral',
      tags: ['weekly', 'recap', 'statistics', weekWinner],
      entities: conflicts.map(c => ({ type: 'conflict', id: c.id, name: c.name })),
      is_featured: true
    });

    return article;
  }

  /**
   * Post territory change article
   */
  async postTerritoryChange(territory, newOwner, conflict) {
    const headline = newOwner === 'blob'
      ? `🟢 TERRITORY SEIZED: ${territory.display_name} Falls to Blobs`
      : `🟠 TERRITORY LIBERATED: ${territory.display_name} Claimed by Arbs`;

    const narrative = `**${territory.display_name}** has changed hands!

Following the resolution of "${conflict.name}", the ${newOwner === 'blob' ? 'Blobs' : 'Arbs'} have taken control of this strategic zone.

**Zone:** ${territory.zone_name}
**New Controller:** ${newOwner.toUpperCase()}
**Previous Controller:** ${territory.controlled_by}
**Times Changed Hands:** ${territory.times_changed_hands + 1}

**Zone Bonuses Now Active:**
${newOwner === 'blob' ? `- Burner users get ${territory.blob_bonus?.discount_percent || 20}% discount in this zone` : `- Common users get ${territory.arb_bonus?.ech_bonus_percent || 20}% ECH bonus in this zone`}

The map shifts. The war continues.`;

    const article = await this.insertArticle({
      type: 'territory_update',
      headline,
      narrative,
      summary: `${territory.display_name} now controlled by ${newOwner.toUpperCase()} after ${conflict.name}.`,
      access_level: 'all',
      perspective: newOwner,
      tags: ['territory', territory.zone_name, newOwner],
      entities: [
        { type: 'territory', id: territory.id, name: territory.display_name },
        { type: 'conflict', id: conflict.id, name: conflict.name }
      ],
      is_featured: false,
      reference_id: conflict.id,
      reference_type: 'conflict'
    });

    return article;
  }

  /**
   * Insert article into gazette_articles table
   */
  async insertArticle(data) {
    const now = new Date();

    const { rows: [article] } = await pool.query(`
      INSERT INTO gazette_articles (
        type, headline, narrative, summary,
        access_level, perspective,
        release_burner, release_common,
        tags, entities, is_featured,
        published_at
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6,
        $7, $8,
        $9, $10, $11,
        $12
      ) RETURNING *
    `, [
      data.type,
      data.headline,
      data.narrative,
      data.summary,
      data.access_level || 'all',
      data.perspective || 'neutral',
      now, // Burner sees immediately
      now, // Common sees immediately (conflict results are public)
      JSON.stringify(data.tags || []),
      JSON.stringify(data.entities || []),
      data.is_featured || false,
      now
    ]);

    return article;
  }
}

module.exports = new ConflictGazette();
