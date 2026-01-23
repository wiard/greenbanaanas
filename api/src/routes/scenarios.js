const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const ScenarioGenerator = require('../services/scenarioGenerator');

/**
 * Generate scenario from burner phone
 * This is the main entry point - RPO style
 */
router.post('/generate', async (req, res) => {
  try {
    const { phone, playerId, scenarioType } = req.body;
    
    if (!phone || !playerId) {
      return res.status(400).json({ error: 'Phone and playerId required' });
    }

    // 1. Get phone mapping (which type of scenario)
    const phoneMapping = await pool.query(
      'SELECT * FROM phone_scenario_mappings WHERE phone_number = $1',
      [phone]
    );
    
    const type = scenarioType || phoneMapping.rows[0]?.scenario_type || 'exploration';
    
    // 2. Select an NFT to generate the scenario
    const nftResult = await pool.query(
      'SELECT * FROM nfts WHERE active = true ORDER BY RANDOM() LIMIT 1'
    );
    
    if (nftResult.rows.length === 0) {
      return res.status(404).json({ error: 'No active NFTs found' });
    }
    
    const nft = nftResult.rows[0];
    
    // 3. Generate scenario using NFT's attention matrix
    const generator = new ScenarioGenerator(nft);
    const scenarioData = generator.generate(type);
    
    // 4. Save scenario to database
    const scenarioResult = await pool.query(
      'INSERT INTO quest_scenarios (generator_nft_id, scenario_type, difficulty, title, description, objectives, narrative_seed, attention_snapshot, rewards) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [
        scenarioData.generator_nft_id,
        scenarioData.scenario_type,
        scenarioData.difficulty,
        scenarioData.title,
        scenarioData.description,
        JSON.stringify(scenarioData.objectives),
        scenarioData.narrative_seed,
        JSON.stringify(scenarioData.attention_snapshot),
        JSON.stringify(scenarioData.rewards)
      ]
    );
    
    const scenario = scenarioResult.rows[0];
    
    // 5. Create quest instance for player
    const questResult = await pool.query(
      'INSERT INTO quest_instances (scenario_id, player_id, burner_phone, state) VALUES ($1, $2, $3, $4) RETURNING *',
      [
        scenario.id,
        playerId,
        phone,
        JSON.stringify({ status: 'active', progress: 0 })
      ]
    );
    
    const quest = questResult.rows[0];
    
    // 6. Broadcast to WebSocket clients
    req.app.locals.broadcast({
      type: 'scenario_generated',
      data: {
        quest,
        scenario: {
          ...scenario,
          nft: {
            id: nft.id,
            name: nft.name,
            type: nft.type
          }
        }
      }
    });
    
    console.log('🎮 Scenario generated: "' + scenario.title + '" by NFT #' + nft.id);
    
    res.json({
      success: true,
      quest,
      scenario: {
        ...scenario,
        nft: {
          id: nft.id,
          name: nft.name,
          type: nft.type
        }
      }
    });
    
  } catch (error) {
    console.error('Error generating scenario:', error);
    res.status(500).json({ error: 'Failed to generate scenario' });
  }
});

/**
 * Get scenario by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT s.*, n.name as nft_name, n.type as nft_type FROM quest_scenarios s LEFT JOIN nfts n ON s.generator_nft_id = n.id WHERE s.id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    
    res.json({
      success: true,
      scenario: result.rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching scenario:', error);
    res.status(500).json({ error: 'Failed to fetch scenario' });
  }
});

/**
 * Complete a quest
 */
router.post('/complete/:questId', async (req, res) => {
  try {
    const { questId } = req.params;
    const { performanceData } = req.body;
    
    // Update quest
    await pool.query(
      'UPDATE quest_instances SET completed_at = CURRENT_TIMESTAMP, performance_data = $1, state = $2 WHERE id = $3',
      [
        JSON.stringify(performanceData || {}),
        JSON.stringify({ status: 'completed', progress: 100 }),
        questId
      ]
    );
    
    // Get quest details for NFT evolution
    const questResult = await pool.query(
      'SELECT qi.*, s.generator_nft_id, s.difficulty FROM quest_instances qi JOIN scenarios s ON qi.scenario_id = s.id WHERE qi.id = $1',
      [questId]
    );
    
    const quest = questResult.rows[0];
    
    // Record NFT evolution
    await pool.query(
      'INSERT INTO nft_quest_history (nft_id, quest_id, performance_data) VALUES ($1, $2, $3)',
      [
        quest.generator_nft_id,
        questId,
        JSON.stringify(performanceData || {})
      ]
    );
    
    console.log('✅ Quest #' + questId + ' completed');
    
    res.json({
      success: true,
      message: 'Quest completed',
      rewards: quest.rewards
    });
    
  } catch (error) {
    console.error('Error completing quest:', error);
    res.status(500).json({ error: 'Failed to complete quest' });
  }
});

module.exports = router;
