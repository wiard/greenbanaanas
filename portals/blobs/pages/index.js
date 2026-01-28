import { useState, useEffect } from 'react';
import WalletWidget from '../components/WalletWidget';
import Head from 'next/head';

const CATEGORIES = {
  CITY: { icon: '🏙️', color: '#FFD700' },
  ATHLETE: { icon: '🏆', color: '#00d4ff' },
  STAR: { icon: '🎬', color: '#ff69b4' },
  VEHICLE: { icon: '🚗', color: '#ff4444' }
};

const ARB_TYPES = {
  ECONOMIC: { icon: '💰', color: '#4CAF50' },
  MORAL: { icon: '⚖️', color: '#9C27B0' },
  FATE: { icon: '🔮', color: '#f44336' }
};

export default function BlobsArbs() {
  const [tab, setTab] = useState('blobs');
  const [blobs, setBlobs] = useState([]);
  const [arbs, setArbs] = useState([]);
  const [selectedBlob, setSelectedBlob] = useState(null);
  const [selectedArb, setSelectedArb] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/blobs')
      .then(r => r.json()).then(setBlobs).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/arbs')
      .then(r => r.json()).then(setArbs).catch(() => {});
  }, []);

  const filteredBlobs = filter === 'ALL' 
    ? blobs.filter(b => b.category)
    : blobs.filter(b => b.category === filter);

  const handleBuyArb = async (arb) => {
    const wallet = '0x' + Math.random().toString(16).slice(2, 42); // Demo wallet
    try {
      const res = await fetch(`https://api.greenbanaanas.com/api/arbs/${arb.id}/buy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet })
      });
      const data = await res.json();
      alert(data.message);
      // Refresh arbs
      fetch('https://api.greenbanaanas.com/api/arbs')
        .then(r => r.json()).then(setArbs);
    } catch (err) {
      alert('Purchase failed: ' + err.message);
    }
  };

  return (
    <>
      <Head>
        <title>Blobs & Arbs | Greenbanaanas</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <div style={{position:"absolute",top:"1rem",right:"1rem"}}><WalletWidget /></div>
          <h1 style={styles.title}>⚖️ BLOBS & ARBS</h1>
          <p style={styles.subtitle}>Matter & Laws · Own & Rule</p>
          
          <div style={styles.tabs}>
            <button 
              style={{...styles.tab, ...(tab === 'blobs' ? styles.tabActive : {})}}
              onClick={() => setTab('blobs')}
            >
              🧬 BLOBS ({blobs.filter(b => b.category).length})
            </button>
            <button 
              style={{...styles.tab, ...(tab === 'arbs' ? styles.tabActive : {})}}
              onClick={() => setTab('arbs')}
            >
              ⚖️ ARBS ({arbs.length})
            </button>
          </div>
        </header>

        <main style={styles.main}>
          {/* BLOBS TAB */}
          {tab === 'blobs' && (
            <>
              <div style={styles.filters}>
                <button 
                  style={{...styles.filterBtn, ...(filter === 'ALL' ? styles.filterActive : {})}}
                  onClick={() => setFilter('ALL')}
                >ALL</button>
                {Object.entries(CATEGORIES).map(([cat, { icon }]) => (
                  <button 
                    key={cat}
                    style={{...styles.filterBtn, ...(filter === cat ? styles.filterActive : {})}}
                    onClick={() => setFilter(cat)}
                  >{icon} {cat}</button>
                ))}
              </div>

              <div style={styles.blobsGrid}>
                {filteredBlobs.map(blob => (
                  <div 
                    key={blob.id} 
                    style={{
                      ...styles.blobCard,
                      borderColor: CATEGORIES[blob.category]?.color || '#333'
                    }}
                    onClick={() => setSelectedBlob(blob)}
                  >
                    <div style={styles.blobIcon}>
                      {CATEGORIES[blob.category]?.icon || '❓'}
                    </div>
                    <h3 style={styles.blobName}>{blob.name}</h3>
                    <div style={styles.blobMeta}>
                      <span style={{color: CATEGORIES[blob.category]?.color}}>{blob.category}</span>
                      <span style={styles.blobEra}>{blob.era}</span>
                    </div>
                    {blob.traits && (
                      <div style={styles.blobTraits}>
                        {blob.traits.temperament && <span>🎭 {blob.traits.temperament}</span>}
                        {blob.traits.charisma && <span>✨ {(blob.traits.charisma * 100).toFixed(0)}%</span>}
                      </div>
                    )}
                    <div style={styles.blobStats}>
                      <span>🎬 {blob.scene_count || 0} scenes</span>
                      <span>🔗 {blob.relation_count || 0} relations</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ARBS TAB */}
          {tab === 'arbs' && (
            <div style={styles.arbsContainer}>
              {Object.entries(ARB_TYPES).map(([type, { icon, color }]) => (
                <div key={type} style={styles.arbSection}>
                  <h2 style={{...styles.arbTypeTitle, color}}>
                    {icon} {type} ARBS
                  </h2>
                  <div style={styles.arbsGrid}>
                    {arbs.filter(a => a.type === type).map(arb => (
                      <div 
                        key={arb.id} 
                        style={{...styles.arbCard, borderColor: color}}
                        onClick={() => setSelectedArb(arb)}
                      >
                        <div style={styles.arbHeader}>
                          <h3 style={styles.arbName}>{arb.name}</h3>
                          <div style={{...styles.arbPower, background: color}}>
                            ⚡ {(arb.power * 100).toFixed(0)}%
                          </div>
                        </div>
                        <p style={styles.arbDesc}>{arb.description}</p>
                        <div style={styles.arbFooter}>
                          <div style={styles.arbPrice}>
                            💰 {parseFloat(arb.price).toFixed(0)} $ECH
                          </div>
                          <div style={styles.arbOwner}>
                            {arb.owner_wallet 
                              ? `👤 ${arb.owner_wallet.slice(0,6)}...`
                              : '🔓 Unclaimed'}
                          </div>
                        </div>
                        <div style={styles.arbMeta}>
                          <span>⏱️ {arb.cooldown_hours}h cooldown</span>
                          <span>📊 {arb.times_used}x used</span>
                        </div>
                        <button 
                          style={{...styles.buyBtn, background: color}}
                          onClick={(e) => { e.stopPropagation(); handleBuyArb(arb); }}
                        >
                          {arb.owner_wallet ? 'TAKEOVER' : 'CLAIM'} →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* BLOB DETAIL MODAL */}
        {selectedBlob && (
          <div style={styles.modal} onClick={() => setSelectedBlob(null)}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
              <button style={styles.modalClose} onClick={() => setSelectedBlob(null)}>✕</button>
              <div style={styles.modalIcon}>{CATEGORIES[selectedBlob.category]?.icon}</div>
              <h2 style={styles.modalTitle}>{selectedBlob.name}</h2>
              <div style={styles.modalMeta}>
                <span style={{color: CATEGORIES[selectedBlob.category]?.color}}>{selectedBlob.category}</span>
                <span>{selectedBlob.era}</span>
              </div>
              {selectedBlob.traits && (
                <div style={styles.modalTraits}>
                  <h4>Traits</h4>
                  {Object.entries(selectedBlob.traits).map(([key, val]) => (
                    <div key={key} style={styles.traitRow}>
                      <span style={styles.traitKey}>{key}</span>
                      <span style={styles.traitVal}>
                        {typeof val === 'number' ? `${(val * 100).toFixed(0)}%` : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <a 
                href={`https://gazette.greenbanaanas.com?blob=${selectedBlob.id}`}
                style={styles.modalLink}
              >
                📰 See their stories →
              </a>
            </div>
          </div>
        )}

        {/* ARB DETAIL MODAL */}
        {selectedArb && (
          <div style={styles.modal} onClick={() => setSelectedArb(null)}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
              <button style={styles.modalClose} onClick={() => setSelectedArb(null)}>✕</button>
              <div style={{...styles.modalIcon, background: ARB_TYPES[selectedArb.type]?.color}}>
                {ARB_TYPES[selectedArb.type]?.icon}
              </div>
              <h2 style={styles.modalTitle}>{selectedArb.name}</h2>
              <div style={{...styles.arbSubtype, color: ARB_TYPES[selectedArb.type]?.color}}>
                {selectedArb.type} · {selectedArb.subtype}
              </div>
              <p style={styles.modalDesc}>{selectedArb.description}</p>
              <div style={styles.arbStats}>
                <div style={styles.statBox}>
                  <div style={styles.statLabel}>Power</div>
                  <div style={styles.statValue}>⚡ {(selectedArb.power * 100).toFixed(0)}%</div>
                </div>
                <div style={styles.statBox}>
                  <div style={styles.statLabel}>Price</div>
                  <div style={styles.statValue}>💰 {parseFloat(selectedArb.price).toFixed(0)}</div>
                </div>
                <div style={styles.statBox}>
                  <div style={styles.statLabel}>Cooldown</div>
                  <div style={styles.statValue}>⏱️ {selectedArb.cooldown_hours}h</div>
                </div>
              </div>
              <button 
                style={{...styles.buyBtnLarge, background: ARB_TYPES[selectedArb.type]?.color}}
                onClick={() => handleBuyArb(selectedArb)}
              >
                {selectedArb.owner_wallet ? `TAKEOVER FOR ${(parseFloat(selectedArb.price) * 1.2).toFixed(0)} $ECH` : `CLAIM FOR ${parseFloat(selectedArb.price).toFixed(0)} $ECH`}
              </button>
            </div>
          </div>
        )}

        <footer style={styles.footer}>
          <a href="https://gazette.greenbanaanas.com">📰 Gazette</a>
          <a href="https://park.greenbanaanas.com">🌳 Park</a>
          <a href="https://greenbanaanas.com">🍌 Home</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0a0a0a', color: '#fff', fontFamily: '"Space Grotesk", sans-serif' },
  header: { position: 'relative', textAlign: 'center', padding: '2rem 1rem', borderBottom: '1px solid #222' },
  title: { fontSize: '2.5rem', margin: 0, color: '#ff4444' },
  subtitle: { color: '#666', marginTop: '0.5rem' },
  tabs: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' },
  tab: { padding: '0.75rem 2rem', background: '#1a1a1a', border: '2px solid #333', borderRadius: '8px', color: '#888', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem', fontWeight: 600 },
  tabActive: { background: '#222', borderColor: '#ff4444', color: '#fff' },
  main: { maxWidth: '1400px', margin: '0 auto', padding: '2rem 1rem' },
  filters: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem', justifyContent: 'center' },
  filterBtn: { padding: '0.5rem 1rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '20px', color: '#888', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem' },
  filterActive: { background: '#333', borderColor: '#666', color: '#fff' },
  blobsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  blobCard: { background: '#111', border: '2px solid #333', borderRadius: '12px', padding: '1.25rem', cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s' },
  blobIcon: { fontSize: '2rem', marginBottom: '0.5rem' },
  blobName: { margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: 700 },
  blobMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.5rem' },
  blobEra: { color: '#666' },
  blobTraits: { display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#888', marginBottom: '0.5rem', flexWrap: 'wrap' },
  blobStats: { display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#555' },
  arbsContainer: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  arbSection: { },
  arbTypeTitle: { fontSize: '1.3rem', marginBottom: '1rem', fontWeight: 700 },
  arbsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  arbCard: { background: '#111', border: '2px solid #333', borderRadius: '12px', padding: '1.25rem', cursor: 'pointer' },
  arbHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' },
  arbName: { margin: 0, fontSize: '1.1rem', fontWeight: 700 },
  arbPower: { padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 },
  arbDesc: { margin: '0 0 0.75rem', fontSize: '0.85rem', color: '#aaa', lineHeight: 1.4 },
  arbFooter: { display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' },
  arbPrice: { fontWeight: 700, color: '#FFD700' },
  arbOwner: { color: '#666' },
  arbMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#555', marginBottom: '0.75rem' },
  buyBtn: { width: '100%', padding: '0.6rem', border: 'none', borderRadius: '6px', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1000 },
  modalContent: { background: '#111', borderRadius: '16px', padding: '2rem', maxWidth: '450px', width: '100%', textAlign: 'center', position: 'relative' },
  modalClose: { position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#666', fontSize: '1.5rem', cursor: 'pointer' },
  modalIcon: { fontSize: '3rem', marginBottom: '1rem', display: 'inline-block', padding: '0.5rem', borderRadius: '12px' },
  modalTitle: { margin: '0 0 0.5rem', fontSize: '1.8rem' },
  modalMeta: { display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.9rem', color: '#888', marginBottom: '1rem' },
  modalTraits: { textAlign: 'left', background: '#1a1a1a', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' },
  traitRow: { display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', borderBottom: '1px solid #222' },
  traitKey: { color: '#888', textTransform: 'capitalize' },
  traitVal: { color: '#fff', fontWeight: 600 },
  modalLink: { display: 'inline-block', marginTop: '1rem', color: '#4CAF50', textDecoration: 'none' },
  arbSubtype: { fontSize: '0.9rem', marginBottom: '1rem' },
  modalDesc: { color: '#aaa', lineHeight: 1.6, marginBottom: '1.5rem' },
  arbStats: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' },
  statBox: { background: '#1a1a1a', padding: '0.75rem', borderRadius: '8px' },
  statLabel: { fontSize: '0.75rem', color: '#666', marginBottom: '0.25rem' },
  statValue: { fontSize: '1.1rem', fontWeight: 700 },
  buyBtnLarge: { width: '100%', padding: '1rem', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  footer: { borderTop: '1px solid #222', padding: '2rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '2rem' }
};
