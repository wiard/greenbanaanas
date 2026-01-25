// world_engine.js - Refactored with universal primitives
import { makeWorldState, worldTick } from './world/world.js';
import { getEnvironmentalEntities } from './primitives/environment.js';
import { computeAttentionMatrix } from './primitives/attention.js';
import { applyThemeToEntities, applyThemeToAgent, AUTOMOTOVERSE_THEME } from './themes/automotoverse.js';

const MIN_POS = 0;
const MAX_POS = 1000;

function clamp(x, min, max) {
  return Math.max(min, Math.min(max, x));
}

// Universal agents (not cars!)
let agents = {
  primary: { 
    position: 100, 
    velocity: 1.2, 
    attributes: ["energy_based", "regeneration", "resource_efficiency"],
    type: "autonomous_entity"
  },
  secondary: { 
    position: 700, 
    velocity: -0.8, 
    attributes: ["traditional", "speed", "legendary"],
    type: "autonomous_entity"
  }
};

// Default perspectives (can be overridden)
let defaultPerspectives = {
  performance: 0.25,
  efficiency: 0.25,
  innovation: 0.25,
  heritage: 0.25
};

let worldState = makeWorldState();
let tick = 0;

function simulationStep() {
  tick += 1;
  
  // Update agent positions (universal physics)
  agents.primary.position = clamp(
    agents.primary.position + agents.primary.velocity, 
    MIN_POS, 
    MAX_POS
  );
  agents.secondary.position = clamp(
    agents.secondary.position + agents.secondary.velocity, 
    MIN_POS, 
    MAX_POS
  );
  
  // Bounce at boundaries
  if (agents.primary.position === MIN_POS || agents.primary.position === MAX_POS) {
    agents.primary.velocity *= -1;
  }
  if (agents.secondary.position === MIN_POS || agents.secondary.position === MAX_POS) {
    agents.secondary.velocity *= -1;
  }
  
  // World state progression
  worldTick(worldState);
}

// Universal API (theme-agnostic)
export function getUniversalState() {
  return {
    tick,
    agents,
    worldState,
    entities: getEnvironmentalEntities(tick, agents)
  };
}

// Themed API (for automotoverse)
export function getThemedState(perspectives = null) {
  const effectivePerspectives = perspectives || defaultPerspectives;
  
  // Get primitive state
  const primitiveEntities = getEnvironmentalEntities(tick, agents);
  const attention = computeAttentionMatrix(agents, effectivePerspectives, primitiveEntities);
  
  // Apply automotoverse theme
  const themedEntities = applyThemeToEntities(primitiveEntities);
  const cars = {
    carA: applyThemeToAgent(agents.primary),
    carB: applyThemeToAgent(agents.secondary)
  };
  
  return {
    tick,
    worldState,
    cars, // Themed as "cars" for automotoverse
    entities: themedEntities,
    attention: {
      headKeys: attention.perspectiveKeys.map(k => AUTOMOTOVERSE_THEME.perspectives[k]),
      entityIds: attention.entityIds,
      matrix: attention.matrix,
      global: attention.globalAttention
    }
  };
}

export function updatePerspectives(newPerspectives) {
  defaultPerspectives = { ...defaultPerspectives, ...newPerspectives };
}

export function step() {
  simulationStep();
}

// For backwards compatibility
export { tick, agents as state };
