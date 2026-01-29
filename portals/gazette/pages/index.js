import { useState, useEffect } from 'react';
import Head from 'next/head';
import AuthModal from '../components/AuthModal';
import UserMenu from '../components/UserMenu';

export default function Gazette() {
  const [news, setNews] = useState([]);
  const [sectionPosts, setSectionPosts] = useState({});
  const [financialNews, setFinancialNews] = useState([]);
  const [marketSentiment, setMarketSentiment] = useState(null);
  const [marketLegends, setMarketLegends] = useState([]);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    // Check for existing user
    const stored = localStorage.getItem('ech_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }

    // Fetch content
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(setNews).catch(() => []);

    ['financial', 'sports', 'crypto', 'blockamoto', 'automoto'].forEach(slug => {
      fetch(`https://api.greenbanaanas.com/api/gazette/section/${slug}`)
        .then(r => r.json())
        .then(data => setSectionPosts(prev => ({ ...prev, [slug]: data.posts || [] })))
        .catch(() => {});
    });

    // Fetch financial news from News Analyzer
    fetch('https://api.greenbanaanas.com/api/gazette/financial-news?limit=6')
      .then(r => r.json()).then(setFinancialNews).catch(() => []);

    fetch('https://api.greenbanaanas.com/api/gazette/market-sentiment')
      .then(r => r.json()).then(setMarketSentiment).catch(() => null);

    // Fetch Market Legends
    fetch('https://api.greenbanaanas.com/api/gazette/market-legends?limit=4')
      .then(r => r.json()).then(setMarketLegends).catch(() => []);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('ech_user');
    localStorage.removeItem('ech_wallet');
    setUser(null);
  };

  const formatDate = () => new Date().toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <>
      <Head>
        <title>The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        {/* MASTHEAD */}
        <header style={styles.header}>
          <div style={styles.topBar}>
            <span style={styles.edition}>METAVERSE EDITION</span>
            <span style={styles.date}>{formatDate()}</span>
            <UserMenu user={user} onLogout={handleLogout} onOpenAuth={() => setShowAuth(true)} />
          </div>
          <div style={styles.mastheadMain}>
            <div style={styles.mastheadLine}></div>
            <h1 style={styles.masthead}>The Greenbanaanas Gazette</h1>
            <div style={styles.mastheadLine}></div>
          </div>
          <p style={styles.tagline}>"All the news that's fit to fear"</p>
        </header>

        <main style={styles.main}>
          {/* LEAD STORY */}
          {news[0] && (
            <article style={styles.leadArticle}>
              <a href={`/story/${news[0].id}`} style={styles.leadLink}>
                <h2 style={styles.leadHeadline}>{news[0].title}</h2>
              </a>
              <div style={styles.leadBody}>
                <p style={styles.leadText}>
                  <span style={styles.dropCap}>{news[0].narrative?.[0]}</span>
                  {news[0].narrative?.slice(1, 500)}...
                </p>
                <div style={styles.leadMeta}>
                  <span>📍 {news[0].location_name}</span>
                  <span>🔥 Tension: {Math.round(news[0].tension * 100)}%</span>
                  <a href={`/story/${news[0].id}`} style={styles.continueLink}>Continue reading →</a>
                </div>
              </div>
            </article>
          )}

          {/* SECONDARY HEADLINES */}
          <div style={styles.secondaryRow}>
            {news.slice(1, 4).map(story => (
              <article key={story.id} style={styles.secondaryArticle}>
                <span style={styles.secondaryMood}>{story.mood}</span>
                <a href={`/story/${story.id}`} style={styles.secondaryLink}>
                  <h3 style={styles.secondaryHeadline}>{story.title}</h3>
                </a>
                <p style={styles.secondaryText}>{story.narrative?.slice(0, 150)}...</p>
                <span style={styles.secondaryMeta}>📍 {story.location_name}</span>
              </article>
            ))}
          </div>

          {/* MARKET INTELLIGENCE */}
          {financialNews.length > 0 && (
            <div style={styles.marketSection}>
              <div style={styles.marketHeader}>
                <h3 style={styles.marketTitle}>📊 MARKET INTELLIGENCE</h3>
                {marketSentiment && (
                  <div style={styles.sentimentBadge}>
                    <span style={{
                      ...styles.moodIndicator,
                      background: marketSentiment.mood === 'bullish' ? '#22c55e' :
                                  marketSentiment.mood === 'bearish' ? '#ef4444' : '#f59e0b'
                    }}>
                      {marketSentiment.mood === 'bullish' ? '📈' : marketSentiment.mood === 'bearish' ? '📉' : '➡️'}
                      {' '}{marketSentiment.mood?.toUpperCase()}
                    </span>
                    <span style={styles.sentimentScore}>
                      Sentiment: {marketSentiment.avg_sentiment > 0 ? '+' : ''}{marketSentiment.avg_sentiment}
                    </span>
                    <span style={styles.sentimentStats}>
                      {marketSentiment.bullish_count}↑ {marketSentiment.bearish_count}↓ {marketSentiment.neutral_count}→
                    </span>
                  </div>
                )}
              </div>
              <div style={styles.marketGrid}>
                {financialNews.map(item => (
                  <article key={item.id} style={styles.marketArticle}>
                    <div style={styles.marketMeta}>
                      <span style={{
                        ...styles.sentimentDot,
                        background: item.sentiment_score > 0.3 ? '#22c55e' :
                                    item.sentiment_score < -0.3 ? '#ef4444' : '#f59e0b'
                      }}></span>
                      <span style={styles.marketSource}>{item.source}</span>
                      <span style={styles.marketImpact}>{item.market_impact} impact</span>
                    </div>
                    <a href={item.link} target="_blank" rel="noopener noreferrer" style={styles.marketLink}>
                      <h5 style={styles.marketHeadline}>{item.title}</h5>
                    </a>
                    {item.ai_summary && (
                      <p style={styles.marketSummary}>{item.ai_summary.slice(0, 150)}...</p>
                    )}
                    {item.key_entities && item.key_entities.length > 0 && (
                      <div style={styles.marketEntities}>
                        {(typeof item.key_entities === 'string' ? JSON.parse(item.key_entities) : item.key_entities).slice(0, 3).map((entity, i) => (
                          <span key={i} style={styles.entityTag}>{entity}</span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* MARKET LEGENDS */}
          {marketLegends.length > 0 && (
            <div style={styles.legendsSection}>
              <div style={styles.legendsHeader}>
                <h3 style={styles.legendsTitle}>⚔️ MARKET LEGENDS</h3>
                <span style={styles.legendsSubtitle}>Where fortunes are made and empires fall</span>
              </div>
              <div style={styles.legendsGrid}>
                {marketLegends.map(legend => (
                  <article
                    key={legend.id}
                    style={{
                      ...styles.legendCard,
                      borderLeftColor: legend.sentiment === 'bullish' ? '#22c55e' : '#ef4444'
                    }}
                  >
                    <div style={styles.legendTop}>
                      <span style={{
                        ...styles.legendType,
                        background: legend.story_type === 'burner_phone_alert' ? '#dc2626' :
                                    legend.story_type === 'winners_circle' ? '#16a34a' :
                                    legend.story_type === 'losers_lament' ? '#7c2d12' : '#1e40af'
                      }}>
                        {legend.story_type === 'burner_phone_alert' ? '📱 BURNER' :
                         legend.story_type === 'winners_circle' ? '🏆 WINNER' :
                         legend.story_type === 'losers_lament' ? '💀 FALLEN' : '⚔️ BATTLE'}
                      </span>
                      <span style={{
                        ...styles.legendMove,
                        color: legend.sentiment === 'bullish' ? '#22c55e' : '#ef4444'
                      }}>
                        {legend.move}
                      </span>
                    </div>
                    <div style={styles.legendTicker}>
                      <span style={styles.tickerSymbol}>${legend.ticker}</span>
                      {legend.ceo && (
                        <span style={styles.legendCeo}>{legend.ceo.alias}</span>
                      )}
                    </div>
                    <h4 style={styles.legendHeadline}>{legend.headline}</h4>
                    <p style={styles.legendNarrative}>{legend.narrative}</p>
                    <div style={styles.legendFooter}>
                      <span style={styles.legendPrice}>${legend.price}</span>
                      {legend.volume_ratio > 1.5 && (
                        <span style={styles.legendVolume}>🔥 {legend.volume_ratio}x vol</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* SECTION DIVIDER */}
          <div style={styles.sectionDivider}>
            <span>✦ SECTIONS ✦</span>
          </div>

          {/* THREE COLUMN LAYOUT */}
          <div style={styles.columnsContainer}>
            {/* LEFT COLUMN */}
            <div style={styles.columnLeft}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>💹 FINANCIAL</h4>
              </div>
              {(sectionPosts.financial || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <h5 style={styles.columnHeadline}>{post.title}</h5>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
              
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>🎩 BLOCKAMOTOVERSE</h4>
              </div>
              {(sectionPosts.blockamoto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <h5 style={styles.columnHeadline}>{post.title}</h5>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
            </div>

            {/* CENTER COLUMN */}
            <div style={styles.columnCenter}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>⚽ SPORTS</h4>
              </div>
              {(sectionPosts.sports || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <h5 style={styles.columnHeadline}>{post.title}</h5>
                  <p style={styles.columnText}>{post.content?.slice(0, 250)}...</p>
                </article>
              ))}
              
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>🏎️ AUTOMOTOVERSE</h4>
              </div>
              {(sectionPosts.automoto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <h5 style={styles.columnHeadline}>{post.title}</h5>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
            </div>

            {/* RIGHT COLUMN */}
            <div style={styles.columnRight}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>₿ CRYPTO</h4>
              </div>
              {(sectionPosts.crypto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <h5 style={styles.columnHeadline}>{post.title}</h5>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
              
              <div style={styles.adBox}>
                <span style={styles.adLabel}>ADVERTISEMENT</span>
                <div style={styles.adContent}>
                  <p style={styles.adText}>Your message here</p>
                  <p style={styles.adPrice}>50 $ECH/day</p>
                  <a href="/advertise" style={styles.adButton}>Place Ad</a>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM STORIES */}
          <div style={styles.bottomRow}>
            {news.slice(4, 7).map(story => (
              <article key={story.id} style={styles.bottomArticle}>
                <a href={`/story/${story.id}`} style={styles.bottomLink}>
                  <h4 style={styles.bottomHeadline}>{story.title}</h4>
                </a>
                <p style={styles.bottomText}>{story.narrative?.slice(0, 100)}...</p>
              </article>
            ))}
          </div>
        </main>

        {/* FOOTER */}
        <footer style={styles.footer}>
          <div style={styles.footerLinks}>
            <a href="https://greenbanaanas.com">Home</a>
            <a href="https://park.greenbanaanas.com">The Park</a>
            <a href="https://wallet.greenbanaanas.com">Wallet</a>
            <a href="https://bank.greenbanaanas.com">Bank</a>
            <a href="https://burnerphone.greenbanaanas.com">📱 Phone</a>
            <a href="/post">Write for Us</a>
          </div>
          <p style={styles.footerText}>© 2026 The Greenbanaanas Gazette · Metaverse Edition</p>
        </footer>
      </div>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleLogin} />
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif', color: '#1a1a1a' },
  
  header: { padding: '1rem 2rem', borderBottom: '1px solid #1a1a1a' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto', fontSize: '0.75rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' },
  edition: { },
  date: { },
  mastheadMain: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', margin: '1rem 0' },
  mastheadLine: { flex: 1, height: '2px', background: '#1a1a1a', maxWidth: '200px' },
  masthead: { fontFamily: '"Playfair Display", serif', fontSize: '3.5rem', fontWeight: 900, margin: 0, textAlign: 'center', letterSpacing: '-0.02em', color: '#1a1a1a' },
  tagline: { textAlign: 'center', fontStyle: 'italic', color: '#666', margin: '0.5rem 0 0' },
  
  main: { maxWidth: '1200px', margin: '0 auto', padding: '2rem' },
  
  leadArticle: { borderBottom: '2px solid #1a1a1a', paddingBottom: '2rem', marginBottom: '2rem' },
  leadLink: { textDecoration: 'none', color: 'inherit' },
  leadHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '3rem', fontWeight: 900, lineHeight: 1.1, margin: '0 0 1.5rem', textAlign: 'center', color: '#1a1a1a' },
  leadBody: { columns: '2', columnGap: '2rem' },
  leadText: { fontSize: '1.1rem', lineHeight: 1.8, textAlign: 'justify', margin: 0 },
  dropCap: { float: 'left', fontSize: '4rem', fontFamily: '"Playfair Display", serif', fontWeight: 900, lineHeight: 0.8, marginRight: '0.5rem', marginTop: '0.1rem' },
  leadMeta: { display: 'flex', gap: '2rem', marginTop: '1.5rem', fontSize: '0.9rem', color: '#666', breakInside: 'avoid' },
  continueLink: { color: '#1a1a1a', fontWeight: 600 },
  
  secondaryRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', borderBottom: '1px solid #ddd', paddingBottom: '2rem', marginBottom: '2rem' },
  secondaryArticle: { paddingRight: '2rem', borderRight: '1px solid #ddd' },
  secondaryMood: { fontSize: '0.7rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' },
  secondaryLink: { textDecoration: 'none', color: 'inherit' },
  secondaryHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1.4rem', fontWeight: 700, lineHeight: 1.2, margin: '0.5rem 0' },
  secondaryText: { fontSize: '0.95rem', lineHeight: 1.6, color: '#333', margin: '0.5rem 0' },
  secondaryMeta: { fontSize: '0.8rem', color: '#888' },

  // Market Intelligence Section
  marketSection: { background: '#f8f6f0', border: '2px solid #1a1a1a', padding: '1.5rem', marginBottom: '2rem' },
  marketHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #1a1a1a', paddingBottom: '1rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' },
  marketTitle: { fontFamily: '"Playfair Display", serif', fontSize: '1.2rem', fontWeight: 700, margin: 0, letterSpacing: '0.05em' },
  sentimentBadge: { display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' },
  moodIndicator: { padding: '0.25rem 0.75rem', borderRadius: '2px', color: 'white', fontWeight: 600, fontSize: '0.75rem' },
  sentimentScore: { color: '#666' },
  sentimentStats: { color: '#888', fontSize: '0.8rem' },
  marketGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' },
  marketArticle: { background: 'white', padding: '1rem', borderLeft: '3px solid #ddd' },
  marketMeta: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.75rem', color: '#888' },
  sentimentDot: { width: '8px', height: '8px', borderRadius: '50%' },
  marketSource: { textTransform: 'uppercase', letterSpacing: '0.05em' },
  marketImpact: { marginLeft: 'auto', fontStyle: 'italic' },
  marketLink: { textDecoration: 'none', color: 'inherit' },
  marketHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem', lineHeight: 1.3 },
  marketSummary: { fontSize: '0.85rem', color: '#555', lineHeight: 1.5, margin: '0 0 0.5rem' },
  marketEntities: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  entityTag: { background: '#e8e4d9', padding: '0.15rem 0.5rem', fontSize: '0.7rem', color: '#666' },

  // Market Legends Section
  legendsSection: { background: '#0f0f0f', padding: '2rem', marginBottom: '2rem', borderRadius: '0' },
  legendsHeader: { borderBottom: '1px solid #333', paddingBottom: '1rem', marginBottom: '1.5rem' },
  legendsTitle: { fontFamily: '"Playfair Display", serif', fontSize: '1.4rem', fontWeight: 700, margin: 0, color: '#f5f5f5', letterSpacing: '0.1em' },
  legendsSubtitle: { fontSize: '0.8rem', color: '#666', fontStyle: 'italic', marginTop: '0.25rem', display: 'block' },
  legendsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' },
  legendCard: { background: '#1a1a1a', padding: '1.25rem', borderLeft: '4px solid #666', position: 'relative' },
  legendTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' },
  legendType: { padding: '0.2rem 0.6rem', fontSize: '0.65rem', fontWeight: 700, color: 'white', letterSpacing: '0.1em', textTransform: 'uppercase' },
  legendMove: { fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700 },
  legendTicker: { display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.5rem' },
  tickerSymbol: { fontFamily: 'monospace', fontSize: '1.3rem', fontWeight: 700, color: '#f5f5f5' },
  legendCeo: { fontSize: '0.8rem', color: '#888', fontStyle: 'italic' },
  legendHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', fontWeight: 700, color: '#f5f5f5', margin: '0 0 0.75rem', lineHeight: 1.3 },
  legendNarrative: { fontSize: '0.9rem', color: '#aaa', lineHeight: 1.6, margin: 0 },
  legendFooter: { display: 'flex', gap: '1rem', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #333', fontSize: '0.8rem', color: '#666' },
  legendPrice: { fontFamily: 'monospace' },
  legendVolume: { color: '#f59e0b' },

  sectionDivider: { textAlign: 'center', margin: '2rem 0', fontSize: '0.8rem', color: '#888', letterSpacing: '0.2em' },
  
  columnsContainer: { display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '2rem', marginBottom: '2rem' },
  columnLeft: { borderRight: '1px solid #ddd', paddingRight: '2rem' },
  columnCenter: { borderRight: '1px solid #ddd', paddingRight: '2rem' },
  columnRight: { },
  
  sectionHeader: { borderBottom: '2px solid #1a1a1a', marginBottom: '1rem', paddingBottom: '0.5rem' },
  sectionTitle: { fontFamily: '"Playfair Display", serif', fontSize: '0.9rem', fontWeight: 700, margin: 0, letterSpacing: '0.05em' },
  
  columnArticle: { marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #eee' },
  columnHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.5rem', lineHeight: 1.3 },
  columnText: { fontSize: '0.9rem', lineHeight: 1.6, color: '#444', margin: 0, textAlign: 'justify' },
  
  adBox: { background: '#f5f5f0', border: '1px solid #ddd', padding: '1rem', marginTop: '1.5rem' },
  adLabel: { fontSize: '0.65rem', color: '#888', letterSpacing: '0.15em', display: 'block', marginBottom: '0.5rem' },
  adContent: { textAlign: 'center' },
  adText: { fontStyle: 'italic', color: '#666', margin: '0.5rem 0' },
  adPrice: { fontWeight: 700, fontSize: '1.1rem', margin: '0.5rem 0' },
  adButton: { display: 'inline-block', padding: '0.5rem 1rem', background: '#1a1a1a', color: '#FDF5E6', textDecoration: 'none', fontSize: '0.85rem' },
  
  bottomRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', borderTop: '2px solid #1a1a1a', paddingTop: '2rem' },
  bottomArticle: { },
  bottomLink: { textDecoration: 'none', color: 'inherit' },
  bottomHeadline: { fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', fontWeight: 700, margin: '0 0 0.5rem', lineHeight: 1.3 },
  bottomText: { fontSize: '0.9rem', color: '#555', lineHeight: 1.5, margin: 0 },
  
  footer: { borderTop: '3px double #1a1a1a', padding: '2rem', textAlign: 'center', background: '#f5efe0' },
  footerLinks: { display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '1rem', fontSize: '0.9rem', flexWrap: 'wrap' },
  footerText: { fontSize: '0.8rem', color: '#888', margin: 0 }
};
