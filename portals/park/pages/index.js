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

export default function Park() {
  const [scenes, setScenes] = useState([]);
  const [fearIndex, setFearIndex] = useState(null);
  const [selectedScene, setSelectedScene] = useState(null);
  const [betAmount, setBetAmount] = useState('10');
  const [selectedBlob, setSelectedBlob] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/park/active')
      .then(r => r.json()).then(setScenes).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/park/fear-index')
      .then(r => r.json()).then(setFearIndex).catch(() => {});
  }, []);

  const placeBet = async () => {
    if (!selectedScene || !selectedBlob || !betAmount) return;
    try {
      await fetch('https://api.greenbanaanas.com/api/park/bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scene_id: selectedScene.id,
          wallet: '0x' + Math.random().toString(16).slice(2, 42),
          prediction: selectedBlob,
          amount: parseFloat(betAmount)
        })
      });
      alert('Bet placed! May fortune favor you.');
      setSelectedScene(null);
      setSelectedBlob(null);
      // Refresh scenes
      fetch('https://api.greenbanaanas.com/api/park/active')
        .then(r => r.json()).then(setScenes);
    } catch (err) {
      alert('Bet failed: ' + err.message);
    }
  };

  return (
    <>
      <Head>
        <title>The Park | Greenbanaanas</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
        <div style={{position:"absolute",top:"1rem",right:"1rem"}}><WalletWidget /></div>
          <h1 style={styles.title}>🌳 THE PARK</h1>
          <p style={styles.subtitle}>Where fortunes are made and lost</p>
          
          {fearIndex && (
            <div style={styles.fearIndex}>
              <div style={styles.fearLabel}>FEAR INDEX</div>
              <div style={{
                ...styles.fearValue,
                color: fearIndex.level === 'LOW' ? '#4CAF50' : 
                       fearIndex.level === 'RISING' ? '#FF9800' :
                       fearIndex.level === 'HIGH' ? '#f44336' : '#9C27B0'
              }}>
                <span style={styles.fearNumber}>{fearIndex.index}</span>
                <span style={styles.fearLevel}>{fearIndex.level}</span>
              </div>
              <div style={styles.fearBar}>
                <div style={{...styles.fearFill, width: `${fearIndex.index}%`}} />
              </div>
            </div>
          )}
        </header>

        <main style={styles.main}>
          <div style={styles.scenesHeader}>
            <h2>⚡ Active Scenes</h2>
            <span style={styles.sceneCount}>{scenes.length} scenes in play</span>
          </div>

          <div style={styles.scenesGrid}>
            {scenes.map(scene => (
              <div 
                key={scene.id} 
                style={{
                  ...styles.sceneCard,
                  borderColor: MOODS[scene.mood]?.color || '#333'
                }}
                onClick={() => setSelectedScene(scene)}
              >
                <div style={styles.sceneMood}>
                  <span style={styles.moodIcon}>{MOODS[scene.mood]?.icon}</span>
                  <span style={{ color: MOODS[scene.mood]?.color }}>{scene.mood}</span>
                </div>
                
                <h3 style={styles.sceneTitle}>{scene.title}</h3>
                <div style={styles.sceneLocation}>📍 {scene.location_name}</div>
                
                <div style={styles.tensionBar}>
                  <div style={styles.tensionLabel}>Tension</div>
                  <div style={styles.tensionTrack}>
                    <div style={{
                      ...styles.tensionFill,
                      width: `${scene.tension * 100}%`,
                      background: scene.tension > 0.7 ? '#f44336' : scene.tension > 0.4 ? '#FF9800' : '#4CAF50'
                    }} />
                  </div>
                  <div style={styles.tensionValue}>{Math.round(scene.tension * 100)}%</div>
                </div>

                <div style={styles.participants}>
                  {scene.participants?.map(p => (
                    <div key={p.id} style={styles.participant}>
                      <span style={styles.participantIcon}>
                        {p.category === 'ATHLETE' ? '🏆' : p.category === 'STAR' ? '🎬' : p.category === 'VEHICLE' ? '🚗' : '🏙️'}
                      </span>
                      <span style={styles.participantName}>{p.name}</span>
                      <span style={styles.participantOdds}>
                        {parseFloat(p.bet_amount) > 0 ? `${(parseFloat(scene.total_pool) / parseFloat(p.bet_amount)).toFixed(1)}x` : '∞'}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={styles.sceneFooter}>
                  <span>🎲 {scene.total_bets} bets</span>
                  <span>💰 {parseFloat(scene.total_pool).toFixed(0)} $ECH pool</span>
                </div>

                <button style={styles.betButton}>PLACE BET →</button>
              </div>
            ))}
          </div>

          {scenes.length === 0 && (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>🌙</div>
              <div>The park is quiet tonight.</div>
              <div style={styles.emptySubtext}>No active scenes. Check the Gazette for updates.</div>
              <a href="https://gazette.greenbanaanas.com" style={styles.gazetteLink}>📰 Read the Gazette</a>
            </div>
          )}
        </main>

        {/* Bet Modal */}
        {selectedScene && (
          <div style={styles.modal} onClick={() => setSelectedScene(null)}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
              <button style={styles.modalClose} onClick={() => setSelectedScene(null)}>✕</button>
              
              <h2 style={styles.modalTitle}>{selectedScene.title}</h2>
              <p style={styles.modalNarrative}>{selectedScene.narrative}</p>
              
              <div style={styles.betSection}>
                <h3>Who will prevail?</h3>
                <div style={styles.betOptions}>
                  {selectedScene.participants?.map(p => (
                    <button
                      key={p.id}
                      style={{
                        ...styles.betOption,
                        background: selectedBlob === p.id ? '#4CAF50' : '#2a2a2a',
                        borderColor: selectedBlob === p.id ? '#4CAF50' : '#444'
                      }}
                      onClick={() => setSelectedBlob(p.id)}
                    >
                      <span style={styles.betOptionIcon}>
                        {p.category === 'ATHLETE' ? '🏆' : p.category === 'STAR' ? '🎬' : p.category === 'VEHICLE' ? '🚗' : '🏙️'}
                      </span>
                      <span style={styles.betOptionName}>{p.name}</span>
                      <span style={styles.betOptionOdds}>
                        {parseFloat(p.bet_amount) > 0 
                          ? `${(parseFloat(selectedScene.total_pool || 1) / parseFloat(p.bet_amount)).toFixed(1)}x` 
                          : '∞'}
                      </span>
                    </button>
                  ))}
                </div>

                <div style={styles.amountSection}>
                  <label>Your wager ($ECH)</label>
                  <input
                    type="number"
                    value={betAmount}
                    onChange={e => setBetAmount(e.target.value)}
                    style={styles.amountInput}
                    min="1"
                  />
                </div>

                <button 
                  style={{
                    ...styles.confirmBet,
                    opacity: selectedBlob ? 1 : 0.5
                  }}
                  onClick={placeBet}
                  disabled={!selectedBlob}
                >
                  ⚡ PLACE BET
                </button>

                <div style={styles.warning}>
                  ⚠️ All wagers are final. The scene will resolve within 24 hours.
                </div>
              </div>
            </div>
          </div>
        )}

        <footer style={styles.footer}>
          <a href="https://gazette.greenbanaanas.com">📰 Gazette</a>
          <a href="https://unify.greenbanaanas.com">🎬 Unify</a>
          <a href="https://greenbanaanas.com">🍌 Home</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0a1a0a', color: '#fff', fontFamily: '"Space Grotesk", sans-serif' },
  header: { position: 'relative', textAlign: 'center', padding: '2rem 1rem', borderBottom: '1px solid #1a3a1a' },
  title: { fontSize: '2.5rem', margin: 0, color: '#4CAF50' },
  subtitle: { color: '#666', marginTop: '0.5rem' },
  fearIndex: { marginTop: '1.5rem', display: 'inline-block', background: '#111', padding: '1rem 2rem', borderRadius: '8px' },
  fearLabel: { fontSize: '0.75rem', color: '#666', letterSpacing: '0.1em' },
  fearValue: { display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.25rem' },
  fearNumber: { fontSize: '2rem', fontWeight: 700 },
  fearLevel: { fontSize: '0.9rem', opacity: 0.8 },
  fearBar: { marginTop: '0.5rem', height: '4px', background: '#333', borderRadius: '2px', width: '200px' },
  fearFill: { height: '100%', background: 'linear-gradient(90deg, #4CAF50, #FF9800, #f44336)', borderRadius: '2px', transition: 'width 0.5s' },
  main: { maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' },
  scenesHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  sceneCount: { color: '#666', fontSize: '0.9rem' },
  scenesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' },
  sceneCard: { background: '#111', border: '2px solid #333', borderRadius: '12px', padding: '1.5rem', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s' },
  sceneMood: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' },
  moodIcon: { fontSize: '1.5rem' },
  sceneTitle: { fontSize: '1.4rem', fontWeight: 700, margin: '0.5rem 0', color: '#fff' },
  sceneLocation: { color: '#888', fontSize: '0.9rem', marginBottom: '1rem' },
  tensionBar: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' },
  tensionLabel: { fontSize: '0.75rem', color: '#666', width: '50px' },
  tensionTrack: { flex: 1, height: '6px', background: '#333', borderRadius: '3px' },
  tensionFill: { height: '100%', borderRadius: '3px', transition: 'width 0.3s' },
  tensionValue: { fontSize: '0.85rem', color: '#888', width: '40px', textAlign: 'right' },
  participants: { display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' },
  participant: { display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#1a1a1a', borderRadius: '6px' },
  participantIcon: { fontSize: '1.2rem' },
  participantName: { flex: 1, fontWeight: 600 },
  participantOdds: { color: '#4CAF50', fontWeight: 700 },
  sceneFooter: { display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#666', marginBottom: '1rem' },
  betButton: { width: '100%', padding: '0.75rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' },
  empty: { textAlign: 'center', padding: '4rem 2rem', color: '#666' },
  emptyIcon: { fontSize: '4rem', marginBottom: '1rem' },
  emptySubtext: { marginTop: '0.5rem', fontSize: '0.9rem' },
  gazetteLink: { display: 'inline-block', marginTop: '1.5rem', padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#fff', textDecoration: 'none', borderRadius: '6px' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000 },
  modalContent: { background: '#111', borderRadius: '16px', padding: '2rem', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflow: 'auto', position: 'relative' },
  modalClose: { position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#666', fontSize: '1.5rem', cursor: 'pointer' },
  modalTitle: { fontSize: '1.5rem', marginBottom: '1rem' },
  modalNarrative: { color: '#aaa', lineHeight: 1.6, marginBottom: '1.5rem', fontStyle: 'italic' },
  betSection: { borderTop: '1px solid #333', paddingTop: '1.5rem' },
  betOptions: { display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' },
  betOption: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '2px solid #444', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' },
  betOptionIcon: { fontSize: '1.5rem' },
  betOptionName: { flex: 1, fontWeight: 600, textAlign: 'left' },
  betOptionOdds: { color: '#4CAF50', fontWeight: 700, fontSize: '1.1rem' },
  amountSection: { marginTop: '1.5rem' },
  amountInput: { width: '100%', padding: '1rem', marginTop: '0.5rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#fff', fontSize: '1.2rem', fontFamily: 'inherit' },
  confirmBet: { width: '100%', padding: '1rem', marginTop: '1.5rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  warning: { marginTop: '1rem', fontSize: '0.8rem', color: '#666', textAlign: 'center' },
  footer: { borderTop: '1px solid #1a3a1a', padding: '2rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '2rem' }
};
styles.footer['& a'] = { color: '#4CAF50', textDecoration: 'none' };
