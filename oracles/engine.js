const { Pool } = require('pg');

const pool = new Pool({
  user: 'greenbanaanas',
  host: 'localhost',
  database: 'greenbanaanas',
  password: 'greenbanaanas2026',
  port: 5432,
});

// ═══════════════════════════════════════════════════════════════
// 🍌 GREENBANAANAS REALITY ENGINE
// ═══════════════════════════════════════════════════════════════
//
// De brug tussen echte wereld en Greenbanaanas:
//
//   ORACLE DATA → VALUE → ARBS → EVOLUTION → CONSEQUENTIES
//
// ═══════════════════════════════════════════════════════════════

// ───────────────────────────────────────────────────────────────
// STAP 1: VALUE CALCULATOR
// Berekent de echte waarde van een Blob
// ───────────────────────────────────────────────────────────────

async function calculateBlobValue(blob) {
  const anchorData = blob.anchor_data || {};
  const basePrice = blob.anchor_value || 0;
  
  // Elke Blob heeft een basis waarde + multipliers
  let value = basePrice;
  let multiplier = 1.0;
  
  // Bitcoin Blobs: waarde gebaseerd op BTC prijs + land eigenschappen
  if (blob.chain === 'bitcoin') {
    const landMultiplier = {
      'genesis': 10.0,    // Genesis blocks zijn 10x meer waard
      'early': 5.0,       // Early blocks 5x
      'standard': 1.0     // Standaard blocks 1x
    };
    const blockType = blob.state?.block_type || 'standard';
    multiplier = landMultiplier[blockType] || 1.0;
  }
  
  // Ethereum Blobs: waarde gebaseerd op ETH + reputatie
  if (blob.chain === 'ethereum') {
    const reputation = blob.state?.reputation || 0;
    // Reputatie boost: elke 100 punten = +10% waarde
    multiplier = 1.0 + (reputation / 1000);
  }
  
  // Solana Blobs: waarde gebaseerd op SOL + uptime
  if (blob.chain === 'solana') {
    const uptime = blob.state?.uptime || 0.99;
    // Uptime boost: 99.9% = 1.1x, 95% = 0.9x
    multiplier = uptime / 0.99;
  }
  
  const finalValue = value * multiplier;
  
  return {
    base_value: value,
    multiplier: multiplier,
    final_value: finalValue,
    calculated_at: new Date().toISOString()
  };
}

// ───────────────────────────────────────────────────────────────
// STAP 2: CHANGE DETECTOR
// Detecteert veranderingen en bepaalt wat er moet gebeuren
// ───────────────────────────────────────────────────────────────

async function detectChanges(blob, newValue, oldValue) {
  const changes = [];
  
  if (!oldValue || !oldValue.final_value) {
    return [{ type: 'GENESIS', message: 'Blob krijgt eerste waarde' }];
  }
  
  const percentChange = ((newValue.final_value - oldValue.final_value) / oldValue.final_value) * 100;
  
  // Grote stijging (>10%)
  if (percentChange > 10) {
    changes.push({
      type: 'BOOM',
      percent: percentChange.toFixed(2),
      message: `Waarde steeg ${percentChange.toFixed(1)}%!`
    });
  }
  
  // Kleine stijging (5-10%)
  else if (percentChange > 5) {
    changes.push({
      type: 'GROWTH',
      percent: percentChange.toFixed(2),
      message: `Gezonde groei: +${percentChange.toFixed(1)}%`
    });
  }
  
  // Stabiel (-5% tot +5%)
  else if (percentChange >= -5) {
    changes.push({
      type: 'STABLE',
      percent: percentChange.toFixed(2),
      message: 'Waarde stabiel'
    });
  }
  
  // Kleine daling (-10% tot -5%)
  else if (percentChange >= -10) {
    changes.push({
      type: 'DECLINE',
      percent: percentChange.toFixed(2),
      message: `Waarde daalt: ${percentChange.toFixed(1)}%`
    });
  }
  
  // Grote daling (< -10%)
  else {
    changes.push({
      type: 'CRASH',
      percent: percentChange.toFixed(2),
      message: `CRASH: ${percentChange.toFixed(1)}%!`
    });
  }
  
  return changes;
}

// ───────────────────────────────────────────────────────────────
// STAP 3: ARB TRIGGERS
// Activeer Arbs (natuurwetten) gebaseerd op veranderingen
// ───────────────────────────────────────────────────────────────

