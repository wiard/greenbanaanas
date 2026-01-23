const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function testScenarioGeneration() {
  try {
    console.log('🎮 Testing Scenario Generation...\n');
    
    // Test data
    const testCases = [
      { phone: '555-VOID-1337', playerId: 'player_001', type: 'combat' },
      { phone: '555-VOID-2048', playerId: 'player_001', type: 'puzzle' },
      { phone: '555-VOID-3141', playerId: 'player_002', type: 'exploration' }
    ];
    
    for (const test of testCases) {
      console.log(`📞 Calling ${test.phone} (${test.type.toUpperCase()})...`);
      
      const response = await fetch('http://localhost:4000/api/scenarios/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: test.phone,
          playerId: test.playerId,
          scenarioType: test.type
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Scenario Generated!');
        console.log('   Title:', data.scenario.title);
        console.log('   Difficulty:', '█'.repeat(data.scenario.difficulty) + '░'.repeat(10 - data.scenario.difficulty));
        console.log('   NFT:', data.scenario.nft.name);
        console.log('   Quest ID:', data.quest.id);
        console.log('\n' + data.scenario.description + '\n');
        console.log('─'.repeat(50) + '\n');
      } else {
        console.error('❌ Failed:', data.error);
      }
      
      // Small delay between calls
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    console.log('🏁 Test completed!');
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

testScenarioGeneration();
