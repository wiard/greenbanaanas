/**
 * Dramatic quote block with optional image
 * Cinematic feel like a movie poster
 */
export default function DramaticQuote({
  quote = "By the time you read this, someone already profited.",
  author = "Burner Phone Alert #4,291",
  imageUrl = null
}) {
  return (
    <div className="gz-filler gz-dramatic-quote" style={styles.container}>
      {/* Image section */}
      <div style={styles.imageSection}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Dramatic scene"
            style={styles.image}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
            }}
          />
        ) : (
          <div style={styles.placeholderImage}>
            <span style={styles.placeholderIcon}>📈</span>
            <span style={styles.placeholderText}>THE MARKET NEVER SLEEPS</span>
          </div>
        )}
      </div>

      {/* Quote section */}
      <div style={styles.quoteSection}>
        <blockquote style={styles.quote}>
          "{quote}"
        </blockquote>
        <cite style={styles.author}>— {author}</cite>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr',
    minHeight: '150px',
    background: 'var(--bg-dark)',
    border: 'var(--border-thick)',
    overflow: 'hidden',
    margin: 0  // No margin - controlled by parent
  },
  imageSection: {
    position: 'relative',
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)'
  },
  placeholderIcon: {
    fontSize: 'var(--text-4xl)',
    opacity: 0.5
  },
  placeholderText: {
    fontSize: 'var(--text-xs)',
    letterSpacing: 'var(--tracking-widest)',
    color: 'var(--text-muted)',
    textAlign: 'center'
  },
  quoteSection: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: 'var(--space-lg)',
    borderLeft: '3px solid var(--accent-neon)'
  },
  quote: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xl)',
    fontStyle: 'italic',
    fontWeight: 500,
    lineHeight: 'var(--leading-tight)',
    color: 'var(--text-inverse)',
    margin: '0 0 var(--space-md)'
  },
  author: {
    fontSize: 'var(--text-sm)',
    color: 'var(--accent-neon)',
    fontStyle: 'normal',
    letterSpacing: 'var(--tracking-wide)'
  }
};
