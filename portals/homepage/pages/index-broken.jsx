'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WalletConnect from '../components/WalletConnect';

const PORTALS = [
  {
    id: 'void_hub',
    name: 'VOID HUB',
    url: 'https://world.greenbanaanas.com',
    icon: '🌌',
    description: 'Central Nexus • Scenario Distribution',
    color: '#00ff41'
  },
  {
    id: 'blockamotoverse',
    name: 'BLOCKAMOTOVERSE',
    url: 'https://blockamotoverse.greenbanaanas.com',
    icon: '🎩',
    description: 'Blockchain Territory • Talk to Bitoshi',
    color: '#ffc400'
  },
  {
    id: 'automotoverse',
    name: 'AUTOMOTOVERSE',
    url: 'https://automotoverse.greenbanaanas.com',
    icon: '🏎️',
    description: 'AI Racing • Neural Grid',
    color: '#00d4ff'
  },
  {
    id: 'burnerphone',
    name: 'BURNER PHONE',
    url: 'https://burnerphone.greenbanaanas.com',
    icon: '📱',
    description: 'Anonymous Network • Triggers',
    color: '#ff0080'
  },
  {
    id: 'quest',
    name: 'QUEST TERMINAL',
    url: 'https://quest.greenbanaanas.com',
    icon: '🎮',
    description: 'Challenges • Missions',
    color: '#ff9500'
  },
  {
    id: 'playground',
    name: 'THE LAB',
    url: 'https://playground.greenbanaanas.com',
    icon: '🔬',
    description: 'NFT Forge • Mint Entities',
    color: '#9d00ff'
  },
  {
    id: 'worldengine',
    name: 'WORLD ENGINE',
    url: 'https://worldengine.greenbanaanas.com',
    icon: '🌍',
    description: 'Genesis Monitor • God View',
    color: '#00ff88'
  }
];

export default function Homepage() {
  const [worldState, setWorldState] = useState(null);
  const [events, setEvents] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket('wss://world.greenbanaanas.com/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        
        if (message.type === 'world_state') {
          setWorldState(message.data);
        } else if (message.type === 'world_event') {
          setEvents(prev => [message.data, ...prev].slice(0, 5));
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        setTimeout(connectWebSocket, 3000);
      };
    };

    connectWebSocket();
    return () => wsRef.current?.close();
  }, []);

  const getWorldThreat = () => {
    if (!worldState) return 'INITIALIZING';
    const stress = worldState.stress || 0;
    if (stress < 30) return 'NOMINAL';
    if (stress < 60) return 'ELEVATED';
    if (stress < 90) return 'CRITICAL';
    return 'CHAOS';
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Matrix rain background */}
      <div className="absolute inset-0 opacity-10">
        <div className="matrix-rain"></div>
      </div>

      {/* Header with Wallet */}
      <motion.header 
        className="relative z-10 p-8 flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-6xl font-bold mb-4" style={{ 
            color: '#00ff41',
            textShadow: '0 0 20px #00ff41'
          }}>
            GREENBANAANAS
          </h1>
          <p className="text-gray-400 tracking-wider">
            AUTONOMOUS INTELLIGENCE • LIVING METAVERSE • BLOCKCHAIN GAMING
          </p>
        </div>

        {/* Wallet Connect - RIGHT SIDE */}
        <WalletConnect onConnect={setConnectedWallet} />
      </motion.header>

      {/* World Status */}
      <motion.div
        className="relative z-10 text-center mb-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="inline-flex items-center gap-3 px-8 py-4 border border-[#00ff41] rounded-full bg-black/50 backdrop-blur">
          <div className={`w-3 h-3 rounded-full ${wsConnected ? 'bg-[#00ff41]' : 'bg-red-500'} animate-pulse`}></div>
          <span className="text-[#00ff41] font-mono">
            WORLD STATUS: {getWorldThreat()}
          </span>
        </div>
      </motion.div>

      {/* Portals Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PORTALS.map((portal, i) => (
            <motion.a
              key={portal.id}
              href={portal.url}
              className="group relative p-8 rounded-2xl backdrop-blur border-2 transition-all hover:scale-105"
              style={{
                borderColor: portal.color,
                background: `linear-gradient(135deg, ${portal.color}10, transparent)`
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ boxShadow: `0 0 30px ${portal.color}` }}
            >
              <div className="text-6xl mb-4">{portal.icon}</div>
              <h3 className="text-2xl font-bold mb-2 font-mono" style={{ color: portal.color }}>
                {portal.name}
              </h3>
              <p className="text-gray-400 text-sm font-mono">
                {portal.description}
              </p>
            </motion.a>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 mt-20 text-center text-gray-600 font-mono text-sm pb-8">
        <p>POWERED BY TRANSFORMER ATTENTION • FRIEDMAN ECONOMICS • MULTI-CHAIN SUBSTRATE</p>
        {connectedWallet && (
          <p className="mt-2 text-[#00ff41]">
            WALLET CONNECTED • ECONOMY LIVE ON SEPOLIA TESTNET
          </p>
        )}
      </footer>

      <style jsx>{`
        .matrix-rain {
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 255, 65, 0.03) 2px,
            rgba(0, 255, 65, 0.03) 4px
          );
          animation: rain 20s linear infinite;
        }

        @keyframes rain {
          0% { transform: translateY(0); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
}
