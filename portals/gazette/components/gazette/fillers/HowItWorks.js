/**
 * Editorial block explaining how the Gazette works
 * Shows Burner vs Common phone access system
 */
export default function HowItWorks() {
  return (
    <div className="gz-filler gz-how-it-works" style={styles.container}>
      <div style={styles.header}>
        <span style={styles.icon}>📰</span>
        <h3 style={styles.title}>HOW THE GAZETTE WORKS</h3>
      </div>

      <div style={styles.content}>
        <div style={styles.phoneSection}>
          <div style={styles.phoneItem}>
            <span style={styles.phoneIcon}>📱</span>
            <span style={styles.phoneText}>
              <strong>BURNER PHONE</strong> holders see this article 24 hours ago.
            </span>
          </div>
          <div style={styles.phoneItem}>
            <span style={styles.phoneIcon}>📞</span>
            <span style={styles.phoneText}>
              <strong>COMMON PHONE</strong> readers are catching up now.
            </span>
          </div>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.perspectiveSection}>
          <p style={styles.perspectiveIntro}>Every story has two sides:</p>
          <div style={styles.perspectives}>
            <div style={styles.perspective}>
              <span style={styles.blobIcon}>🟢</span>
              <span>The <strong>BLOB</strong> perspective — how the winners played it</span>
            </div>
            <div style={styles.perspective}>
              <span style={styles.arbIcon}>🔴</span>
              <span>The <strong>ARB</strong> perspective — how the losers lost it</span>
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          <p style={styles.tagline}>Reading costs $ECH. Knowing pays $ECH.</p>
          <p style={styles.cta}>Choose your phone. Choose your fate.</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-secondary)',
    border: 'var(--border-thick)',
    padding: 'var(--space-lg)',
    margin: 0  // No margin - controlled by parent
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
    paddingBottom: 'var(--space-sm)',
    borderBottom: 'var(--border-thin)'
  },
  icon: {
    fontSize: 'var(--text-xl)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-base)',
    fontWeight: 900,
    letterSpacing: 'var(--tracking-wider)',
    margin: 0,
    color: 'var(--text-primary)'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)'
  },
  phoneSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)'
  },
  phoneItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)'
  },
  phoneIcon: {
    fontSize: 'var(--text-lg)'
  },
  phoneText: {
    lineHeight: 'var(--leading-normal)'
  },
  divider: {
    width: '100%',
    height: '1px',
    background: 'var(--border-medium)',
    margin: 'var(--space-xs) 0'
  },
  perspectiveSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)'
  },
  perspectiveIntro: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-muted)',
    margin: 0,
    fontStyle: 'italic'
  },
  perspectives: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  perspective: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)'
  },
  blobIcon: {
    fontSize: 'var(--text-base)'
  },
  arbIcon: {
    fontSize: 'var(--text-base)'
  },
  footer: {
    textAlign: 'center',
    paddingTop: 'var(--space-sm)',
    borderTop: 'var(--border-thin)'
  },
  tagline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    margin: '0 0 var(--space-xs)',
    color: 'var(--text-primary)'
  },
  cta: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    margin: 0,
    fontStyle: 'italic'
  }
};
