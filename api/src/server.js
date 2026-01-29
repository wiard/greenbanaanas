const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();

const phonesRouter = require('./routes/phones');
const scenariosRouter = require('./routes/scenarios');
const nftsRouter = require('./routes/nfts');
const aiScenariosRouter = require('./routes/ai-scenarios');
const unifyRouter = require('./routes/unify');

const app = express();
const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const clients = new Set();

wss.on('connection', (ws) => {
  console.log('📡 WebSocket client connected');
  clients.add(ws);
  
  ws.on('close', () => {
    console.log('📡 WebSocket client disconnected');
    clients.delete(ws);
  });
  
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

app.locals.broadcast = (data) => {
  const message = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

app.use(cors());
app.use(express.json());

app.use('/api/phones', phonesRouter);
app.use('/api/scenarios', scenariosRouter);
app.use('/api/nfts', nftsRouter);
app.use('/api/ai-scenarios', aiScenariosRouter);
app.use('/api', unifyRouter);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date(),
    websocketClients: clients.size
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Greenbanaanas API listening on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🤖 AI Scenario Generator enabled`);
});

// World Engine Integration
const worldEngine = require('./services/worldEngine');

// Initialize and start world tick loop
worldEngine.initializeWorldEngine().then(() => {
  console.log('🌍 World Engine started');
  
  // Tick every 10 seconds
  setInterval(async () => {
    try {
      await worldEngine.tickWorld(app.locals.broadcast);
    } catch (error) {
      console.error('World tick error:', error);
    }
  }, 10000);
  
  console.log('⏰ World tick loop active (10s interval)');
});

// World state endpoint
app.get('/api/world/state', (req, res) => {
  const state = worldEngine.getWorldState();
  res.json(state || { error: 'Not initialized' });
});

// Blockchain trigger endpoints

// ═══════════════════════════════════
// GAMEPLAY SYSTEM
// ═══════════════════════════════════
const GameEngine = require('./services/GameEngine');
const pool = require("./db/connection");
const gameEngine = new GameEngine({ db: pool, wsServer: wss });
gameEngine.start();
app.use((req, res, next) => { req.gameEngine = gameEngine; next(); });
const gameplayRoutes = require('./routes/gameplay');
app.use('/api/gameplay', gameplayRoutes);
app.use('/api/mint', require('./routes/mint'));
console.log('✅ Gameplay system initialized');

app.use('/api/trigger', require('./routes/trigger'));

// Blockchain trigger endpoints
app.use('/api/trigger', require('./routes/trigger'));

// Gazette & Park routes
const gazetteRoutes = require('./routes/gazette');
const parkRoutes = require('./routes/park');
const arbsRoutes = require('./routes/arbs');
const economyRoutes = require('./routes/economy');
const bankRoutes = require('./routes/bank');
const mintRoutes = require('./routes/mint');
app.use('/api/gazette', gazetteRoutes);
app.use('/api/park', parkRoutes);
app.use('/api/arbs', arbsRoutes);
app.use('/api/economy', economyRoutes);
app.use('/api/bank', bankRoutes);
app.use('/api/mint', mintRoutes);

// Serve uploaded images
app.use('/uploads', require('express').static('/home/greenbanaanas/greenbanaanas/uploads'));

// Additional routes
const authRoutes = require('./routes/auth');
const realityRoutes = require('./routes/reality-engine');
const phoneRoutes = require('./routes/phones');
const gazettePhoneRoutes = require('./routes/phone'); // Gazette phone subscription system
const echRoutes = require('./routes/ech'); // $ECH internal points system
const phoneActivityRoutes = require('./routes/phone-activity'); // Phone activity feed for World Engine

app.use('/api/auth', authRoutes);
app.use('/api/reality', realityRoutes);
app.use('/api/phone', phoneRoutes);
app.use('/api/gazette-phone', gazettePhoneRoutes); // Burner/Common phone subscriptions
app.use('/api/ech', echRoutes); // $ECH points: balance, earn, spend, history
app.use('/api/phone-activity', phoneActivityRoutes); // Phone activity feed

// ═══════════════════════════════════
// CONFLICT SYSTEM - Burner vs Common
// ═══════════════════════════════════
const conflictRoutes = require('./routes/conflict');
const worldRoutes = require('./routes/world');
const leaderboardRoutes = require('./routes/leaderboard');
const phoneConflictRoutes = require('./routes/phone-conflict');
app.use('/api/conflict', conflictRoutes);
app.use('/api/world', worldRoutes); // Note: /api/world/state also exists above via worldEngine
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/phone-conflict', phoneConflictRoutes); // Phone app integration
console.log('⚔️ Conflict System initialized (Blobs vs Arbs)');