const ARBS = {
  // Economische Arbs
  BOOM: {
    name: 'Prosperity',
    type: 'economic',
    effects: ['increase_reputation', 'attract_attention', 'enable_expansion']
  },
  GROWTH: {
    name: 'Steady Growth',
    type: 'economic',
    effects: ['small_reputation_boost']
  },
  STABLE: {
    name: 'Equilibrium',
    type: 'economic',
    effects: ['maintain_status']
  },
  DECLINE: {
    name: 'Pressure',
    type: 'economic',
    effects: ['stress_test', 'reduce_options']
  },
  CRASH: {
    name: 'Crisis',
    type: 'economic',
    effects: ['force_decisions', 'enable_vultures', 'test_loyalty']
  },
  
  // Lifecycle Arbs
  GENESIS: {
    name: 'Birth',
    type: 'lifecycle',
    effects: ['initialize', 'set_potential']
  },
  MATURITY: {
    name: 'Peak',
    type: 'lifecycle',
    effects: ['maximize_influence', 'enable_mentorship']
  },
  DECAY: {
    name: 'Decline',
    type: 'lifecycle',
    effects: ['reduce_capacity', 'transfer_opportunity']
  }
};

async function triggerArbs(blob, changes) {
  const triggeredArbs = [];
  
  for (const change of changes) {
    const arb = ARBS[change.type];
    if (arb) {
      triggeredArbs.push({
        arb_name: arb.name,
        arb_type: arb.type,
        trigger: change.type,
        message: change.message,
        effects: arb.effects,
        blob_id: blob.id,
        blob_name: blob.name,
        timestamp: new Date().toISOString()
      });
    }
  }
  
  return triggeredArbs;
}

// ───────────────────────────────────────────────────────────────
// STAP 4: EVOLUTION ENGINE
// Verander de Blob state gebaseerd op getriggerde Arbs
// ───────────────────────────────────────────────────────────────

async function evolveBlob(blob, arbs, newValue) {
  let state = blob.state || {};
  let history = blob.history || [];
  
  // Verwerk elk effect van elke Arb
  for (const arb of arbs) {
    for (const effect of arb.effects) {
      switch (effect) {
        
        // === REPUTATIE ===
        case 'increase_reputation':
          state.reputation = (state.reputation || 0) + 50;
          break;
        case 'small_reputation_boost':
          state.reputation = (state.reputation || 0) + 10;
          break;
          
        // === STATUS ===
        case 'maintain_status':
          state.stability = (state.stability || 0) + 1;
          break;
        case 'stress_test':
          state.stress = (state.stress || 0) + 1;
          state.stability = Math.max(0, (state.stability || 0) - 1);
          break;
          
        // === EVOLUTIE STATES ===
        case 'attract_attention':
          state.visibility = 'high';
          break;
        case 'enable_expansion':
          state.can_expand = true;
          break;
        case 'reduce_options':
          state.options_limited = true;
          break;
        case 'force_decisions':
          state.crisis_mode = true;
          state.decision_deadline = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 dagen
          break;
        case 'enable_vultures':
          state.vulnerable_to_takeover = true;
          break;
          
        // === LIFECYCLE ===
        case 'initialize':
          state.born_at = new Date().toISOString();
          state.generation = 1;
          break;
        case 'set_potential':
          state.potential = Math.random() > 0.5 ? 'high' : 'medium';
          break;
      }
    }
    
    // Log in history
    history.push({
      timestamp: new Date().toISOString(),
      arb: arb.arb_name,
      trigger: arb.trigger,
      message: arb.message,
      value_at_time: newValue.final_value
    });
  }
  
  // Bepaal evolutie level
  const age = history.length;
  if (age >= 100) state.evolution_stage = 'ancient';
  else if (age >= 50) state.evolution_stage = 'mature';
  else if (age >= 20) state.evolution_stage = 'developed';
  else if (age >= 5) state.evolution_stage = 'growing';
  else state.evolution_stage = 'nascent';
  
  return { state, history };
}

// ───────────────────────────────────────────────────────────────
// STAP 5: CONSEQUENTIES
// Acties die volgen uit de evolutie
// ───────────────────────────────────────────────────────────────

