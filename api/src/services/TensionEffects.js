/**
 * TENSION EFFECTS SERVICE
 * Calculates gameplay effects based on current world tension level
 *
 * Tension Scale:
 * 0-25%   = Blob Golden Age (Burner advantage)
 * 25-50%  = Blob Advantage
 * 50%     = Perfect Balance
 * 50-75%  = Arb Rising
 * 75-100% = Arb Revolution (Common advantage)
 */

const pool = require('../db/connection');

// Era definitions with thresholds
const ERAS = {
  BLOB_GOLDEN_AGE: { min: 0, max: 25, name: 'Blob Golden Age', code: 'blob_golden' },
  BLOB_ADVANTAGE: { min: 25, max: 50, name: 'Blob Advantage', code: 'blob_advantage' },
  BALANCE: { min: 50, max: 50, name: 'The Balance', code: 'balance' },
  ARB_RISING: { min: 50, max: 75, name: 'Arb Rising', code: 'arb_rising' },
  ARB_REVOLUTION: { min: 75, max: 100, name: 'Arb Revolution', code: 'arb_revolution' }
};

// Effect multipliers by era and phone type
const EFFECT_MATRIX = {
  blob_golden: {
    burner: {
      ech_multiplier: 1.5,
      scenario_difficulty: 0.7,  // Easier (lower = easier)
      prediction_accuracy_bonus: 0.15,
      event_spawn_rate: 0.8,
      mint_discount: 0.2,
      description: 'The shadows rule. Information flows freely to the chosen.'
    },
    common: {
      ech_multiplier: 0.7,
      scenario_difficulty: 1.3,  // Harder
      prediction_accuracy_bonus: -0.1,
      event_spawn_rate: 1.2,
      mint_discount: 0,
      description: 'Dark times for the common folk. Patience is your only weapon.'
    }
  },
  blob_advantage: {
    burner: {
      ech_multiplier: 1.25,
      scenario_difficulty: 0.85,
      prediction_accuracy_bonus: 0.1,
      event_spawn_rate: 0.9,
      mint_discount: 0.1,
      description: 'The Blobs hold the edge. Stay vigilant.'
    },
    common: {
      ech_multiplier: 0.85,
      scenario_difficulty: 1.15,
      prediction_accuracy_bonus: -0.05,
      event_spawn_rate: 1.1,
      mint_discount: 0,
      description: 'The tide begins to turn. Keep fighting.'
    }
  },
  balance: {
    burner: {
      ech_multiplier: 1.0,
      scenario_difficulty: 1.0,
      prediction_accuracy_bonus: 0,
      event_spawn_rate: 1.0,
      mint_discount: 0,
      description: 'Perfect equilibrium. Every action matters.'
    },
    common: {
      ech_multiplier: 1.0,
      scenario_difficulty: 1.0,
      prediction_accuracy_bonus: 0,
      event_spawn_rate: 1.0,
      mint_discount: 0,
      description: 'Perfect equilibrium. Every action matters.'
    }
  },
  arb_rising: {
    burner: {
      ech_multiplier: 0.85,
      scenario_difficulty: 1.15,
      prediction_accuracy_bonus: -0.05,
      event_spawn_rate: 1.1,
      mint_discount: 0,
      description: 'The people organize. Your intel advantage shrinks.'
    },
    common: {
      ech_multiplier: 1.25,
      scenario_difficulty: 0.85,
      prediction_accuracy_bonus: 0.1,
      event_spawn_rate: 0.9,
      mint_discount: 0.1,
      description: 'Unity grows stronger. The line holds.'
    }
  },
  arb_revolution: {
    burner: {
      ech_multiplier: 0.7,
      scenario_difficulty: 1.3,
      prediction_accuracy_bonus: -0.1,
      event_spawn_rate: 1.2,
      mint_discount: 0,
      description: 'Chaos reigns. The old order crumbles around you.'
    },
    common: {
      ech_multiplier: 1.5,
      scenario_difficulty: 0.7,
      prediction_accuracy_bonus: 0.15,
      event_spawn_rate: 0.8,
      mint_discount: 0.2,
      description: 'The revolution is here! Seize the moment!'
    }
  }
};

// Gazette tone by era
const GAZETTE_TONES = {
  blob_golden: {
    tone: 'blob_propaganda',
    headlines_style: 'triumphant_blob',
    censorship_level: 'high_arb_content'
  },
  blob_advantage: {
    tone: 'blob_leaning',
    headlines_style: 'slightly_blob_favored',
    censorship_level: 'moderate'
  },
  balance: {
    tone: 'neutral',
    headlines_style: 'balanced',
    censorship_level: 'none'
  },
  arb_rising: {
    tone: 'arb_leaning',
    headlines_style: 'slightly_arb_favored',
    censorship_level: 'moderate'
  },
  arb_revolution: {
    tone: 'arb_propaganda',
    headlines_style: 'revolutionary',
    censorship_level: 'high_blob_content'
  }
};

class TensionEffects {
  constructor() {
    this.cachedTension = null;
    this.cacheTime = null;
    this.CACHE_TTL = 30000; // 30 seconds
  }

  /**
   * Get current tension level from database
   */
  async getTensionLevel() {
    // Return cached value if fresh
    if (this.cachedTension !== null && this.cacheTime && (Date.now() - this.cacheTime) < this.CACHE_TTL) {
      return this.cachedTension;
    }

    try {
      const { rows } = await pool.query('SELECT tension_level FROM world_state WHERE id = 1');
      this.cachedTension = rows[0]?.tension_level ?? 50;
      this.cacheTime = Date.now();
      return this.cachedTension;
    } catch (err) {
      console.error('Error fetching tension:', err);
      return 50; // Default to balance on error
    }
  }

