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
            x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
            y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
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
          
          <div style={{ fontSize: '16px', letterSpacing: '0.3em', opacity: 0.7, marginBottom: '30px' }}>
            AUTONOMOUS INTELLIGENCE • LIVING METAVERSE • BLOCKCHAIN GAMING
          </div>

          {/* World Status Banner */}
          <motion.div
            animate={{
              borderColor: [primaryGlow + '40', primaryGlow + '80', primaryGlow + '40'],
              boxShadow: [`0 0 20px ${primaryGlow}40`, `0 0 40px ${primaryGlow}60`, `0 0 20px ${primaryGlow}40`]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px 32px',
              background: 'rgba(0, 0, 0, 0.6)',
              border: `2px solid ${primaryGlow}40`,
              borderRadius: '50px',
              fontSize: '14px',
              letterSpacing: '0.1em'
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: wsConnected ? primaryGlow : '#666',
                boxShadow: wsConnected ? `0 0 15px ${primaryGlow}` : 'none'
              }}
            />
            <span style={{ color: primaryGlow, fontWeight: 'bold' }}>
              WORLD STATUS: {threat.toUpperCase()}
            </span>
            {worldState && (
              <span style={{ opacity: 0.6 }}>
                • TICK {worldState.tick} • {worldState.activeEvents?.length || 0} ACTIVE EVENTS
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* Event Ticker */}
        <AnimatePresence>
          {events.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                marginBottom: '40px',
                background: 'rgba(255, 149, 0, 0.1)',
                border: '2px solid #ff9500',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 0 30px rgba(255, 149, 0, 0.2)'
              }}
            >
              <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '12px', letterSpacing: '0.2em' }}>
                ⚡ RECENT EVENTS
              </div>
              {events.slice(0, 3).map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    padding: '12px',
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    fontSize: '11px'
                  }}
                >
                  <div style={{ color: '#ff9500', fontWeight: 'bold', marginBottom: '4px' }}>
                    {event.zoneId?.toUpperCase()} • {event.source?.toUpperCase()}
                  </div>
                  <div style={{ opacity: 0.7 }}>
                    Axes: {event.axes?.join(', ')} • Impact: {Math.round((event.impact || 0) * 100)}%
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Portal Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '60px'
        }}>
          {PORTALS.map((portal, i) => {
            const status = getZoneStatus(portal.id);
            
            return (
              <motion.a
                key={portal.id}
                href={portal.url}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  position: 'relative',
                  padding: '32px',
                  background: `linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.4) 100%)`,
                  border: `2px solid ${portal.color}40`,
                  borderRadius: '20px',
                  textDecoration: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  boxShadow: `0 8px 32px ${portal.color}20`
                }}
              >
                {/* Glow effect */}
                <motion.div
                  animate={{
                    opacity: [0.1, 0.3, 0.1],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  style={{
                    position: 'absolute',
                    top: '-50%',
                    right: '-50%',
                    width: '200%',
                    height: '200%',
                    background: `radial-gradient(circle, ${portal.color}20 0%, transparent 70%)`,
                    pointerEvents: 'none'
                  }}
                />

                {/* Status indicator */}
                {status.level !== 'unknown' && (
                  <motion.div
                    animate={{
                      boxShadow: [`0 0 10px ${status.color}`, `0 0 20px ${status.color}`, `0 0 10px ${status.color}`]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      padding: '6px 12px',
                      background: `${status.color}20`,
                      border: `1px solid ${status.color}`,
                      borderRadius: '20px',
                      fontSize: '9px',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em',
                      color: status.color
                    }}
                  >
                    {status.level}
                  </motion.div>
                )}

                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>{portal.icon}</div>
                  <div style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    marginBottom: '12px',
                    color: portal.color,
                    letterSpacing: '0.05em'
                  }}>
                    {portal.name}
                  </div>
                  <div style={{ fontSize: '13px', opacity: 0.7, lineHeight: '1.6' }}>
                    {portal.description}
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{
            textAlign: 'center',
            paddingTop: '40px',
            borderTop: '1px solid rgba(0, 255, 65, 0.1)',
            fontSize: '12px',
            opacity: 0.5,
            letterSpacing: '0.15em'
          }}
        >
          ATTENTION-POWERED METAVERSE • GENESIS ACTIVE • {worldState ? Object.keys(worldState.zones).length : 4} ZONES MONITORED
          <br />
          <a href="https://github.com/wiard/greenbanaanas" target="_blank" rel="noopener noreferrer" style={{ color: '#00ff41', textDecoration: 'none', marginTop: '8px', display: 'inline-block' }}>
            GITHUB →
          </a>
        </motion.div>

      </div>
    </div>
  );
}
