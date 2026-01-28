require('dotenv').config();
const { generateAndSaveSceneImage } = require('./scene-image-generator');
const { Pool } = require('pg');
const Anthropic = require('@anthropic-ai/sdk');

const pool = new Pool({
  user: 'greenbanaanas',
  host: 'localhost',
  database: 'greenbanaanas',
  password: 'greenbanaanas2026',
  port: 5432,
});

const anthropic = new Anthropic();

// ═══════════════════════════════════════════════════════════════
// 🌍 WORLD CYCLE - Het hart van de Metaverse
// Draait elke 6 uur: genereert scenes, resolvet oude, update relaties
// ═══════════════════════════════════════════════════════════════

const MOODS = ['CONFRONTATION', 'SEDUCTION', 'BETRAYAL', 'REDEMPTION', 'CELEBRATION', 'FAREWELL', 'CONSPIRACY', 'REVELATION'];

// ─────────────────────────────────────────────────────────────────
// SCENE GENERATION
// ─────────────────────────────────────────────────────────────────

async function getRandomBlobs(count, category = null) {
  const query = category 
    ? `SELECT * FROM blobs WHERE category = $1 ORDER BY RANDOM() LIMIT $2`
    : `SELECT * FROM blobs WHERE category != 'CITY' ORDER BY RANDOM() LIMIT $1`;
  
  const params = category ? [category, count] : [count];
  const { rows } = await pool.query(query, params);
  return rows;
}

async function getRandomCity() {
  const { rows } = await pool.query(`SELECT * FROM blobs WHERE category = 'CITY' ORDER BY RANDOM() LIMIT 1`);
  return rows[0];
}

async function getExistingRelations(blobIds) {
  const { rows } = await pool.query(`
    SELECT * FROM blob_relations 
    WHERE blob_a = ANY($1) OR blob_b = ANY($1)
  `, [blobIds]);
  return rows;
}

async function generateSceneNarrative(participants, location, mood, relations) {
  const participantDesc = participants.map(p => 
    `${p.name} (${p.category}, ${p.era}, traits: ${JSON.stringify(p.traits)})`
  ).join('\n');
  
  const relationDesc = relations.length > 0 
    ? relations.map(r => `${r.blob_a} ↔ ${r.blob_b}: ${r.relation_type} (${r.intensity})`).join(', ')
    : 'No prior history';

  const prompt = `You are a cinematic writer for Greenbanaanas metaverse - a world where NFTs are autonomous entities with their own stories.

Generate a scene with these elements:
LOCATION: ${location.name} (${location.era})
MOOD: ${mood}
PARTICIPANTS:
${participantDesc}

EXISTING RELATIONS: ${relationDesc}

Write:
1. TITLE: A evocative 3-6 word title (no quotes)
2. NARRATIVE: 2-3 sentences of atmospheric, literary prose. Channel Sergio Leone meets Wong Kar-wai. Show tension, desire, or conflict. No dialogue, just atmosphere and implication.

Format your response exactly as:
TITLE: [your title]
NARRATIVE: [your narrative]`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }]
    });
    
    const text = response.content[0].text;
    const titleMatch = text.match(/TITLE:\s*(.+)/);
    const narrativeMatch = text.match(/NARRATIVE:\s*([\s\S]+)/);
    
    return {
      title: titleMatch ? titleMatch[1].trim() : `${mood} in ${location.name}`,
      narrative: narrativeMatch ? narrativeMatch[1].trim() : `In ${location.name}, ${participants[0].name} and ${participants[1]?.name || 'fate'} cross paths. The air thickens with unspoken history.`
    };
  } catch (error) {
    console.error('Claude API error:', error.message);
    return {
      title: `${mood} in ${location.name}`,
      narrative: `In ${location.name}, ${participants.map(p => p.name).join(' and ')} find themselves drawn together. Something is about to change.`
    };
  }
}

async function generateScene() {
  // Pick random elements
  const location = await getRandomCity();
  const participants = await getRandomBlobs(Math.floor(Math.random() * 2) + 2); // 2-3 participants
  const mood = MOODS[Math.floor(Math.random() * MOODS.length)];
  const tension = 0.3 + Math.random() * 0.6; // 0.3 - 0.9
  
  if (!location || participants.length < 2) {
    console.log('⚠️ Not enough blobs for scene generation');
    return null;
  }
  
  const relations = await getExistingRelations(participants.map(p => p.id));
  const { title, narrative } = await generateSceneNarrative(participants, location, mood, relations);
  
  // Insert scene
  const { rows: [scene] } = await pool.query(`
    INSERT INTO scenes (title, location_blob_id, mood, tension, participants, narrative, status)
    VALUES ($1, $2, $3, $4, $5, $6, 'active')
    RETURNING *
  `, [title, location.id, mood, tension, participants.map(p => p.id), narrative]);
  
  console.log(`\n🎬 NEW SCENE: "${title}"`);
  console.log(`   📍 ${location.name} | 🎭 ${mood} | 🔥 ${Math.round(tension * 100)}%`);
  console.log(`   👥 ${participants.map(p => p.name).join(', ')}`);
  console.log(`   📜 ${narrative.substring(0, 100)}...`);
  
  return scene;
}

