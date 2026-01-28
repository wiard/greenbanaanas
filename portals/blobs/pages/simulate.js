import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Simulate() {
  const [arbs, setArbs] = useState([]);
  const [blobs, setBlobs] = useState([]);
  const [scenes, setScenes] = useState([]);
  const [selectedArb, setSelectedArb] = useState(null);
  const [targetBlob, setTargetBlob] = useState('');
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('arb'); // 'arb' or 'scene'
  const [selectedScene, setSelectedScene] = useState('');
  const [scenePrediction, setScenePrediction] = useState(null);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/arbs').then(r => r.json()).then(setArbs);
    fetch('https://api.greenbanaanas.com/api/blobs').then(r => r.json()).then(d => setBlobs(d.filter(b => b.category)));
    fetch('https://api.greenbanaanas.com/api/park/active').then(r => r.json()).then(setScenes);
  }, []);

  const runArbSimulation = async () => {
    if (!selectedArb) return;
    setLoading(true);
    try {
      const res = await fetch(`https://api.greenbanaanas.com/api/arbs/${selectedArb}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target_blob_id: targetBlob ? parseInt(targetBlob) : null })
      });
      const data = await res.json();
      setSimulation(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const runSceneSimulation = async () => {
    if (!selectedScene) return;
    setLoading(true);
    try {
      const res = await fetch(`https://api.greenbanaanas.com/api/arbs/simulate/scene/${selectedScene}`);
      const data = await res.json();
      setScenePrediction(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <>
      <Head>
        <title>What If Simulator | Greenbanaanas</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <a href="/blobs" style={styles.back}>← Back to Blobs & Arbs</a>
          <h1 style={styles.title}>🧠 WHAT IF SIMULATOR</h1>
          <p style={styles.subtitle}>Test before you act. Simulate consequences.</p>
          <p style={styles.quote}>"Real life has no perfect rulebook, so long-term planning needs a strong world model to simulate what happens next." — Demis Hassabis</p>
        </header>

        <div style={styles.tabs}>
          <button style={{...styles.tab, ...(mode === 'arb' ? styles.tabActive : {})}} onClick={() => setMode('arb')}>
            ⚖️ Simulate Arb
          </button>
          <button style={{...styles.tab, ...(mode === 'scene' ? styles.tabActive : {})}} onClick={() => setMode('scene')}>
            🎬 Predict Scene
          </button>
        </div>

        <main style={styles.main}>
          {mode === 'arb' && (
            <div style={styles.simulator}>
              <div style={styles.inputGroup}>
                <label>Select Arb</label>
                <select style={styles.select} value={selectedArb || ''} onChange={e => setSelectedArb(e.target.value)}>
                  <option value="">-- Choose an Arb --</option>
                  {arbs.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.type})</option>
                  ))}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label>Target Blob (optional)</label>
                <select style={styles.select} value={targetBlob} onChange={e => setTargetBlob(e.target.value)}>
                  <option value="">-- No target --</option>
                  {blobs.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.category})</option>
                  ))}
                </select>
              </div>

              <button style={styles.simButton} onClick={runArbSimulation} disabled={!selectedArb || loading}>
                {loading ? '🔄 Simulating...' : '🧪 RUN SIMULATION'}
              </button>

              {simulation && (
                <div style={styles.result}>
                  <h3 style={styles.resultTitle}>
                    {simulation.arb} — {simulation.confidence}% Confidence
                  </h3>
                  
                  <div style={styles.section}>
                    <h4>📊 Prediction</h4>
                    <pre style={styles.pre}>{JSON.stringify(simulation.prediction, null, 2)}</pre>
                  </div>

                  <div style={styles.columns}>
                    <div style={styles.riskBox}>
                      <h4>⚠️ Risks</h4>
                      <ul>{simulation.risks?.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </div>
                    <div style={styles.oppBox}>
                      <h4>✨ Opportunities</h4>
                      <ul>{simulation.opportunities?.map((o, i) => <li key={i}>{o}</li>)}</ul>
                    </div>
                  </div>

                  <div style={styles.recommendation}>
                    💡 {simulation.recommendation}
                  </div>

                  {simulation.warning && (
                    <div style={styles.warning}>{simulation.warning}</div>
                  )}
                </div>
              )}
            </div>
          )}

          {mode === 'scene' && (
            <div style={styles.simulator}>
              <div style={styles.inputGroup}>
                <label>Select Active Scene</label>
                <select style={styles.select} value={selectedScene} onChange={e => setSelectedScene(e.target.value)}>
                  <option value="">-- Choose a Scene --</option>
                  {scenes.map(s => (
                    <option key={s.id} value={s.id}>{s.title} ({s.mood})</option>
                  ))}
                </select>
              </div>

              <button style={styles.simButton} onClick={runSceneSimulation} disabled={!selectedScene || loading}>
                {loading ? '🔄 Predicting...' : '🔮 PREDICT OUTCOME'}
              </button>

              {scenePrediction && (
                <div style={styles.result}>
                  <h3 style={styles.resultTitle}>{scenePrediction.scene}</h3>
                  <div style={styles.sceneMeta}>
                    🎭 {scenePrediction.mood} · 📍 {scenePrediction.location} · 🔥 {Math.round(scenePrediction.tension * 100)}%
                  </div>

                  <div style={styles.predictions}>
                    <h4>🏆 Win Probabilities</h4>
                    {scenePrediction.predictions?.map((p, i) => (
                      <div key={i} style={styles.predictionRow}>
                        <span style={styles.predName}>{p.blob}</span>
                        <div style={styles.predBar}>
                          <div style={{...styles.predFill, width: `${p.win_probability}%`}} />
                        </div>
                        <span style={styles.predPct}>{p.win_probability}%</span>
                      </div>
                    ))}
                  </div>

                  <div style={styles.factors}>
                    <h4>📋 Factors</h4>
                    <ul>{scenePrediction.factors?.map((f, i) => <li key={i}>{f}</li>)}</ul>
                  </div>

                  <div style={styles.disclaimer}>
                    ⚠️ {scenePrediction.disclaimer}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0a0a0a', color: '#fff', fontFamily: '"Space Grotesk", sans-serif' },
  header: { textAlign: 'center', padding: '2rem 1rem', borderBottom: '1px solid #222' },
  back: { color: '#666', textDecoration: 'none', fontSize: '0.9rem' },
  title: { fontSize: '2.5rem', margin: '1rem 0 0.5rem', color: '#00d4ff' },
  subtitle: { color: '#888', margin: 0 },
  quote: { color: '#555', fontStyle: 'italic', fontSize: '0.85rem', maxWidth: '600px', margin: '1rem auto 0', lineHeight: 1.6 },
  tabs: { display: 'flex', justifyContent: 'center', gap: '1rem', padding: '1.5rem' },
  tab: { padding: '0.75rem 2rem', background: '#1a1a1a', border: '2px solid #333', borderRadius: '8px', color: '#888', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' },
  tabActive: { background: '#222', borderColor: '#00d4ff', color: '#fff' },
  main: { maxWidth: '800px', margin: '0 auto', padding: '0 1rem 2rem' },
  simulator: { background: '#111', borderRadius: '12px', padding: '2rem' },
  inputGroup: { marginBottom: '1.5rem' },
  select: { width: '100%', padding: '1rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#fff', fontSize: '1rem', marginTop: '0.5rem' },
  simButton: { width: '100%', padding: '1rem', background: '#00d4ff', color: '#000', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  result: { marginTop: '2rem', padding: '1.5rem', background: '#1a1a1a', borderRadius: '8px' },
  resultTitle: { margin: '0 0 1rem', color: '#00d4ff' },
  section: { marginBottom: '1rem' },
  pre: { background: '#0a0a0a', padding: '1rem', borderRadius: '6px', overflow: 'auto', fontSize: '0.85rem', color: '#aaa' },
  columns: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' },
  riskBox: { background: 'rgba(244,67,54,0.1)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #f44336' },
  oppBox: { background: 'rgba(76,175,80,0.1)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid #4CAF50' },
  recommendation: { padding: '1rem', background: '#222', borderRadius: '6px', textAlign: 'center', fontWeight: 600 },
  warning: { marginTop: '1rem', padding: '1rem', background: 'rgba(244,67,54,0.2)', borderRadius: '6px', textAlign: 'center', color: '#f44336', fontWeight: 700 },
  sceneMeta: { color: '#888', marginBottom: '1.5rem' },
  predictions: { marginBottom: '1.5rem' },
  predictionRow: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' },
  predName: { width: '150px', fontWeight: 600 },
  predBar: { flex: 1, height: '24px', background: '#333', borderRadius: '4px', overflow: 'hidden' },
  predFill: { height: '100%', background: 'linear-gradient(90deg, #4CAF50, #00d4ff)', transition: 'width 0.5s' },
  predPct: { width: '50px', textAlign: 'right', fontWeight: 700, color: '#00d4ff' },
  factors: { marginBottom: '1rem' },
  disclaimer: { color: '#888', fontStyle: 'italic', textAlign: 'center', fontSize: '0.9rem' }
};
