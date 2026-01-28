import { useState, useEffect } from 'react';

export default function WalletWidget() {
  const [wallet, setWallet] = useState(null);
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState(null);

  useEffect(() => {
    let addr = localStorage.getItem('ech_wallet');
    if (!addr) {
      addr = '0x' + Math.random().toString(16).slice(2, 14) + Date.now().toString(16);
      localStorage.setItem('ech_wallet', addr);
    }
    setAddress(addr);
    
    fetch(`https://api.greenbanaanas.com/api/economy/wallet/${addr}`)
      .then(r => r.json())
      .then(setWallet)
      .catch(console.error);
  }, []);

  if (!wallet) return <div style={styles.widget}>💰 ...</div>;

  return (
    <div style={styles.container}>
      <button style={styles.widget} onClick={() => setOpen(!open)}>
        💰 {parseFloat(wallet.wallet.balance).toFixed(0)} $ECH
      </button>
      
      {open && (
        <div style={styles.dropdown}>
          <div style={styles.header}>
            <span>Your Wallet</span>
            <button style={styles.close} onClick={() => setOpen(false)}>✕</button>
          </div>
          
          <div style={styles.balance}>
            <span style={styles.balanceLabel}>Balance</span>
            <span style={styles.balanceValue}>{parseFloat(wallet.wallet.balance).toFixed(2)} $ECH</span>
          </div>
          
          <div style={styles.stats}>
            <div style={styles.stat}>
              <span>🧬</span>
              <span>{wallet.ownedBlobs?.length || 0} Blobs</span>
            </div>
            <div style={styles.stat}>
              <span>⚖️</span>
              <span>{wallet.ownedArbs?.length || 0} Arbs</span>
            </div>
          </div>
          
          {wallet.ownedBlobs?.length > 0 && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>Your Blobs</div>
              {wallet.ownedBlobs.slice(0, 3).map(b => (
                <div key={b.id} style={styles.item}>{b.name}</div>
              ))}
            </div>
          )}
          
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Recent Activity</div>
            {wallet.transactions?.slice(0, 3).map(tx => (
              <div key={tx.id} style={styles.tx}>
                <span>{tx.tx_type}</span>
                <span style={{color: tx.to_wallet === address ? '#4CAF50' : '#f44336'}}>
                  {tx.to_wallet === address ? '+' : '-'}{parseFloat(tx.amount).toFixed(0)}
                </span>
              </div>
            ))}
          </div>
          
          <a href="https://blobs.greenbanaanas.com" style={styles.link}>
            Buy Blobs & Arbs →
          </a>
          
          <div style={styles.address}>{address?.slice(0, 12)}...</div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { position: 'relative', zIndex: 1000 },
  widget: { padding: '0.5rem 1rem', background: '#1a1a1a', color: '#4CAF50', border: 'none', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.9rem' },
  dropdown: { position: 'fixed', top: '60px', right: '8px', left: '8px', maxWidth: '280px', marginLeft: 'auto', background: '#1a1a1a', borderRadius: '12px', padding: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.4)', color: '#fff', fontFamily: 'system-ui, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #333', fontWeight: 600 },
  close: { background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '1.2rem' },
  balance: { textAlign: 'center', marginBottom: '1rem' },
  balanceLabel: { display: 'block', fontSize: '0.75rem', color: '#888' },
  balanceValue: { fontSize: '1.6rem', fontWeight: 700, color: '#4CAF50' },
  stats: { display: 'flex', justifyContent: 'space-around', marginBottom: '1rem', padding: '0.5rem', background: '#222', borderRadius: '8px', fontSize: '0.85rem' },
  stat: { display: 'flex', gap: '0.3rem', alignItems: 'center' },
  section: { marginBottom: '0.75rem' },
  sectionTitle: { fontSize: '0.7rem', color: '#666', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  item: { fontSize: '0.85rem', padding: '0.2rem 0', color: '#ccc' },
  tx: { display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '0.2rem 0', color: '#aaa' },
  link: { display: 'block', textAlign: 'center', padding: '0.6rem', background: '#333', borderRadius: '6px', color: '#4CAF50', textDecoration: 'none', fontSize: '0.85rem', marginTop: '0.5rem' },
  address: { textAlign: 'center', fontSize: '0.65rem', color: '#444', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid #222' }
};