// ─────────────────────────────────────────────────────────────────
// SCENE RESOLUTION (from scene-resolver.js)
// ─────────────────────────────────────────────────────────────────

function calculateWinProbability(participant, scene, allParticipants, relations) {
  let score = 50;
  const traits = participant.traits || {};
  
  if (traits.charisma) score += traits.charisma * 15;
  if (traits.ambition) score += traits.ambition * 10;
  if (traits.temperament === 'calculated') score += 8;
  if (traits.temperament === 'wild') score += Math.random() * 20 - 5;
  
  if (scene.mood === 'CONFRONTATION' && traits.rivalry_prone) score += 15;
  if (scene.mood === 'SEDUCTION' && traits.romantic) score += 20;
  if (scene.mood === 'SEDUCTION' && traits.charisma > 0.8) score += 10;
  
  if (scene.mood === 'CONFRONTATION' && participant.category === 'ATHLETE') score += 10;
  if (scene.mood === 'SEDUCTION' && participant.category === 'STAR') score += 15;
  
  const rivalries = relations.filter(r => 
    r.relation_type === 'RIVALRY' && 
    (r.blob_a === participant.id || r.blob_b === participant.id)
  );
  score += rivalries.length * 5;
  
  score += Math.random() * 20 - 10;
  return Math.max(score, 10);
}

async function resolveScene(sceneId) {
  const { rows: [scene] } = await pool.query(`
    SELECT s.*, l.name as location_name 
    FROM scenes s 
    LEFT JOIN blobs l ON s.location_blob_id = l.id
    WHERE s.id = $1 AND s.status = 'active'
  `, [sceneId]);
  
  if (!scene) return null;
  
  const { rows: participants } = await pool.query(`
    SELECT b.*, 
      COALESCE((SELECT SUM(amount) FROM scene_bets WHERE scene_id = $1 AND prediction = b.id), 0) as bet_amount
    FROM blobs b WHERE b.id = ANY($2)
  `, [scene.id, scene.participants]);
  
  const { rows: relations } = await pool.query(`
    SELECT * FROM blob_relations WHERE blob_a = ANY($1) OR blob_b = ANY($1)
  `, [scene.participants]);
  
  // Calculate scores and pick winner
  const scores = participants.map(p => ({
    participant: p,
    score: calculateWinProbability(p, scene, participants, relations)
  }));
  scores.sort((a, b) => b.score - a.score);
  
  const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
  let random = Math.random() * totalScore;
  let winner = scores[0].participant;
  
  for (const s of scores) {
    random -= s.score;
    if (random <= 0) { winner = s.participant; break; }
  }
  
  // Generate resolution narrative
  const loser = participants.find(p => p.id !== winner.id);
  let resolution;
  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      messages: [{ role: 'user', content: `Scene "${scene.title}" in ${scene.location_name} (${scene.mood}) has resolved. Winner: ${winner.name}. Loser: ${loser?.name || 'none'}. Write 2-3 sentences describing the dramatic conclusion. Be evocative, literary.` }]
    });
    resolution = response.content[0].text.trim();
  } catch (e) {
    resolution = `${winner.name} emerges victorious. The ${scene.mood.toLowerCase()} reaches its conclusion.`;
  }
  
  // Update scene
  await pool.query(`
    UPDATE scenes SET status = 'resolved', winner_blob_id = $1, resolved_at = NOW(), outcome = $2
    WHERE id = $3
  `, [winner.id, resolution, sceneId]);
  
  // Process payouts
  const { rows: [pools] } = await pool.query(`
    SELECT COALESCE(SUM(amount), 0) as total_pool,
           COALESCE(SUM(CASE WHEN prediction = $1 THEN amount ELSE 0 END), 0) as winner_pool
    FROM scene_bets WHERE scene_id = $2
  `, [winner.id, sceneId]);
  
  const totalPool = parseFloat(pools.total_pool);
  const winnerPool = parseFloat(pools.winner_pool);
  
  if (winnerPool > 0) {
    await pool.query(`
      UPDATE scene_bets SET resolved = true, won = true, payout = amount * ($1 / $2), resolved_at = NOW()
      WHERE scene_id = $3 AND prediction = $4
    `, [totalPool, winnerPool, sceneId, winner.id]);
    await pool.query(`
      UPDATE scene_bets SET resolved = true, won = false, payout = 0, resolved_at = NOW()
      WHERE scene_id = $1 AND prediction != $2
    `, [sceneId, winner.id]);
  } else if (totalPool > 0) {
    await pool.query(`
      UPDATE scene_bets SET resolved = true, won = false, payout = amount, resolved_at = NOW()
      WHERE scene_id = $1
    `, [sceneId]);
  }
  
  // Update relations
  for (const p of participants) {
    if (p.id === winner.id) continue;
    let relationType = scene.mood === 'CONFRONTATION' ? 'RIVALRY' : 
                       scene.mood === 'SEDUCTION' ? (Math.random() > 0.5 ? 'ROMANCE' : 'OBSESSION') :
                       scene.mood === 'BETRAYAL' ? 'BETRAYAL' : 'RESPECT';
    await pool.query(`
      INSERT INTO blob_relations (blob_a, blob_b, relation_type, intensity, origin_scene)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (blob_a, blob_b, relation_type) 
      DO UPDATE SET intensity = LEAST(blob_relations.intensity + 0.15, 1.0)
    `, [winner.id, p.id, relationType, 0.5 + Math.random() * 0.4, scene.id]);
  }
  
  console.log(`\n✅ RESOLVED: "${scene.title}"`);
  console.log(`   🏆 Winner: ${winner.name}`);
  console.log(`   💰 Pool: ${totalPool} $ECH (${winnerPool} on winner)`);
  
  return { scene, winner, resolution };
}

