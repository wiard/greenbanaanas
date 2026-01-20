/**
 * drivers.js — Character archetypes met attention bias
 * 
 * Driver = semantic anchor die player heads beïnvloedt.
 * Dit is conditioning/persona laag uit transformer architectuur.
 */

export const DRIVERS = {
  purist: {
    id: "purist",
    name: "The Purist",
    description: "Classic car lover, manual everything",
    bias: { 
      heritage: 0.35, 
      performance: 0.25, 
      innovation: -0.15, 
      efficiency: 0.1 
    },
    tags: ["classic", "manual", "legend", "culture"],
    color: "#8b4513"
  },
  
  innovator: {
    id: "innovator",
    name: "The Innovator", 
    description: "Early adopter, tech-forward thinking",
    bias: { 
      innovation: 0.4, 
      efficiency: 0.25, 
      heritage: -0.2, 
      performance: 0.15 
    },
    tags: ["ai", "prototype", "future", "infra"],
    color: "#2563eb"
  },
  
  engineer: {
    id: "engineer",
    name: "The Engineer",
    description: "Efficiency-focused optimizer",
    bias: { 
      efficiency: 0.45, 
      innovation: 0.2, 
      performance: 0.1, 
      heritage: 0.05 
    },
    tags: ["range", "thermal", "optimization", "regen"],
    color: "#059669"
  },
  
  racer: {
    id: "racer",
    name: "The Racer",
    description: "Pure speed and performance",
    bias: { 
      performance: 0.5, 
      innovation: 0.15, 
      efficiency: -0.1, 
      heritage: 0.15 
    },
    tags: ["topspeed", "accel", "handling", "drag"],
    color: "#dc2626"
  }
};

/**
 * Apply driver bias to player heads
 * Returns normalized heads (sum = 1)
 */
export function applyDriver(playerHeads, driverId) {
  const driver = DRIVERS[driverId];
  if (!driver) return playerHeads;
  
  const result = {};
  
  // Apply bias
  for (const [key, val] of Object.entries(playerHeads)) {
    const bias = driver.bias[key] || 0;
    result[key] = val + bias;
  }
  
  // Clamp to 0..1
  for (const key of Object.keys(result)) {
    result[key] = Math.max(0, Math.min(1, result[key]));
  }
  
  // Normalize (sum = 1)
  const sum = Object.values(result).reduce((a, b) => a + b, 0) || 1;
  for (const key of Object.keys(result)) {
    result[key] = result[key] / sum;
  }
  
  return result;
}

/**
 * Get driver metadata
 */
export function getDriver(driverId) {
  return DRIVERS[driverId] || null;
}

/**
 * List all drivers
 */
export function listDrivers() {
  return Object.values(DRIVERS);
}
