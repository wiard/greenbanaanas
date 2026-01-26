const express = require('express');
const router = express.Router();

// Simple test endpoint - geen blockchain, alleen event test
router.post('/mint-tokens', async (req, res) => {
  try {
    console.log('💰 TEST: Simulating token mint event...');
    
    // Simulate een event voor testing
    const mockEvent = {
      type: 'ECH_MINTED',
      data: {
        to: '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1',
        amount: '100',
        txHash: '0xTEST' + Date.now(),
        timestamp: Date.now()
      }
    };
    
    // Broadcast via main server WebSocket
    // (we hoeven dit niet hier te doen - de blockchain-events service doet dit al)
    
    console.log('✅ Test event created!', mockEvent);
    res.json({ 
      success: true, 
      message: 'Test event created',
      event: mockEvent 
    });
  } catch (error) {
    console.error('Test error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