// ─────────────────────────────────────────────────────────────────
// MAIN CYCLE
// ─────────────────────────────────────────────────────────────────

async function runWorldCycle() {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`🌍 WORLD CYCLE - ${new Date().toISOString()}`);
  console.log(`${'═'.repeat(60)}\n`);
  
  // 1. Resolve old scenes (> 6 hours)
  console.log('📋 PHASE 1: Resolving old scenes...\n');
  const { rows: oldScenes } = await pool.query(`
    SELECT id, title FROM scenes 
    WHERE status = 'active' AND created_at < NOW() - INTERVAL '6 hours'
  `);
  
  for (const scene of oldScenes) {
    await resolveScene(scene.id);
  }
  console.log(`   Resolved ${oldScenes.length} scenes\n`);
  
  // 2. Generate new scenes (2-4 per cycle)
  console.log('📋 PHASE 2: Generating new scenes...\n');
  const newSceneCount = 2 + Math.floor(Math.random() * 3); // 2-4 scenes
  
  for (let i = 0; i < newSceneCount; i++) {
    await generateSceneWithImage();
    await new Promise(r => setTimeout(r, 1000)); // Rate limit
  }
  
  // 3. Stats
  const { rows: [stats] } = await pool.query(`
    SELECT 
      (SELECT COUNT(*) FROM scenes WHERE status = 'active') as active_scenes,
      (SELECT COUNT(*) FROM scenes WHERE status = 'resolved') as resolved_scenes,
      (SELECT COUNT(*) FROM blobs) as total_blobs,
      (SELECT COUNT(*) FROM blob_relations) as total_relations,
      (SELECT COALESCE(SUM(amount), 0) FROM scene_bets WHERE resolved = false) as active_bets
  `);
  
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`📊 WORLD STATE`);
  console.log(`   🎬 Active Scenes: ${stats.active_scenes}`);
  console.log(`   📜 Resolved Scenes: ${stats.resolved_scenes}`);
  console.log(`   🧬 Blobs: ${stats.total_blobs}`);
  console.log(`   🔗 Relations: ${stats.total_relations}`);
  console.log(`   💰 Active Bets: ${stats.active_bets} $ECH`);
  console.log(`${'═'.repeat(60)}\n`);
}

module.exports = { runWorldCycle, generateScene, resolveScene };

if (require.main === module) {
  runWorldCycle()
    .then(() => process.exit(0))
    .catch(err => { console.error('❌ Error:', err); process.exit(1); });
}

// Image generator
const { generateAndSaveSceneImage } = require('./scene-image-generator');

// Override generateScene to include image
const originalGenerateScene = generateScene;
async function generateSceneWithImage() {
  const scene = await originalGenerateScene();
  if (scene) {
    try {
      // Get participant names
      const { rows: participants } = await pool.query(
        'SELECT name FROM blobs WHERE id = ANY($1)',
        [scene.participants]
      );
      const { rows: [location] } = await pool.query(
        'SELECT name FROM blobs WHERE id = $1',
        [scene.location_blob_id]
      );
      
      const imageUrl = await generateAndSaveSceneImage({
        id: scene.id,
        title: scene.title,
        mood: scene.mood,
        location: location?.name || 'Unknown',
        tension: scene.tension,
        participants: participants.map(p => p.name)
      });
      
      // Save to scene_images
      await pool.query(`
        INSERT INTO scene_images (scene_id, uploader_wallet, uploader_name, image_url, caption, is_featured)
        VALUES ($1, 'system', 'Gazette Bot', $2, 'Auto-generated scene visualization', true)
      `, [scene.id, imageUrl]);
      
      console.log(`   🖼️ Generated image: ${imageUrl}`);
    } catch (err) {
      console.error('   ⚠️ Image generation failed:', err.message);
    }
  }
  return scene;
}
