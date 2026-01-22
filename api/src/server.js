const express = require('express');
const cors = require('cors');
require('dotenv').config();

const phonesRouter = require('./routes/phones');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/phones', phonesRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Greenbanaanas API listening on port ${PORT}`);
});
