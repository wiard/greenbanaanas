import Link from 'next/link';

// Style configurations for different ad types
const styleConfigs = {
  dark: {
    background: '#1a1a1a',
    color: '#f5f5f5',
    border: '2px solid #333',
    accent: '#f5f5f5',
    buttonBg: '#f5f5f5',
    buttonColor: '#1a1a1a'
  },
  light: {
    background: '#f5f5f0',
    color: '#1a1a1a',
    border: '2px solid #1a1a1a',
    accent: '#1a1a1a',
    buttonBg: '#1a1a1a',
    buttonColor: '#f5f5f5'
  },
  neon: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    color: '#00ff88',
    border: '2px solid #00ff88',
    accent: '#00ff88',
    buttonBg: '#00ff88',
    buttonColor: '#1a1a2e'
  }
};

// Single advertisement component
export function Ad({ ad, size = 'medium' }) {
  const config = styleConfigs[ad.style] || styleConfigs.light;

  const sizes = {
    small: { padding: '0.75rem', iconSize: '1.5rem', titleSize: '0.9rem' },
    medium: { padding: '1rem', iconSize: '2rem', titleSize: '1.1rem' },
    large: { padding: '1.5rem', iconSize: '2.5rem', titleSize: '1.3rem' }
  };

  const s = sizes[size];

  return (
    <a
      href={ad.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        background: config.background,
        color: config.color,
        border: config.border,
        padding: s.padding,
        textDecoration: 'none',
        transition: 'transform 0.2s, box-shadow 0.2s',
        position: 'relative'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Ad Label */}
      <span style={{
        position: 'absolute',
        top: '-0.5rem',
        left: '0.5rem',
        background: config.background,
        padding: '0 0.3rem',
        fontSize: '0.55rem',
        letterSpacing: '0.15em',
        color: config.accent,
        opacity: 0.6
      }}>
        ADVERTISEMENT
      </span>

      {/* Icon and Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        marginBottom: '0.5rem'
      }}>
        <span style={{ fontSize: s.iconSize }}>{ad.icon}</span>
        <span style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: s.titleSize,
          fontWeight: 700,
          letterSpacing: '0.05em'
        }}>
          {ad.name.toUpperCase()}
        </span>
      </div>

      {/* Tagline */}
      <p style={{
        fontStyle: 'italic',
        fontSize: '0.85rem',
        margin: '0 0 0.5rem',
        opacity: 0.9
      }}>
        "{ad.tagline}"
      </p>

      {/* Divider */}
      <div style={{
        width: '100%',
        height: '1px',
        background: config.accent,
        opacity: 0.3,
        margin: '0.5rem 0'
      }} />

      {/* Description */}
      <p style={{
        fontSize: '0.8rem',
        lineHeight: 1.5,
        margin: '0 0 0.75rem',
        opacity: 0.85
      }}>
        {ad.description}
      </p>

      {/* CTA Button */}
      <span style={{
        display: 'inline-block',
        background: config.buttonBg,
        color: config.buttonColor,
        padding: '0.4rem 0.8rem',
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.05em'
      }}>
        {ad.cta} &rarr;
      </span>
    </a>
  );
}

// Compact ad for inline placement
export function AdCompact({ ad }) {
  const config = styleConfigs[ad.style] || styleConfigs.light;

  return (
    <a
      href={ad.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        background: config.background,
        color: config.color,
        border: config.border,
        padding: '0.5rem 0.75rem',
        textDecoration: 'none'
      }}
    >
      <span style={{ fontSize: '1.5rem' }}>{ad.icon}</span>
      <div style={{ flex: 1 }}>
        <span style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: '0.9rem',
          fontWeight: 700,
          display: 'block'
        }}>
          {ad.name}
        </span>
        <span style={{
          fontSize: '0.7rem',
          opacity: 0.8
        }}>
          {ad.tagline}
        </span>
      </div>
      <span style={{
        fontSize: '0.7rem',
        opacity: 0.6
      }}>
        &rarr;
      </span>
    </a>
  );
}

