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

const ARBS = {
  economic: [
    { name: 'Scarcity', desc: 'Limited supply creates value', effects: ['increase_value', 'competition'] },
    { name: 'Supply & Demand', desc: 'Price discovery mechanism', effects: ['price_adjustment'] },
    { name: 'Arbitrage', desc: 'Value flows to efficiency', effects: ['balance_markets'] },
    { name: 'Accumulation', desc: 'Wealth concentrates', effects: ['compound_growth'] },
    { name: 'Equilibrium', desc: 'Markets stabilize', effects: ['maintain_status'] },
    { name: 'Prosperity', desc: 'Growth enables expansion', effects: ['increase_reputation', 'enable_expansion'] },
    { name: 'Pressure', desc: 'Decline forces decisions', effects: ['stress_test', 'reduce_options'] },
    { name: 'Crisis', desc: 'Crash enables transformation', effects: ['force_decisions', 'enable_vultures'] },
  ],
  philosophical: [
    { name: 'Ownership', desc: 'What does it mean to "have"?', effects: ['define_rights'] },
    { name: 'Value', desc: 'What makes something worth something?', effects: ['anchor_meaning'] },
    { name: 'Freedom', desc: 'Individual vs collective', effects: ['enable_choice'] },
    { name: 'Shadow vs Light', desc: 'Hidden vs transparent action', effects: ['dual_paths'] },
  ],
  moral: [
    { name: 'Justice', desc: 'Fair distribution', effects: ['balance_outcomes'] },
    { name: 'Trust', desc: 'Reputation and reliability', effects: ['build_reputation'] },
    { name: 'Betrayal', desc: 'Breaking agreements', effects: ['destroy_trust', 'enable_revenge'] },
    { name: 'Sacrifice', desc: 'Giving for others', effects: ['transfer_value', 'increase_karma'] },
    { name: 'Redemption', desc: 'Recovery from failure', effects: ['reset_reputation', 'second_chance'] },
  ],
  lifecycle: [
    { name: 'Birth', desc: 'New entities emerge', effects: ['initialize', 'set_potential'] },
    { name: 'Growth', desc: 'Entities develop', effects: ['increase_capacity'] },
    { name: 'Maturity', desc: 'Peak expression', effects: ['maximize_influence'] },
    { name: 'Decay', desc: 'Capacity diminishes', effects: ['reduce_capacity'] },
    { name: 'Death', desc: 'Entities dissolve', effects: ['release_energy'] },
    { name: 'Rebirth', desc: 'Energy transforms', effects: ['transfer_essence'] },
    { name: 'Mutation', desc: 'Unexpected change', effects: ['random_evolution'] },
  ]
};

