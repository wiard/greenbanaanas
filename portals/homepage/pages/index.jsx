'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const FEATURED = {
  id: 'gazette',
  name: 'THE GAZETTE',
  url: 'https://gazette.greenbanaanas.com',
  icon: '📰',
  description: 'The Story Unfolds • Read • Chronicle',
  color: '#FDF5E6'
};

const CORE = [
  { id: 'park', name: 'THE PARK', url: 'https://park.greenbanaanas.com', icon: '🌳', description: 'Place Your Wagers', color: '#4CAF50', textColor: '#fff' },
  { id: 'wallet', name: 'WALLET', url: 'https://wallet.greenbanaanas.com', icon: '💰', description: 'Your $ECH Balance', color: '#1a3a1a', textColor: '#4CAF50' },
  { id: 'profile', name: 'PROFILE', url: 'https://profile.greenbanaanas.com', icon: '👤', description: 'Your Identity', color: '#0a2a3a', textColor: '#00d4ff' },
  { id: 'bank', name: 'THE BANK', url: 'https://bank.greenbanaanas.com', icon: '🏦', description: 'DeFi • Stake • Borrow', color: '#2a2a1a', textColor: '#FFD700' }
];

const PLAY = [
  { id: 'quest', name: 'QUEST TERMINAL', url: 'https://quest.greenbanaanas.com', icon: '🎮', description: 'Challenges & Missions', color: '#ff9500' },
  { id: 'automotoverse', name: 'AUTOMOTOVERSE', url: 'https://automotoverse.greenbanaanas.com', icon: '🏎️', description: 'AI Racing', color: '#00d4ff' },
  { id: 'burnerphone', name: 'BURNER PHONE', url: 'https://burnerphone.greenbanaanas.com', icon: '📱', description: 'Anonymous Triggers', color: '#ff0080' }
];

const OWN = [
  { id: 'blobsarbs', name: 'BLOBS & ARBS', url: 'https://blobs.greenbanaanas.com', icon: '⚖️', description: 'Own Matter & Laws', color: '#ff4444' },
  { id: 'playground', name: 'THE LAB', url: 'https://playground.greenbanaanas.com', icon: '🔬', description: 'Mint New Entities', color: '#9d00ff' }
];

const HOOD = [
  { id: 'worldengine', name: 'WORLD ENGINE', url: 'https://worldengine.greenbanaanas.com', icon: '🌍', description: 'Genesis Monitor', color: '#00ff88' },
  { id: 'unify', name: 'UNIFY', url: 'https://unify.greenbanaanas.com', icon: '🎬', description: "Director's View", color: '#fff' },
  { id: 'dashboard', name: 'DASHBOARD', url: 'https://dashboard.greenbanaanas.com', icon: '📊', description: 'Economy Flow', color: '#ffd700' },
  { id: 'void_hub', name: 'VOID HUB', url: 'https://world.greenbanaanas.com', icon: '✨', description: 'Central Nexus', color: '#00ff41' },
  { id: 'blockamotoverse', name: 'BLOCKAMOTO', url: 'https://blockamotoverse.greenbanaanas.com', icon: '🎩', description: 'Talk to Bitoshi', color: '#ffc400' },
  { id: 'hubs', name: 'THE HUBS', url: 'https://play.greenbanaanas.com', icon: '🚀', description: 'Play • Watch • Build', color: '#ff00ff' }
];

