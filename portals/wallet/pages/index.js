import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [address, setAddress] = useState(null);
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [tab, setTab] = useState('overview');
  const [username, setUsername] = useState('');

  useEffect(() => {
    let addr = localStorage.getItem('ech_wallet');
    if (!addr) {
      addr = '0x' + Math.random().toString(16).slice(2, 14) + Date.now().toString(16);
      localStorage.setItem('ech_wallet', addr);
    }
    setAddress(addr);
    loadData(addr);
  }, []);

  const loadData = (addr) => {
    fetch(`https://api.greenbanaanas.com/api/economy/wallet/${addr}`)
      .then(r => r.json()).then(setWallet);
    fetch('https://api.greenbanaanas.com/api/economy/stats')
      .then(r => r.json()).then(setStats);
    fetch('https://api.greenbanaanas.com/api/economy/leaderboard')
      .then(r => r.json()).then(setLeaderboard);
  };

  const refresh = () => loadData(address);

  if (!wallet) return <div style={styles.loading}>Loading wallet...</div>;

  return (
    <>
      <Head>
        <title>$ECH Wallet | Greenbanaanas</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>💰 $ECH WALLET</h1>
          <p style={styles.subtitle}>Your gateway to the metaverse economy</p>
        </header>

        {/* BALANCE CARD */}
        <div style={styles.balanceCard}>
          <div style={styles.balanceTop}>
            <span style={styles.balanceLabel}>Your Balance</span>
            <button style={styles.refreshBtn} onClick={refresh}>🔄</button>
          </div>
          <div style={styles.balanceAmount}>
            {parseFloat(wallet.wallet.balance).toLocaleString()} <span style={styles.echSymbol}>$ECH</span>
          </div>
          <div style={styles.balanceStats}>
            <div style={styles.balanceStat}>
              <span>Earned</span>
              <span style={{color: '#4CAF50'}}>+{parseFloat(wallet.wallet.total_earned).toLocaleString()}</span>
            </div>
            <div style={styles.balanceStat}>
              <span>Spent</span>
              <span style={{color: '#f44336'}}>-{parseFloat(wallet.wallet.total_spent).toLocaleString()}</span>
            </div>
          </div>
          <div style={styles.addressBox}>
            <span style={styles.addressLabel}>Wallet Address</span>
            <code style={styles.address}>{address}</code>
          </div>
        </div>

        {/* TABS */}
        <div style={styles.tabs}>
          {['overview', 'blobs', 'arbs', 'history', 'leaderboard'].map(t => (
            <button 
              key={t} 
              style={{...styles.tab, ...(tab === t ? styles.tabActive : {})}}
              onClick={() => setTab(t)}
            >
              {t === 'overview' && '📊'} 
              {t === 'blobs' && '🧬'} 
              {t === 'arbs' && '⚖️'} 
              {t === 'history' && '📜'} 
              {t === 'leaderboard' && '🏆'} 
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div style={styles.content}>
            <div style={styles.grid}>
              <div style={styles.statCard}>
                <div style={styles.statIcon}>🧬</div>
                <div style={styles.statValue}>{wallet.ownedBlobs?.length || 0}</div>
                <div style={styles.statLabel}>Blobs Owned</div>
                <a href="https://blobs.greenbanaanas.com" style={styles.statLink}>Buy Blobs →</a>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statIcon}>⚖️</div>
                <div style={styles.statValue}>{wallet.ownedArbs?.length || 0}</div>
                <div style={styles.statLabel}>Arbs Controlled</div>
                <a href="https://blobs.greenbanaanas.com" style={styles.statLink}>Get Power →</a>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statIcon}>🎲</div>
                <div style={styles.statValue}>{wallet.transactions?.filter(t => t.tx_type === 'BET').length || 0}</div>
                <div style={styles.statLabel}>Bets Placed</div>
                <a href="https://park.greenbanaanas.com" style={styles.statLink}>Place Bets →</a>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statIcon}>📰</div>
                <div style={styles.statValue}>{wallet.transactions?.length || 0}</div>
                <div style={styles.statLabel}>Transactions</div>
                <span style={styles.statLink} onClick={() => setTab('history')}>View All →</span>
              </div>
            </div>

            {stats && (
              <div style={styles.economyBox}>
                <h3 style={styles.sectionTitle}>🌍 Metaverse Economy</h3>
                <div style={styles.economyStats}>
                  <div style={styles.econStat}>
                    <span style={styles.econValue}>{parseInt(stats.total_players).toLocaleString()}</span>
                    <span style={styles.econLabel}>Players</span>
                  </div>
                  <div style={styles.econStat}>
                    <span style={styles.econValue}>{parseInt(stats.circulating_supply).toLocaleString()}</span>
                    <span style={styles.econLabel}>Circulating $ECH</span>
                  </div>
                  <div style={styles.econStat}>
                    <span style={styles.econValue}>{stats.owned_blobs}</span>
                    <span style={styles.econLabel}>Owned Blobs</span>
                  </div>
                  <div style={styles.econStat}>
                    <span style={styles.econValue}>{stats.owned_arbs}</span>
                    <span style={styles.econLabel}>Claimed Arbs</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BLOBS TAB */}
        {tab === 'blobs' && (
          <div style={styles.content}>
            <h3 style={styles.sectionTitle}>🧬 Your Blobs</h3>
            {wallet.ownedBlobs?.length > 0 ? (
              <div style={styles.blobGrid}>
                {wallet.ownedBlobs.map(blob => (
                  <div key={blob.id} style={styles.blobCard}>
                    <div style={styles.blobIcon}>
                      {blob.category === 'CITY' ? '🏙️' : blob.category === 'ATHLETE' ? '🏆' : blob.category === 'STAR' ? '🎬' : '🚗'}
                    </div>
                    <h4 style={styles.blobName}>{blob.name}</h4>
                    <div style={styles.blobMeta}>{blob.category} · {blob.era}</div>
                    <div style={styles.blobPrice}>
                      Bought for {parseFloat(blob.purchase_price).toFixed(0)} $ECH
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.empty}>
                <p>You don't own any Blobs yet.</p>
                <a href="https://blobs.greenbanaanas.com" style={styles.ctaBtn}>Browse Blobs →</a>
              </div>
            )}
          </div>
        )}

        {/* ARBS TAB */}
        {tab === 'arbs' && (
          <div style={styles.content}>
            <h3 style={styles.sectionTitle}>⚖️ Your Arbs</h3>
            {wallet.ownedArbs?.length > 0 ? (
              <div style={styles.arbGrid}>
                {wallet.ownedArbs.map(arb => (
                  <div key={arb.id} style={styles.arbCard}>
                    <div style={styles.arbType}>{arb.type}</div>
                    <h4 style={styles.arbName}>{arb.name}</h4>
                    <p style={styles.arbDesc}>{arb.description}</p>
                    <div style={styles.arbPower}>⚡ {(arb.power * 100).toFixed(0)}% Power</div>
                    <a href="https://blobs.greenbanaanas.com/simulate" style={styles.arbActivate}>
                      🎯 Simulate Activation
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.empty}>
                <p>You don't control any Arbs yet.</p>
                <a href="https://blobs.greenbanaanas.com" style={styles.ctaBtn}>Claim Power →</a>
              </div>
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === 'history' && (
          <div style={styles.content}>
            <h3 style={styles.sectionTitle}>📜 Transaction History</h3>
            <div style={styles.txList}>
              {wallet.transactions?.map(tx => (
                <div key={tx.id} style={styles.txRow}>
                  <div style={styles.txLeft}>
                    <span style={styles.txType}>{tx.tx_type}</span>
                    <span style={styles.txDesc}>{tx.description}</span>
                    <span style={styles.txDate}>{new Date(tx.created_at).toLocaleString()}</span>
                  </div>
                  <div style={{
                    ...styles.txAmount,
                    color: tx.to_wallet === address ? '#4CAF50' : '#f44336'
                  }}>
                    {tx.to_wallet === address ? '+' : '-'}{parseFloat(tx.amount).toFixed(0)} $ECH
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LEADERBOARD TAB */}
        {tab === 'leaderboard' && leaderboard && (
          <div style={styles.content}>
            <div style={styles.leaderSection}>
              <h3 style={styles.sectionTitle}>💰 Richest Players</h3>
              {leaderboard.richest?.map((p, i) => (
                <div key={i} style={styles.leaderRow}>
                  <span style={styles.leaderRank}>#{i + 1}</span>
                  <span style={styles.leaderName}>{p.username || p.address.slice(0, 12) + '...'}</span>
                  <span style={styles.leaderValue}>{parseFloat(p.balance).toLocaleString()} $ECH</span>
                </div>
              ))}
            </div>
            <div style={styles.leaderSection}>
              <h3 style={styles.sectionTitle}>🧬 Most Blobs</h3>
              {leaderboard.mostBlobs?.map((p, i) => (
                <div key={i} style={styles.leaderRow}>
                  <span style={styles.leaderRank}>#{i + 1}</span>
                  <span style={styles.leaderName}>{p.username || p.address.slice(0, 12) + '...'}</span>
                  <span style={styles.leaderValue}>{p.blob_count} Blobs</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer style={styles.footer}>
          <a href="https://gazette.greenbanaanas.com">📰 Gazette</a>
          <a href="https://park.greenbanaanas.com">🌳 Park</a>
          <a href="https://blobs.greenbanaanas.com">⚖️ Blobs & Arbs</a>
          <a href="https://greenbanaanas.com">🍌 Home</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)', color: '#fff', fontFamily: '"Space Grotesk", sans-serif' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#666' },
  header: { textAlign: 'center', padding: '2rem 1rem 1rem' },
  title: { fontSize: '2.5rem', margin: 0, background: 'linear-gradient(90deg, #4CAF50, #00d4ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  subtitle: { color: '#666', marginTop: '0.5rem' },
  
  balanceCard: { maxWidth: '500px', margin: '1.5rem auto', background: 'linear-gradient(135deg, #1a3a1a 0%, #0a2a0a 100%)', borderRadius: '20px', padding: '2rem', border: '1px solid #2a4a2a' },
  balanceTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { color: '#888', fontSize: '0.9rem' },
  refreshBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' },
  balanceAmount: { fontSize: '3rem', fontWeight: 700, color: '#4CAF50', margin: '0.5rem 0' },
  echSymbol: { fontSize: '1.5rem', color: '#888' },
  balanceStats: { display: 'flex', gap: '2rem', marginTop: '1rem' },
  balanceStat: { display: 'flex', flexDirection: 'column', fontSize: '0.9rem' },
  addressBox: { marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #2a4a2a' },
  addressLabel: { fontSize: '0.75rem', color: '#666', display: 'block', marginBottom: '0.25rem' },
  address: { fontSize: '0.7rem', color: '#4CAF50', wordBreak: 'break-all' },
  
  tabs: { display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '1rem', flexWrap: 'wrap' },
  tab: { padding: '0.6rem 1rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', color: '#888', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem' },
  tabActive: { background: '#222', borderColor: '#4CAF50', color: '#fff' },
  
  content: { maxWidth: '900px', margin: '0 auto', padding: '1rem' },
  sectionTitle: { fontSize: '1.2rem', marginBottom: '1rem', color: '#ccc' },
  
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' },
  statCard: { background: '#111', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', border: '1px solid #222' },
  statIcon: { fontSize: '2rem', marginBottom: '0.5rem' },
  statValue: { fontSize: '2rem', fontWeight: 700, color: '#fff' },
  statLabel: { color: '#888', fontSize: '0.85rem', marginBottom: '0.5rem' },
  statLink: { color: '#4CAF50', fontSize: '0.8rem', textDecoration: 'none', cursor: 'pointer' },
  
  economyBox: { marginTop: '2rem', background: '#111', borderRadius: '12px', padding: '1.5rem', border: '1px solid #222' },
  economyStats: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' },
  econStat: { display: 'flex', flexDirection: 'column' },
  econValue: { fontSize: '1.5rem', fontWeight: 700, color: '#4CAF50' },
  econLabel: { fontSize: '0.75rem', color: '#666' },
  
  blobGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' },
  blobCard: { background: '#111', borderRadius: '12px', padding: '1.25rem', border: '1px solid #222', textAlign: 'center' },
  blobIcon: { fontSize: '2.5rem' },
  blobName: { margin: '0.5rem 0 0.25rem', fontSize: '1.1rem' },
  blobMeta: { color: '#888', fontSize: '0.8rem' },
  blobPrice: { marginTop: '0.5rem', fontSize: '0.85rem', color: '#4CAF50' },
  
  arbGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' },
  arbCard: { background: '#111', borderRadius: '12px', padding: '1.25rem', border: '1px solid #222' },
  arbType: { fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' },
  arbName: { margin: '0.25rem 0', fontSize: '1.1rem' },
  arbDesc: { color: '#888', fontSize: '0.85rem', margin: '0.5rem 0' },
  arbPower: { color: '#FFD700', fontSize: '0.9rem' },
  arbActivate: { display: 'inline-block', marginTop: '0.75rem', padding: '0.5rem 1rem', background: '#333', borderRadius: '6px', color: '#4CAF50', textDecoration: 'none', fontSize: '0.85rem' },
  
  empty: { textAlign: 'center', padding: '3rem', color: '#666' },
  ctaBtn: { display: 'inline-block', marginTop: '1rem', padding: '0.75rem 2rem', background: '#4CAF50', color: '#000', borderRadius: '8px', textDecoration: 'none', fontWeight: 600 },
  
  txList: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  txRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#111', borderRadius: '8px', border: '1px solid #222' },
  txLeft: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  txType: { fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' },
  txDesc: { fontSize: '0.9rem' },
  txDate: { fontSize: '0.75rem', color: '#555' },
  txAmount: { fontSize: '1.1rem', fontWeight: 700 },
  
  leaderSection: { marginBottom: '2rem' },
  leaderRow: { display: 'flex', alignItems: 'center', padding: '0.75rem 1rem', background: '#111', borderRadius: '8px', marginBottom: '0.5rem', border: '1px solid #222' },
  leaderRank: { width: '40px', fontWeight: 700, color: '#FFD700' },
  leaderName: { flex: 1, color: '#ccc' },
  leaderValue: { color: '#4CAF50', fontWeight: 600 },
  
  footer: { borderTop: '1px solid #222', padding: '2rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', marginTop: '2rem' }
};
