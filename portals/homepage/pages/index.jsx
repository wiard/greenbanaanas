'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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
  },
  {
    id: 'dashboard',
    name: 'ECONOMY DASHBOARD',
    url: 'https://dashboard.greenbanaanas.com',
    icon: '📊',
    description: 'Real-Time Economy • Blockchain Flow',
    color: '#ffd700'
  },
  {
    id: 'hubs',
    name: 'THE HUBS',
    url: 'https://play.greenbanaanas.com',
    icon: '🚀',
    description: 'Play • Watch • Build',
    color: '#ff00ff'
  }
];

export default function Homepage() {
  const [worldState, setWorldState] = useState(null);
  const [events, setEvents] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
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
    if (!worldState?.zones) return 'nominal';
    
    const avgStress = Object.values(worldState.zones).reduce((sum, zone) => {
      const zoneAvg = Object.values(zone.stress).reduce((a, b) => a + b, 0) / 6;
      return sum + zoneAvg;
    }, 0) / Object.keys(worldState.zones).length;

    if (avgStress > 0.7) return 'critical';
    if (avgStress > 0.5) return 'elevated';
    return 'nominal';
  };

  const getZoneStatus = (zoneId) => {
    const zone = worldState?.zones?.[zoneId];
    if (!zone) return { level: 'unknown', color: '#666' };

    const avgStress = Object.values(zone.stress).reduce((a, b) => a + b, 0) / 6;
    
    if (avgStress > 0.7) return { level: 'CRITICAL', color: '#ff0080' };
    if (avgStress > 0.5) return { level: 'ELEVATED', color: '#ff9500' };
    return { level: 'STABLE', color: '#00ff41' };
  };

  const threat = getWorldThreat();
  const backgroundColor = threat === 'critical' ? '#1a0a0a' : threat === 'elevated' ? '#1a1a0a' : '#0a0a0f';
  const primaryGlow = threat === 'critical' ? '#ff0080' : threat === 'elevated' ? '#ff9500' : '#00ff41';

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${backgroundColor} 0%, #0f0f1a 50%, ${backgroundColor} 100%)`,
      color: '#e6e6e6',
      fontFamily: 'monospace',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background grid */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'linear-gradient(rgba(0, 255, 65, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 65, 0.03) 1px, transparent 1px)',
        backgroundSize: '50px 50px',
        opacity: 0.3,
        pointerEvents: 'none'
      }} />

      {/* Stress particles */}
      {wsConnected && [...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            x: [Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000)],
            y: [Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000), Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000)],
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.5, 1]
          }}
          transition={{
            duration: 10 + Math.random() * 10,
            repeat: Infinity,
            ease: 'linear'
          }}
          style={{
            position: 'absolute',
            width: '3px',
            height: '3px',
            background: primaryGlow,
            borderRadius: '50%',
            boxShadow: `0 0 ${threat === 'critical' ? '20px' : '10px'} ${primaryGlow}`,
            pointerEvents: 'none'
          }}
        />
      ))}

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto', padding: '60px 20px' }}>
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          style={{ textAlign: 'center', marginBottom: '60px' }}
        >
          <motion.div
            animate={{
              textShadow: [
                `0 0 20px ${primaryGlow}`,
                `0 0 40px ${primaryGlow}`,
                `0 0 20px ${primaryGlow}`
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              fontSize: '80px',
              fontWeight: '900',
              letterSpacing: '-0.03em',
              background: `linear-gradient(135deg, ${primaryGlow} 0%, #00d4ff 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '20px'
            }}
          >
            GREENBANAANAS
          </motion.div>
          <p style={{ color: '#888', fontSize: '14px', letterSpacing: '3px', textTransform: 'uppercase' }}>
            AUTONOMOUS INTELLIGENCE • LIVING METAVERSE • BLOCKCHAIN GAMING
          </p>
        </motion.div>

        {/* World Status */}
        <motion.div
          style={{ textAlign: 'center', marginBottom: '60px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '15px',
            padding: '15px 40px',
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(10px)',
            border: `2px solid ${primaryGlow}`,
            borderRadius: '50px',
            boxShadow: `0 0 30px ${primaryGlow}40`
          }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: wsConnected ? primaryGlow : '#ff0000',
              animation: 'pulse 2s infinite',
              boxShadow: `0 0 10px ${wsConnected ? primaryGlow : '#ff0000'}`
            }}></div>
            <span style={{ color: primaryGlow, fontSize: '16px', fontWeight: 'bold', letterSpacing: '2px' }}>
              WORLD STATUS: {threat.toUpperCase()}
            </span>
          </div>
        </motion.div>

        {/* Portals Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '30px',
          marginBottom: '60px'
        }}>
          {PORTALS.map((portal, i) => {
            const status = portal.id === 'void_hub' || portal.id === 'quest' ? getZoneStatus(portal.id) : { level: 'STABLE', color: portal.color };
            
            return (
              <motion.a
                key={portal.id}
                href={portal.url}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05, boxShadow: `0 0 40px ${portal.color}` }}
                style={{
                  position: 'relative',
                  padding: '40px',
                  background: `linear-gradient(135deg, ${portal.color}10 0%, transparent 100%)`,
                  border: `2px solid ${portal.color}`,
                  borderRadius: '20px',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden'
                }}
              >
                {/* Status badge */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  padding: '5px 15px',
                  background: status.color,
                  color: '#000',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  borderRadius: '20px',
                  letterSpacing: '1px'
                }}>
                  {status.level}
                </div>

                <div style={{ fontSize: '60px', marginBottom: '20px' }}>{portal.icon}</div>
                
                <h3 style={{
                  color: portal.color,
                  fontSize: '24px',
                  fontWeight: 'bold',
                  marginBottom: '10px',
                  letterSpacing: '1px'
                }}>
                  {portal.name}
                </h3>
                
                <p style={{ color: '#888', fontSize: '14px', lineHeight: '1.6' }}>
                  {portal.description}
                </p>
              </motion.a>
            );
          })}
        </div>

        {/* Footer */}
        <footer style={{ textAlign: 'center', color: '#555', fontSize: '12px', letterSpacing: '2px' }}>
          <p>POWERED BY TRANSFORMER ATTENTION • FRIEDMAN ECONOMICS • MULTI-CHAIN SUBSTRATE</p>
          <p style={{ marginTop: '10px', color: primaryGlow }}>
            $ECH ECONOMY LIVE ON SEPOLIA TESTNET • {worldState ? `TICK ${worldState.tick}` : 'INITIALIZING'}
          </p>
        </footer>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