async function applyConsequences(blob, evolvedState) {
  const consequences = [];
  
  // Crisis mode: eigenaar moet actie ondernemen
  if (evolvedState.state.crisis_mode) {
    consequences.push({
      type: 'ALERT',
      severity: 'high',
      message: `${blob.name} is in CRISIS! Actie vereist binnen 7 dagen.`,
      options: ['inject_capital', 'sell', 'merge', 'abandon']
    });
  }
  
  // Vulnerable to takeover: andere spelers kunnen bieden
  if (evolvedState.state.vulnerable_to_takeover) {
    consequences.push({
      type: 'OPPORTUNITY',
      message: `${blob.name} is kwetsbaar voor overname`,
      action: 'enable_hostile_bids'
    });
  }
  
  // Kan uitbreiden
  if (evolvedState.state.can_expand) {
    consequences.push({
      type: 'UNLOCK',
      message: `${blob.name} kan nu uitbreiden`,
      action: 'enable_expansion_menu'
    });
  }
  
  // Hoge zichtbaarheid
  if (evolvedState.state.visibility === 'high') {
    consequences.push({
      type: 'FAME',
      message: `${blob.name} trekt aandacht!`,
      action: 'feature_on_leaderboard'
    });
  }
  
  return consequences;
}

// ───────────────────────────────────────────────────────────────
// 🔮 MAIN ENGINE: Verbind alles
// ───────────────────────────────────────────────────────────────

async function runRealityEngine() {
  console.log('\n═══════════════════════════════════════════════════');
  console.log('🍌 GREENBANAANAS REALITY ENGINE');
  console.log('═══════════════════════════════════════════════════\n');
  
  // Haal alle Blobs op
  const { rows: blobs } = await pool.query('SELECT * FROM blobs');
  console.log(`📦 Processing ${blobs.length} Blobs...\n`);
  
  for (const blob of blobs) {
    console.log(`\n───────────────────────────────────────`);
    console.log(`${blob.chain === 'bitcoin' ? '⬛' : blob.chain === 'ethereum' ? '🔷' : '🔺'} ${blob.name}`);
    console.log(`───────────────────────────────────────`);
    
    // STAP 1: Bereken waarde
    const oldValue = blob.state?.last_value || null;
    const newValue = await calculateBlobValue(blob);
    console.log(`💰 Waarde: $${newValue.final_value.toFixed(2)} (${newValue.multiplier.toFixed(2)}x)`);
    
    // STAP 2: Detecteer veranderingen
    const changes = await detectChanges(blob, newValue, oldValue);
    changes.forEach(c => console.log(`📊 ${c.type}: ${c.message}`));
    
    // STAP 3: Trigger Arbs
    const arbs = await triggerArbs(blob, changes);
    arbs.forEach(a => console.log(`⚡ Arb: ${a.arb_name} → ${a.effects.join(', ')}`));
    
    // STAP 4: Evolve Blob
    const evolved = await evolveBlob(blob, arbs, newValue);
    evolved.state.last_value = newValue;
    console.log(`🧬 Stage: ${evolved.state.evolution_stage}`);
    
    // STAP 5: Apply Consequences
    const consequences = await applyConsequences(blob, evolved);
    consequences.forEach(c => console.log(`🎯 ${c.type}: ${c.message}`));
    
    // Sla op in database
    await pool.query(`
      UPDATE blobs 
      SET state = $1, history = $2, updated_at = NOW()
      WHERE id = $3
    `, [JSON.stringify(evolved.state), JSON.stringify(evolved.history), blob.id]);
    
    // Log event
    await pool.query(`
      INSERT INTO oracle_events (oracle_type, data, blobs_affected)
      VALUES ('reality_engine', $1, 1)
    `, [JSON.stringify({ blob_id: blob.id, arbs, consequences })]);
  }
  
  console.log('\n═══════════════════════════════════════════════════');
  console.log('✅ Reality Engine complete!');
  console.log('═══════════════════════════════════════════════════\n');
}

// Export voor gebruik door andere modules
module.exports = { runRealityEngine, calculateBlobValue, triggerArbs, evolveBlob };

// Run als direct aangeroepen
if (require.main === module) {
  runRealityEngine()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('❌ Error:', err);
      process.exit(1);
    });
}

// ───────────────────────────────────────────────────────────────
// 🎬 SCENE ENGINE INTEGRATION
// ───────────────────────────────────────────────────────────────
const { runSceneEngine } = require('./scene-engine');

async function runFullCycle() {
  await runRealityEngine();
  await runSceneEngine();
}

module.exports.runFullCycle = runFullCycle;
