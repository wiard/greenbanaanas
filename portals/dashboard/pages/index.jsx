'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import BlockchainFlow from '../components/BlockchainFlow';
import LiveStats from '../components/LiveStats';
import TransactionFeed from '../components/TransactionFeed';
import EconomicHealth from '../components/EconomicHealth';

export default function Dashboard() {
  const [economyData, setEconomyData] = useState({
    totalSupply: 16650,
    totalBurned: 1000,
    activeParcels: 4,
    burnerPhones: 1,
    recentTx: []
  });

  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    // Connect to World Engine WebSocket
    const ws = new WebSocket('wss://world.greenbanaanas.com/ws');
    
    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);
    
    return () => ws.close();
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)',
      color: '#fff',
      fontFamily: 'monospace',
      padding: '40px 20px'
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', marginBottom: '60px' }}
      >
        <h1 style={{
          fontSize: '60px',
          background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '10px'
        }}>
          📊 ECONOMY DASHBOARD
        </h1>
        <p style={{ color: '#888', fontSize: '16px' }}>
          Real-Time Blockchain Economy • Live on Sepolia Testnet
        </p>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          marginTop: '20px',
          padding: '10px 20px',
          background: wsConnected ? 'rgba(0, 255, 65, 0.1)' : 'rgba(255, 0, 0, 0.1)',
          border: `2px solid ${wsConnected ? '#00ff41' : '#ff0000'}`,
          borderRadius: '30px'
        }}>
          <div style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: wsConnected ? '#00ff41' : '#ff0000',
            animation: 'pulse 2s infinite'
          }} />
          <span>{wsConnected ? 'LIVE' : 'CONNECTING...'}</span>
        </div>
      </motion.div>

      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        
        {/* Blockchain Flow Visualization */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: '40px' }}
        >
          <BlockchainFlow economyData={economyData} />
        </motion.div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px',
          marginBottom: '40px'
        }}>
          <LiveStats economyData={economyData} />
          <EconomicHealth economyData={economyData} />
        </div>

        {/* Transaction Feed */}
        <TransactionFeed transactions={economyData.recentTx} />
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
