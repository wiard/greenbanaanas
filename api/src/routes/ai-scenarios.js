const express = require('express');
const router = express.Router();
const pool = require('../db/connection');
const Anthropic = require('@anthropic-ai/sdk');

// Check if API key is set
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY not set in environment!');
}

// Initialize with explicit API key
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

router.post('/generate', async (req, res) => {
  try {
    const { nft, scenarioType, difficulty, playerId, phone } = req.body;
    
    console.log('🤖 Generating AI scenario:', { nft: nft.name, type: scenarioType });
    
    const personality = nft.attention_matrix?.personality || 'enigmatic';
    
    const prompt = `You are generating a quest scenario for a Ready Player One-style blockchain gaming metaverse called Greenbanaanas.

NFT CONTEXT:
- Name: ${nft.name}
- Type: ${nft.type}
- Personality: ${personality}

SCENARIO TYPE: ${scenarioType.toUpperCase()}
DIFFICULTY: ${difficulty}/10

REQUIREMENTS:
1. Create a mysterious, atmospheric ${scenarioType} scenario
2. Style: Terminal/ASCII art aesthetic with neon green themes
3. Tone: Dark void with mysterious elements
4. The scenario should feel like it emerged from this NFT's neural pathways

OUTPUT FORMAT (JSON only):
{
  "title": "Compelling title (max 50 chars)",
  "description": "ASCII-art formatted description with ═══ boxes and ████░░ difficulty bars",
  "objectives": [
    {"type": "primary", "description": "Main objective"}
  ],
  "rewards": {
    "experience": ${difficulty * 100},
    "tokens": ${difficulty * 10},
    "special": "unique reward"
  }
}

Channel the ${personality} personality of ${nft.name}.`;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      stream: true,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    let fullResponse = '';

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        const text = event.delta?.text || '';
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ type: 'text', text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

    console.log('✅ AI scenario generated:', fullResponse.substring(0, 100) + '...');

  } catch (error) {
    console.error('❌ AI generation error:', error.message);
    res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
    res.end();
  }
});

module.exports = router;

// At the top, add:
const rateLimit = require('../middleware/rateLimit');

// Before router.post, add:
router.use(rateLimit(3, 60000)); // Max 3 AI scenarios per minute
