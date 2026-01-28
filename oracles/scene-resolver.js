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

const anthropic = new Anthropic();

// ═══════════════════════════════════════════════════════════════
// 🎬 SCENE RESOLVER
// Bepaalt winnaars, keert uit, schrijft geschiedenis
// ═══════════════════════════════════════════════════════════════

// Bereken win-kans per participant
function calculateWinProbability(participant, scene, allParticipants, relations) {
  let score = 50; // Base score
  
  const traits = participant.traits || {};
  
  // Trait bonuses
  if (traits.charisma) score += traits.charisma * 15;
  if (traits.ambition) score += traits.ambition * 10;
  if (traits.temperament === 'calculated') score += 8;
  if (traits.temperament === 'wild') score += Math.random() * 20 - 5; // Volatile
  
  // Mood bonuses
  if (scene.mood === 'CONFRONTATION' && traits.rivalry_prone) score += 15;
  if (scene.mood === 'SEDUCTION' && traits.romantic) score += 20;
  if (scene.mood === 'SEDUCTION' && traits.charisma > 0.8) score += 10;
  if (scene.mood === 'BETRAYAL' && traits.loyalty < 0.5) score += 15;
  
  // Category bonuses per mood
  if (scene.mood === 'CONFRONTATION' && participant.category === 'ATHLETE') score += 10;
  if (scene.mood === 'SEDUCTION' && participant.category === 'STAR') score += 15;
  if (scene.mood === 'CELEBRATION' && participant.category === 'VEHICLE') score += 10;
  
  // Relation bonuses
  const rivalries = relations.filter(r => 
    r.relation_type === 'RIVALRY' && 
    (r.blob_a === participant.id || r.blob_b === participant.id)
  );
  score += rivalries.length * 5; // Experience from rivalries
  
  // Underdog bonus (fewer bets = slight boost)
  const betAmount = parseFloat(participant.bet_amount || 0);
  const totalPool = parseFloat(scene.total_pool || 0);
  if (totalPool > 0 && betAmount < totalPool * 0.3) {
    score += 10; // Underdog energy
  }
  
  // Random factor (chaos)
  score += Math.random() * 20 - 10;
  
  return Math.max(score, 10); // Minimum 10
}

// Kies winnaar
async function determineWinner(scene) {
  // Get participants with details
  const { rows: participants } = await pool.query(`
    SELECT b.*, 
      COALESCE((SELECT SUM(amount) FROM scene_bets WHERE scene_id = $1 AND prediction = b.id), 0) as bet_amount
    FROM blobs b 
    WHERE b.id = ANY($2)
  `, [scene.id, scene.participants]);
  
  // Get relations
  const { rows: relations } = await pool.query(`
    SELECT * FROM blob_relations 
    WHERE blob_a = ANY($1) OR blob_b = ANY($1)
  `, [scene.participants]);
  
  // Calculate scores
  const scores = participants.map(p => ({
    participant: p,
    score: calculateWinProbability(p, scene, participants, relations)
  }));
  
  // Sort by score
  scores.sort((a, b) => b.score - a.score);
  
  // Weighted random selection (higher score = higher chance, but not guaranteed)
  const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
  let random = Math.random() * totalScore;
  
  for (const s of scores) {
    random -= s.score;
    if (random <= 0) {
      return { winner: s.participant, scores, participants, relations };
    }
  }
  
  // Fallback to highest score
  return { winner: scores[0].participant, scores, participants, relations };
}

// Genereer resolution narrative
async function generateResolutionNarrative(scene, winner, loser, mood) {
  const prompt = `You are a cinematic writer for Greenbanaanas metaverse.

A scene has just resolved:
Title: "${scene.title}"
Location: ${scene.location_name || 'Unknown'}
Mood: ${mood}
Winner: ${winner.name} (${winner.category}, traits: ${JSON.stringify(winner.traits)})
${loser ? `Defeated: ${loser.name} (${loser.category})` : ''}

Write exactly 2-3 sentences describing the dramatic conclusion. Be evocative, literary. 
Show the moment of victory/resolution. Channel Sergio Leone or Wong Kar-wai.
No dialogue, just atmosphere and consequence.

The resolution:`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 150,
      messages: [{ role: 'user', content: prompt }]
    });
    return response.content[0].text.trim();
  } catch (error) {
    console.error('Claude API error:', error.message);
    return `${winner.name} emerges victorious. The ${scene.mood.toLowerCase()} reaches its inevitable conclusion. Nothing in ${scene.location_name || 'this place'} will be the same.`;
  }
}

// Keer winsten uit
async function processPayouts(sceneId, winnerId) {
  // Get pool totals
  const { rows: [pools] } = await pool.query(`
    SELECT 
      COALESCE(SUM(amount), 0) as total_pool,
      COALESCE(SUM(CASE WHEN prediction = $1 THEN amount ELSE 0 END), 0) as winner_pool
    FROM scene_bets WHERE scene_id = $2
  `, [winnerId, sceneId]);
  
  const totalPool = parseFloat(pools.total_pool);
  const winnerPool = parseFloat(pools.winner_pool);
  
  if (totalPool === 0) {
    return { totalPool: 0, winnerPool: 0, payouts: [] };
  }
  
  // Calculate payouts
  let payouts = [];
  
  if (winnerPool > 0) {
    // Winners split the pool proportionally
    const { rows: winners } = await pool.query(`
      UPDATE scene_bets 
      SET resolved = true, won = true, 
          payout = amount * ($1 / $2),
          resolved_at = NOW()
      WHERE scene_id = $3 AND prediction = $4
      RETURNING wallet, amount, payout
    `, [totalPool, winnerPool, sceneId, winnerId]);
    
    payouts = winners;
    
    // Mark losers
    await pool.query(`
      UPDATE scene_bets 
      SET resolved = true, won = false, payout = 0, resolved_at = NOW()
      WHERE scene_id = $1 AND prediction != $2
    `, [sceneId, winnerId]);
  } else {
    // No one bet on winner - return all bets
    await pool.query(`
      UPDATE scene_bets 
      SET resolved = true, won = false, payout = amount, resolved_at = NOW()
      WHERE scene_id = $1
    `, [sceneId]);
  }
  
  return { totalPool, winnerPool, payouts };
}

