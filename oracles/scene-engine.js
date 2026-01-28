require('dotenv').config();
const { Pool } = require('pg');
const Anthropic = require('@anthropic-ai/sdk');

const pool = new Pool({
  user: 'greenbanaanas',
  host: 'localhost',
  database: 'greenbanaanas',
  password: 'greenbanaanas2026',
  port: 5432,
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// ═══════════════════════════════════════════════════════════════
// 🎬 GREENBANAANAS SCENE ENGINE
// ═══════════════════════════════════════════════════════════════

const MOODS = ['CONFRONTATION', 'SEDUCTION', 'BETRAYAL', 'REDEMPTION', 'CELEBRATION', 'FAREWELL', 'CONSPIRACY', 'REVELATION'];

// ───────────────────────────────────────────────────────────────
// AFFINITY: Hoe sterk trekken twee Blobs elkaar aan?
// ───────────────────────────────────────────────────────────────

function calculateAffinity(blobA, blobB, relations) {
  let affinity = 0.3; // Base
  
  // Era match: zelfde tijdperk = meer kans
  if (blobA.era === blobB.era) affinity += 0.2;
  
  // Category tension: verschillende categorieën = interessanter
  if (blobA.category !== blobB.category) affinity += 0.15;
  
  // Trait compatibility
  const traitsA = blobA.traits || {};
  const traitsB = blobB.traits || {};
  
  // Opposites attract: passionate + stoic, wild + calculated
  if (traitsA.temperament === 'passionate' && traitsB.temperament === 'stoic') affinity += 0.2;
  if (traitsA.temperament === 'wild' && traitsB.temperament === 'calculated') affinity += 0.2;
  
  // Existing relation boosts
  const existingRelation = relations.find(r => 
    (r.blob_a === blobA.id && r.blob_b === blobB.id) ||
    (r.blob_a === blobB.id && r.blob_b === blobA.id)
  );
  if (existingRelation) {
    affinity += existingRelation.intensity * 0.3;
  }
  
  return Math.min(affinity, 1.0);
}

// ───────────────────────────────────────────────────────────────
// SCENE PROBABILITY: Moet er nu een scene ontstaan?
// ───────────────────────────────────────────────────────────────

async function calculateSceneProbability(blobs, relations) {
  // Get recent scene count
  const { rows } = await pool.query(`
    SELECT COUNT(*) as count FROM scenes 
    WHERE created_at > NOW() - INTERVAL '1 hour'
  `);
  const recentScenes = parseInt(rows[0].count);
  
  // Bereken gemiddelde tension in het systeem
  let totalTension = 0;
  for (const blob of blobs) {
    const state = blob.state || {};
    totalTension += state.stress || 0;
  }
  const avgTension = blobs.length > 0 ? totalTension / blobs.length : 0;
  
  // Probability formula
  // Hoge spanning + weinig recente scenes = hogere kans
  const scarcityBonus = Math.max(0, 1 - (recentScenes * 0.3));
  const probability = (avgTension * 0.5 + 0.2) * scarcityBonus;
  
  return Math.min(probability, 0.8);
}

// ───────────────────────────────────────────────────────────────
// PARTICIPANT SELECTION: Wie doet mee?
// ───────────────────────────────────────────────────────────────

async function selectParticipants(blobs, relations) {
  // Filter blobs met category
  const eligibleBlobs = blobs.filter(b => b.category);
  if (eligibleBlobs.length < 2) return null;
  
  // Pick een locatie (CITY)
  const cities = eligibleBlobs.filter(b => b.category === 'CITY');
  const location = cities.length > 0 
    ? cities[Math.floor(Math.random() * cities.length)]
    : null;
  
  // Pick 2-4 andere participants
  const nonCities = eligibleBlobs.filter(b => b.category !== 'CITY');
  const shuffled = nonCities.sort(() => Math.random() - 0.5);
  const participantCount = 2 + Math.floor(Math.random() * 2);
  const participants = shuffled.slice(0, participantCount);
  
  if (participants.length < 2) return null;
  
  // Bereken mood op basis van relaties
  let mood = 'REVELATION';
  const pair = [participants[0], participants[1]];
  const relation = relations.find(r =>
    (r.blob_a === pair[0].id && r.blob_b === pair[1].id) ||
    (r.blob_a === pair[1].id && r.blob_b === pair[0].id)
  );
  
  if (relation) {
    if (relation.relation_type === 'RIVALRY') mood = 'CONFRONTATION';
    if (relation.relation_type === 'ROMANCE') mood = 'SEDUCTION';
    if (relation.relation_type === 'BETRAYAL') mood = 'BETRAYAL';
  } else {
    // Random mood voor nieuwe ontmoetingen
    mood = MOODS[Math.floor(Math.random() * MOODS.length)];
  }
  
  // Tension gebaseerd op participant traits
  let tension = 0.5;
  for (const p of participants) {
    if (p.traits?.rivalry_prone) tension += 0.15;
    if (p.traits?.temperament === 'wild') tension += 0.1;
    if (p.traits?.temperament === 'passionate') tension += 0.1;
  }
  tension = Math.min(tension, 0.95);
  
  return { location, participants, mood, tension };
}

// ───────────────────────────────────────────────────────────────
// NARRATIVE GENERATION: Claude schrijft het verhaal
// ───────────────────────────────────────────────────────────────

async function generateNarrative(location, participants, mood, tension, relations) {
  const characterDescriptions = participants.map(p => {
    const traits = p.traits || {};
    return `${p.name} (${p.category}, ${p.era}): ${traits.temperament || 'mysterious'}, charisma ${traits.charisma || 0.5}`;
  }).join('\n');
  
  const relationDescriptions = relations
    .filter(r => participants.some(p => p.id === r.blob_a || p.id === r.blob_b))
    .map(r => `${r.relation_type} between participants (intensity: ${r.intensity})`)
    .join('\n') || 'No prior history';
  
  const prompt = `You are a cinematic writer for Greenbanaanas, a living metaverse where cultural icons meet.

Setting: ${location ? location.name + ' (' + location.origin + ')' : 'An unnamed place'}
Mood: ${mood}
Tension level: ${Math.round(tension * 100)}%

Characters:
${characterDescriptions}

Existing relationships:
${relationDescriptions}

Write exactly 3 sentences that capture this scene. Be evocative, literary, slightly mysterious. Channel Fellini, Wong Kar-wai, or Sergio Leone depending on the mood. No dialogue tags, just atmosphere and implication.

The scene:`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }]
    });
    
    return response.content[0].text.trim();
  } catch (error) {
    console.error('Claude API error:', error.message);
    // Fallback narrative
    return `In ${location?.name || 'the shadows'}, ${participants[0].name} and ${participants[1].name} cross paths. The air thickens with unspoken history. Something is about to change.`;
  }
}

