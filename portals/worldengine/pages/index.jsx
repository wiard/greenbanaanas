'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WorldEngine() {
  const [worldState, setWorldState] = useState(null);
  const [events, setEvents] = useState([]);
  const [phoneActivities, setPhoneActivities] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef(null);

  // WebSocket connection for world state updates
  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket('wss://worldengine.greenbanaanas.com/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('🌍 World Engine connected');
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        console.log('📡 World update:', message);

        if (message.type === 'world_state') {
          setWorldState(message.data);
        } else if (message.type === 'world_event') {
          setEvents(prev => [message.data, ...prev].slice(0, 20));
        } else if (message.type === 'phone_activity') {
          setPhoneActivities(prev => [message.data, ...prev].slice(0, 20));
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setWsConnected(false);
      };

      ws.onclose = () => {
        console.log('🌍 World Engine disconnected, reconnecting...');
        setWsConnected(false);
        setTimeout(connectWebSocket, 3000);
      };
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Fetch initial phone activities
  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/phone-activity/feed?limit=20')
      .then(r => r.json())
      .then(data => {
        if (data.success && data.activities) {
          setPhoneActivities(data.activities);
        }
      })
      .catch(err => console.error('Failed to fetch phone activities:', err));
  }, []);

  const getStressColor = (value) => {
    if (value >= 0.8) return '#ff0080';
    if (value >= 0.6) return '#ff9500';
    if (value >= 0.4) return '#00d4ff';
    return '#00ff41';
  };

  const zones = worldState?.zones || {};
  const activeEvents = worldState?.activeEvents || [];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #0f1a1a 50%, #0a0a0f 100%)',
      color: '#00ff41',
      fontFamily: 'monospace',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '40px', textAlign: 'center' }}
        >
          <div style={{ fontSize: '12px', letterSpacing: '0.3em', opacity: 0.6, marginBottom: '8px' }}>
            GREENBANAANAS
          </div>
          <h1 style={{ 
            fontSize: '56px', 
            margin: '0 0 16px 0', 
            textShadow: '0 0 30px rgba(0, 255, 65, 0.5)',
            letterSpacing: '-0.02em'
          }}>
            WORLD ENGINE
          </h1>
          <div style={{ fontSize: '14px', opacity: 0.5, letterSpacing: '0.15em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            GENESIS • FIELDS • TRIGGERS • EVENTS
            <motion.div
              animate={{ opacity: wsConnected ? [0.5, 1, 0.5] : 0.3 }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: wsConnected ? '#00ff41' : '#ff0080',
                boxShadow: wsConnected ? '0 0 10px #00ff41' : 'none'
              }}
            />
            <span style={{ fontSize: '10px' }}>{wsConnected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
        </motion.div>

        {/* World Stats */}
        {worldState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '16px',
              marginBottom: '40px'
            }}
          >
            <div style={{ 
              background: 'rgba(0, 255, 65, 0.05)', 
              border: '1px solid rgba(0, 255, 65, 0.2)', 
              borderRadius: '12px', 
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '8px' }}>TICK</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{worldState.tick || 0}</div>
            </div>
            <div style={{ 
              background: 'rgba(0, 255, 65, 0.05)', 
              border: '1px solid rgba(0, 255, 65, 0.2)', 
              borderRadius: '12px', 
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '8px' }}>ZONES</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{Object.keys(zones).length}</div>
            </div>
            <div style={{ 
              background: 'rgba(0, 255, 65, 0.05)', 
              border: '1px solid rgba(0, 255, 65, 0.2)', 
              borderRadius: '12px', 
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '8px' }}>ACTIVE EVENTS</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: activeEvents.length > 0 ? '#ff9500' : '#00ff41' }}>
                {activeEvents.length}
              </div>
            </div>
            <div style={{ 
              background: 'rgba(0, 255, 65, 0.05)', 
              border: '1px solid rgba(0, 255, 65, 0.2)', 
              borderRadius: '12px', 
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.6, marginBottom: '8px' }}>STRESS BUDGET</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
                {worldState.budgetUsed || 0}/100
              </div>
            </div>
          </motion.div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
          
          {/* Zone Stress Meters */}
          <div>
            <h2 style={{ fontSize: '24px', marginBottom: '24px', letterSpacing: '0.1em' }}>
              🌡️ ZONE STRESS
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {Object.entries(zones).map(([zoneId, zone]) => (
                <motion.div
                  key={zoneId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{
                    background: 'rgba(0, 255, 65, 0.02)',
                    border: '1px solid rgba(0, 255, 65, 0.2)',
                    borderRadius: '16px',
                    padding: '24px'
                  }}
                >
                  <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', letterSpacing: '0.1em' }}>
                    ZONE {zoneId}
                  </div>
                  
                  {Object.entries(zone.stress || {}).map(([axis, value]) => (
                    <div key={axis} style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8 }}>
                          {axis}
                        </span>
                        <span style={{ 
                          fontSize: '14px', 
                          fontWeight: 'bold',
                          color: getStressColor(value)
                        }}>
                          {Math.round(value * 100)}%
                        </span>
                      </div>
                      <div style={{ 
                        height: '8px', 
                        background: 'rgba(0, 0, 0, 0.4)', 
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${value * 100}%` }}
                          transition={{ duration: 0.5 }}
                          style={{
                            height: '100%',
                            background: `linear-gradient(90deg, ${getStressColor(value)} 0%, ${getStressColor(value)}dd 100%)`,
                            boxShadow: `0 0 10px ${getStressColor(value)}80`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Event Feed */}
          <div>
            <h2 style={{ fontSize: '24px', marginBottom: '24px', letterSpacing: '0.1em' }}>
              ⚡ EVENTS
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence mode="popLayout">
                {events.length === 0 && (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '40px 20px',
                    opacity: 0.4,
                    fontSize: '12px'
                  }}>
                    No events yet...
                    <br />
                    World is stable
                  </div>
                )}
                
                {events.map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: 20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      background: 'rgba(255, 149, 0, 0.05)',
                      border: '1px solid rgba(255, 149, 0, 0.3)',
                      borderRadius: '12px',
                      padding: '16px',
                      fontSize: '11px'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      fontSize: '10px',
                      opacity: 0.6
                    }}>
                      <span>ZONE {event.zoneId}</span>
                      <span>{new Date(event.createdAt).toLocaleTimeString()}</span>
                    </div>
                    
                    <div style={{ 
                      marginBottom: '8px',
                      color: '#ff9500',
                      fontWeight: 'bold'
                    }}>
                      {event.source?.toUpperCase() || 'DISRUPTION'}
                    </div>
                    
                    <div style={{ 
                      marginBottom: '8px',
                      opacity: 0.8
                    }}>
                      Axes: {event.axes?.join(', ') || 'unknown'}
                    </div>
                    
                    <div style={{
                      fontSize: '10px',
                      opacity: 0.6
                    }}>
                      Impact: {Math.round((event.impact || 0) * 100)}% • 
                      Duration: {event.durationTicks}t • 
                      Warning: {event.warningTicks}t
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </div>

        {/* Phone Activity Feed */}
        <div style={{ marginTop: '40px' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '24px', letterSpacing: '0.1em', textAlign: 'center' }}>
            📞 PHONE ACTIVITY
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '12px'
          }}>
            <AnimatePresence mode="popLayout">
              {phoneActivities.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  opacity: 0.4,
                  fontSize: '12px',
                  gridColumn: '1 / -1'
                }}>
                  No phone activity yet...
                  <br />
                  <a href="https://commonphone.greenbanaanas.com" style={{ color: '#ff8800' }}>
                    Join the line →
                  </a>
                </div>
              )}

              {phoneActivities.map((activity) => {
                const isCommon = activity.phone_type === 'common';
                const accentColor = isCommon ? '#ff8800' : '#00ff88';

                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      background: `rgba(${isCommon ? '255, 136, 0' : '0, 255, 136'}, 0.05)`,
                      border: `1px solid ${accentColor}40`,
                      borderLeft: `3px solid ${accentColor}`,
                      borderRadius: '8px',
                      padding: '12px 16px',
                      fontSize: '11px'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <span style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        background: `${accentColor}20`,
                        color: accentColor,
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        letterSpacing: '0.05em'
                      }}>
                        {isCommon ? '📞 COMMON' : '📱 BURNER'}
                      </span>
                      <span style={{ fontSize: '10px', opacity: 0.5 }}>
                        {new Date(activity.created_at).toLocaleTimeString()}
                      </span>
                    </div>

                    <div style={{
                      color: accentColor,
                      fontWeight: 'bold',
                      marginBottom: '4px',
                      fontSize: '12px'
                    }}>
                      {activity.activity_type?.replace(/_/g, ' ').toUpperCase()}
                    </div>

                    {activity.content && (
                      <div style={{ opacity: 0.8 }}>
                        {activity.content}
                      </div>
                    )}

                    {activity.phone_number && (
                      <div style={{ fontSize: '10px', opacity: 0.5, marginTop: '4px' }}>
                        {activity.phone_number}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{
            marginTop: '60px',
            paddingTop: '24px',
            borderTop: '1px solid rgba(0, 255, 65, 0.1)',
            textAlign: 'center',
            fontSize: '11px',
            opacity: 0.4,
            letterSpacing: '0.1em'
          }}
        >
          WORLD ENGINE v1.0.0 • GENESIS ACTIVE • MONITORING {Object.keys(zones).length} ZONES
        </motion.div>

      </div>
    </div>
  );
}