app.get('/', async (req, res) => {
  const { rows: events } = await pool.query(`
    SELECT * FROM oracle_events 
    WHERE oracle_type = 'reality_engine'
    ORDER BY created_at DESC LIMIT 50
  `);

  // Count triggered arbs
  const arbCounts = {};
  events.forEach(e => {
    const arbs = e.data?.arbs || [];
    arbs.forEach(a => {
      arbCounts[a.arb_name] = (arbCounts[a.arb_name] || 0) + 1;
    });
  });

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>⚡ Arbs - Greenbanaanas</title>
  <meta http-equiv="refresh" content="60">
  <style>
    * { box-sizing: border-box; }
    body { 
      background: linear-gradient(135deg, #0a0a0a 0%, #200a1a 50%, #1a0a20 100%); 
      color: #e0e0e0; 
      font-family: 'Courier New', monospace; 
      padding: 20px;
      min-height: 100vh;
    }
    h1 { color: #f4d03f; text-align: center; font-size: 2.5em; margin-bottom: 5px; }
    .subtitle { text-align: center; color: #888; margin-bottom: 30px; }
    h2 { margin-top: 40px; padding-bottom: 10px; border-bottom: 1px solid #333; }
    .economic { color: #14f195; }
    .philosophical { color: #627eea; }
    .moral { color: #e74c3c; }
    .lifecycle { color: #f4d03f; }
    
    .nav { text-align: center; margin-bottom: 30px; }
    .nav a { 
      color: #f4d03f; text-decoration: none; margin: 0 15px; padding: 8px 16px;
      border: 1px solid #f4d03f40; border-radius: 20px;
    }
    .nav a:hover { background: #f4d03f20; }
    
    .ontology-box {
      background: rgba(244, 208, 63, 0.1);
      border: 1px solid #f4d03f40;
      border-radius: 12px;
      padding: 20px;
      margin: 20px 0;
    }
    .ontology-title { color: #f4d03f; font-weight: bold; margin-bottom: 10px; }
    
    .arb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 15px; }
    
    .arb-card {
      background: rgba(20, 20, 30, 0.9);
      border: 2px solid #333;
      border-radius: 12px;
      padding: 15px;
      transition: transform 0.2s;
    }
    .arb-card:hover { transform: translateY(-3px); }
    .arb-card.economic { border-color: #14f19540; }
    .arb-card.philosophical { border-color: #627eea40; }
    .arb-card.moral { border-color: #e74c3c40; }
    .arb-card.lifecycle { border-color: #f4d03f40; }
    
    .arb-header { display: flex; justify-content: space-between; align-items: center; }
    .arb-name { font-size: 1.2em; font-weight: bold; }
    .arb-count { 
      background: rgba(255,255,255,0.1); 
      padding: 3px 10px; border-radius: 10px; 
      font-size: 0.85em;
    }
    .arb-desc { color: #aaa; margin: 10px 0; font-size: 0.95em; }
    .arb-effects { 
      display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px;
    }
    .effect-tag {
      background: rgba(0,0,0,0.4);
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 0.8em;
      color: #888;
    }
    
    .complexity-bar {
      margin: 30px 0;
      padding: 20px;
      background: rgba(20, 20, 30, 0.8);
      border-radius: 12px;
    }
    .complexity-title { color: #f4d03f; margin-bottom: 15px; }
    .complexity-scale {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-top: 2px solid #333;
      position: relative;
    }
    .complexity-scale::after {
      content: '→';
      position: absolute;
      right: -20px;
      top: 8px;
      color: #666;
    }
    .complexity-item { text-align: center; }
    .complexity-label { font-size: 0.85em; color: #888; }
    .complexity-action { font-weight: bold; margin-top: 5px; }
    
    .recent-triggers {
      background: rgba(20, 20, 30, 0.8);
      border-radius: 12px;
      padding: 20px;
      margin-top: 30px;
    }
    .trigger-item {
      padding: 10px;
      margin: 5px 0;
      background: rgba(0,0,0,0.3);
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
    }
    .trigger-name { color: #f4d03f; }
    .trigger-time { color: #666; font-size: 0.85em; }
    
    .footer { text-align: center; margin-top: 40px; color: #666; }
  </style>
</head>
<body>
  <h1>⚡ Arbs</h1>
  <p class="subtitle">Laws that act upon Blobs • The "how" of the world</p>
  
  <nav class="nav">
    <a href="https://reality.greenbanaanas.com">🌍 Reality</a>
    <a href="https://blobs.greenbanaanas.com">⬛🔷🔺 Blobs</a>
    <a href="https://oracle.greenbanaanas.com">🔮 Oracle</a>
  </nav>
  
  <div class="ontology-box">
    <div class="ontology-title">📜 What is an Arb?</div>
    <p>An Arb is a <strong>force that acts upon Blobs</strong>. Arbs are the invisible laws that make the world move.</p>
    <p>They range from simple (Buy) to complex (Manipulate). They can be economic, philosophical, moral, or lifecycle.</p>
  </div>
  
  <div class="complexity-bar">
    <div class="complexity-title">📊 Complexity Spectrum</div>
    <div class="complexity-scale">
      <div class="complexity-item">
        <div class="complexity-action">Buy</div>
        <div class="complexity-label">Simple</div>
      </div>
      <div class="complexity-item">
        <div class="complexity-action">Trade</div>
        <div class="complexity-label">Exchange</div>
      </div>
      <div class="complexity-item">
        <div class="complexity-action">Ally</div>
        <div class="complexity-label">Relations</div>
      </div>
      <div class="complexity-item">
        <div class="complexity-action">Govern</div>
        <div class="complexity-label">Systems</div>
      </div>
      <div class="complexity-item">
        <div class="complexity-action">Manipulate</div>
        <div class="complexity-label">Meta-games</div>
      </div>
    </div>
  </div>
  
  <h2 class="economic">📊 Economic Arbs</h2>
  <div class="arb-grid">
    ${ARBS.economic.map(a => `
    <div class="arb-card economic">
      <div class="arb-header">
        <span class="arb-name">${a.name}</span>
        <span class="arb-count">${arbCounts[a.name] || 0}x</span>
      </div>
      <div class="arb-desc">${a.desc}</div>
      <div class="arb-effects">
        ${a.effects.map(e => `<span class="effect-tag">${e}</span>`).join('')}
      </div>
    </div>
    `).join('')}
  </div>
  
  <h2 class="philosophical">💭 Philosophical Arbs</h2>
  <div class="arb-grid">
    ${ARBS.philosophical.map(a => `
    <div class="arb-card philosophical">
      <div class="arb-header">
        <span class="arb-name">${a.name}</span>
        <span class="arb-count">${arbCounts[a.name] || 0}x</span>
      </div>
      <div class="arb-desc">${a.desc}</div>
      <div class="arb-effects">
        ${a.effects.map(e => `<span class="effect-tag">${e}</span>`).join('')}
      </div>
    </div>
    `).join('')}
  </div>
  
  <h2 class="moral">⚖️ Moral Arbs</h2>
  <div class="arb-grid">
    ${ARBS.moral.map(a => `
    <div class="arb-card moral">
      <div class="arb-header">
        <span class="arb-name">${a.name}</span>
        <span class="arb-count">${arbCounts[a.name] || 0}x</span>
      </div>
      <div class="arb-desc">${a.desc}</div>
      <div class="arb-effects">
        ${a.effects.map(e => `<span class="effect-tag">${e}</span>`).join('')}
      </div>
    </div>
    `).join('')}
  </div>
  
  <h2 class="lifecycle">🔄 Lifecycle Arbs</h2>
  <div class="arb-grid">
    ${ARBS.lifecycle.map(a => `
    <div class="arb-card lifecycle">
      <div class="arb-header">
        <span class="arb-name">${a.name}</span>
        <span class="arb-count">${arbCounts[a.name] || 0}x</span>
      </div>
      <div class="arb-desc">${a.desc}</div>
      <div class="arb-effects">
        ${a.effects.map(e => `<span class="effect-tag">${e}</span>`).join('')}
      </div>
    </div>
    `).join('')}
  </div>
  
  <div class="recent-triggers">
    <h3 style="color: #f4d03f; margin-top: 0;">⚡ Recently Triggered</h3>
    ${events.slice(0, 10).map(e => {
      const arbs = e.data?.arbs || [];
      return arbs.map(a => `
        <div class="trigger-item">
          <span class="trigger-name">${a.arb_name} → Blob #${e.data?.blob_id || '?'}</span>
          <span class="trigger-time">${new Date(e.created_at).toLocaleString()}</span>
        </div>
      `).join('');
    }).join('')}
  </div>
  
  <div class="footer">
    <p>🍌 Greenbanaanas • Arbs are the laws that shape reality</p>
  </div>
</body>
</html>
  `);
});

app.listen(3097, () => console.log('⚡ Arbs running on port 3097'));
