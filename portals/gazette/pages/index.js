import { useState, useEffect } from 'react';
import WalletWidget from '../components/WalletWidget';
import Head from 'next/head';

const MOODS = {
  CONFRONTATION: { icon: '⚔️', color: '#ff4444' },
  SEDUCTION: { icon: '💋', color: '#ff69b4' },
  BETRAYAL: { icon: '🗡️', color: '#8b0000' },
  REDEMPTION: { icon: '🕊️', color: '#90EE90' },
  CELEBRATION: { icon: '🎉', color: '#FFD700' },
  FAREWELL: { icon: '👋', color: '#4682B4' },
  CONSPIRACY: { icon: '🤫', color: '#4B0082' },
  REVELATION: { icon: '💡', color: '#FFA500' }
};

export default function Gazette() {
  const [news, setNews] = useState([]);
  const [fearIndex, setFearIndex] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(setNews).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/park/fear-index')
      .then(r => r.json()).then(setFearIndex).catch(() => {});
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  return (
    <>
      <Head>
        <title>The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.topBar}><WalletWidget /></div>
          <div style={styles.dateLine}>{formatDate(new Date())}</div>
          <h1 style={styles.masthead}>The Greenbanaanas Gazette</h1>
          <div style={styles.tagline}>"All the news that's fit to fear"</div>
          {fearIndex && (
            <div style={styles.fearBanner}>
              <span style={styles.fearLabel}>FEAR INDEX</span>
              <span style={{...styles.fearValue,
                color: fearIndex.level === 'LOW' ? '#4CAF50' : 
                       fearIndex.level === 'RISING' ? '#FF9800' :
                       fearIndex.level === 'HIGH' ? '#f44336' : '#9C27B0'
              }}>{fearIndex.index} — {fearIndex.level}</span>
            </div>
          )}
        </header>
        <main style={styles.main}>
          {news[0] && (
            <article style={styles.leadStory} onClick={() => window.location.href = `/story/${news[0].id}`}>
              <div style={styles.leadMood}>
                <span>{MOODS[news[0].mood]?.icon}</span>
                <span style={{ color: MOODS[news[0].mood]?.color }}>{news[0].mood}</span>
              </div>
              <h2 style={styles.leadHeadline}>{news[0].title}</h2>
              <div style={styles.leadMeta}>📍 {news[0].location_name} · Tension: {Math.round(news[0].tension * 100)}%</div>
              <p style={styles.leadNarrative}>{news[0].narrative}</p>
              <div style={styles.leadFooter}>
                <span>📸 {news[0].image_count} photos</span>
                <span>🎲 {news[0].bet_count} wagers</span>
                <span style={styles.readMore}>READ MORE →</span>
              </div>
            </article>
          )}
          <div style={styles.storiesGrid}>
            {news.slice(1).map(story => (
              <article key={story.id} style={styles.storyCard} onClick={() => window.location.href = `/story/${story.id}`}>
                <div style={styles.storyMood}>
                  <span>{MOODS[story.mood]?.icon}</span>
                  <span style={{ color: MOODS[story.mood]?.color, fontSize: '0.7em', textTransform: 'uppercase' }}>{story.mood}</span>
                </div>
                <h3 style={styles.storyHeadline}>{story.title}</h3>
                <div style={styles.storyLocation}>📍 {story.location_name}</div>
                <p style={styles.storyExcerpt}>{story.narrative.substring(0, 150)}...</p>
                <div style={styles.storyStats}>
                  <span>📸 {story.image_count}</span>
                  <span>🎲 {story.bet_count}</span>
                  <span>🔥 {Math.round(story.tension * 100)}%</span>
                </div>
              </article>
            ))}
          </div>
        </main>
        <div style={styles.parkCTA}>
          <div style={styles.parkText}>Want to influence the story? Place your wagers.</div>
          <a href="https://park.greenbanaanas.com" style={styles.parkButton}>🌳 ENTER THE PARK →</a>
        </div>
        <footer style={styles.footer}>
          <div>© 2026 Greenbanaanas Metaverse</div>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif', color: '#1a1a1a' },
  topBar: { position: 'absolute', top: '1rem', right: '1rem' },
  header: { position: 'relative', textAlign: 'center', padding: '2rem 1rem', borderBottom: '3px double #1a1a1a' },
  dateLine: { fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.5rem' },
  masthead: { fontFamily: '"Playfair Display", Georgia, serif', fontSize: 'clamp(2rem, 8vw, 4rem)', fontWeight: 900, margin: '0.5rem 0', letterSpacing: '-0.02em' },
  tagline: { fontStyle: 'italic', color: '#666' },
  fearBanner: { marginTop: '1rem', padding: '0.5rem 1rem', background: '#1a1a1a', display: 'inline-block' },
  fearLabel: { color: '#888', fontSize: '0.8rem', marginRight: '1rem' },
  fearValue: { fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: '1.2rem' },
  main: { maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' },
  leadStory: { borderBottom: '1px solid #ccc', paddingBottom: '2rem', marginBottom: '2rem', cursor: 'pointer' },
  leadMood: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '0.5rem' },
  leadHeadline: { fontFamily: '"Playfair Display", serif', fontSize: 'clamp(1.5rem, 5vw, 3rem)', fontWeight: 900, lineHeight: 1.1, margin: '0.5rem 0' },
  leadMeta: { color: '#666', fontSize: '0.9rem', margin: '0.5rem 0 1rem' },
  leadNarrative: { fontSize: '1.1rem', lineHeight: 1.7, maxWidth: '800px' },
  leadFooter: { marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: '#666' },
  readMore: { color: '#1a1a1a', fontWeight: 600, marginLeft: 'auto' },
  storiesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' },
  storyCard: { padding: '1rem', border: '1px solid #ddd', background: '#fff', cursor: 'pointer' },
  storyMood: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' },
  storyHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1.3rem', fontWeight: 700, margin: '0.5rem 0', lineHeight: 1.2 },
  storyLocation: { fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' },
  storyExcerpt: { fontSize: '0.95rem', lineHeight: 1.5, color: '#333' },
  storyStats: { marginTop: '1rem', display: 'flex', gap: '1rem', fontSize: '0.85rem', color: '#888' },
  parkCTA: { background: '#1a3a1a', color: '#fff', padding: '2rem', textAlign: 'center', margin: '2rem 0' },
  parkText: { fontSize: '1.1rem', marginBottom: '1rem', fontStyle: 'italic' },
  parkButton: { display: 'inline-block', background: '#4CAF50', color: '#fff', padding: '1rem 2rem', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem' },
  footer: { borderTop: '1px solid #ccc', padding: '2rem 1rem', textAlign: 'center', color: '#666', fontSize: '0.9rem' }
};
