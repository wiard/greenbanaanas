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
    SELECT *, 
           state->>'evolution_stage' as stage,
           state->>'reputation' as reputation,
           state->>'stability' as stability,
           state->>'potential' as potential,
           state->>'born_at' as born_at
    FROM blobs ORDER BY chain, name
  `);

  const btcBlobs = blobs.filter(b => b.chain === 'bitcoin');
  const ethBlobs = blobs.filter(b => b.chain === 'ethereum');
  const solBlobs = blobs.filter(b => b.chain === 'solana');

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>⬛🔷🔺 Blobs - Greenbanaanas</title>
  <meta http-equiv="refresh" content="60">
  <style>
    * { box-sizing: border-box; }
    body { 
      background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%); 
      color: #e0e0e0; 
      font-family: 'Courier New', monospace; 
      padding: 20px;
      min-height: 100vh;
    }
    h1 { color: #f4d03f; text-align: center; font-size: 2.5em; margin-bottom: 5px; }
    .subtitle { text-align: center; color: #888; margin-bottom: 30px; }
    h2 { margin-top: 40px; padding-bottom: 10px; border-bottom: 1px solid #333; }
    .bitcoin { color: #f7931a; }
    .ethereum { color: #627eea; }
    .solana { color: #14f195; }
    
    .nav { text-align: center; margin-bottom: 30px; }
    .nav a { 
      color: #f4d03f; text-decoration: none; margin: 0 15px; padding: 8px 16px;
      border: 1px solid #f4d03f40; border-radius: 20px;
    }
    .nav a:hover { background: #f4d03f20; }
    
    .blob-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px; }
    
    .blob-card {
      background: rgba(20, 20, 30, 0.9);
      border: 2px solid #333;
      border-radius: 16px;
      padding: 20px;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .blob-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .blob-card.bitcoin { border-color: #f7931a40; }
    .blob-card.ethereum { border-color: #627eea40; }
    .blob-card.solana { border-color: #14f19540; }
    
    .blob-header { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; }
    .blob-symbol { font-size: 3em; }
    .blob-title { flex: 1; }
    .blob-name { font-size: 1.4em; font-weight: bold; }
    .blob-chain { color: #888; text-transform: uppercase; font-size: 0.85em; }
    
    .blob-value { font-size: 2em; font-weight: bold; color: #7dcea0; margin: 15px 0; }
    
    .blob-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .stat { background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px; }
    .stat-label { color: #888; font-size: 0.85em; }
    .stat-value { font-weight: bold; margin-top: 3px; }
    
    .stage-badge {
      display: inline-block; padding: 4px 12px; border-radius: 12px;
      font-size: 0.85em; font-weight: bold;
    }
    .nascent { background: #88888840; color: #888; }
    .growing { background: #7dcea040; color: #7dcea0; }
    .developed { background: #5dade240; color: #5dade2; }
    .mature { background: #f4d03f40; color: #f4d03f; }
    .ancient { background: #e74c3c40; color: #e74c3c; }
    
    .ontology-box {
      background: rgba(244, 208, 63, 0.1);
      border: 1px solid #f4d03f40;
      border-radius: 12px;
      padding: 20px;
      margin: 20px 0;
    }
    .ontology-title { color: #f4d03f; font-weight: bold; margin-bottom: 10px; }
    
    .footer { text-align: center; margin-top: 40px; color: #666; }
  </style>
</head>
<body>
  <h1>⬛🔷🔺 Blobs</h1>
  <p class="subtitle">Matter with anchored value • The "what" of the world</p>
  
  <nav class="nav">
    <a href="https://reality.greenbanaanas.com">🌍 Reality</a>
    <a href="https://arbs.greenbanaanas.com">⚡ Arbs</a>
    <a href="https://oracle.greenbanaanas.com">🔮 Oracle</a>
  </nav>
  
  <div class="ontology-box">
    <div class="ontology-title">📜 What is a Blob?</div>
    <p>A Blob is an asset with <strong>measurable, real-world value</strong>. Not speculative. Anchored.</p>
    <p>⬛ Bitcoin Blob = Physical assets (land, factories) • 
       🔷 Ethereum Blob = Human capital (skills) • 
       🔺 Solana Blob = Technical capacity (compute)</p>
  </div>
  
  <h2 class="bitcoin">⬛ Bitcoin Blobs (${btcBlobs.length})</h2>
  <div class="blob-grid">
    ${btcBlobs.map(b => `
    <div class="blob-card bitcoin">
      <div class="blob-header">
        <span class="blob-symbol">⬛</span>
        <div class="blob-title">
          <div class="blob-name">${b.name}</div>
          <div class="blob-chain">Bitcoin • Physical Asset</div>
        </div>
        <span class="stage-badge ${b.stage || 'nascent'}">${b.stage || 'nascent'}</span>
      </div>
      <div class="blob-value">$${Number(b.anchor_value).toLocaleString()}</div>
      <div class="blob-stats">
        <div class="stat">
          <div class="stat-label">Reputation</div>
          <div class="stat-value">${b.reputation || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Stability</div>
          <div class="stat-value">${b.stability || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Potential</div>
          <div class="stat-value">${b.potential || 'unknown'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Updated</div>
          <div class="stat-value">${new Date(b.updated_at).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
    `).join('')}
  </div>
  
  <h2 class="ethereum">🔷 Ethereum Blobs (${ethBlobs.length})</h2>
  <div class="blob-grid">
    ${ethBlobs.map(b => `
    <div class="blob-card ethereum">
      <div class="blob-header">
        <span class="blob-symbol">🔷</span>
        <div class="blob-title">
          <div class="blob-name">${b.name}</div>
          <div class="blob-chain">Ethereum • Human Capital</div>
        </div>
        <span class="stage-badge ${b.stage || 'nascent'}">${b.stage || 'nascent'}</span>
      </div>
      <div class="blob-value">$${Number(b.anchor_value).toLocaleString()}</div>
      <div class="blob-stats">
        <div class="stat">
          <div class="stat-label">Reputation</div>
          <div class="stat-value">${b.reputation || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Stability</div>
          <div class="stat-value">${b.stability || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Potential</div>
          <div class="stat-value">${b.potential || 'unknown'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Updated</div>
          <div class="stat-value">${new Date(b.updated_at).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
    `).join('')}
  </div>
  
  <h2 class="solana">🔺 Solana Blobs (${solBlobs.length})</h2>
  <div class="blob-grid">
    ${solBlobs.map(b => `
    <div class="blob-card solana">
      <div class="blob-header">
        <span class="blob-symbol">🔺</span>
        <div class="blob-title">
          <div class="blob-name">${b.name}</div>
          <div class="blob-chain">Solana • Technical Capacity</div>
        </div>
        <span class="stage-badge ${b.stage || 'nascent'}">${b.stage || 'nascent'}</span>
      </div>
      <div class="blob-value">$${Number(b.anchor_value).toLocaleString()}</div>
      <div class="blob-stats">
        <div class="stat">
          <div class="stat-label">Reputation</div>
          <div class="stat-value">${b.reputation || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Stability</div>
          <div class="stat-value">${b.stability || '0'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Potential</div>
          <div class="stat-value">${b.potential || 'unknown'}</div>
        </div>
        <div class="stat">
          <div class="stat-label">Updated</div>
          <div class="stat-value">${new Date(b.updated_at).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
    `).join('')}
  </div>
  
  <div class="footer">
    <p>🍌 Greenbanaanas • Blobs are matter with anchored value</p>
  </div>
</body>
</html>
  `);
});

app.listen(3096, () => console.log('⬛🔷🔺 Blobs running on port 3096'));
