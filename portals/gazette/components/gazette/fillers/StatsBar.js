import { getRandomStats } from '../../../data/gazette-fallbacks';

export default function StatsBar({ stats = null, title = "TODAY'S MARKET" }) {
  const displayStats = stats || getRandomStats(4);

  return (
    <div className="gz-filler gz-stats-bar" style={styles.container}>
      <span style={styles.title}>{title}</span>
      <div style={styles.statsWrapper}>
        {displayStats.map((stat, idx) => (
          <div key={idx} style={styles.statItem}>
            <span style={styles.statLabel}>{stat.label}</span>
            <span style={styles.statValue}>{stat.value}</span>
            <span style={{
              ...styles.statChange,
              color: stat.positive ? 'var(--accent-green)' : 'var(--accent-red)'
            }}>
              {stat.positive ? '▲' : '▼'} {stat.change}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-dark)',
    padding: 'var(--space-sm) var(--space-lg)',
    minHeight: '60px',
    maxHeight: '80px',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-lg)',
    overflow: 'hidden'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-widest)',
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap'
  },
  statsWrapper: {
    flex: 1,
    display: 'flex',
    justifyContent: 'space-around',
    gap: 'var(--space-md)'
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px'
  },
  statLabel: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-wide)'
  },
  statValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    color: 'var(--text-inverse)'
  },
  statChange: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-xs)',
    fontWeight: 600
  }
};
