import { useState, useEffect } from 'react';

export default function UserMenu({ user, onLogout, onOpenAuth }) {
  const [showMenu, setShowMenu] = useState(false);

  if (!user) {
    return (
      <button onClick={onOpenAuth} style={styles.loginBtn}>
        Sign In
      </button>
    );
  }

  const roleColors = {
    reader: '#888',
    chronicler: '#4CAF50',
    reporter: '#2196F3',
    editor: '#9C27B0'
  };

  return (
    <div style={styles.container}>
      <button style={styles.userBtn} onClick={() => setShowMenu(!showMenu)}>
        <span style={styles.username}>{user.username}</span>
        <span style={{...styles.role, background: roleColors[user.role] || '#888'}}>
          {user.role}
        </span>
        <span style={styles.balance}>{parseFloat(user.balance).toLocaleString()} $ECH</span>
      </button>

      {showMenu && (
        <div style={styles.menu}>
          <div style={styles.menuHeader}>
            <div style={styles.menuUsername}>{user.username}</div>
            <div style={styles.menuRole}>{user.role}</div>
          </div>
          
          <div style={styles.menuStats}>
            <div style={styles.stat}>
              <span style={styles.statValue}>{user.chronicle_count || 0}</span>
              <span style={styles.statLabel}>Chronicles</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statValue}>{user.total_likes || 0}</span>
              <span style={styles.statLabel}>Likes</span>
            </div>
            <div style={styles.stat}>
              <span style={styles.statValue}>{user.login_streak || 0}</span>
              <span style={styles.statLabel}>Streak</span>
            </div>
          </div>

          {user.role === 'reader' && (
            <div style={styles.progression}>
              <p>Verify your email to become a <strong>Chronicler</strong></p>
            </div>
          )}

          {user.role === 'chronicler' && (
            <div style={styles.progression}>
              <p>Get 100 chronicles + 500 likes to become a <strong>Reporter</strong></p>
              <div style={styles.progressBar}>
                <div style={{...styles.progressFill, width: `${Math.min(100, (user.chronicle_count || 0))}%`}}></div>
              </div>
            </div>
          )}

          <div style={styles.menuLinks}>
            <a href={`https://profile.greenbanaanas.com/${user.address}`} style={styles.menuLink}>👤 Profile</a>
            <a href="https://wallet.greenbanaanas.com" style={styles.menuLink}>💰 Wallet</a>
            <a href="/post" style={styles.menuLink}>✍️ Write</a>
            <a href="https://burnerphone.greenbanaanas.com" style={styles.menuLink}>📱 Phone</a>
          </div>

          <button onClick={onLogout} style={styles.logoutBtn}>Sign Out</button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { position: 'relative' },
  loginBtn: { padding: '0.5rem 1rem', background: '#1a1a1a', color: '#FDF5E6', border: 'none', borderRadius: '4px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600' },
  userBtn: { display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.75rem', background: '#f5f5f0', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontFamily: 'inherit' },
  username: { fontWeight: '600', fontSize: '0.9rem' },
  role: { fontSize: '0.65rem', color: '#fff', padding: '0.15rem 0.4rem', borderRadius: '3px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  balance: { fontSize: '0.85rem', color: '#666' },
  menu: { position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', background: '#FDF5E6', border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', minWidth: '250px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 100 },
  menuHeader: { borderBottom: '1px solid #ddd', paddingBottom: '0.75rem', marginBottom: '0.75rem' },
  menuUsername: { fontWeight: '700', fontSize: '1.1rem' },
  menuRole: { fontSize: '0.8rem', color: '#666', textTransform: 'capitalize' },
  menuStats: { display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' },
  stat: { textAlign: 'center' },
  statValue: { display: 'block', fontWeight: '700', fontSize: '1.2rem' },
  statLabel: { fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' },
  progression: { background: '#f5f5f0', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.85rem' },
  progressBar: { height: '4px', background: '#ddd', borderRadius: '2px', marginTop: '0.5rem' },
  progressFill: { height: '100%', background: '#4CAF50', borderRadius: '2px', transition: 'width 0.3s' },
  menuLinks: { display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' },
  menuLink: { color: '#1a1a1a', textDecoration: 'none', fontSize: '0.9rem', padding: '0.4rem 0' },
  logoutBtn: { width: '100%', padding: '0.5rem', background: 'none', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontFamily: 'inherit', color: '#888' }
};
