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
    SELECT id, name, chain, anchor_value, 
           state->>'evolution_stage' as stage,
           state->>'reputation' as reputation,
           state->>'stability' as stability,
           state->>'potential' as potential,
           updated_at
    FROM blobs ORDER BY chain, name
  `);
  
  const { rows: events } = await pool.query(`
    SELECT * FROM oracle_events 
    WHERE oracle_type = 'reality_engine'
    ORDER BY created_at DESC LIMIT 30
  `);

  const btcBlobs = blobs.filter(b => b.chain === 'bitcoin');
  const ethBlobs = blobs.filter(b => b.chain === 'ethereum');
  const solBlobs = blobs.filter(b => b.chain === 'solana');

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>🌍 Reality - Greenbanaanas</title>
  <meta http-equiv="refresh" content="60">
  <style>
    * { box-sizing: border-box; }
    body { 
      background: linear-gradient(135deg, #0a0a0a 0%, #1a0a20 50%, #0a1a20 100%); 
      color: #e0e0e0; 
      font-family: 'Courier New', monospace; 
      padding: 20px;
      min-height: 100vh;
    }
    h1 { color: #f4d03f; text-align: center; font-size: 2.5em; margin-bottom: 5px; }
    .subtitle { text-align: center; color: #888; margin-bottom: 30px; }
    h2 { color: #7dcea0; border-bottom: 1px solid #333; padding-bottom: 10px; margin-top: 40px; }
    
    .nav { text-align: center; margin-bottom: 30px; }
    .nav a { 
      color: #f4d03f; text-decoration: none; margin: 0 15px; padding: 8px 16px;
      border: 1px solid #f4d03f40; border-radius: 20px;
      transition: all 0.3s;
    }
    .nav a:hover { background: #f4d03f20; }
    
    .world-view {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin: 30px 0;
    }
    
    .section {
      background: rgba(20, 20, 30, 0.8);
      border: 1px solid #333;
      border-radius: 12px;
      padding: 20px;
    }
    
    .section h3 { color: #f4d03f; margin-top: 0; }
    
    .blob-mini {
      display: flex; align-items: center; gap: 10px;
      padding: 10px; margin: 5px 0;
      background: rgba(0,0,0,0.3); border-radius: 8px;
    }
    .blob-symbol { font-size: 1.5em; }
    .blob-info { flex: 1; }
    .blob-name { font-weight: bold; }
    .blob-value { color: #7dcea0; }
    .blob-stage { color: #888; font-size: 0.85em; }
    
    .arb-item {
      padding: 8px 12px; margin: 5px 0;
      background: rgba(0,0,0,0.3); border-radius: 8px;
      border-left: 3px solid #627eea;
    }
    .arb-name { color: #f4d03f; font-weight: bold; }
    .arb-type { color: #888; font-size: 0.85em; }
    
    .interaction {
      background: linear-gradient(90deg, #627eea20, #14f19520);
      padding: 15px; margin: 10px 0; border-radius: 8px;
      border: 1px solid #333;
    }
    .interaction-title { color: #f4d03f; font-weight: bold; }
    .interaction-detail { color: #aaa; margin-top: 5px; }
    
    .live-dot {
      display: inline-block; width: 10px; height: 10px;
      background: #14f195; border-radius: 50%; margin-right: 8px;
      animation: pulse 2s infinite;
    }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    
    .footer { text-align: center; margin-top: 40px; color: #666; }
    .formula { 
      text-align: center; font-size: 1.5em; color: #f4d03f; 
      margin: 30px 0; padding: 20px;
      background: rgba(244, 208, 63, 0.1);
      border-radius: 12px;
    }
  </style>
</head>
<body>
  <h1>🌍 Reality</h1>
  <p class="subtitle"><span class="live-dot"></span>The living world • Blobs + Arbs in motion</p>
  
  <nav class="nav">
    <a href="https://blobs.greenbanaanas.com">⬛🔷🔺 Blobs</a>
    <a href="https://arbs.greenbanaanas.com">⚡ Arbs</a>
    <a href="https://oracle.greenbanaanas.com">🔮 Oracle</a>
    <a href="https://blockrunner.greenbanaanas.com">⛓️ Chains</a>
  </nav>
  
  <div class="formula">
    BLOBS (matter) + ARBS (laws) + TIME = EMERGENT REALITY
  </div>
  
  <div class="world-view">
    <div class="section">
      <h3>⬛🔷🔺 Active Blobs (${blobs.length})</h3>
      ${blobs.map(b => `
        <div class="blob-mini">
          <span class="blob-symbol">${b.chain === 'bitcoin' ? '⬛' : b.chain === 'ethereum' ? '🔷' : '🔺'}</span>
          <div class="blob-info">
            <div class="blob-name">${b.name}</div>
            <div class="blob-value">$${Number(b.anchor_value).toLocaleString()}</div>
          </div>
          <div class="blob-stage">${b.stage || 'nascent'}</div>
        </div>
      `).join('')}
    </div>
    
    <div class="section">
      <h3>⚡ Active Arbs</h3>
      <div class="arb-item" style="border-color: #14f195;">
        <div class="arb-name">Equilibrium</div>
        <div class="arb-type">Economic • Stability maintained</div>
      </div>
      <div class="arb-item" style="border-color: #f4d03f;">
        <div class="arb-name">Birth</div>
        <div class="arb-type">Lifecycle • New entities initialized</div>
      </div>
      <div class="arb-item" style="border-color: #627eea;">
        <div class="arb-name">Scarcity</div>
        <div class="arb-type">Economic • Limited supply creates value</div>
      </div>
      <div class="arb-item" style="border-color: #e74c3c;">
        <div class="arb-name">Trust</div>
        <div class="arb-type">Moral • Reputation building</div>
      </div>
    </div>
  </div>
  
  <h2>🔄 Recent Interactions</h2>
  ${events.slice(0, 10).map(e => {
    const data = e.data || {};
    return `
    <div class="interaction">
      <div class="interaction-title">
        ${data.arbs?.[0]?.arb_name || 'Reality Engine'} → ${data.blob_id ? 'Blob #' + data.blob_id : 'System'}
      </div>
      <div class="interaction-detail">
        ${new Date(e.created_at).toLocaleString()} • 
        Effects: ${data.arbs?.[0]?.effects?.join(', ') || 'state update'}
      </div>
    </div>
    `;
  }).join('')}
  
  <div class="footer">
    <p>🍌 Greenbanaanas Reality Engine</p>
    <p><em>"What begins in shadow seeks the commons."</em></p>
  </div>
</body>
</html>
  `);
});

app.listen(3095, () => console.log('🌍 Reality running on port 3095'));
