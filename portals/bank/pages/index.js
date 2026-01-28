import { useState, useEffect } from 'react';
import Head from 'next/head';
import WalletWidget from '../components/WalletWidget';

export default function Bank() {
  const [pools, setPools] = useState([]);
  const [stakes, setStakes] = useState([]);
  const [loans, setLoans] = useState([]);
  const [stats, setStats] = useState({});
  const [wallet, setWallet] = useState('');
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Get wallet
    let addr = localStorage.getItem('ech_wallet');
    if (!addr) {
      addr = '0x' + Math.random().toString(16).slice(2, 26);
      localStorage.setItem('ech_wallet', addr);
    }
    setWallet(addr);

    // Load data
    fetch('https://api.greenbanaanas.com/api/bank/pools').then(r => r.json()).then(setPools);
    fetch('https://api.greenbanaanas.com/api/bank/stats').then(r => r.json()).then(setStats);
    fetch(`https://api.greenbanaanas.com/api/economy/wallet/${addr}`).then(r => r.json()).then(w => setBalance(parseFloat(w.balance) || 0));
    fetch(`https://api.greenbanaanas.com/api/bank/stakes/${addr}`).then(r => r.json()).then(setStakes);
    fetch(`https://api.greenbanaanas.com/api/bank/loans/${addr}`).then(r => r.json()).then(setLoans);
  }, []);

  const stake = async (poolId, minStake) => {
    const amount = prompt(`How much $ECH to stake? (min: ${minStake})`);
    if (!amount) return;
    setLoading(true);
    try {
      const res = await fetch('https://api.greenbanaanas.com/api/bank/stake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, pool_id: poolId, amount: parseFloat(amount) })
      }).then(r => r.json());
      if (res.error) throw new Error(res.error);
      setMessage(`✅ ${res.message}`);
      location.reload();
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    }
    setLoading(false);
  };

  const unstake = async (stakeId) => {
    if (!confirm('Unstake and claim rewards?')) return;
    setLoading(true);
    try {
      const res = await fetch('https://api.greenbanaanas.com/api/bank/unstake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, stake_id: stakeId })
      }).then(r => r.json());
      if (res.error) throw new Error(res.error);
      setMessage(`✅ Unstaked! Principal: ${res.principal} + Rewards: ${res.rewards.toFixed(2)} = ${res.total.toFixed(2)} $ECH`);
      location.reload();
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    }
    setLoading(false);
  };

  const repay = async (loanId) => {
    if (!confirm('Repay loan with interest?')) return;
    setLoading(true);
    try {
      const res = await fetch('https://api.greenbanaanas.com/api/bank/repay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, loan_id: loanId })
      }).then(r => r.json());
      if (res.error) throw new Error(res.error);
      setMessage(`✅ Repaid! Principal: ${res.principal} + Interest: ${res.interest.toFixed(2)} = ${res.total_paid.toFixed(2)} $ECH`);
      location.reload();
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    }
    setLoading(false);
  };

  return (
    <>
      <Head>
        <title>🏦 The Bank | Greenbanaanas DeFi</title>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <a href="https://greenbanaanas.com" style={styles.logo}>🍌 GREENBANAANAS</a>
          <h1 style={styles.title}>🏦 THE BANK</h1>
          <WalletWidget />
        </header>

        {message && <div style={styles.message}>{message}</div>}

        {/* STATS */}
        <div style={styles.statsGrid}>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{parseFloat(stats.total_staked || 0).toLocaleString()}</div>
            <div style={styles.statLabel}>Total Staked $ECH</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{stats.active_stakes || 0}</div>
            <div style={styles.statLabel}>Active Stakes</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{stats.unique_stakers || 0}</div>
            <div style={styles.statLabel}>Unique Stakers</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statValue}>{parseFloat(stats.total_borrowed || 0).toLocaleString()}</div>
            <div style={styles.statLabel}>Total Borrowed</div>
          </div>
        </div>

        {/* YOUR STAKES */}
        {stakes.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📊 Your Active Stakes</h2>
            <div style={styles.stakesGrid}>
              {stakes.map(s => (
                <div key={s.id} style={styles.stakeCard}>
                  <div style={styles.stakePool}>{s.pool_name}</div>
                  <div style={styles.stakeAmount}>{parseFloat(s.amount).toLocaleString()} $ECH</div>
                  <div style={styles.stakeApy}>{s.apy}% APY</div>
                  {s.unlock_at && new Date(s.unlock_at) > new Date() ? (
                    <div style={styles.locked}>🔒 Locked until {new Date(s.unlock_at).toLocaleDateString()}</div>
                  ) : (
                    <button style={styles.unstakeBtn} onClick={() => unstake(s.id)} disabled={loading}>
                      Unstake & Claim
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STAKING POOLS */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>💰 Staking Pools</h2>
          <div style={styles.poolsGrid}>
            {pools.map(pool => (
              <div key={pool.id} style={styles.poolCard}>
                <h3 style={styles.poolName}>{pool.name}</h3>
                <p style={styles.poolDesc}>{pool.description}</p>
                <div style={styles.poolStats}>
                  <div style={styles.poolApy}>{pool.apy}% <span>APY</span></div>
                  <div style={styles.poolMin}>Min: {parseFloat(pool.min_stake)} $ECH</div>
                  {pool.lock_days > 0 && <div style={styles.poolLock}>🔒 {pool.lock_days} days</div>}
                </div>
                <div style={styles.poolTvl}>TVL: {parseFloat(pool.total_staked).toLocaleString()} $ECH</div>
                <button 
                  style={styles.stakeBtn} 
                  onClick={() => stake(pool.id, pool.min_stake)}
                  disabled={loading || balance < parseFloat(pool.min_stake)}
                >
                  {balance < parseFloat(pool.min_stake) ? 'Insufficient Balance' : 'Stake Now'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* YOUR LOANS */}
        {loans.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>💳 Your Loans</h2>
            <div style={styles.loansGrid}>
              {loans.filter(l => !l.is_repaid).map(loan => (
                <div key={loan.id} style={styles.loanCard}>
                  <div style={styles.loanAmount}>{parseFloat(loan.amount).toLocaleString()} $ECH</div>
                  <div style={styles.loanCollateral}>Collateral: {loan.blob_name || `Blob #${loan.collateral_blob_id}`}</div>
                  <div style={styles.loanDue}>Due: {new Date(loan.due_date).toLocaleDateString()}</div>
                  <div style={styles.loanInterest}>Interest: {loan.interest_rate}%</div>
                  <button style={styles.repayBtn} onClick={() => repay(loan.id)} disabled={loading}>
                    Repay ({(parseFloat(loan.amount) * 1.05).toFixed(0)} $ECH)
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BORROW INFO */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>🏠 Borrow Against Your Blobs</h2>
          <div style={styles.borrowInfo}>
            <p>Own a Blob? Use it as collateral to borrow up to 50% of its value.</p>
            <ul>
              <li>5% interest rate</li>
              <li>30 days to repay</li>
              <li>Blob is locked until repaid</li>
            </ul>
            <a href="https://blobs.greenbanaanas.com" style={styles.borrowLink}>View Your Blobs →</a>
          </div>
        </section>

        <footer style={styles.footer}>
          <a href="https://greenbanaanas.com">🍌 Home</a>
          <a href="https://gazette.greenbanaanas.com">📰 Gazette</a>
          <a href="https://wallet.greenbanaanas.com">💰 Wallet</a>
          <a href="https://profile.greenbanaanas.com">👤 Profile</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a2a1a 50%, #0a0a0a 100%)', color: '#fff', fontFamily: '"Space Grotesk", sans-serif', width: '100%', maxWidth: '100vw', overflowX: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid #333', flexWrap: 'wrap', gap: '0.75rem', width: '100%', boxSizing: 'border-box' },
  logo: { color: '#4CAF50', textDecoration: 'none', fontWeight: 700 },
  title: { margin: 0, fontSize: '1.5rem', color: '#FFD700' },
  
  message: { maxWidth: '800px', margin: '1rem auto', padding: '1rem', background: '#1a2a1a', borderRadius: '8px', textAlign: 'center', border: '1px solid #333' },
  
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', maxWidth: '900px', margin: '2rem auto', padding: '0 1rem' },
  statBox: { background: '#111', borderRadius: '12px', padding: '1.25rem', textAlign: 'center', border: '1px solid #222' },
  statValue: { fontSize: '1.5rem', fontWeight: 700, color: '#4CAF50' },
  statLabel: { fontSize: '0.75rem', color: '#888', marginTop: '0.25rem' },
  
  section: { maxWidth: '900px', margin: '2rem auto', padding: '0 1rem' },
  sectionTitle: { fontSize: '1.3rem', marginBottom: '1rem', color: '#FFD700' },
  
  stakesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  stakeCard: { background: '#1a2a1a', borderRadius: '12px', padding: '1.25rem', border: '1px solid #2a4a2a' },
  stakePool: { fontSize: '0.85rem', color: '#888', marginBottom: '0.5rem' },
  stakeAmount: { fontSize: '1.3rem', fontWeight: 700, color: '#4CAF50' },
  stakeApy: { fontSize: '0.9rem', color: '#FFD700', margin: '0.5rem 0' },
  locked: { fontSize: '0.8rem', color: '#f44336', marginTop: '0.5rem' },
  unstakeBtn: { width: '100%', marginTop: '1rem', padding: '0.75rem', background: '#4CAF50', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
  
  poolsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  poolCard: { background: 'linear-gradient(135deg, #111 0%, #1a2a1a 100%)', borderRadius: '16px', padding: '1.5rem', border: '1px solid #333' },
  poolName: { margin: '0 0 0.5rem', fontSize: '1.2rem' },
  poolDesc: { margin: '0 0 1rem', fontSize: '0.85rem', color: '#888' },
  poolStats: { display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' },
  poolApy: { fontSize: '1.5rem', fontWeight: 700, color: '#4CAF50' },
  poolMin: { fontSize: '0.8rem', color: '#888', alignSelf: 'center' },
  poolLock: { fontSize: '0.8rem', color: '#FFD700', alignSelf: 'center' },
  poolTvl: { fontSize: '0.85rem', color: '#666', marginBottom: '1rem' },
  stakeBtn: { width: '100%', padding: '0.75rem', background: '#FFD700', border: 'none', borderRadius: '8px', color: '#000', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  
  loansGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  loanCard: { background: '#2a1a1a', borderRadius: '12px', padding: '1.25rem', border: '1px solid #4a2a2a' },
  loanAmount: { fontSize: '1.3rem', fontWeight: 700, color: '#f44336' },
  loanCollateral: { fontSize: '0.85rem', color: '#888', margin: '0.5rem 0' },
  loanDue: { fontSize: '0.85rem', color: '#FFD700' },
  loanInterest: { fontSize: '0.8rem', color: '#666' },
  repayBtn: { width: '100%', marginTop: '1rem', padding: '0.75rem', background: '#f44336', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
  
  borrowInfo: { background: '#111', borderRadius: '12px', padding: '1.5rem', border: '1px solid #333' },
  borrowLink: { display: 'inline-block', marginTop: '1rem', color: '#4CAF50' },
  
  footer: { maxWidth: '900px', margin: '3rem auto 0', padding: '2rem 1rem', textAlign: 'center', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #222', color: '#888' }
};
