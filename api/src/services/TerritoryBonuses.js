/**
 * TERRITORY BONUSES SERVICE
 * Applies zone-specific bonuses based on faction control
 *
 * Bonus Types:
 * - Blob controlled: Burner users get discounts
 * - Arb controlled: Common users get ECH bonuses
 * - Contested: Both get increased rewards but higher risk
 * - Neutral: No bonuses
 */

const pool = require('../db/connection');

// Default bonus configurations
const DEFAULT_BONUSES = {
  blob: {
    discount_percent: 20,      // 20% discount on purchases
    ech_multiplier: 1.0,       // No ECH bonus
    prediction_edge: 0.05,     // 5% better prediction odds
    early_access_hours: 2      // See content 2 hours early
  },
  arb: {
    discount_percent: 0,       // No discount
    ech_multiplier: 1.2,       // 20% ECH bonus
    prediction_edge: 0,        // No prediction edge
    early_access_hours: 0      // No early access
  },
  contested: {
    discount_percent: 10,      // 10% discount for all
    ech_multiplier: 1.5,       // 50% ECH bonus for all (high risk/reward)
    prediction_edge: 0,        // No edge (chaos)
    early_access_hours: 0,     // No early access
    volatility: 1.5            // Prices/rewards more volatile
  },
  neutral: {
    discount_percent: 0,
    ech_multiplier: 1.0,
    prediction_edge: 0,
    early_access_hours: 0
  }
};

// Zone-specific bonus modifiers
const ZONE_MODIFIERS = {
  the_park: {
    name: 'The Park',
    specialty: 'predictions',
    blob_bonus: { prediction_edge: 0.10 },      // 10% prediction edge
    arb_bonus: { ech_multiplier: 1.3 }          // 30% ECH on predictions
  },
  the_bank: {
    name: 'The Bank',
    specialty: 'trading',
    blob_bonus: { discount_percent: 30 },       // 30% trading fee discount
    arb_bonus: { ech_multiplier: 1.25 }         // 25% ECH on trades
  },
  the_mint: {
    name: 'The Mint',
    specialty: 'minting',
    blob_bonus: { discount_percent: 25, mint_priority: true },
    arb_bonus: { ech_multiplier: 1.4, free_mints: 1 }
  },
  the_gazette: {
    name: 'The Gazette',
    specialty: 'information',
    // Cannot be captured - always neutral
    neutral_only: true,
    all_bonus: { early_access_hours: 1 }
  },
  the_void_hub: {
    name: 'Void Hub',
    specialty: 'voting',
    // Cannot be captured - always neutral
    neutral_only: true,
    all_bonus: { vote_weight: 1.1 }
  },
  the_world: {
    name: 'The World',
    specialty: 'reality',
    blob_bonus: { reality_influence: 0.2, all_zones_discount: 5 },
    arb_bonus: { reality_influence: 0.2, all_zones_ech: 1.1 }
  }
};

class TerritoryBonuses {
  constructor() {
    this.cache = new Map();
    this.cacheTime = null;
    this.CACHE_TTL = 60000; // 1 minute
  }

  /**
   * Get all territories with current control status
   */
  async getTerritories() {
    // Check cache
    if (this.cacheTime && (Date.now() - this.cacheTime) < this.CACHE_TTL) {
      return this.cache.get('territories');
    }

    const { rows } = await pool.query(`
      SELECT * FROM territories ORDER BY zone_number
    `);

    this.cache.set('territories', rows);
    this.cacheTime = Date.now();
    return rows;
  }

  /**
   * Get bonuses for a specific phone type across all territories
   */
  async getBonusesForPhone(phoneType) {
    const territories = await this.getTerritories();
    const bonuses = {};

    for (const territory of territories) {
      const zoneModifier = ZONE_MODIFIERS[territory.zone_name] || {};

      // Skip neutral-only zones
      if (zoneModifier.neutral_only) {
        bonuses[territory.zone_name] = {
          zone: territory.display_name,
          controlled_by: 'neutral',
          your_bonus: zoneModifier.all_bonus || DEFAULT_BONUSES.neutral,
          active: true
        };
        continue;
      }

      const control = territory.controlled_by;
      let yourBonus = { ...DEFAULT_BONUSES.neutral };
      let active = false;

      if (control === 'contested') {
        // Contested zones give bonuses to both
        yourBonus = { ...DEFAULT_BONUSES.contested };
        active = true;
      } else if (control === 'blob' && phoneType === 'burner') {
        // Blob controls, you're burner = bonus
        yourBonus = {
          ...DEFAULT_BONUSES.blob,
          ...(zoneModifier.blob_bonus || {})
        };
        active = true;
      } else if (control === 'arb' && phoneType === 'common') {
        // Arb controls, you're common = bonus
        yourBonus = {
          ...DEFAULT_BONUSES.arb,
          ...(zoneModifier.arb_bonus || {})
        };
        active = true;
      }

      bonuses[territory.zone_name] = {
        zone: territory.display_name,
        controlled_by: control,
        your_bonus: yourBonus,
        active,
        contested: territory.contested
      };
    }

    return bonuses;
  }