// Update relaties na scene
async function updateRelations(scene, winner, participants) {
  for (const p of participants) {
    if (p.id === winner.id) continue;
    
    // Bepaal relatie type op basis van scene mood en uitkomst
    let relationType = 'RESPECT';
    let intensity = 0.5;
    
    if (scene.mood === 'CONFRONTATION') {
      relationType = 'RIVALRY';
      intensity = 0.7;
    } else if (scene.mood === 'SEDUCTION') {
      // Winner in seduction = romance of rejection
      relationType = Math.random() > 0.5 ? 'ROMANCE' : 'OBSESSION';
      intensity = 0.6;
    } else if (scene.mood === 'BETRAYAL') {
      relationType = 'BETRAYAL';
      intensity = 0.9;
    }
    
    // Update or create relation
    await pool.query(`
      INSERT INTO blob_relations (blob_a, blob_b, relation_type, intensity, origin_scene)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (blob_a, blob_b, relation_type) 
      DO UPDATE SET intensity = LEAST(blob_relations.intensity + 0.15, 1.0)
    `, [winner.id, p.id, relationType, intensity, scene.id]);
  }
}

// ═══════════════════════════════════════════════════════════════
// 🎬 MAIN: Resolve een scene
// ═══════════════════════════════════════════════════════════════

async function resolveScene(sceneId) {
  console.log(`\n🎬 Resolving scene ${sceneId}...`);
  
  // Get scene
  const { rows: [scene] } = await pool.query(`
    SELECT s.*, l.name as location_name 
    FROM scenes s 
    LEFT JOIN blobs l ON s.location_blob_id = l.id
    WHERE s.id = $1 AND s.status = 'active'
  `, [sceneId]);
  
  if (!scene) {
    console.log('❌ Scene not found or already resolved');
    return null;
  }
  
  console.log(`📍 "${scene.title}" in ${scene.location_name}`);
  console.log(`🎭 Mood: ${scene.mood}, Tension: ${Math.round(scene.tension * 100)}%`);
  
  // Determine winner
  const { winner, scores, participants, relations } = await determineWinner(scene);
  const loser = participants.find(p => p.id !== winner.id);
  
  console.log(`\n📊 Scores:`);
  scores.forEach(s => console.log(`   ${s.participant.name}: ${s.score.toFixed(1)}`));
  console.log(`\n🏆 Winner: ${winner.name}`);
  
  // Generate resolution narrative
  const resolution = await generateResolutionNarrative(scene, winner, loser, scene.mood);
  console.log(`\n📜 "${resolution}"`);
  
  // Update scene
  await pool.query(`
    UPDATE scenes 
    SET status = 'resolved', 
        winner_blob_id = $1, 
        resolved_at = NOW(),
        outcome = $2
    WHERE id = $3
  `, [winner.id, resolution, sceneId]);
  
  // Process payouts
  const { totalPool, winnerPool, payouts } = await processPayouts(sceneId, winner.id);
  console.log(`\n💰 Pool: ${totalPool} $ECH`);
  console.log(`   Winners bet: ${winnerPool} $ECH`);
  if (payouts.length > 0) {
    console.log(`   Payouts:`);
    payouts.forEach(p => console.log(`   ${p.wallet.slice(0,8)}... bet ${p.amount} → won ${parseFloat(p.payout).toFixed(2)}`));
  }
  
  // Update relations
  await updateRelations(scene, winner, participants);
  console.log(`\n🔗 Relations updated`);
  
  console.log(`\n✅ Scene resolved!`);
  
  return { scene, winner, resolution, payouts };
}

// Resolve alle oude actieve scenes
async function resolveOldScenes(hoursOld = 6) {
  console.log(`\n═══════════════════════════════════════════════════`);
  console.log(`🎬 SCENE RESOLVER - Resolving scenes older than ${hoursOld}h`);
  console.log(`═══════════════════════════════════════════════════\n`);
  
  const { rows: oldScenes } = await pool.query(`
    SELECT id, title FROM scenes 
    WHERE status = 'active' 
    AND created_at < NOW() - INTERVAL '${hoursOld} hours'
  `);
  
  console.log(`Found ${oldScenes.length} scenes to resolve\n`);
  
  for (const scene of oldScenes) {
    await resolveScene(scene.id);
    console.log(`\n─────────────────────────────────────────────────\n`);
  }
  
  console.log(`✅ All old scenes resolved!`);
}

module.exports = { resolveScene, resolveOldScenes };

// Run standalone
if (require.main === module) {
  const sceneId = process.argv[2];
  
  if (sceneId) {
    resolveScene(parseInt(sceneId))
      .then(() => process.exit(0))
      .catch(err => { console.error('❌ Error:', err); process.exit(1); });
  } else {
    resolveOldScenes(6)
      .then(() => process.exit(0))
      .catch(err => { console.error('❌ Error:', err); process.exit(1); });
  }
}
