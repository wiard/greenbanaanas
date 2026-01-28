import { useState, useEffect } from 'react';

export default function WalletWidget() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Check for logged in user first
    const storedUser = localStorage.getItem('ech_user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setBalance(parseFloat(userData.balance) || 0);
      
      // Refresh balance from API
      fetch(`https://api.greenbanaanas.com/api/economy/wallet/${userData.address}`)
        .then(r => r.json())
        .then(data => {
          if (data.balance) setBalance(parseFloat(data.balance));
        })
        .catch(() => {});
    } else {
      // Fallback to old wallet-only system
      let addr = localStorage.getItem('ech_wallet');
      if (addr) {
        fetch(`https://api.greenbanaanas.com/api/economy/wallet/${addr}`)
          .then(r => r.json())
          .then(data => {
            setBalance(parseFloat(data.balance) || 0);
            setUser({ address: addr });
          })
          .catch(() => {});
      }
    }
  }, []);

  if (!user) {
    return (
      <div style={styles.widget}>
        <span style={styles.icon}>💰</span>
        <span style={styles.balance}>---</span>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.widget} onClick={() => setShowDetails(!showDetails)}>
        <span style={styles.icon}>💰</span>
        <span style={styles.balance}>{balance.toLocaleString()} $ECH</span>
        {user.username && <span style={styles.username}>· {user.username}</span>}
      </div>
      
      {showDetails && (
        <div style={styles.dropdown}>
          {user.username && (
            <div style={styles.row}>
              <span style={styles.label}>User</span>
              <span style={styles.value}>{user.username}</span>
            </div>
          )}
          {user.email && (
            <div style={styles.row}>
              <span style={styles.label}>Email</span>
              <span style={styles.value}>{user.email}</span>
            </div>
          )}
          {user.role && (
            <div style={styles.row}>
              <span style={styles.label}>Role</span>
              <span style={{...styles.value, ...styles.role}}>{user.role}</span>
            </div>
          )}
          <div style={styles.row}>
            <span style={styles.label}>Wallet</span>
            <span style={styles.address}>{user.address?.slice(0, 8)}...{user.address?.slice(-6)}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>Balance</span>
            <span style={styles.value}>{balance.toLocaleString()} $ECH</span>
          </div>
          <div style={styles.links}>
            <a href="https://wallet.greenbanaanas.com" style={styles.link}>Wallet →</a>
            <a href="https://bank.greenbanaanas.com" style={styles.link}>Bank →</a>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { position: 'relative' },
  widget: { display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#1a1a1a', color: '#FDF5E6', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  icon: { fontSize: '1rem' },
  balance: { fontWeight: 600 },
  username: { color: '#aaa', fontSize: '0.8rem' },
  dropdown: { position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem', background: '#1a1a1a', border: '1px solid #333', borderRadius: '8px', padding: '1rem', minWidth: '220px', zIndex: 100, color: '#FDF5E6' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', fontSize: '0.85rem' },
  label: { color: '#888' },
  value: { fontWeight: 500 },
  role: { background: '#4CAF50', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', textTransform: 'uppercase' },
  address: { fontFamily: 'monospace', fontSize: '0.8rem', color: '#aaa' },
  links: { display: 'flex', gap: '1rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #333' },
  link: { color: '#4CAF50', fontSize: '0.8rem', textDecoration: 'none' }
};
