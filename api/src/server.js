const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();

const phonesRouter = require('./routes/phones');
const scenariosRouter = require('./routes/scenarios');
const nftsRouter = require('./routes/nfts');
const aiScenariosRouter = require('./routes/ai-scenarios');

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