// Banner ad for between sections
export function AdBanner({ ad }) {
  const config = styleConfigs[ad.style] || styleConfigs.light;

  return (
    <a
      href={ad.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2rem',
        background: config.background,
        color: config.color,
        border: config.border,
        borderLeft: 'none',
        borderRight: 'none',
        padding: '1rem 2rem',
        textDecoration: 'none',
        textAlign: 'center'
      }}
    >
      <span style={{ fontSize: '2rem' }}>{ad.icon}</span>
      <div>
        <span style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: '1.2rem',
          fontWeight: 700,
          letterSpacing: '0.1em'
        }}>
          {ad.name.toUpperCase()}
        </span>
        <span style={{
          display: 'block',
          fontStyle: 'italic',
          fontSize: '0.9rem',
          opacity: 0.9
        }}>
          {ad.tagline}
        </span>
      </div>
      <span style={{
        background: config.buttonBg,
        color: config.buttonColor,
        padding: '0.5rem 1rem',
        fontSize: '0.8rem',
        fontWeight: 600
      }}>
        {ad.cta}
      </span>
    </a>
  );
}

// Vintage newspaper style ad
export function AdVintage({ ad }) {
  return (
    <a
      href={ad.url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        background: '#FDF5E6',
        border: '3px double #1a1a1a',
        padding: '1rem',
        textDecoration: 'none',
        color: '#1a1a1a',
        textAlign: 'center'
      }}
    >
      {/* Decorative top border */}
      <div style={{
        borderBottom: '1px solid #1a1a1a',
        marginBottom: '0.75rem',
        paddingBottom: '0.5rem'
      }}>
        <span style={{ fontSize: '1.8rem' }}>{ad.icon}</span>
      </div>

      {/* Title with old-style typography */}
      <h4 style={{
        fontFamily: '"Playfair Display", serif',
        fontSize: '1.3rem',
        fontWeight: 900,
        margin: '0 0 0.25rem',
        letterSpacing: '0.15em',
        textTransform: 'uppercase'
      }}>
        {ad.name}
      </h4>

      {/* Tagline */}
      <p style={{
        fontStyle: 'italic',
        fontSize: '0.95rem',
        margin: '0 0 0.5rem',
        fontFamily: '"Libre Baskerville", serif'
      }}>
        "{ad.tagline}"
      </p>

      {/* Decorative line */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        justifyContent: 'center',
        margin: '0.5rem 0'
      }}>
        <span style={{ flex: 1, height: '1px', background: '#1a1a1a' }} />
        <span style={{ fontSize: '0.7rem' }}>✦</span>
        <span style={{ flex: 1, height: '1px', background: '#1a1a1a' }} />
      </div>

      {/* Description */}
      <p style={{
        fontSize: '0.85rem',
        lineHeight: 1.6,
        margin: '0 0 0.75rem',
        fontFamily: '"Libre Baskerville", serif'
      }}>
        {ad.description}
      </p>

      {/* CTA */}
      <span style={{
        display: 'inline-block',
        background: '#1a1a1a',
        color: '#FDF5E6',
        padding: '0.5rem 1.5rem',
        fontSize: '0.8rem',
        fontWeight: 600,
        letterSpacing: '0.1em'
      }}>
        {ad.cta}
      </span>

      {/* Small print */}
      <p style={{
        fontSize: '0.6rem',
        color: '#888',
        marginTop: '0.5rem',
        letterSpacing: '0.1em'
      }}>
        GREENBANAANAS METAVERSE
      </p>
    </a>
  );
}

// Sidebar widget with multiple ads
export function AdSidebar({ ads, title = "PORTALS" }) {
  return (
    <div style={{
      background: '#f5f5f0',
      border: '1px solid #ddd',
      padding: '1rem'
    }}>
      <span style={{
        fontSize: '0.65rem',
        color: '#888',
        letterSpacing: '0.15em',
        display: 'block',
        marginBottom: '0.75rem'
      }}>
        {title}
      </span>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}>
        {ads.map((ad, i) => (
          <AdCompact key={ad.id || i} ad={ad} />
        ))}
      </div>
    </div>
  );
}

// Export all as default object too
export default { Ad, AdCompact, AdBanner, AdVintage, AdSidebar };
