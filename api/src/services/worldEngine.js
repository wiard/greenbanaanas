const path = require('path');

// Import world engine (ESM modules)
let worldModule = null;

async function loadWorldEngine() {
  if (!worldModule) {
    const worldPath = path.join(__dirname, '../../../server/world/world.js');
    worldModule = await import('file://' + worldPath);
  }
  return worldModule;
}

let worldState = null;

async function initializeWorldEngine() {
  const world = await loadWorldEngine();
  
  // Initialize with Greenbanaanas zones
  worldState = {
    tick: 0,
    lastEventTick: -999999,
    budgetWindowStartSec: Math.floor(Date.now() / 1000),
    budgetUsed: 0,
    zones: {
      automotoverse: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
      void_hub: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
      burnerphone: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
      quest: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
    },
    activeEvents: [],
  };
  
  console.log('🌍 World Engine initialized with 4 zones');
  return worldState;
}

async function tickWorld(broadcast) {
  if (!worldState) {
    await initializeWorldEngine();
  }
  
  const world = await loadWorldEngine();
  const event = world.worldTick(worldState);
  
  // Broadcast world state
  broadcast({
    type: 'world_state',
    data: worldState
  });
  
  // Broadcast event if spawned
  if (event) {
    broadcast({
      type: 'world_event',
      data: event
    });
    console.log('⚡ World event spawned:', event.zoneId, event.axes);
  }
  
  return { worldState, event };
}

module.exports = {
  initializeWorldEngine,
  tickWorld,
  getWorldState: () => worldState
};
