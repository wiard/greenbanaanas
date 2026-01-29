/**
 * Blob vs Arb comparison editorial block
 * Shows the contrast between winners and losers
 */
export default function BlobVsArb() {
  return (
    <div className="gz-filler gz-blob-vs-arb" style={styles.container}>
      <div style={styles.columns}>
        {/* BLOB Column */}
        <div style={styles.column}>
          <div style={styles.columnHeader}>
            <span style={styles.blobIcon}>🟢</span>
            <span style={styles.columnTitle}>BLOBS</span>
          </div>
          <div style={styles.columnDivider}></div>
          <ul style={styles.list}>
            <li style={styles.listItem}>See first</li>
            <li style={styles.listItem}>Act fast</li>
            <li style={styles.listItem}>Win rate: <strong style={styles.blobStat}>73%</strong></li>
            <li style={styles.listItem}>Use Burner Phones</li>
          </ul>
        </div>

        {/* VS Divider */}
        <div style={styles.vsDivider}>
          <span style={styles.vsText}>VS</span>
        </div>

        {/* ARB Column */}
        <div style={styles.column}>
          <div style={styles.columnHeader}>
            <span style={styles.arbIcon}>🔴</span>
            <span style={styles.columnTitle}>ARBS</span>
          </div>
          <div style={styles.columnDivider}></div>
          <ul style={styles.list}>
            <li style={styles.listItem}>See last</li>
            <li style={styles.listItem}>React slow</li>
            <li style={styles.listItem}>Survival: <strong style={styles.arbStat}>27%</strong></li>
            <li style={styles.listItem}>Use Common Phones</li>
          </ul>
        </div>
      </div>

      {/* CTA */}
      <div style={styles.ctaSection}>
        <a
          href="https://burnerphone.greenbanaanas.com"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.ctaButton}
        >
          Become a Blob →
        </a>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-dark)',
    border: 'var(--border-thick)',
    padding: 'var(--space-lg)',
    margin: 0  // No margin - controlled by parent
  },
  columns: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 'var(--space-md)'
  },
  column: {
    flex: 1
  },
  columnHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)'
  },
  blobIcon: {
    fontSize: 'var(--text-2xl)'
  },
  arbIcon: {
    fontSize: 'var(--text-2xl)'
  },
  columnTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-lg)',
    fontWeight: 900,
    letterSpacing: 'var(--tracking-wider)',
    color: 'var(--text-inverse)'
  },
  columnDivider: {
    width: '100%',
    height: '2px',
    background: 'var(--text-muted)',
    marginBottom: 'var(--space-sm)'
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  listItem: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-inverse)',
    opacity: 0.9,
    textAlign: 'center'
  },
  blobStat: {
    color: '#22c55e'
  },
  arbStat: {
    color: '#ef4444'
  },
  vsDivider: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 var(--space-sm)'
  },
  vsText: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 900,
    color: 'var(--text-muted)',
    letterSpacing: 'var(--tracking-wider)'
  },
  ctaSection: {
    textAlign: 'center',
    marginTop: 'var(--space-md)',
    paddingTop: 'var(--space-md)',
    borderTop: '1px solid var(--text-muted)'
  },
  ctaButton: {
    display: 'inline-block',
    padding: 'var(--space-sm) var(--space-lg)',
    background: '#22c55e',
    color: 'var(--bg-dark)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wide)',
    textDecoration: 'none',
    transition: 'transform var(--transition-fast)'
  }
};
