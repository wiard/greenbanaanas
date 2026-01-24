import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

// Blockamotoverse - Where Blockchain Becomes Territory
const Blockamotoverse = () => {
  const [wallet, setWallet] = useState(null);
  const [currentDistrict, setCurrentDistrict] = useState(null);
  const [blockData, setBlockData] = useState([]);
  const [aiEntities, setAiEntities] = useState([]);
  const [voidScenarios, setVoidScenarios] = useState([]);
  const [activePortal, setActivePortal] = useState('genesis');
  const [nftMakerOpen, setNftMakerOpen] = useState(false);
  const [burnerPhoneOpen, setBurnerPhoneOpen] = useState(false);
  const [systemStress, setSystemStress] = useState(0);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const wsRef = useRef(null);

  // Initialize Three.js scene
  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    
    camera.position.set(0, 50, 100);
    camera.lookAt(0, 0, 0);

    // Create blockchain grid (districts)
    const createDistrictGrid = () => {
      const gridSize = 50;
      const spacing = 10;
      
      for (let x = -gridSize; x < gridSize; x += spacing) {
        for (let z = -gridSize; z < gridSize; z += spacing) {
          // Each grid cell represents a block/district
          const geometry = new THREE.BoxGeometry(8, Math.random() * 5 + 1, 8);
          const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color().setHSL(Math.random() * 0.3 + 0.3, 0.8, 0.5),
            emissive: new THREE.Color(0x00ff00),
            emissiveIntensity: 0.1,
            transparent: true,
            opacity: 0.7,
            wireframe: Math.random() > 0.7
          });
          
          const cube = new THREE.Mesh(geometry, material);
          cube.position.set(x, 0, z);
          cube.userData.blockHeight = Math.floor(Math.random() * 20000000);
          cube.userData.transactions = Math.floor(Math.random() * 200);
          
          scene.add(cube);
        }
      }
    };

    // Add lights
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x00ff00, 1, 1000);
    pointLight.position.set(0, 100, 0);
    scene.add(pointLight);

    // Add fog for depth
    scene.fog = new THREE.FogExp2(0x000000, 0.01);

    createDistrictGrid();
    sceneRef.current = { scene, camera, renderer };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      // Rotate camera slowly
      camera.position.x = Math.sin(Date.now() * 0.0001) * 150;
      camera.position.z = Math.cos(Date.now() * 0.0001) * 150;
      camera.lookAt(0, 0, 0);
      
      // Pulse district cubes
      scene.children.forEach(child => {
        if (child instanceof THREE.Mesh && child.userData.blockHeight) {
          child.rotation.y += 0.001;
          child.material.emissiveIntensity = 0.1 + Math.sin(Date.now() * 0.001 + child.position.x) * 0.05;
        }
      });
      
      renderer.render(scene, camera);
    };
    
    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // WebSocket connection for real-time blockchain data
  useEffect(() => {
    // Simulated WebSocket for demo - replace with actual blockchain WebSocket
    const simulateBlockStream = () => {
      const interval = setInterval(() => {
        const newBlock = {
          height: Math.floor(Math.random() * 20000000),
          hash: '0x' + Math.random().toString(16).substring(2, 18),
          timestamp: Date.now(),
          transactions: Math.floor(Math.random() * 200),
          gasUsed: Math.floor(Math.random() * 15000000),
          difficulty: Math.random() * 1000000000000
        };
        
        setBlockData(prev => [newBlock, ...prev].slice(0, 50));
        
        // Calculate system stress from gas usage
        const stress = (newBlock.gasUsed / 15000000) * 100;
        setSystemStress(stress);
      }, 3000);
      
      return () => clearInterval(interval);
    };
    
    return simulateBlockStream();
  }, []);

  // Connect wallet
  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWallet(accounts[0]);
        
        // Load user's transaction history as owned parcels
        loadUserParcels(accounts[0]);
      } catch (error) {
        console.error('Wallet connection failed:', error);
      }
    } else {
      alert('Please install MetaMask to connect your wallet and claim districts!');
    }
  };

  const loadUserParcels = (address) => {
    // Simulated - in production, fetch actual transaction history
    const mockParcels = Array(5).fill(null).map((_, i) => ({
      district: Math.floor(Math.random() * 20000000),
      parcel: Math.floor(Math.random() * 100),
      claimedAt: Date.now() - Math.random() * 86400000 * 30
    }));
    
    console.log('Loaded parcels for', address, mockParcels);
  };

  // NFT Maker - Create AI Entities
  const createAiEntity = (entityData) => {
    const newEntity = {
      id: Date.now(),
      name: entityData.name,
      type: entityData.type, // trader, explorer, builder, historian
      attentionMatrix: generateAttentionMatrix(),
      homeDistrict: currentDistrict?.height || 0,
      resources: 100,
      level: 1,
      memories: [],
      specialization: entityData.type
    };
    
    setAiEntities(prev => [...prev, newEntity]);
    setNftMakerOpen(false);
    
    // Mint actual NFT (would call smart contract)
    console.log('Minting AI Entity NFT:', newEntity);
  };

  const generateAttentionMatrix = () => {
    // Generate transformer-style attention weights for blockchain data interpretation
    return {
      gasPrice: Math.random(),
      blockTime: Math.random(),
      transactionVolume: Math.random(),
      contractCalls: Math.random(),
      tokenTransfers: Math.random()
    };
  };

  // Burner Phone VOID Strategy
  const createVoidScenario = (phoneInput) => {
    // Generate scenario from burner phone number/input
    const hash = phoneInput.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    const scenarios = [
      'The DAO Hack Relived',
      'Flash Loan Attack Zone',
      'MEV Dark Forest',
      'NFT Mint Rush Chaos',
      'Gas War Battlefield',
      'Whale Migration Event',
      'Smart Contract Exploit Wasteland',
      'Historic Airdrop Paradise',
      'Chain Reorg Earthquake',
      'Mempool Storm Surge'
    ];
    
    const scenario = {
      id: Date.now(),
      name: scenarios[hash % scenarios.length],
      phoneNumber: phoneInput,
      districtRange: [hash % 20000000, (hash + 1000) % 20000000],
      difficulty: Math.floor(hash % 5) + 1,
      rewards: {
        resources: hash % 1000,
        experience: hash % 500
      },
      environmentalEffects: {
        stress: (hash % 100) / 100,
        volatility: (hash % 80) / 100,
        anomalies: hash % 10
      },
      activeUntil: Date.now() + (hash % 3600000) // Up to 1 hour
    };
    
    setVoidScenarios(prev => [...prev, scenario]);
    setBurnerPhoneOpen(false);
    
    console.log('VOID Scenario Created:', scenario);
  };

  // Portal Navigation
  const portals = {
    genesis: { name: 'Genesis Portal', district: 0, description: 'The beginning of all chains' },
    mempool: { name: 'Mempool Observatory', description: 'Witness pending transactions' },
    timechain: { name: 'Timechain Navigator', description: 'Browse blockchain history' },
    defi: { name: 'DeFi Trading Floor', description: 'Execute swaps as game mechanics' },
    consensus: { name: 'Consensus Chamber', description: 'Watch validation in real-time' },
    void: { name: 'VOID Scenarios', description: 'Enter burner phone generated worlds' }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: '#000',
      fontFamily: '"JetBrains Mono", "Courier New", monospace',
      position: 'relative'
    }}>
      {/* Three.js Canvas */}
      <canvas 
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1
        }}
      />

      {/* UI Overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 10,
        pointerEvents: 'none'
      }}>
        {/* Header */}
        <div style={{
          position: 'absolute',
          top: 20,
          left: 0,
          right: 0,
          textAlign: 'center',
          pointerEvents: 'auto'
        }}>
          <h1 style={{
            fontSize: '3em',
            background: 'linear-gradient(45deg, #00ff00, #00ffff, #00ff00)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(0, 255, 0, 0.5)',
            fontWeight: 900,
            letterSpacing: '0.1em',
            marginBottom: 10,
            animation: 'pulse 2s ease-in-out infinite'
          }}>
            BLOCKAMOTOVERSE
          </h1>
          <p style={{
            color: '#0ff',
            fontSize: '1.2em',
            textShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
            fontStyle: 'italic'
          }}>
            "Some inventions are more like discoveries" - Bitoshi Blockamoto
          </p>
        </div>

        {/* Wallet Connection */}
        <div style={{
          position: 'absolute',
          top: 20,
          right: 20,
          pointerEvents: 'auto'
        }}>
          {!wallet ? (
            <button onClick={connectWallet} style={{
              background: 'linear-gradient(135deg, #00ff00, #00cc00)',
              border: '2px solid #0f0',
              padding: '12px 24px',
              color: '#000',
              fontSize: '1em',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(0, 255, 0, 0.4)',
              transition: 'all 0.3s',
              fontFamily: 'inherit'
            }}
            onMouseOver={e => e.target.style.boxShadow = '0 0 30px rgba(0, 255, 0, 0.8)'}
            onMouseOut={e => e.target.style.boxShadow = '0 0 20px rgba(0, 255, 0, 0.4)'}
            >
              CONNECT WALLET
            </button>
          ) : (
            <div style={{
              background: 'rgba(0, 0, 0, 0.9)',
              border: '2px solid #0f0',
              padding: '12px 20px',
              color: '#0f0',
              boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)'
            }}>
              <div style={{ fontSize: '0.9em', marginBottom: 5 }}>CONNECTED</div>
              <div style={{ fontFamily: 'monospace' }}>
                {wallet.substring(0, 6)}...{wallet.substring(38)}
              </div>
            </div>
          )}
        </div>

        {/* System Stress Monitor */}
        <div style={{
          position: 'absolute',
          top: 120,
          right: 20,
          background: 'rgba(0, 0, 0, 0.9)',
          border: '2px solid #0f0',
          padding: 15,
          minWidth: 200,
          boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
          pointerEvents: 'auto'
        }}>
          <div style={{ color: '#0f0', marginBottom: 10, fontSize: '1.1em', fontWeight: 'bold' }}>
            NETWORK STRESS
          </div>
          <div style={{ 
            width: '100%', 
            height: 20, 
            background: '#001100',
            border: '1px solid #0f0',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: '100%',
              width: `${systemStress}%`,
              background: systemStress > 70 ? '#ff0000' : systemStress > 40 ? '#ffff00' : '#00ff00',
              boxShadow: '0 0 10px currentColor',
              transition: 'all 0.5s'
            }} />
          </div>
          <div style={{ color: '#0ff', marginTop: 5, fontSize: '0.9em' }}>
            {systemStress.toFixed(1)}% - {systemStress > 70 ? 'CRITICAL' : systemStress > 40 ? 'ELEVATED' : 'STABLE'}
          </div>
        </div>

        {/* Portal Navigation */}
        <div style={{
          position: 'absolute',
          left: 20,
          top: 120,
          background: 'rgba(0, 0, 0, 0.9)',
          border: '2px solid #0f0',
          padding: 20,
          maxWidth: 300,
          boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
          pointerEvents: 'auto'
        }}>
          <div style={{ color: '#0f0', marginBottom: 15, fontSize: '1.2em', fontWeight: 'bold' }}>
            PORTALS
          </div>
          {Object.entries(portals).map(([key, portal]) => (
            <div 
              key={key}
              onClick={() => setActivePortal(key)}
              style={{
                padding: '10px',
                marginBottom: 8,
                background: activePortal === key ? 'rgba(0, 255, 0, 0.2)' : 'transparent',
                border: `1px solid ${activePortal === key ? '#0ff' : '#0f0'}`,
                cursor: 'pointer',
                transition: 'all 0.3s',
                color: activePortal === key ? '#0ff' : '#0f0'
              }}
              onMouseOver={e => {
                e.currentTarget.style.background = 'rgba(0, 255, 0, 0.2)';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 255, 0, 0.5)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = activePortal === key ? 'rgba(0, 255, 0, 0.2)' : 'transparent';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: 3 }}>{portal.name}</div>
              <div style={{ fontSize: '0.8em', opacity: 0.8 }}>{portal.description}</div>
            </div>
          ))}
        </div>

        {/* Live Block Feed */}
        <div style={{
          position: 'absolute',
          right: 20,
          bottom: 20,
          background: 'rgba(0, 0, 0, 0.9)',
          border: '2px solid #0f0',
          padding: 15,
          width: 300,
          maxHeight: 400,
          overflow: 'auto',
          boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
          pointerEvents: 'auto'
        }}>
          <div style={{ color: '#0f0', marginBottom: 10, fontSize: '1.1em', fontWeight: 'bold' }}>
            LIVE DISTRICTS
          </div>
          {blockData.slice(0, 10).map((block, i) => (
            <div key={i} style={{
              padding: '8px',
              marginBottom: 6,
              background: 'rgba(0, 255, 0, 0.05)',
              border: '1px solid #0f0',
              fontSize: '0.85em',
              animation: 'slideIn 0.5s'
            }}>
              <div style={{ color: '#0ff', fontWeight: 'bold' }}>
                District #{block.height}
              </div>
              <div style={{ color: '#0f0', marginTop: 3 }}>
                {block.transactions} parcels
              </div>
              <div style={{ color: '#0f0', fontSize: '0.9em', opacity: 0.7 }}>
                {block.hash.substring(0, 16)}...
              </div>
            </div>
          ))}
        </div>

        {/* Action Bar */}
        <div style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          display: 'flex',
          gap: 15,
          pointerEvents: 'auto'
        }}>
          <button onClick={() => setNftMakerOpen(true)} style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid #0f0',
            padding: '15px 25px',
            color: '#0f0',
            fontSize: '1.1em',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(0, 255, 0, 0.4)',
            transition: 'all 0.3s',
            fontFamily: 'inherit'
          }}
          onMouseOver={e => {
            e.target.style.background = 'rgba(0, 255, 0, 0.1)';
            e.target.style.boxShadow = '0 0 25px rgba(0, 255, 0, 0.6)';
          }}
          onMouseOut={e => {
            e.target.style.background = 'rgba(0, 0, 0, 0.9)';
            e.target.style.boxShadow = '0 0 15px rgba(0, 255, 0, 0.4)';
          }}
          >
            CREATE AI ENTITY
          </button>

          <button onClick={() => setBurnerPhoneOpen(true)} style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid #ff00ff',
            padding: '15px 25px',
            color: '#ff00ff',
            fontSize: '1.1em',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(255, 0, 255, 0.4)',
            transition: 'all 0.3s',
            fontFamily: 'inherit'
          }}
          onMouseOver={e => {
            e.target.style.background = 'rgba(255, 0, 255, 0.1)';
            e.target.style.boxShadow = '0 0 25px rgba(255, 0, 255, 0.6)';
          }}
          onMouseOut={e => {
            e.target.style.background = 'rgba(0, 0, 0, 0.9)';
            e.target.style.boxShadow = '0 0 15px rgba(255, 0, 255, 0.4)';
          }}
          >
            BURNER PHONE VOID
          </button>

          <div style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid #0ff',
            padding: '15px 20px',
            color: '#0ff',
            boxShadow: '0 0 15px rgba(0, 255, 255, 0.4)'
          }}>
            <div style={{ fontSize: '0.9em', opacity: 0.8 }}>AI ENTITIES</div>
            <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>{aiEntities.length}</div>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid #ff00ff',
            padding: '15px 20px',
            color: '#ff00ff',
            boxShadow: '0 0 15px rgba(255, 0, 255, 0.4)'
          }}>
            <div style={{ fontSize: '0.9em', opacity: 0.8 }}>VOID SCENARIOS</div>
            <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>{voidScenarios.length}</div>
          </div>
        </div>

        {/* NFT Maker Modal */}
        {nftMakerOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}>
            <div style={{
              background: '#000',
              border: '3px solid #0f0',
              padding: 40,
              maxWidth: 600,
              width: '90%',
              boxShadow: '0 0 50px rgba(0, 255, 0, 0.5)'
            }}>
              <h2 style={{ color: '#0f0', marginBottom: 30, fontSize: '2em' }}>CREATE AI ENTITY</h2>
              
              <div style={{ marginBottom: 20 }}>
                <label style={{ color: '#0ff', display: 'block', marginBottom: 8 }}>Entity Name</label>
                <input 
                  type="text"
                  id="entity-name"
                  placeholder="Enter entity name..."
                  style={{
                    width: '100%',
                    padding: 12,
                    background: '#001100',
                    border: '2px solid #0f0',
                    color: '#0f0',
                    fontSize: '1.1em',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div style={{ marginBottom: 30 }}>
                <label style={{ color: '#0ff', display: 'block', marginBottom: 8 }}>Specialization</label>
                <select id="entity-type" style={{
                  width: '100%',
                  padding: 12,
                  background: '#001100',
                  border: '2px solid #0f0',
                  color: '#0f0',
                  fontSize: '1.1em',
                  fontFamily: 'inherit'
                }}>
                  <option value="trader">Trader - DeFi focused</option>
                  <option value="explorer">Explorer - Frontier districts</option>
                  <option value="builder">Builder - Contract deployment</option>
                  <option value="historian">Historian - Archive curator</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 15 }}>
                <button onClick={() => {
                  const name = document.getElementById('entity-name').value;
                  const type = document.getElementById('entity-type').value;
                  if (name) {
                    createAiEntity({ name, type });
                  }
                }} style={{
                  flex: 1,
                  padding: '15px',
                  background: 'linear-gradient(135deg, #00ff00, #00cc00)',
                  border: '2px solid #0f0',
                  color: '#000',
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(0, 255, 0, 0.5)',
                  fontFamily: 'inherit'
                }}>
                  MINT ENTITY
                </button>

                <button onClick={() => setNftMakerOpen(false)} style={{
                  flex: 1,
                  padding: '15px',
                  background: 'transparent',
                  border: '2px solid #f00',
                  color: '#f00',
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}>
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Burner Phone VOID Modal */}
        {burnerPhoneOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}>
            <div style={{
              background: '#000',
              border: '3px solid #ff00ff',
              padding: 40,
              maxWidth: 600,
              width: '90%',
              boxShadow: '0 0 50px rgba(255, 0, 255, 0.5)'
            }}>
              <h2 style={{ color: '#ff00ff', marginBottom: 20, fontSize: '2em' }}>BURNER PHONE VOID</h2>
              <p style={{ color: '#0ff', marginBottom: 30, fontSize: '1.1em' }}>
                Enter a phone number or seed to generate a unique VOID scenario. The blockchain will manifest your chaos.
              </p>
              
              <div style={{ marginBottom: 30 }}>
                <label style={{ color: '#ff00ff', display: 'block', marginBottom: 8 }}>Phone Number / Seed</label>
                <input 
                  type="text"
                  id="burner-input"
                  placeholder="+1234567890 or any seed..."
                  style={{
                    width: '100%',
                    padding: 12,
                    background: '#110011',
                    border: '2px solid #ff00ff',
                    color: '#ff00ff',
                    fontSize: '1.1em',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 15 }}>
                <button onClick={() => {
                  const input = document.getElementById('burner-input').value;
                  if (input) {
                    createVoidScenario(input);
                  }
                }} style={{
                  flex: 1,
                  padding: '15px',
                  background: 'linear-gradient(135deg, #ff00ff, #cc00cc)',
                  border: '2px solid #ff00ff',
                  color: '#000',
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(255, 0, 255, 0.5)',
                  fontFamily: 'inherit'
                }}>
                  MANIFEST VOID
                </button>

                <button onClick={() => setBurnerPhoneOpen(false)} style={{
                  flex: 1,
                  padding: '15px',
                  background: 'transparent',
                  border: '2px solid #f00',
                  color: '#f00',
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}>
                  CANCEL
                </button>
              </div>

              {voidScenarios.length > 0 && (
                <div style={{ marginTop: 30, borderTop: '1px solid #ff00ff', paddingTop: 20 }}>
                  <h3 style={{ color: '#ff00ff', marginBottom: 15 }}>Active VOID Scenarios</h3>
                  {voidScenarios.map(scenario => (
                    <div key={scenario.id} style={{
                      padding: 12,
                      marginBottom: 10,
                      background: 'rgba(255, 0, 255, 0.1)',
                      border: '1px solid #ff00ff',
                      color: '#ff00ff'
                    }}>
                      <div style={{ fontWeight: 'bold', fontSize: '1.1em' }}>{scenario.name}</div>
                      <div style={{ fontSize: '0.9em', marginTop: 5 }}>
                        Districts {scenario.districtRange[0]} - {scenario.districtRange[1]}
                      </div>
                      <div style={{ fontSize: '0.85em', marginTop: 3, opacity: 0.8 }}>
                        Difficulty: {'★'.repeat(scenario.difficulty)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Entities Panel */}
        {aiEntities.length > 0 && (
          <div style={{
            position: 'absolute',
            left: 20,
            bottom: 180,
            background: 'rgba(0, 0, 0, 0.95)',
            border: '2px solid #0ff',
            padding: 20,
            maxWidth: 300,
            maxHeight: 300,
            overflow: 'auto',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.4)',
            pointerEvents: 'auto'
          }}>
            <h3 style={{ color: '#0ff', marginBottom: 15, fontSize: '1.2em' }}>YOUR AI ENTITIES</h3>
            {aiEntities.map(entity => (
              <div key={entity.id} style={{
                padding: 12,
                marginBottom: 10,
                background: 'rgba(0, 255, 255, 0.1)',
                border: '1px solid #0ff'
              }}>
                <div style={{ color: '#0ff', fontWeight: 'bold', marginBottom: 5 }}>
                  {entity.name}
                </div>
                <div style={{ color: '#0f0', fontSize: '0.9em' }}>
                  {entity.specialization.toUpperCase()} • Level {entity.level}
                </div>
                <div style={{ color: '#0f0', fontSize: '0.85em', marginTop: 5 }}>
                  Home: District #{entity.homeDistrict}
                </div>
                <div style={{ color: '#0f0', fontSize: '0.85em' }}>
                  Resources: {entity.resources}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        @keyframes slideIn {
          from {
            transform: translateX(20px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        * {
          scrollbar-width: thin;
          scrollbar-color: #0f0 #000;
        }

        *::-webkit-scrollbar {
          width: 8px;
        }

        *::-webkit-scrollbar-track {
          background: #000;
        }

        *::-webkit-scrollbar-thumb {
          background: #0f0;
          border: 1px solid #000;
        }

        input:focus, select:focus, button:focus {
          outline: 2px solid #0ff;
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
};

export default Blockamotoverse;