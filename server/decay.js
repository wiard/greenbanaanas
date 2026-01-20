/**
 * decay.js — Entropy & Forgetting
 */

const DECAY_RATE = 0.98;
const TOKEN_TTL_TICKS = 500;
const MEMORY_WINDOW = 100;

export function applyAttentionDecay(attentionScores, decayFactor = DECAY_RATE) {
  return attentionScores.map(score => ({
    ...score,
    weight: score.weight * decayFactor
  }));
}

export function applyMatrixDecay(matrix, decayFactor = DECAY_RATE) {
  return matrix.map(row => 
    row.map(val => val * decayFactor)
  );
}

export function pruneTokens(wallet, currentTick) {
  return wallet.filter(token => {
    if (!token.tick) token.tick = 0;
    const age = currentTick - token.tick;
    return age < TOKEN_TTL_TICKS;
  });
}

export class AttentionMemory {
  constructor(windowSize = MEMORY_WINDOW) {
    this.windowSize = windowSize;
    this.history = [];
  }

  push(attentionSnapshot) {
    this.history.push({
      tick: attentionSnapshot.tick,
      topTarget: attentionSnapshot.top,
      timestamp: Date.now()
    });

    if (this.history.length > this.windowSize) {
      this.history.shift();
    }
  }

  getRecent(n = 10) {
    return this.history.slice(-n);
  }

  findPattern(minLength = 5) {
    if (this.history.length < minLength) return null;

    const recent = this.history.slice(-minLength);
    const targets = recent.map(h => h.topTarget);
    const unique = new Set(targets);

    if (unique.size === 1) {
      return {
        target: targets[0],
        duration: recent.length,
        stability: 1.0
      };
    }

    return null;
  }

  clear() {
    this.history = [];
  }

  get size() {
    return this.history.length;
  }

  getStats() {
    if (this.history.length === 0) return null;

    const targets = this.history.map(h => h.topTarget);
    const freq = {};
    targets.forEach(t => freq[t] = (freq[t] || 0) + 1);

    const sorted = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    return {
      windowSize: this.history.length,
      maxWindow: this.windowSize,
      topPatterns: sorted.map(([target, count]) => ({
        target,
        count,
        percentage: (count / this.history.length * 100).toFixed(1)
      }))
    };
  }
}

export function calculateEntropy(attentionScores) {
  const weights = attentionScores.map(a => a.weight);
  const sum = weights.reduce((a, b) => a + b, 0);
  
  if (sum === 0) return 0;

  let entropy = 0;
  for (const w of weights) {
    if (w > 0) {
      const p = w / sum;
      entropy -= p * Math.log2(p);
    }
  }

  return entropy;
}

export const CONSTANTS = {
  DECAY_RATE,
  TOKEN_TTL_TICKS,
  MEMORY_WINDOW
};