  /**
   * Determine current era based on tension level
   */
  getEra(tension) {
    if (tension <= 25) return ERAS.BLOB_GOLDEN_AGE;
    if (tension < 50) return ERAS.BLOB_ADVANTAGE;
    if (tension === 50) return ERAS.BALANCE;
    if (tension <= 75) return ERAS.ARB_RISING;
    return ERAS.ARB_REVOLUTION;
  }

  /**
   * Get all effects for a specific phone type
   */
  async getEffectsForPhone(phoneType) {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);
    const effects = EFFECT_MATRIX[era.code][phoneType] || EFFECT_MATRIX.balance[phoneType];

    return {
      tension_level: tension,
      era: era.name,
      era_code: era.code,
      phone_type: phoneType,
      effects: {
        ...effects,
        // Calculate actual values
        ech_bonus_percent: Math.round((effects.ech_multiplier - 1) * 100),
        difficulty_label: this.getDifficultyLabel(effects.scenario_difficulty)
      },
      gazette: GAZETTE_TONES[era.code]
    };
  }

  /**
   * Calculate ECH reward with tension modifier
   */
  async calculateEchReward(baseAmount, phoneType) {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);
    const effects = EFFECT_MATRIX[era.code][phoneType] || EFFECT_MATRIX.balance[phoneType];

    const modifiedAmount = Math.round(baseAmount * effects.ech_multiplier);

    return {
      base_amount: baseAmount,
      multiplier: effects.ech_multiplier,
      final_amount: modifiedAmount,
      bonus: modifiedAmount - baseAmount,
      era: era.name,
      tension: tension
    };
  }

  /**
   * Get scenario difficulty modifier
   */
  async getScenarioDifficulty(phoneType) {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);
    const effects = EFFECT_MATRIX[era.code][phoneType] || EFFECT_MATRIX.balance[phoneType];

    return {
      modifier: effects.scenario_difficulty,
      label: this.getDifficultyLabel(effects.scenario_difficulty),
      era: era.name
    };
  }

  /**
   * Get prediction accuracy bonus
   */
  async getPredictionBonus(phoneType) {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);
    const effects = EFFECT_MATRIX[era.code][phoneType] || EFFECT_MATRIX.balance[phoneType];

    return {
      bonus: effects.prediction_accuracy_bonus,
      percent: Math.round(effects.prediction_accuracy_bonus * 100),
      era: era.name
    };
  }

  /**
   * Get mint discount for phone type
   */
  async getMintDiscount(phoneType) {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);
    const effects = EFFECT_MATRIX[era.code][phoneType] || EFFECT_MATRIX.balance[phoneType];

    return {
      discount: effects.mint_discount,
      percent: Math.round(effects.mint_discount * 100),
      era: era.name
    };
  }

  /**
   * Get full tension status with visual representation
   */
  async getTensionStatus() {
    const tension = await this.getTensionLevel();
    const era = this.getEra(tension);

    // Generate visual bar
    const barLength = 20;
    const filled = Math.round((tension / 100) * barLength);
    const bar = '█'.repeat(filled) + '░'.repeat(barLength - filled);

    // Determine dominant faction
    let dominant = 'balanced';
    if (tension < 40) dominant = 'blob';
    else if (tension > 60) dominant = 'arb';

    return {
      level: tension,
      era: era.name,
      era_code: era.code,
      dominant_faction: dominant,
      visual: {
        bar: `BLOB [${bar}] ARB`,
        percentage: `${tension}%`,
        indicator: tension < 50 ? '◄' : tension > 50 ? '►' : '●'
      },
      thresholds: {
        blob_golden_age: tension <= 25,
        blob_advantage: tension > 25 && tension < 50,
        balance: tension === 50,
        arb_rising: tension > 50 && tension <= 75,
        arb_revolution: tension > 75
      },
      effects_summary: {
        burner: EFFECT_MATRIX[era.code].burner.description,
        common: EFFECT_MATRIX[era.code].common.description
      }
    };
  }

  /**
   * Check if a threshold was crossed and trigger events
   */
  async checkThresholdCrossing(oldTension, newTension) {
    const thresholds = [25, 50, 75];
    const crossings = [];

    for (const threshold of thresholds) {
      // Crossed upward
      if (oldTension < threshold && newTension >= threshold) {
        crossings.push({ threshold, direction: 'up', newEra: this.getEra(newTension).name });
      }
      // Crossed downward
      if (oldTension >= threshold && newTension < threshold) {
        crossings.push({ threshold, direction: 'down', newEra: this.getEra(newTension).name });
      }
    }

    return crossings;
  }

  /**
   * Get difficulty label from modifier
   */
  getDifficultyLabel(modifier) {
    if (modifier <= 0.7) return 'Easy';
    if (modifier <= 0.85) return 'Moderate';
    if (modifier <= 1.0) return 'Normal';
    if (modifier <= 1.15) return 'Challenging';
    if (modifier <= 1.3) return 'Hard';
    return 'Extreme';
  }

  /**
   * Invalidate cache (call after tension changes)
   */
  invalidateCache() {
    this.cachedTension = null;
    this.cacheTime = null;
  }
}

// Export singleton instance
module.exports = new TensionEffects();