  /**
   * Get bonus for a specific zone and phone type
   */
  async getZoneBonus(zoneName, phoneType) {
    const territories = await this.getTerritories();
    const territory = territories.find(t => t.zone_name === zoneName);

    if (!territory) {
      return { error: 'Zone not found', bonus: DEFAULT_BONUSES.neutral };
    }

    const zoneModifier = ZONE_MODIFIERS[zoneName] || {};

    // Neutral-only zones
    if (zoneModifier.neutral_only) {
      return {
        zone: territory.display_name,
        controlled_by: 'neutral',
        bonus: zoneModifier.all_bonus || DEFAULT_BONUSES.neutral,
        active: true,
        reason: 'This zone is always neutral'
      };
    }

    const control = territory.controlled_by;
    let bonus = { ...DEFAULT_BONUSES.neutral };
    let active = false;
    let reason = '';

    if (control === 'contested') {
      bonus = { ...DEFAULT_BONUSES.contested };
      active = true;
      reason = 'Zone is contested - high risk/high reward for all';
    } else if (control === 'blob') {
      if (phoneType === 'burner') {
        bonus = { ...DEFAULT_BONUSES.blob, ...(zoneModifier.blob_bonus || {}) };
        active = true;
        reason = 'Blob-controlled zone - Burner bonuses active';
      } else {
        reason = 'Blob-controlled zone - No bonuses for Common users';
      }
    } else if (control === 'arb') {
      if (phoneType === 'common') {
        bonus = { ...DEFAULT_BONUSES.arb, ...(zoneModifier.arb_bonus || {}) };
        active = true;
        reason = 'Arb-controlled zone - Common bonuses active';
      } else {
        reason = 'Arb-controlled zone - No bonuses for Burner users';
      }
    } else {
      reason = 'Neutral zone - No faction bonuses';
    }

    return {
      zone: territory.display_name,
      controlled_by: control,
      bonus,
      active,
      reason,
      specialty: zoneModifier.specialty
    };
  }

  /**
   * Calculate discounted price based on zone control
   */
  async calculatePrice(basePrice, zoneName, phoneType) {
    const { bonus, active } = await this.getZoneBonus(zoneName, phoneType);

    if (!active || !bonus.discount_percent) {
      return {
        base_price: basePrice,
        discount: 0,
        final_price: basePrice,
        zone_bonus_applied: false
      };
    }

    const discount = Math.round(basePrice * (bonus.discount_percent / 100));
    const finalPrice = basePrice - discount;

    return {
      base_price: basePrice,
      discount,
      discount_percent: bonus.discount_percent,
      final_price: finalPrice,
      zone_bonus_applied: true,
      zone: zoneName
    };
  }

  /**
   * Calculate ECH reward with zone multiplier
   */
  async calculateEchReward(baseAmount, zoneName, phoneType) {
    const { bonus, active } = await this.getZoneBonus(zoneName, phoneType);

    const multiplier = active ? (bonus.ech_multiplier || 1.0) : 1.0;
    const finalAmount = Math.round(baseAmount * multiplier);

    return {
      base_amount: baseAmount,
      multiplier,
      final_amount: finalAmount,
      bonus: finalAmount - baseAmount,
      zone_bonus_applied: active && multiplier !== 1.0,
      zone: zoneName
    };
  }

  /**
   * Get territory control summary
   */
  async getControlSummary() {
    const territories = await this.getTerritories();

    const summary = {
      blob: [],
      arb: [],
      contested: [],
      neutral: []
    };

    for (const t of territories) {
      const entry = {
        zone: t.zone_name,
        name: t.display_name,
        specialty: ZONE_MODIFIERS[t.zone_name]?.specialty || 'general'
      };

      if (t.controlled_by === 'blob') summary.blob.push(entry);
      else if (t.controlled_by === 'arb') summary.arb.push(entry);
      else if (t.contested) summary.contested.push(entry);
      else summary.neutral.push(entry);
    }

    return {
      ...summary,
      counts: {
        blob: summary.blob.length,
        arb: summary.arb.length,
        contested: summary.contested.length,
        neutral: summary.neutral.length
      }
    };
  }

  /**
   * Invalidate cache (call after territory changes)
   */
  invalidateCache() {
    this.cache.clear();
    this.cacheTime = null;
  }
}

module.exports = new TerritoryBonuses();
