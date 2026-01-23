import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function Lab() {
  const [type, setType] = useState('car');
  const [formData, setFormData] = useState({
    name: '',
    blockchain: 'solana',
    superpower: '',
    primaryColor: '#00ff41',
    secondaryColor: '#00d4ff',
  });
  
  const [carAttrs, setCarAttrs] = useState({
    speed: 85,
    handling: 85,
    acceleration: 85,
    durability: 85,
    powerLevel: 85
  });
  
  const [charAttrs, setCharAttrs] = useState({
    skill: 85,
    reaction_time: 85,
    strategy: 85,
    courage: 85,
    powerLevel: 85
  });
  
  const [minting, setMinting] = useState(false);
  const [result, setResult] = useState(null);

  const calculateRarity = (attrs) => {
    const values = Object.values(attrs);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    if (avg > 95) return 'legendary';
    if (avg > 90) return 'epic';
    if (avg > 85) return 'rare';
    return 'common';
  };

  const handleMint = async () => {
    if (!formData.name || !formData.superpower) {
      alert('Name and superpower are required!');
      return;
    }

    setMinting(true);
    setResult(null);

    try {
      const attributes = type === 'car' ? carAttrs : charAttrs;
      const tokenId = `${type.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      const response = await fetch('http://localhost:4000/api/nfts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token_id: tokenId,
          type: type,
          name: formData.name,
          blockchain: formData.blockchain,
          attributes: attributes,
          attention_matrix: generateAttentionMatrix(attributes),
          superpower: formData.superpower,
          visual_metadata: {
            primaryColor: formData.primaryColor,
            secondaryColor: formData.secondaryColor
          },
          rarity: calculateRarity(attributes),
          current_portal: 'automotion'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setResult({ success: true, nft: data.nft });
        // Reset form
        setFormData({ name: '', blockchain: 'solana', superpower: '', primaryColor: '#00ff41', secondaryColor: '#00d4ff' });
      } else {
        setResult({ success: false, error: data.error });
      }
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setMinting(false);
    }
  };

  const generateAttentionMatrix = (attrs) => {
    const normalized = {};
    if (type === 'car') {
      normalized.racing_aggression = attrs.speed / 100;
      normalized.risk_tolerance = attrs.acceleration / 100;
      normalized.strategic_thinking = attrs.handling / 100;
      normalized.endurance = attrs.durability / 100;
    } else {
      normalized.decision_speed = attrs.reaction_time / 100;
      normalized.risk_analysis = attrs.strategy / 100;
      normalized.skill_precision = attrs.skill / 100;
      normalized.mental_fortitude = attrs.courage / 100;
    }
    normalized.temperature = 0.8;
    normalized.top_p = 0.9;
    return normalized;
  };

  const attrs = type === 'car' ? carAttrs : charAttrs;
  const setAttrs = type === 'car' ? setCarAttrs : setCharAttrs;
  const rarity = calculateRarity(attrs);

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#e6e6e6', fontFamily: 'monospace' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '12px', letterSpacing: '0.25em', color: '#00ff41', marginBottom: '8px' }}>
            GREENBANAANAS
          </div>
          <h1 style={{ fontSize: '48px', margin: '0 0 8px 0', color: '#00ff41' }}>THE LAB</h1>
          <div style={{ opacity: 0.7 }}>NFT Forge • Mint Autonomous Entities</div>
        </div>

        {/* Type Selector */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
          <button
            onClick={() => setType('car')}
            style={{
              padding: '12px 24px',
              background: type === 'car' ? '#00ff41' : '#1a1a2e',
              color: type === 'car' ? '#0a0a0f' : '#e6e6e6',
              border: '1px solid ' + (type === 'car' ? '#00ff41' : '#333'),
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            🏎️ CAR
          </button>
          <button
            onClick={() => setType('character')}
            style={{
              padding: '12px 24px',
              background: type === 'character' ? '#00ff41' : '#1a1a2e',
              color: type === 'character' ? '#0a0a0f' : '#e6e6e6',
              border: '1px solid ' + (type === 'character' ? '#00ff41' : '#333'),
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            🦸 CHARACTER
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          
          {/* Form */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #2a2a35', borderRadius: '14px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '20px', color: '#00ff41' }}>Basic Info</h2>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#00ff41' }}>NAME</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder={type === 'car' ? 'Neon Racer' : 'Void Walker'}
                style={{ width: '100%', padding: '10px', background: '#0f0f15', border: '1px solid #333', borderRadius: '8px', color: '#e6e6e6', fontFamily: 'monospace' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#00ff41' }}>SUPERPOWER</label>
              <input
                type="text"
                value={formData.superpower}
                onChange={(e) => setFormData({...formData, superpower: e.target.value})}
                placeholder="Teleportation Burst"
                style={{ width: '100%', padding: '10px', background: '#0f0f15', border: '1px solid #333', borderRadius: '8px', color: '#e6e6e6', fontFamily: 'monospace' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#00ff41' }}>BLOCKCHAIN</label>
              <select
                value={formData.blockchain}
                onChange={(e) => setFormData({...formData, blockchain: e.target.value})}
                style={{ width: '100%', padding: '10px', background: '#0f0f15', border: '1px solid #333', borderRadius: '8px', color: '#e6e6e6', fontFamily: 'monospace' }}
              >
                <option value="solana">Solana</option>
                <option value="ethereum">Ethereum</option>
                <option value="cardano">Cardano</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#00ff41' }}>PRIMARY COLOR</label>
                <input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                  style={{ width: '100%', height: '40px', background: '#0f0f15', border: '1px solid #333', borderRadius: '8px', cursor: 'pointer' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#00ff41' }}>SECONDARY COLOR</label>
                <input
                  type="color"
                  value={formData.secondaryColor}
                  onChange={(e) => setFormData({...formData, secondaryColor: e.target.value})}
                  style={{ width: '100%', height: '40px', background: '#0f0f15', border: '1px solid #333', borderRadius: '8px', cursor: 'pointer' }}
                />
              </div>
            </div>

            <h2 style={{ marginTop: '32px', fontSize: '20px', color: '#00ff41' }}>Attributes</h2>
            
            {Object.keys(attrs).map(attr => (
              <div key={attr} style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '12px', color: '#00ff41', textTransform: 'uppercase' }}>
                    {attr.replace('_', ' ')}
                  </label>
                  <span style={{ color: '#00ff41' }}>{attrs[attr]}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={attrs[attr]}
                  onChange={(e) => setAttrs({...attrs, [attr]: parseInt(e.target.value)})}
                  style={{ width: '100%' }}
                />
              </div>
            ))}
          </div>

          {/* Preview */}
          <div>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #2a2a35', borderRadius: '14px', padding: '24px', marginBottom: '24px' }}>
              <h2 style={{ marginTop: 0, fontSize: '20px', color: '#00ff41' }}>Preview</h2>
              
              <div style={{ 
                padding: '32px', 
                background: 'linear-gradient(135deg, ' + formData.primaryColor + '22, ' + formData.secondaryColor + '22)',
                border: '2px solid ' + formData.primaryColor,
                borderRadius: '12px',
                marginBottom: '16px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                  {type === 'car' ? '🏎️' : '🦸'}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                  {formData.name || 'Unnamed'}
                </div>
                <div style={{ 
                  display: 'inline-block',
                  padding: '4px 12px',
                  background: rarity === 'legendary' ? '#ff9500' : rarity === 'epic' ? '#9d00ff' : rarity === 'rare' ? '#0080ff' : '#666',
                  borderRadius: '12px',
                  fontSize: '12px',
                  textTransform: 'uppercase',
                  fontWeight: 'bold'
                }}>
                  {rarity}
                </div>
              </div>

              <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '8px' }}>
                Type: {type.toUpperCase()}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '8px' }}>
                Blockchain: {formData.blockchain}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.7 }}>
                Superpower: {formData.superpower || 'Not set'}
              </div>
            </div>

            {/* Mint Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleMint}
              disabled={minting}
              style={{
                width: '100%',
                padding: '16px',
                background: minting ? '#666' : '#00ff41',
                color: '#0a0a0f',
                border: 'none',
                borderRadius: '12px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: minting ? 'not-allowed' : 'pointer',
                fontFamily: 'monospace'
              }}
            >
              {minting ? '⚡ MINTING...' : '🔨 MINT NFT'}
            </motion.button>

            {/* Result */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  background: result.success ? 'rgba(0,255,65,0.1)' : 'rgba(255,0,0,0.1)',
                  border: '1px solid ' + (result.success ? '#00ff41' : '#ff0000'),
                  borderRadius: '12px'
                }}
              >
                {result.success ? (
                  <>
                    <div style={{ color: '#00ff41', fontWeight: 'bold', marginBottom: '8px' }}>
                      ✅ Successfully Minted!
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8, wordBreak: 'break-all' }}>
                      Token ID: {result.nft.token_id}
                    </div>
                  </>
                ) : (
                  <div style={{ color: '#ff0000' }}>
                    ❌ Error: {result.error}
                  </div>
                )}
              </motion.div>
            )}

            {/* Link to Automotoverse */}
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <a 
                href="https://automotoverse.greenbanaanas.com" 
                style={{ color: '#00ff41', textDecoration: 'none', fontSize: '14px' }}
              >
                → View in Automotoverse
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
