import { getRandomQuote } from '../../../data/gazette-fallbacks';

export default function QuoteBlock({ quote = null }) {
  const displayQuote = quote || getRandomQuote();

  return (
    <div className="gz-filler gz-quote-block" style={styles.container}>
      <div style={styles.quoteWrapper}>
        <span style={styles.icon}>{displayQuote.icon}</span>
        <blockquote style={styles.quote}>
          "{displayQuote.text}"
        </blockquote>
        <cite style={styles.author}>— {displayQuote.author}</cite>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-secondary)',
    borderTop: 'var(--border-thin)',
    borderBottom: 'var(--border-thin)',
    padding: 'var(--space-md) var(--space-lg)',
    minHeight: '80px',
    maxHeight: '150px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  quoteWrapper: {
    textAlign: 'center',
    maxWidth: '800px'
  },
  icon: {
    fontSize: 'var(--text-2xl)',
    display: 'block',
    marginBottom: 'var(--space-xs)',
    opacity: 0.7
  },
  quote: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-lg)',
    fontStyle: 'italic',
    fontWeight: 500,
    lineHeight: 'var(--leading-tight)',
    color: 'var(--text-primary)',
    margin: 0,
    padding: 0
  },
  author: {
    display: 'block',
    marginTop: 'var(--space-xs)',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-muted)',
    fontStyle: 'normal',
    letterSpacing: 'var(--tracking-wide)'
  }
};
