import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AutomotoversePortal = () => {
  const [nfts, setNfts] = useState([]);
  const [selectedNFT, setSelectedNFT] = useState(null);
  const [activities, setActivities] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('grid');
  const [activatingPower, setActivatingPower] = useState(null);
  const wsRef = useRef(null);
  const canvasRef = useRef(null);

  // Fetch NFTs from API
  useEffect(() => {
    const fetchNFTs = async () => {
      try {
        const response = await fetch('https://world.greenbanaanas.com/api/nfts');
        const data = await response.json();
        if (data.success) {
          setNfts(data.nfts);
        }
      } catch (error) {
        console.error('Error fetching NFTs:', error);
      }
    };

    fetchNFTs();
    const interval = setInterval(fetchNFTs, 10000);
    return () => clearInterval(interval);
  }, []);

  // Neural grid background animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const nodes = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
    }));

    let animationId;
    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(0, 255, 65, 0.1)';
      ctx.lineWidth = 1;
      
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach(node => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        ctx.beginPath();
        ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#00ff41';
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

  // WebSocket connection
  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket('wss://world.greenbanaanas.com/ws');
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        
        if (message.type === 'nft_minted') {
          setNfts(prev => [message.data, ...prev]);
          addActivity(`🎨 ${message.data.name} spawned with ${message.data.superpower || 'unknown power'}`);
        }
      };

      ws.onerror = () => setWsConnected(false);
      ws.onclose = () => {
        setWsConnected(false);
        setTimeout(connectWebSocket, 3000);
      };
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const addActivity = (text) => {
    setActivities(prev => [{
      id: Date.now(),
      text,
      timestamp: new Date()
    }, ...prev].slice(0, 50));
  };

  const getTypeColor = (type) => {
    return type === 'car' ? '#00ff41' : '#ff0080';
  };

  const getRarityColor = (rarity) => {
    switch(rarity) {
      case 'legendary': return '#FFD700';
      case 'epic': return '#9d00ff';
      case 'rare': return '#00d4ff';
      default: return '#00ff41';
    }
  };

  const activateSuperpower = async (nft) => {
    if (!nft.superpower) return;
    
    setActivatingPower(nft.id);
    addActivity(`⚡ ${nft.name} activating ${nft.superpower}!`);
    
    // Simulate power activation
    setTimeout(() => {
      setActivatingPower(null);
      addActivity(`💥 ${nft.name}'s ${nft.superpower} complete!`);
    }, 2000);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#0a0a0f',
      color: '#00ff41',
      fontFamily: '"Orbitron", "JetBrains Mono", monospace',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Neural network background */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0
        }}
      />

      {/* CRT scanlines */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.15) 1px, transparent 1px, transparent 2px)',
        pointerEvents: 'none',
        zIndex: 10,
        opacity: 0.3
      }} />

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
          padding: '30px 50px',
          background: 'linear-gradient(180deg, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0) 100%)',
          zIndex: 20,
          borderBottom: '1px solid #00ff4120'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{
              fontSize: '12px',
              letterSpacing: '0.3em',
              opacity: 0.6,
              marginBottom: '8px',
              fontFamily: 'JetBrains Mono'
            }}>
              GREENBANAANAS NEURAL NETWORK
            </div>
            <div style={{
              fontSize: '42px',
              fontWeight: '700',
              letterSpacing: '0.05em',
              background: 'linear-gradient(90deg, #00ff41 0%, #00d4ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: 'none'
            }}>
              AUTOMOTOVERSE
            </div>
            <div style={{
              fontSize: '11px',
              opacity: 0.5,
              marginTop: '6px',
              letterSpacing: '0.2em',
              fontFamily: 'JetBrains Mono'
            }}>
              HOT ROD SUPERHEROES • AUTONOMOUS AI ENTITIES
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <motion.div
              animate={{ opacity: wsConnected ? [0.5, 1, 0.5] : 0.3 }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '11px',
                fontFamily: 'JetBrains Mono'
              }}
            >
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: wsConnected ? '#00ff41' : '#ff0080',
                boxShadow: wsConnected ? '0 0 15px #00ff41' : 'none'
              }} />
              {wsConnected ? 'NEURAL LINK ACTIVE' : 'RECONNECTING...'}
            </motion.div>
            <div style={{
              fontSize: '10px',
              opacity: 0.4,
              marginTop: '8px',
              fontFamily: 'JetBrains Mono'
            }}>
              {nfts.length} AUTONOMOUS ENTITIES
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '20px',
          marginTop: '25px',
          fontFamily: 'JetBrains Mono'
        }}>
          {['grid', 'activity'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: activeTab === tab ? '#00ff4120' : 'transparent',
                border: `1px solid ${activeTab === tab ? '#00ff41' : '#00ff4130'}`,
                color: activeTab === tab ? '#00ff41' : '#00ff4160',
                padding: '10px 20px',
                fontSize: '11px',
                letterSpacing: '0.2em',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textTransform: 'uppercase',
                fontFamily: 'JetBrains Mono',
                fontWeight: '600'
              }}
            >
              {tab === 'grid' ? '⚡ NEURAL GRID' : '📡 ACTIVITY STREAM'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Main Content */}
      <div style={{
        position: 'absolute',
        top: '200px',
        left: '50px',
        right: '50px',
        bottom: '50px',
        zIndex: 5,
        overflowY: 'auto'
      }}>
        <AnimatePresence mode="wait">
          {activeTab === 'grid' && (
            <motion.div
              key="grid"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                gap: '25px'
              }}
            >
              {nfts.map((nft, index) => {
                const rarityColor = getRarityColor(nft.rarity);
                const typeColor = getTypeColor(nft.type);
                const primaryColor = nft.visual_metadata?.primaryColor || typeColor;
                
                return (
                  <motion.div
                    key={nft.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    onClick={() => setSelectedNFT(selectedNFT?.id === nft.id ? null : nft)}
                    style={{
                      background: 'rgba(0, 255, 65, 0.03)',
                      border: `2px solid ${selectedNFT?.id === nft.id ? primaryColor : '#00ff4120'}`,
                      borderRadius: '12px',
                      padding: '25px',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.3s ease',
                      boxShadow: selectedNFT?.id === nft.id ? `0 0 30px ${primaryColor}40` : 'none'
                    }}
                  >
                    {/* Rarity Badge */}
                    {nft.rarity && (
                      <div style={{
                        position: 'absolute',
                        top: '15px',
                        right: '15px',
                        background: rarityColor,
                        color: '#0a0a0f',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '9px',
                        fontWeight: '700',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        fontFamily: 'JetBrains Mono',
                        boxShadow: `0 0 20px ${rarityColor}80`
                      }}>
                        {nft.rarity}
                      </div>
                    )}

                    {/* Activity pulse */}
                    <motion.div
                      animate={{
                        opacity: [0.3, 0.7, 0.3],
                        scale: [1, 1.2, 1]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut'
                      }}
                      style={{
                        position: 'absolute',
                        top: '20px',
                        left: '20px',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: primaryColor,
                        boxShadow: `0 0 20px ${primaryColor}`
                      }}
                    />

                    <div style={{
                      fontSize: '9px',
                      letterSpacing: '0.2em',
                      color: typeColor,
                      marginBottom: '12px',
                      marginTop: '10px',
                      fontFamily: 'JetBrains Mono',
                      fontWeight: '600'
                    }}>
                      {nft.type.toUpperCase()} • {nft.blockchain.toUpperCase()}
                    </div>

                    <div style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      marginBottom: '8px',
                      color: '#fff',
                      letterSpacing: '0.03em'
                    }}>
                      {nft.name}
                    </div>

                    <div style={{
                      fontSize: '10px',
                      opacity: 0.5,
                      marginBottom: '15px',
                      fontFamily: 'JetBrains Mono'
                    }}>
                      {nft.token_id}
                    </div>

                    {/* Superpower Display */}
                    {nft.superpower && (
                      <div style={{
                        background: `${primaryColor}15`,
                        border: `1px solid ${primaryColor}40`,
                        borderRadius: '8px',
                        padding: '12px',
                        marginBottom: '15px'
                      }}>
                        <div style={{
                          fontSize: '8px',
                          opacity: 0.6,
                          marginBottom: '6px',
                          fontFamily: 'JetBrains Mono',
                          letterSpacing: '0.15em'
                        }}>
                          SUPERPOWER
                        </div>
                        <div style={{
                          fontSize: '14px',
                          color: primaryColor,
                          fontWeight: '600',
                          letterSpacing: '0.05em'
                        }}>
                          ⚡ {nft.superpower}
                        </div>
                      </div>
                    )}

                    {/* Visual Metadata */}
                    {nft.visual_metadata && Object.keys(nft.visual_metadata).length > 0 && (
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginBottom: '15px',
                        flexWrap: 'wrap'
                      }}>
                        {nft.visual_metadata.primaryColor && (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '9px',
                            fontFamily: 'JetBrains Mono'
                          }}>
                            <div style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '3px',
                              background: nft.visual_metadata.primaryColor,
                              border: '1px solid #00ff4140',
                              boxShadow: `0 0 10px ${nft.visual_metadata.primaryColor}60`
                            }} />
                            PRIMARY
                          </div>
                        )}
                        {nft.visual_metadata.specialEffects && (
                          <div style={{
                            fontSize: '9px',
                            opacity: 0.7,
                            fontFamily: 'JetBrains Mono',
                            background: 'rgba(0, 255, 65, 0.1)',
                            padding: '4px 8px',
                            borderRadius: '4px'
                          }}>
                            {nft.visual_metadata.specialEffects.replace(/_/g, ' ').toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Attributes */}
                    {nft.attributes && Object.keys(nft.attributes).length > 0 && (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: '10px',
                        marginBottom: '15px'
                      }}>
                        {Object.entries(nft.attributes).slice(0, 4).map(([key, value]) => (
                          <div
                            key={key}
                            style={{
                              background: 'rgba(0, 255, 65, 0.05)',
                              padding: '8px',
                              borderRadius: '4px',
                              fontSize: '9px',
                              fontFamily: 'JetBrains Mono'
                            }}
                          >
                            <div style={{ opacity: 0.5, marginBottom: '3px' }}>
                              {key.toUpperCase()}
                            </div>
                            <div style={{ color: '#00ff41', fontWeight: '600' }}>
                              {typeof value === 'number' ? value : value.toString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Activate Superpower Button */}
                    {nft.superpower && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          activateSuperpower(nft);
                        }}
                        disabled={activatingPower === nft.id}
                        style={{
                          width: '100%',
                          background: activatingPower === nft.id 
                            ? `${primaryColor}80` 
                            : `${primaryColor}20`,
                          border: `1px solid ${primaryColor}`,
                          color: primaryColor,
                          padding: '12px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '600',
                          letterSpacing: '0.1em',
                          cursor: activatingPower === nft.id ? 'not-allowed' : 'pointer',
                          transition: 'all 0.3s ease',
                          fontFamily: 'JetBrains Mono',
                          marginBottom: '12px',
                          textTransform: 'uppercase'
                        }}
                      >
                        {activatingPower === nft.id ? '⚡ ACTIVATING...' : '⚡ ACTIVATE POWER'}
                      </button>
                    )}

                    {/* Current Portal */}
                    <div style={{
                      fontSize: '9px',
                      opacity: 0.4,
                      fontFamily: 'JetBrains Mono',
                      borderTop: '1px solid #00ff4110',
                      paddingTop: '12px'
                    }}>
                      LOCATION: {nft.current_portal?.toUpperCase() || 'VOID'}
                    </div>

                    {/* Expanded view */}
                    <AnimatePresence>
                      {selectedNFT?.id === nft.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          style={{
                            marginTop: '20px',
                            paddingTop: '20px',
                            borderTop: '1px solid #00ff4120'
                          }}
                        >
                          <div style={{
                            fontSize: '10px',
                            marginBottom: '12px',
                            fontFamily: 'JetBrains Mono',
                            color: '#00d4ff',
                            letterSpacing: '0.15em'
                          }}>
                            ATTENTION MATRIX CONFIGURATION
                          </div>
                          <div style={{
                            background: 'rgba(0, 212, 255, 0.05)',
                            padding: '12px',
                            borderRadius: '6px',
                            fontSize: '9px',
                            fontFamily: 'monospace',
                            color: '#00d4ff',
                            maxHeight: '150px',
                            overflowY: 'auto'
                          }}>
                            <pre style={{ margin: 0 }}>
                              {JSON.stringify(nft.attention_matrix, null, 2)}
                            </pre>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              style={{
                background: 'rgba(0, 255, 65, 0.03)',
                border: '1px solid #00ff4120',
                borderRadius: '8px',
                padding: '30px',
                maxWidth: '900px',
                margin: '0 auto'
              }}
            >
              <div style={{
                fontSize: '14px',
                marginBottom: '25px',
                letterSpacing: '0.2em',
                fontFamily: 'JetBrains Mono',
                color: '#00ff41'
              }}>
                LIVE ACTIVITY STREAM
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                maxHeight: '600px',
                overflowY: 'auto'
              }}>
                {activities.length === 0 ? (
                  <div style={{
                    fontSize: '11px',
                    opacity: 0.3,
                    textAlign: 'center',
                    padding: '40px',
                    fontFamily: 'JetBrains Mono'
                  }}>
                    Waiting for neural activity...
                  </div>
                ) : (
                  activities.map((activity) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      style={{
                        background: 'rgba(0, 255, 65, 0.05)',
                        border: '1px solid #00ff4110',
                        borderRadius: '6px',
                        padding: '15px',
                        fontSize: '11px',
                        fontFamily: 'JetBrains Mono'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '8px'
                      }}>
                        <span style={{ color: '#00ff41' }}>{activity.text}</span>
                        <span style={{ opacity: 0.4, fontSize: '9px' }}>
                          {activity.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom status bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '15px 50px',
          background: 'linear-gradient(0deg, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '9px',
          opacity: 0.5,
          zIndex: 20,
          fontFamily: 'JetBrains Mono',
          borderTop: '1px solid #00ff4110'
        }}
      >
        <div>TOTAL ENTITIES: {nfts.length}</div>
        <div>EPIC TIER: {nfts.filter(n => n.rarity === 'epic').length}</div>
        <div>SUPERPOWERED: {nfts.filter(n => n.superpower).length}</div>
      </motion.div>
    </div>
  );
};

export default AutomotoversePortal;
