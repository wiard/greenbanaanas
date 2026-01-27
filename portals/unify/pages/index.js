import { useState, useEffect } from 'react';

const MOODS = {
  CONFRONTATION: { color: '#ff0040', icon: '⚔️' },
  SEDUCTION: { color: '#ff00aa', icon: '💋' },
  BETRAYAL: { color: '#8800ff', icon: '🗡️' },
  REDEMPTION: { color: '#00ff88', icon: '🕊️' },
  CELEBRATION: { color: '#ffd700', icon: '🎉' },
  FAREWELL: { color: '#4488ff', icon: '👋' },
  CONSPIRACY: { color: '#444', icon: '🤫' },
  REVELATION: { color: '#fff', icon: '💡' }
};

const CATEGORIES = {
  CITY: { icon: '🏙️', color: '#f7931a' },
  VEHICLE: { icon: '🚗', color: '#00ffa3' },
  ATHLETE: { icon: '🏆', color: '#627eea' },
  STAR: { icon: '🎬', color: '#ff00aa' }
};

export default function Unify() {
  const [scenes, setScenes] = useState([]);
  const [blobs, setBlobs] = useState([]);
  const [relations, setRelations] = useState([]);
  const [selectedScene, setSelectedScene] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/scenes').then(r => r.json()).then(setScenes).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/blobs').then(r => r.json()).then(setBlobs).catch(() => {});
    fetch('https://api.greenbanaanas.com/api/relations').then(r => r.json()).then(setRelations).catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #0a0a0a 0%, #1a0a0a 100%)' }}>
      {/* Header */}
      <header style={{ padding: '40px', textAlign: 'center', borderBottom: '1px solid #222' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 300, letterSpacing: '0.3em', color: '#fff', marginBottom: '10px' }}>
          UNIFY
        </h1>
        <p style={{ color: '#666', fontStyle: 'italic', fontSize: '1.1rem' }}>
          The Director's View — Where Stories Emerge
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '0', minHeight: 'calc(100vh - 140px)' }}>
        
        {/* Left: Blobs by Category */}
        <div style={{ borderRight: '1px solid #222', padding: '30px' }}>
          <h2 style={{ fontSize: '0.8rem', letterSpacing: '0.2em', color: '#666', marginBottom: '30px' }}>CAST</h2>
          {Object.entries(CATEGORIES).map(([cat, { icon, color }]) => (
            <div key={cat} style={{ marginBottom: '30px' }}>
              <h3 style={{ color, fontSize: '0.9rem', marginBottom: '15px' }}>{icon} {cat}</h3>
              {blobs.filter(b => b.category === cat).slice(0, 5).map(blob => (
                <div key={blob.id} style={{ 
                  padding: '10px 15px', 
                  background: '#111', 
                  marginBottom: '8px', 
                  borderRadius: '4px',
                  borderLeft: `3px solid ${color}`,
                  fontSize: '0.85rem'
                }}>
                  {blob.name}
                  <span style={{ color: '#555', marginLeft: '10px', fontSize: '0.75rem' }}>{blob.era}</span>
                </div>
              ))}
              {blobs.filter(b => b.category === cat).length === 0 && (
                <p style={{ color: '#444', fontSize: '0.8rem', fontStyle: 'italic' }}>No {cat.toLowerCase()}s yet</p>
              )}
            </div>
          ))}
        </div>

        {/* Center: Active Scenes */}
        <div style={{ padding: '30px', background: '#0f0f0f' }}>
          <h2 style={{ fontSize: '0.8rem', letterSpacing: '0.2em', color: '#666', marginBottom: '30px' }}>NOW PLAYING</h2>
          
          {scenes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '100px 40px' }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px', opacity: 0.3 }}>🎬</div>
              <p style={{ color: '#444', fontStyle: 'italic', fontSize: '1.1rem', lineHeight: 1.8 }}>
                The stage is set.<br/>
                Waiting for Blobs to meet...<br/>
                for tensions to rise...<br/>
                for stories to begin.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {scenes.map(scene => {
                const mood = MOODS[scene.mood] || MOODS.REVELATION;
                return (
                  <div 
                    key={scene.id}
                    onClick={() => setSelectedScene(scene)}
                    style={{
                      padding: '30px',
                      background: `linear-gradient(135deg, ${mood.color}15 0%, transparent 100%)`,
                      border: `1px solid ${mood.color}40`,
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 400 }}>{scene.title}</h3>
                      <span style={{ fontSize: '1.5rem' }}>{mood.icon}</span>
                    </div>
                    <p style={{ color: '#888', lineHeight: 1.7, fontStyle: 'italic' }}>{scene.narrative}</p>
                    <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                      <span style={{ 
                        padding: '5px 12px', 
                        background: mood.color, 
                        color: '#000', 
                        fontSize: '0.7rem', 
                        borderRadius: '20px',
                        fontWeight: 600
                      }}>
                        {scene.mood}
                      </span>
                      <span style={{ 
                        padding: '5px 12px', 
                        background: '#333', 
                        color: '#888', 
                        fontSize: '0.7rem', 
                        borderRadius: '20px'
                      }}>
                        TENSION {Math.round(scene.tension * 100)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Relations */}
        <div style={{ borderLeft: '1px solid #222', padding: '30px' }}>
          <h2 style={{ fontSize: '0.8rem', letterSpacing: '0.2em', color: '#666', marginBottom: '30px' }}>ENTANGLEMENTS</h2>
          
          {relations.length === 0 ? (
            <p style={{ color: '#444', fontStyle: 'italic', fontSize: '0.85rem', lineHeight: 1.8 }}>
              No relationships formed yet.<br/><br/>
              When Blobs meet in Scenes, bonds will emerge — rivalry, romance, betrayal, respect...
            </p>
          ) : (
            relations.slice(0, 10).map(rel => (
              <div key={rel.id} style={{ 
                padding: '15px', 
                background: '#111', 
                marginBottom: '10px', 
                borderRadius: '4px',
                fontSize: '0.85rem'
              }}>
                <div style={{ color: '#888' }}>{rel.relation_type}</div>
                <div style={{ 
                  marginTop: '8px',
                  height: '4px',
                  background: '#222',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    width: `${rel.intensity * 100}%`, 
                    height: '100%', 
                    background: rel.relation_type === 'RIVALRY' ? '#ff0040' : 
                               rel.relation_type === 'ROMANCE' ? '#ff00aa' : '#00ff88'
                  }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ padding: '20px', textAlign: 'center', borderTop: '1px solid #222', color: '#444', fontSize: '0.8rem' }}>
        Every Blob has a story. Every Scene writes history. 🍌
      </footer>
    </div>
  );
}