export default function Home() {
  const [fearIndex, setFearIndex] = useState(null);
  const [latestScene, setLatestScene] = useState(null);
  const [bankStats, setBankStats] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/park/fear-index')
      .then(r => r.json()).then(setFearIndex).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(news => news[0] && setLatestScene(news[0])).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/bank/stats')
      .then(r => r.json()).then(setBankStats).catch(() => {});
  }, []);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <motion.h1 
          style={styles.title}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          🍌 GREENBANAANAS
        </motion.h1>
        <p style={styles.subtitle}>The Metaverse Where Stories Own You</p>
        
        {fearIndex && (
          <div style={styles.fearWidget}>
            <span style={styles.fearLabel}>FEAR INDEX</span>
            <span style={{
              ...styles.fearValue,
              color: fearIndex.level === 'LOW' ? '#4CAF50' : 
                     fearIndex.level === 'RISING' ? '#FF9800' :
                     fearIndex.level === 'HIGH' ? '#f44336' : '#9C27B0'
            }}>
              {fearIndex.index} — {fearIndex.level}
            </span>
          </div>
        )}
      </header>

      {/* FEATURED: GAZETTE */}
      <motion.a
        href={FEATURED.url}
        style={styles.featuredCard}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
      >
        <div style={styles.featuredHeader}>
          <span style={styles.featuredIcon}>{FEATURED.icon}</span>
          <div>
            <h2 style={styles.featuredTitle}>{FEATURED.name}</h2>
            <p style={styles.featuredDesc}>{FEATURED.description}</p>
          </div>
        </div>
        
        {latestScene && (
          <div style={styles.latestScene}>
            <div style={styles.sceneLabel}>NOW PLAYING</div>
            <h3 style={styles.sceneTitle}>{latestScene.title}</h3>
            <p style={styles.sceneNarrative}>
              {latestScene.narrative?.substring(0, 200)}...
            </p>
            <div style={styles.sceneMeta}>
              📍 {latestScene.location_name} · 🔥 {Math.round(latestScene.tension * 100)}% tension
            </div>
          </div>
        )}
        <div style={styles.featuredCTA}>READ THE STORY →</div>
      </motion.a>

      {/* CORE: Park, Wallet, Profile, Bank */}
      <div style={styles.coreGrid}>
        {CORE.map(portal => (
          <motion.a
            key={portal.id}
            href={portal.url}
            style={{...styles.coreCard, background: portal.color, color: portal.textColor || '#fff'}}
            whileHover={{ scale: 1.03 }}
          >
            <span style={styles.coreIcon}>{portal.icon}</span>
            <h3 style={styles.coreTitle}>{portal.name}</h3>
            <p style={styles.coreDesc}>{portal.description}</p>
            {portal.id === 'bank' && bankStats && (
              <div style={styles.bankMini}>{parseFloat(bankStats.total_staked || 0).toLocaleString()} $ECH staked</div>
            )}
          </motion.a>
        ))}
      </div>

      {/* PLAY SECTION */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon}>🎮</span>
          <h2 style={styles.sectionTitle}>PLAY</h2>
          <div style={styles.sectionLine}></div>
        </div>
        <div style={styles.smallGrid}>
          {PLAY.map(portal => (
            <motion.a
              key={portal.id}
              href={portal.url}
              style={styles.smallCard}
              whileHover={{ scale: 1.05, boxShadow: `0 0 30px ${portal.color}40` }}
            >
              <span style={styles.smallIcon}>{portal.icon}</span>
              <h3 style={{ ...styles.smallName, color: portal.color }}>{portal.name}</h3>
              <p style={styles.smallDesc}>{portal.description}</p>
              <div style={{ ...styles.glow, background: portal.color }} />
            </motion.a>
          ))}
        </div>
      </section>

      {/* OWN SECTION */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon}>⚖️</span>
          <h2 style={styles.sectionTitle}>OWN</h2>
          <div style={styles.sectionLine}></div>
        </div>
        <div style={styles.smallGrid}>
          {OWN.map(portal => (
            <motion.a
              key={portal.id}
              href={portal.url}
              style={styles.smallCard}
              whileHover={{ scale: 1.05, boxShadow: `0 0 30px ${portal.color}40` }}
            >
              <span style={styles.smallIcon}>{portal.icon}</span>
              <h3 style={{ ...styles.smallName, color: portal.color }}>{portal.name}</h3>
              <p style={styles.smallDesc}>{portal.description}</p>
              <div style={{ ...styles.glow, background: portal.color }} />
            </motion.a>
          ))}
        </div>
      </section>

      {/* UNDER THE HOOD */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionIcon}>🔧</span>
          <h2 style={styles.sectionTitle}>UNDER THE HOOD</h2>
          <div style={styles.sectionLine}></div>
        </div>
        <div style={styles.hoodGrid}>
          {HOOD.map(portal => (
            <motion.a
              key={portal.id}
              href={portal.url}
              style={styles.hoodCard}
              whileHover={{ scale: 1.05 }}
            >
              <span style={styles.hoodIcon}>{portal.icon}</span>
              <span style={{ ...styles.hoodName, color: portal.color }}>{portal.name}</span>
            </motion.a>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        The metaverse is watching. Are you?
      </footer>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%)', padding: '2rem 1rem', fontFamily: 'system-ui, -apple-system, sans-serif', width: '100%', maxWidth: '100vw', overflowX: 'hidden', boxSizing: 'border-box' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  title: { fontSize: '3rem', fontWeight: 900, background: 'linear-gradient(90deg, #FFD700, #FFA500)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 },
  subtitle: { color: '#888', marginTop: '0.5rem', fontSize: '1.1rem', fontStyle: 'italic' },
  fearWidget: { display: 'inline-flex', alignItems: 'center', gap: '1rem', marginTop: '1rem', padding: '0.5rem 1.5rem', background: '#111', borderRadius: '100px' },
  fearLabel: { color: '#666', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em' },
  fearValue: { fontSize: '1rem', fontWeight: 700 },
  
  featuredCard: { display: 'block', maxWidth: '900px', margin: '0 auto 2rem', padding: '2rem', background: '#FDF5E6', borderRadius: '16px', textDecoration: 'none', color: '#1a1a1a', boxShadow: '0 20px 60px rgba(253, 245, 230, 0.2)' },
  featuredHeader: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '2px solid #1a1a1a', paddingBottom: '1rem' },
  featuredIcon: { fontSize: '3rem' },
  featuredTitle: { margin: 0, fontSize: '1.8rem', fontWeight: 900 },
  featuredDesc: { margin: '0.25rem 0 0', color: '#666' },
  latestScene: { marginBottom: '1.5rem' },
  sceneLabel: { fontSize: '0.7rem', fontWeight: 700, color: '#888', letterSpacing: '0.1em', marginBottom: '0.5rem' },
  sceneTitle: { margin: '0 0 0.5rem', fontSize: '1.5rem' },
  sceneNarrative: { margin: 0, fontStyle: 'italic', color: '#444', lineHeight: 1.6 },
  sceneMeta: { marginTop: '1rem', fontSize: '0.85rem', color: '#666' },
  featuredCTA: { display: 'inline-block', padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#FDF5E6', fontWeight: 700, borderRadius: '4px' },
  
  coreGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', maxWidth: '900px', margin: '0 auto 3rem', width: '100%', boxSizing: 'border-box' },
  coreCard: { display: 'block', padding: '1.5rem', borderRadius: '12px', textDecoration: 'none', textAlign: 'center' },
  coreIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' },
  coreTitle: { margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700 },
  coreDesc: { margin: 0, fontSize: '0.8rem', opacity: 0.9 },
  bankMini: { marginTop: '0.5rem', fontSize: '0.7rem', opacity: 0.8 },
  
  section: { maxWidth: '900px', margin: '0 auto 2rem' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' },
  sectionIcon: { fontSize: '1.5rem' },
  sectionTitle: { margin: 0, fontSize: '1rem', fontWeight: 700, color: '#888', letterSpacing: '0.1em' },
  sectionLine: { flex: 1, height: '1px', background: 'linear-gradient(90deg, #333, transparent)' },
  
  smallGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' },
  smallCard: { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', background: 'rgba(20, 20, 30, 0.8)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none', overflow: 'hidden' },
  smallIcon: { fontSize: '2rem', marginBottom: '0.75rem' },
  smallName: { margin: '0 0 0.25rem', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' },
  smallDesc: { margin: 0, fontSize: '0.75rem', color: '#888', textAlign: 'center' },
  glow: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', opacity: 0.6 },
  
  hoodGrid: { display: 'flex', flexWrap: 'wrap', gap: '0.75rem' },
  hoodCard: { display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(20, 20, 30, 0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', textDecoration: 'none' },
  hoodIcon: { fontSize: '1.25rem' },
  hoodName: { fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.05em' },
  
  footer: { textAlign: 'center', marginTop: '3rem', padding: '2rem', color: '#444', fontStyle: 'italic' }
};
