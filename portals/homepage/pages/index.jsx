'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const PORTALS = [
  {
    id: 'gazette',
    name: 'THE GAZETTE',
    url: 'https://gazette.greenbanaanas.com',
    icon: '📰',
    description: 'The Story Unfolds • Read • Chronicle',
    color: '#FDF5E6',
    textColor: '#1a1a1a',
    featured: true
  },
  {
    id: 'park',
    name: 'THE PARK',
    url: 'https://park.greenbanaanas.com',
    icon: '🌳',
    description: 'Place Your Wagers • Risk Everything',
    color: '#4CAF50',
    textColor: '#fff'
  },
  {
    id: 'wallet',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    name: 'WALLET',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    url: 'https://wallet.greenbanaanas.com',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    icon: '💰',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    description: 'Your $ECH • Track Everything',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    color: '#1a3a1a',
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
    textColor: '#4CAF50'
  },
  {
    id: 'profile',
    name: 'PROFILE',
    url: 'https://profile.greenbanaanas.com',
    icon: '👤',
    description: 'Your Identity • Reputation',
    color: '#00d4ff',
    textColor: '#fff'
  },
  {
    id: 'unify',
    name: 'UNIFY',
    url: 'https://unify.greenbanaanas.com',
    icon: '🎬',
    description: "Director's View • Watch Stories Emerge",
    color: '#1a0a0a',
    textColor: '#fff'
  },
  {
    id: 'void_hub',
    name: 'VOID HUB',
    url: 'https://world.greenbanaanas.com',
    icon: '✨',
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
  },
  {
    id: 'blobsarbs',
    name: 'BLOBS & ARBS',
    url: 'https://blobs.greenbanaanas.com',
    icon: '⚖️',
    description: 'Matter & Laws • Own & Rule',
    color: '#ff4444'
  }
];

export default function Home() {
  const [fearIndex, setFearIndex] = useState(null);
  const [latestScene, setLatestScene] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/park/fear-index')
      .then(r => r.json()).then(setFearIndex).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(news => news[0] && setLatestScene(news[0])).catch(() => {});
  }, []);

  const featured = PORTALS.find(p => p.featured);
  const others = PORTALS.filter(p => !p.featured);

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

      <motion.a
        href={featured.url}
        style={styles.featuredCard}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
      >
        <div style={styles.featuredHeader}>
          <span style={styles.featuredIcon}>{featured.icon}</span>
          <div>
            <h2 style={styles.featuredTitle}>{featured.name}</h2>
            <p style={styles.featuredDesc}>{featured.description}</p>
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

      <div style={styles.secondaryRow}>
        {others.slice(0, 2).map((portal, i) => (
          <motion.a
            key={portal.id}
            href={portal.url}
            style={{
              ...styles.secondaryCard,
              background: portal.color,
              color: portal.textColor || '#fff'
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1 }}
            whileHover={{ scale: 1.03 }}
          >
            <span style={styles.secondaryIcon}>{portal.icon}</span>
            <h3 style={styles.secondaryTitle}>{portal.name}</h3>
            <p style={styles.secondaryDesc}>{portal.description}</p>
          </motion.a>
        ))}
      </div>

      <div style={styles.grid}>
        {others.slice(2).map((portal, i) => (
          <motion.a
            key={portal.id}
            href={portal.url}
            style={styles.card}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            whileHover={{ scale: 1.05, boxShadow: `0 0 30px ${portal.color}40` }}
          >
            <span style={styles.icon}>{portal.icon}</span>
            <h3 style={{ ...styles.name, color: portal.color }}>{portal.name}</h3>
            <p style={styles.description}>{portal.description}</p>
            <div style={{ ...styles.glow, background: portal.color }} />
          </motion.a>
        ))}
      </div>

      <footer style={styles.footer}>
        <p>What begins in shadow seeks the commons</p>
      </footer>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%)', padding: '2rem 1rem', fontFamily: '"Space Grotesk", -apple-system, sans-serif' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  title: { fontSize: 'clamp(2rem, 8vw, 4rem)', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.02em' },
  subtitle: { color: '#666', fontSize: '1.1rem', marginTop: '0.5rem' },
  fearWidget: { display: 'inline-flex', alignItems: 'center', gap: '1rem', marginTop: '1rem', padding: '0.5rem 1.5rem', background: '#111', borderRadius: '100px' },
  fearLabel: { color: '#666', fontSize: '0.75rem', letterSpacing: '0.1em' },
  fearValue: { fontWeight: 700, fontSize: '1rem' },
  featuredCard: { display: 'block', maxWidth: '900px', margin: '0 auto 2rem', padding: '2rem', background: '#FDF5E6', borderRadius: '16px', textDecoration: 'none', color: '#1a1a1a', boxShadow: '0 20px 60px rgba(253, 245, 230, 0.2)' },
  featuredHeader: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '2px solid #1a1a1a', paddingBottom: '1rem' },
  featuredIcon: { fontSize: '3rem' },
  featuredTitle: { margin: 0, fontSize: '2rem', fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 900 },
  featuredDesc: { margin: '0.25rem 0 0', color: '#666' },
  latestScene: { marginBottom: '1.5rem' },
  sceneLabel: { fontSize: '0.75rem', color: '#888', letterSpacing: '0.1em', marginBottom: '0.5rem' },
  sceneTitle: { margin: '0 0 0.5rem', fontSize: '1.5rem', fontFamily: '"Playfair Display", Georgia, serif' },
  sceneNarrative: { margin: 0, lineHeight: 1.6, color: '#333', fontStyle: 'italic' },
  sceneMeta: { marginTop: '0.75rem', fontSize: '0.9rem', color: '#666' },
  featuredCTA: { display: 'inline-block', padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#FDF5E6', fontWeight: 700, borderRadius: '4px' },
  secondaryRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', maxWidth: '900px', margin: '0 auto 2rem' },
  secondaryCard: { display: 'block', padding: '1.5rem', borderRadius: '12px', textDecoration: 'none', textAlign: 'center' },
  secondaryIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem', filter: 'drop-shadow(0 0 0 transparent)' },
  secondaryTitle: { margin: '0 0 0.25rem', fontSize: '1.3rem', fontWeight: 700 },
  secondaryDesc: { margin: 0, opacity: 0.9, fontSize: '0.9rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', maxWidth: '1200px', margin: '0 auto' },
  card: { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', background: 'rgba(20, 20, 30, 0.8)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none', overflow: 'hidden' },
  icon: { fontSize: '2rem', marginBottom: '0.75rem' },
  name: { margin: '0 0 0.25rem', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' },
  description: { margin: 0, fontSize: '0.75rem', color: '#888', textAlign: 'center' },
  glow: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', opacity: 0.6 },
  footer: { textAlign: 'center', marginTop: '3rem', padding: '2rem', color: '#444', fontStyle: 'italic' }
};