// ───────────────────────────────────────────────────────────────
// TITLE GENERATION
// ───────────────────────────────────────────────────────────────

function generateTitle(location, mood, participants) {
  const templates = {
    CONFRONTATION: ['The Reckoning at', 'Showdown in', 'Blood in'],
    SEDUCTION: ['Midnight in', 'The Last Dance in', 'Whispers of'],
    BETRAYAL: ['The Betrayal of', 'Shadows over', 'The Fall of'],
    REDEMPTION: ['Return to', 'Forgiveness in', 'The Light of'],
    CELEBRATION: ['Glory in', 'The Triumph of', 'Dancing in'],
    FAREWELL: ['Goodbye to', 'The Last Night in', 'Leaving'],
    CONSPIRACY: ['The Secret of', 'Plots in', 'The Underground of'],
    REVELATION: ['Truth in', 'The Unveiling at', 'Awakening in']
  };
  
  const prefix = templates[mood]?.[Math.floor(Math.random() * 3)] || 'Scene in';
  const place = location?.name || participants[0].name;
  
  return `${prefix} ${place}`;
}

// ───────────────────────────────────────────────────────────────
// CONSEQUENCE: Update relations na een scene
// ───────────────────────────────────────────────────────────────

async function applySceneConsequences(scene, participants, mood) {
  // Maak of versterk relaties tussen participants
  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      const blobA = participants[i];
      const blobB = participants[j];
      
      // Bepaal relatie type op basis van mood
      let relationType = 'RESPECT';
      if (mood === 'CONFRONTATION') relationType = 'RIVALRY';
      if (mood === 'SEDUCTION') relationType = 'ROMANCE';
      if (mood === 'BETRAYAL') relationType = 'BETRAYAL';
      if (mood === 'CONSPIRACY') relationType = 'ALLIANCE';
      
      // Insert or update relation
      await pool.query(`
        INSERT INTO blob_relations (blob_a, blob_b, relation_type, intensity, origin_scene)
        VALUES ($1, $2, $3, 0.5, $4)
        ON CONFLICT (blob_a, blob_b, relation_type) 
        DO UPDATE SET intensity = LEAST(blob_relations.intensity + 0.1, 1.0)
      `, [blobA.id, blobB.id, relationType, scene.id]);
    }
  }
}

