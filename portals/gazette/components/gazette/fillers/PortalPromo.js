import { getRandomPromo } from '../../../data/gazette-fallbacks';

const styleConfigs = {
  dark: {
    background: 'var(--bg-dark)',
    color: 'var(--text-inverse)',
    buttonBg: 'var(--text-inverse)',
    buttonColor: 'var(--bg-dark)'
  },
  light: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    buttonBg: 'var(--bg-dark)',
    buttonColor: 'var(--text-inverse)'
  },
  neon: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    color: 'var(--accent-neon)',
    buttonBg: 'var(--accent-neon)',
    buttonColor: '#1a1a2e'
  }
};

export default function PortalPromo({ promo = null }) {
  const displayPromo = promo || getRandomPromo();
  const config = styleConfigs[displayPromo.style] || styleConfigs.dark;

  return (
    <a
      href={displayPromo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="gz-filler gz-portal-promo"
      style={{
        ...styles.container,
        background: config.background,
        color: config.color
      }}
    >
      <div style={styles.content}>
        <span style={styles.icon}>{displayPromo.icon}</span>
        <div style={styles.textWrapper}>
          <span style={styles.title}>{displayPromo.title}</span>
          <span style={{ ...styles.tagline, color: config.color, opacity: 0.8 }}>
            {displayPromo.tagline}
          </span>
        </div>
      </div>
      <span style={{
        ...styles.cta,
        background: config.buttonBg,
        color: config.buttonColor
      }}>
        {displayPromo.cta} →
      </span>
    </a>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--space-md) var(--space-lg)',
    minHeight: '80px',
    maxHeight: '120px',
    textDecoration: 'none',
    borderTop: 'var(--border-thin)',
    borderBottom: 'var(--border-thin)',
    transition: 'transform var(--transition-fast)'
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)'
  },
  icon: {
    fontSize: 'var(--text-3xl)'
  },
  textWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-lg)',
    fontWeight: 900,
    letterSpacing: 'var(--tracking-wider)'
  },
  tagline: {
    fontSize: 'var(--text-sm)',
    fontStyle: 'italic'
  },
  cta: {
    padding: 'var(--space-sm) var(--space-md)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wide)',
    whiteSpace: 'nowrap'
  }
};
