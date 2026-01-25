// server.js - Updated to use primitive architecture
import http from 'http';
import { WebSocketServer } from 'ws';
import { makeWorldState, worldTick } from './world/world.js';
import { getEnvironmentalEntities } from './primitives/environment.js';
import { computeAttentionMatrix } from './primitives/attention.js';
import { applyThemeToEntities, applyThemeToAgent } from './themes/automotoverse.js';

const PORT = 3777;
const MIN_POS = 0;
const MAX_POS = 1000;

function clamp(x, min, max) {
  return Math.max(min, Math.min(max, x));
}

// Universal agents
let agents = {
  primary: { 
    position: 100, 
    velocity: 1.2, 
    attributes: ["energy_based", "regeneration", "resource_efficiency"]
  },
  secondary: { 
    position: 700, 
    velocity: -0.8, 
    attributes: ["traditional", "speed", "legendary"]
  }
};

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
  
  agents.primary.position = clamp(agents.primary.position + agents.primary.velocity, MIN_POS, MAX_POS);
  agents.secondary.position = clamp(agents.secondary.position + agents.secondary.velocity, MIN_POS, MAX_POS);
  
  if (agents.primary.position === MIN_POS || agents.primary.position === MAX_POS) agents.primary.velocity *= -1;
  if (agents.secondary.position === MIN_POS || agents.secondary.position === MAX_POS) agents.secondary.velocity *= -1;
  
  worldTick(worldState);
}

// HTTP server
const httpServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Greenbanaanas World Engine (Refactored with Primitives)\n');
});

// WebSocket server
const wss = new WebSocketServer({ server: httpServer });

wss.on('connection', (ws) => {
  console.log('Client connected (primitive architecture)');
  
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      
      if (msg.type === 'setPerspectives') {
        defaultPerspectives = { ...defaultPerspectives, ...msg.perspectives };
        ws.send(JSON.stringify({ type: 'perspectivesUpdated', perspectives: defaultPerspectives }));
      }
      
    } catch (err) {
      console.error('Message error:', err);
    }
  });
  
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

// Simulation loop
setInterval(() => {
  simulationStep();
  
  const effectivePerspectives = defaultPerspectives;
  
  // Get primitives
  const primitiveEntities = getEnvironmentalEntities(tick, agents);
  const attention = computeAttentionMatrix(agents, effectivePerspectives, primitiveEntities);
  
  // Apply theme for clients
  const themedEntities = applyThemeToEntities(primitiveEntities);
  const cars = {
    carA: applyThemeToAgent(agents.primary),
    carB: applyThemeToAgent(agents.secondary)
  };
  
  const state = {
    tick,
    worldState,
    cars,
    entities: themedEntities,
    attention: {
      headKeys: attention.perspectiveKeys,
      entityIds: attention.entityIds,
      matrix: attention.matrix,
      global: attention.globalAttention
    }
  };
  
  // Broadcast to all clients
  wss.clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(JSON.stringify({ type: 'state', data: state }));
    }
  });
  
}, 100);

httpServer.listen(PORT, () => {
  console.log(`🚀 Greenbanaanas World Engine (Refactored)`);
  console.log(`📡 WebSocket server on port ${PORT}`);
  console.log(`🌱 Architecture: Primitives → Theme → UI`);
});