// ───────────────────────────────────────────────────────────────
// 🎬 MAIN: Run Scene Engine
// ───────────────────────────────────────────────────────────────

async function runSceneEngine() {
  console.log('\n🎬 ════════════════════════════════════════════════');
  console.log('   GREENBANAANAS SCENE ENGINE');
  console.log('════════════════════════════════════════════════════\n');
  
  // Get all blobs with category
  const { rows: blobs } = await pool.query('SELECT * FROM blobs WHERE category IS NOT NULL');
  const { rows: relations } = await pool.query('SELECT * FROM blob_relations');
  
  console.log(`📦 ${blobs.length} eligible Blobs`);
  console.log(`🔗 ${relations.length} existing relations\n`);
  
  if (blobs.length < 3) {
    console.log('⏸️  Not enough Blobs for a scene. Waiting...');
    return null;
  }
  
  // Roll for scene
  const probability = await calculateSceneProbability(blobs, relations);
  const roll = Math.random();
  
  console.log(`🎲 Scene probability: ${(probability * 100).toFixed(0)}%`);
  console.log(`🎲 Roll: ${(roll * 100).toFixed(0)}%`);
  
  if (roll > probability) {
    console.log('⏸️  No scene this tick. The stage remains quiet...');
    return null;
  }
  
  // Select participants
  const selection = await selectParticipants(blobs, relations);
  if (!selection) {
    console.log('⏸️  Could not find suitable participants');
    return null;
  }
  
  const { location, participants, mood, tension } = selection;
  
  console.log(`\n🎭 SCENE EMERGING`);
  console.log(`📍 Location: ${location?.name || 'Unknown'}`);
  console.log(`🎨 Mood: ${mood}`);
  console.log(`🌡️  Tension: ${(tension * 100).toFixed(0)}%`);
  console.log(`👥 Participants: ${participants.map(p => p.name).join(', ')}`);
  
  // Generate narrative
  console.log('\n✍️  Generating narrative...');
  const narrative = await generateNarrative(location, participants, mood, tension, relations);
  const title = generateTitle(location, mood, participants);
  
  console.log(`\n📜 "${title}"`);
  console.log(`   ${narrative}\n`);
  
  // Save scene
  const { rows: [scene] } = await pool.query(`
    INSERT INTO scenes (title, location_blob_id, mood, tension, narrative, participants)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `, [title, location?.id, mood, tension, narrative, participants.map(p => p.id)]);
  
  // Apply consequences
  await applySceneConsequences(scene, participants, mood);
  
  console.log('✅ Scene saved! Relations updated.\n');
  console.log('════════════════════════════════════════════════════\n');
  
  return scene;
}

module.exports = { runSceneEngine };

// Run standalone
if (require.main === module) {
  runSceneEngine()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('❌ Error:', err);
      process.exit(1);
    });
}
