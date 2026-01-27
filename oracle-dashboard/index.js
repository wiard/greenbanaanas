const express = require('express');
const { Pool } = require('pg');

const app = express();
const pool = new Pool({
  user: 'greenbanaanas',
  host: 'localhost',
  database: 'greenbanaanas',
  password: 'greenbanaanas2026',
  port: 5432,
});

app.get('/', async (req, res) => {
  const { rows: blobs } = await pool.query(`
    SELECT name, chain, anchor_value, 
           state->>'evolution_stage' as stage,
           state->>'reputation' as reputation,
           state->>'stability' as stability,
           updated_at
    FROM blobs ORDER BY chain, name
  `);
  
  const { rows: events } = await pool.query(`
    SELECT * FROM oracle_events 
    ORDER BY created_at DESC LIMIT 20
  `);

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>🔮 Greenbanaanas Oracles</title>
  <meta http-equiv="refresh" content="60">
  <style>
    body { background: #0a0a0a; color: #e0e0e0; font-family: monospace; padding: 20px; }
    h1 { color: #f4d03f; }
    h2 { color: #7dcea0; margin-top: 30px; }
    table { border-collapse: collapse; width: 100%; margin: 10px 0; }
    th, td { border: 1px solid #333; padding: 8px; text-align: left; }
    th { background: #1a1a1a; color: #f4d03f; }
    tr:hover { background: #1a1a1a; }
    .bitcoin { color: #f7931a; }
    .ethereum { color: #627eea; }
    .solana { color: #14f195; }
    .nascent { color: #888; }
    .growing { color: #7dcea0; }
    .developed { color: #5dade2; }
    .mature { color: #f4d03f; }
    .ancient { color: #e74c3c; }
  </style>
</head>
<body>
  <h1>🔮 Greenbanaanas Oracle Dashboard</h1>
  <p>Auto-refresh elke 60 seconden</p>
  
  <h2>📦 Blobs</h2>
  <table>
    <tr>
      <th>Name</th>
      <th>Chain</th>
      <th>Value ($)</th>
      <th>Stage</th>
      <th>Reputation</th>
      <th>Stability</th>
      <th>Updated</th>
    </tr>
    ${blobs.map(b => `
    <tr>
      <td>${b.chain === 'bitcoin' ? '⬛' : b.chain === 'ethereum' ? '🔷' : '🔺'} ${b.name}</td>
      <td class="${b.chain}">${b.chain}</td>
      <td>$${Number(b.anchor_value).toLocaleString()}</td>
      <td class="${b.stage || 'nascent'}">${b.stage || 'nascent'}</td>
      <td>${b.reputation || '0'}</td>
      <td>${b.stability || '0'}</td>
      <td>${new Date(b.updated_at).toLocaleString()}</td>
    </tr>
    `).join('')}
  </table>
  
  <h2>📜 Recent Events</h2>
  <table>
    <tr>
      <th>Type</th>
      <th>Blobs</th>
      <th>Time</th>
    </tr>
    ${events.map(e => `
    <tr>
      <td>${e.oracle_type}</td>
      <td>${e.blobs_affected}</td>
      <td>${new Date(e.created_at).toLocaleString()}</td>
    </tr>
    `).join('')}
  </table>
  
  <p style="margin-top: 30px; color: #666;">🍌 Greenbanaanas Reality Engine</p>
</body>
</html>
  `);
});

app.listen(3099, () => {
  console.log('🔮 Oracle Dashboard running on port 3099');
});
