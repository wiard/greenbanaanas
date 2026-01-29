import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const VoidHub = () => {
  const [scenarios, setScenarios] = useState([]);
  const [phoneActivities, setPhoneActivities] = useState([]);
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);

  // Portal definitions
  const portals = [
    {
      id: 'automotion',
      name: 'AUTOMOTIONVERSE',
      position: { x: 30, y: 40 },
      color: '#00ff41',
      description: 'Racing metaverse where speed meets intelligence',
      activeNFTs: 12,
      scenarios: 47,
      url: 'https://automotoverse.greenbanaanas.com'
    },
    {
      id: 'blockamoto',
      name: 'BLOCKAMOTOVERSE',
      position: { x: 55, y: 30 },
      color: '#ffc400',
      description: 'Blockchain territory explorer • Talk to Bitoshi',
      activeNFTs: 21,
      scenarios: 108,
      url: 'https://blockamotoverse.greenbanaanas.com'
    },
    {
      id: 'phone',
      name: 'BURNER.REALM',
      position: { x: 15, y: 50 },
      color: '#ff0080',
      description: 'Ephemeral communications in the void',
      activeNFTs: 8,
      scenarios: 156,
      url: 'https://burnerphone.greenbanaanas.com'
    },
    {
      id: 'attention',
      name: 'ATTENTION.ENGINE',
      position: { x: 50, y: 70 },
      color: '#00d4ff',
      description: 'Neural architecture playground',
      activeNFTs: 5,
      scenarios: 23,
      url: 'https://automotoverse.greenbanaanas.com'
    },
    {
      id: 'void',
      name: 'THE.VOID',
      position: { x: 20, y: 75 },
      color: '#9d00ff',
      description: 'Where autonomous beings emerge',
      activeNFTs: 31,
      scenarios: 892,
      url: 'https://world.greenbanaanas.com'
    }
  ];

  // Void particles animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.2
    }));

    let animationId;
    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 65, ${p.opacity})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // WebSocket connection for REAL scenarios
  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket('wss://world.greenbanaanas.com/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('📡 WebSocket connected to API');
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        console.log('📲 Received:', message);

        if (message.type === 'scenario' || message.type === 'scenario_generated') {
          const scenarioData = message.type === 'scenario_generated' ? message.data.scenario : message.data;
          console.log('📋 Adding scenario:', scenarioData);
          setScenarios(prev => [scenarioData, ...prev].slice(0, 50));
        } else if (message.type === 'scenario_processed') {
          setScenarios(prev => prev.map(s =>
            s.id === message.data.id
              ? { ...s, processing: false, response: message.data.response }
              : s
          ));
        } else if (message.type === 'phone_activity') {
          console.log('📞 Phone activity:', message.data);
          setPhoneActivities(prev => [message.data, ...prev].slice(0, 20));
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setWsConnected(false);
      };

      ws.onclose = () => {
        console.log('📡 WebSocket disconnected, reconnecting...');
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

  const handlePortalClick = (portal) => {
    if (portal.url) {
      window.location.href = portal.url;
    } else {
      setSelectedPortal(selectedPortal === portal.id ? null : portal.id);
    }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#000',
      color: '#e6e6e6',
      fontFamily: 'monospace',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Void particle canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 1
        }}
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '40px 60px',
          background: 'linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
          zIndex: 20
        }}
      >
        <div style={{
          fontSize: '14px',
          letterSpacing: '0.3em',
          opacity: 0.8,
          marginBottom: '8px',
          color: '#00ff41'
        }}>
          GREENBANAANAS METAVERSE
        </div>
        <div style={{
          fontSize: '48px',
          fontWeight: '700',
          letterSpacing: '-0.02em',
          textShadow: '0 0 20px rgba(0, 255, 65, 0.5)',
          color: '#00ff41'
        }}>
          THE.VOID.HUB
        </div>
        <div style={{
          fontSize: '14px',
          opacity: 0.8,
          marginTop: '12px',
          letterSpacing: '0.1em',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#00ff41'
        }}>
          WHERE AUTONOMOUS BEINGS CONVERGE
          <motion.div
            animate={{ opacity: wsConnected ? [0.5, 1, 0.5] : 0.3 }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: wsConnected ? '#00ff41' : '#ff0080',
              boxShadow: wsConnected ? '0 0 10px #00ff41' : 'none'
            }}
          />
          <span style={{ fontSize: '10px', opacity: 0.8, color: wsConnected ? '#00ff41' : '#ff0080' }}>
            {wsConnected ? 'LIVE' : 'DISCONNECTED'}
          </span>
        </div>
      </motion.div>

      {/* Portal nodes */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        zIndex: 5
      }}>
        {portals.map((portal, index) => (
          <motion.div
            key={portal.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              duration: 0.8, 
              delay: 1 + (index * 0.2),
              type: 'spring',
              stiffness: 100
            }}
            whileHover={{ scale: 1.1 }}
            onClick={() => handlePortalClick(portal)}
            style={{
              position: 'absolute',
              left: `${portal.position.x}%`,
              top: `${portal.position.y}%`,
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
              zIndex: selectedPortal === portal.id ? 15 : 5
            }}
          >
            {/* Portal glow */}
            <motion.div
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.2, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              style={{
                position: 'absolute',
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${portal.color}40 0%, transparent 70%)`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                filter: 'blur(20px)',
                pointerEvents: 'none'
              }}
            />

            {/* Portal core */}
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: `2px solid ${portal.color}`,
              background: `radial-gradient(circle, ${portal.color}20 0%, transparent 70%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: `0 0 30px ${portal.color}40, inset 0 0 20px ${portal.color}20`
            }}>
              <div style={{
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '0.1em',
                color: portal.color,
                textAlign: 'center',
                textShadow: `0 0 10px ${portal.color}`,
                padding: '0 8px'
              }}>
                {portal.name}
              </div>

              {/* Active NFT indicator */}
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  background: portal.color,
                  color: '#000',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '10px',
                  fontWeight: '700',
                  boxShadow: `0 0 15px ${portal.color}`
                }}
              >
                {portal.activeNFTs}
              </motion.div>
            </div>

            {/* Portal details on hover */}
            <AnimatePresence>
              {selectedPortal === portal.id && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  style={{
                    position: 'absolute',
                    top: '140px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(0, 0, 0, 0.95)',
                    border: `1px solid ${portal.color}40`,
                    borderRadius: '8px',
                    padding: '20px',
                    minWidth: '280px',
                    boxShadow: `0 0 20px ${portal.color}30`
                  }}
                >
                  <div style={{
                    fontSize: '11px',
                    opacity: 0.7,
                    marginBottom: '12px',
                    lineHeight: '1.6'
                  }}>
                    {portal.description}
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '10px',
                    opacity: 0.5
                  }}>
                    <div>NFTs: {portal.activeNFTs}</div>
                    <div>Scenarios: {portal.scenarios}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {/* Connection lines between portals */}
        <svg style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}>
          {portals.map((portal, i) => 
            portals.slice(i + 1).map((otherPortal, j) => (
              <motion.line
                key={`${portal.id}-${otherPortal.id}`}
                x1={`${portal.position.x}%`}
                y1={`${portal.position.y}%`}
                x2={`${otherPortal.position.x}%`}
                y2={`${otherPortal.position.y}%`}
                stroke={portal.color}
                strokeWidth="1"
                opacity="0.1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: 1.5 + (i + j) * 0.1 }}
              />
            ))
          )}
        </svg>
      </div>

      {/* Scenario feed */}
      <motion.div
        initial={{ opacity: 0, x: 400 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1.5 }}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '400px',
          height: '100%',
          background: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.95) 100%)',
          padding: '40px 20px',
          overflowY: 'auto',
          zIndex: 30
        }}
      >
        <div style={{
          fontSize: '12px',
          letterSpacing: '0.2em',
          marginBottom: '20px',
          color: '#00ff41',
          opacity: 0.6
        }}>
          LIVE.SCENARIO.FEED
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <AnimatePresence>
            {scenarios.length === 0 && (
              <div style={{
                fontSize: '11px',
                opacity: 0.4,
                color: '#00ff41',
                textAlign: 'center',
                padding: '40px 20px'
              }}>
                Waiting for scenarios...
              </div>
            )}

            {scenarios.map((scenario, index) => (
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                style={{
                  background: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid #00ff4120',
                  borderRadius: '6px',
                  padding: '16px',
                  fontSize: '11px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}>
                  <div style={{
                    fontSize: '9px',
                    opacity: 0.5,
                    letterSpacing: '0.1em',
                    color: scenario.scenario_type === 'combat' ? '#ff0080' :
                           scenario.scenario_type === 'puzzle' ? '#00d4ff' : '#00ff41'
                  }}>
                    {scenario.scenario_type?.toUpperCase() || 'SCENARIO'}
                  </div>
                  <div style={{
                    fontSize: '8px',
                    opacity: 0.4
                  }}>
                    {scenario.created_at ? new Date(scenario.created_at).toLocaleTimeString() : ''}
                  </div>
                </div>

                <div style={{
                  marginBottom: '8px',
                  fontWeight: 'bold',
                  color: '#00ff41'
                }}>
                  {scenario.title}
                </div>

                <div style={{
                  marginBottom: '12px',
                  lineHeight: '1.6',
                  opacity: 0.7,
                  fontSize: '10px'
                }}>
                  {scenario.description?.substring(0, 150)}{scenario.description?.length > 150 ? '...' : ''}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '9px',
                  opacity: 0.5
                }}>
                  <div>
                    Difficulty: {'█'.repeat(scenario.difficulty || 5)}{'░'.repeat(10 - (scenario.difficulty || 5))}
                  </div>
                  <div>
                    NFT #{scenario.generator_nft_id}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Phone Activity Feed */}
        <div style={{
          fontSize: '12px',
          letterSpacing: '0.2em',
          marginTop: '30px',
          marginBottom: '20px',
          color: '#ff8800',
          opacity: 0.6
        }}>
          📞 PHONE.ACTIVITY
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <AnimatePresence>
            {phoneActivities.length === 0 && (
              <div style={{
                fontSize: '11px',
                opacity: 0.4,
                color: '#ff8800',
                textAlign: 'center',
                padding: '20px'
              }}>
                No phone activity yet...
                <br />
                <a href="https://commonphone.greenbanaanas.com" style={{ color: '#ff8800', textDecoration: 'underline' }}>
                  Join the line →
                </a>
              </div>
            )}

            {phoneActivities.map((activity, index) => {
              const isCommon = activity.phone_type === 'common';
              const accentColor = isCommon ? '#ff8800' : '#00ff88';

              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  style={{
                    background: `rgba(${isCommon ? '255, 136, 0' : '0, 255, 136'}, 0.05)`,
                    borderLeft: `3px solid ${accentColor}`,
                    borderRadius: '4px',
                    padding: '12px',
                    fontSize: '10px'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px'
                  }}>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      background: `${accentColor}20`,
                      color: accentColor,
                      borderRadius: '3px',
                      fontWeight: 'bold'
                    }}>
                      {isCommon ? '📞 COMMON' : '📱 BURNER'}
                    </span>
                    <span style={{ fontSize: '8px', opacity: 0.4 }}>
                      {activity.created_at ? new Date(activity.created_at).toLocaleTimeString() : ''}
                    </span>
                  </div>

                  <div style={{
                    color: accentColor,
                    fontWeight: 'bold',
                    marginBottom: '4px'
                  }}>
                    {activity.activity_type?.replace(/_/g, ' ').toUpperCase()}
                  </div>

                  {activity.content && (
                    <div style={{ opacity: 0.7 }}>
                      {activity.content}
                    </div>
                  )}

                  {activity.phone_number && (
                    <div style={{ fontSize: '9px', opacity: 0.4, marginTop: '4px' }}>
                      {activity.phone_number}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Bottom status bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 2 }}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 400,
          padding: '20px 60px',
          background: 'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '10px',
          opacity: 0.5,
          zIndex: 20
        }}
      >
        <div>TOTAL NFTs: {portals.reduce((sum, p) => sum + p.activeNFTs, 0)}</div>
        <div>SCENARIOS: {scenarios.length}</div>
        <div>PORTALS ACTIVE: {portals.length}</div>
      </motion.div>
    </div>
  );
};

export default VoidHub;
