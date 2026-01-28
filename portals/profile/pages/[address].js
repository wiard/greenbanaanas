import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import WalletWidget from '../components/WalletWidget';

export default function Profile() {
  const router = useRouter();
  const { address } = router.query;
  const [profile, setProfile] = useState(null);
  const [isOwn, setIsOwn] = useState(false);

  useEffect(() => {
    if (!address) return;
    const myAddr = localStorage.getItem('ech_wallet');
    setIsOwn(myAddr === address);
    
    fetch(`https://api.greenbanaanas.com/api/economy/profile/${address}`)
      .then(r => r.json())
      .then(setProfile)
      .catch(console.error);
  }, [address]);

  const setUsername = () => {
    const name = prompt('Choose your display name:');
    if (name) {
      fetch(`https://api.greenbanaanas.com/api/economy/wallet/${address}/username`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name })
      }).then(() => location.reload());
    }
  };

  if (!profile) return <div style={styles.loading}>Loading profile...</div>;

  const rank = profile.rank || 'Newcomer';
  const rankColor = rank === 'Legend' ? '#FFD700' : rank === 'Veteran' ? '#C0C0C0' : rank === 'Rising' ? '#CD7F32' : '#888';

  return (
    <>
      <Head>
        <title>{profile.username || address?.slice(0, 10)} | Greenbanaanas</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <a href="https://greenbanaanas.com" style={styles.logo}>🍌 GREENBANAANAS</a>
          <WalletWidget />
        </header>

        {/* PROFILE CARD */}
        <div style={styles.profileCard}>
          <div style={styles.avatar}>
            {profile.username?.[0]?.toUpperCase() || '?'}
          </div>
          <h1 style={styles.username}>{profile.username || `Anon ${address?.slice(0, 8)}`}</h1>
          <div style={{...styles.rank, color: rankColor}}>⭐ {rank}</div>
          <div style={styles.joined}>Joined {new Date(profile.created_at).toLocaleDateString()}</div>
          
          {isOwn && !profile.username && (
            <button style={styles.editBtn} onClick={setUsername}>✏️ Set Display Name</button>
          )}
        </div>

        {/* STATS */}
        <div style={styles.statsGrid}>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{parseFloat(profile.balance || 0).toLocaleString()}</div>
            <div style={styles.statLabel}>$ECH Balance</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{profile.blobs_owned || 0}</div>
            <div style={styles.statLabel}>Blobs Owned</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{profile.arbs_controlled || 0}</div>
            <div style={styles.statLabel}>Arbs Controlled</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{profile.chronicle_score || 0}</div>
            <div style={styles.statLabel}>Chronicle Score</div>
          </div>
        </div>

        {/* ACHIEVEMENTS */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>🏆 Achievements</h2>
          <div style={styles.achievements}>
            {profile.blobs_owned > 0 && <span style={styles.badge}>🧬 Blob Owner</span>}
            {profile.arbs_controlled > 0 && <span style={styles.badge}>⚖️ Law Maker</span>}
            {profile.chronicle_score >= 10 && <span style={styles.badge}>📸 Chronicler</span>}
            {profile.chronicle_score >= 50 && <span style={styles.badge}>📰 Reporter</span>}
            {parseFloat(profile.total_earned || 0) >= 1000 && <span style={styles.badge}>💰 High Roller</span>}
            {(!profile.blobs_owned && !profile.arbs_controlled && (profile.chronicle_score || 0) < 10) && (
              <span style={styles.badgeEmpty}>No achievements yet - start exploring!</span>
            )}
          </div>
        </section>

        {/* BLOBS */}
        {profile.blobs?.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>🧬 Owned Blobs</h2>
            <div style={styles.blobGrid}>
              {profile.blobs.map(blob => (
                <div key={blob.id} style={styles.blobCard}>
                  <span style={styles.blobIcon}>
                    {blob.category === 'CITY' ? '🏙️' : blob.category === 'ATHLETE' ? '🏆' : blob.category === 'STAR' ? '🎬' : '🚗'}
                  </span>
                  <div style={styles.blobName}>{blob.name}</div>
                  <div style={styles.blobMeta}>{blob.category} · {blob.era}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CHRONICLES */}
        {profile.chronicles?.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📸 Recent Chronicles</h2>
            <div style={styles.chronicleGrid}>
              {profile.chronicles.map(img => (
                <a key={img.id} href={`https://gazette.greenbanaanas.com/story/${img.scene_id}`} style={styles.chronicleCard}>
                  <img src={`https://api.greenbanaanas.com${img.image_url}`} style={styles.chronicleImg} alt={img.caption} />
                  <div style={styles.chronicleInfo}>
                    <span>{img.caption?.slice(0, 30)}...</span>
                    <span style={styles.chronicleLikes}>❤️ {img.likes}</span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ACTIVITY */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>📜 Recent Activity</h2>
          <div style={styles.activityList}>
            {profile.activity?.slice(0, 10).map((act, i) => (
              <div key={i} style={styles.activityItem}>
                <span style={styles.activityIcon}>
                  {act.tx_type === 'BUY_BLOB' ? '🧬' : act.tx_type === 'BUY_ARB' ? '⚖️' : act.tx_type === 'BET' ? '🎲' : act.tx_type === 'WIN' ? '🏆' : '💰'}
                </span>
                <span style={styles.activityText}>{act.description}</span>
                <span style={styles.activityTime}>{new Date(act.created_at).toLocaleDateString()}</span>
              </div>
            ))}
            {!profile.activity?.length && <div style={styles.empty}>No activity yet</div>}
          </div>
        </section>

        {/* FOOTER */}
        <footer style={styles.footer}>
          <a href="https://gazette.greenbanaanas.com">📰 Gazette</a>
          <a href="https://park.greenbanaanas.com">🌳 Park</a>
          <a href="https://blobs.greenbanaanas.com">⚖️ Blobs</a>
          <a href="https://wallet.greenbanaanas.com">💰 Wallet</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)', color: '#fff', fontFamily: '"Space Grotesk", sans-serif', width: '100%', maxWidth: '100vw', overflowX: 'hidden', boxSizing: 'border-box' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#666' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #222', flexWrap: 'wrap', gap: '0.5rem', width: '100%', boxSizing: 'border-box' },
  logo: { color: '#4CAF50', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem' },
  
  profileCard: { maxWidth: '400px', margin: '2rem auto', textAlign: 'center', padding: '2rem', background: 'linear-gradient(135deg, #1a1a2e 0%, #0a0a1a 100%)', borderRadius: '20px', border: '1px solid #333' },
  avatar: { width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #4CAF50, #00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 700, margin: '0 auto 1rem' },
  username: { fontSize: '1.8rem', margin: '0 0 0.5rem' },
  rank: { fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem' },
  joined: { fontSize: '0.85rem', color: '#666' },
  editBtn: { marginTop: '1rem', padding: '0.5rem 1rem', background: '#333', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontFamily: 'inherit' },
  
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', maxWidth: '800px', margin: '0 auto 2rem', padding: '0 1rem' },
  statBox: { background: '#111', borderRadius: '12px', padding: '1.25rem', textAlign: 'center', border: '1px solid #222' },
  statValue: { fontSize: '1.5rem', fontWeight: 700, color: '#4CAF50' },
  statLabel: { fontSize: '0.75rem', color: '#888', marginTop: '0.25rem' },
  
  section: { maxWidth: '800px', margin: '0 auto 2rem', padding: '0 1rem' },
  sectionTitle: { fontSize: '1.2rem', marginBottom: '1rem', color: '#ccc' },
  
  achievements: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  badge: { padding: '0.5rem 1rem', background: '#1a3a1a', borderRadius: '20px', fontSize: '0.85rem', border: '1px solid #2a4a2a' },
  badgeEmpty: { color: '#555', fontStyle: 'italic' },
  
  blobGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' },
  blobCard: { background: '#111', borderRadius: '12px', padding: '1rem', textAlign: 'center', border: '1px solid #222' },
  blobIcon: { fontSize: '2rem' },
  blobName: { fontWeight: 600, marginTop: '0.5rem', fontSize: '0.9rem' },
  blobMeta: { fontSize: '0.7rem', color: '#888' },
  
  chronicleGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' },
  chronicleCard: { background: '#111', borderRadius: '12px', overflow: 'hidden', textDecoration: 'none', color: '#fff', border: '1px solid #222' },
  chronicleImg: { width: '100%', height: '120px', objectFit: 'cover' },
  chronicleInfo: { padding: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' },
  chronicleLikes: { color: '#f44336' },
  
  activityList: { background: '#111', borderRadius: '12px', border: '1px solid #222', overflow: 'hidden' },
  activityItem: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderBottom: '1px solid #222' },
  activityIcon: { fontSize: '1.2rem' },
  activityText: { flex: 1, fontSize: '0.9rem' },
  activityTime: { fontSize: '0.75rem', color: '#666' },
  empty: { padding: '2rem', textAlign: 'center', color: '#555' },
  
  footer: { maxWidth: '800px', margin: '2rem auto 0', padding: '2rem 1rem', textAlign: 'center', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #222', color: '#888' }
};
