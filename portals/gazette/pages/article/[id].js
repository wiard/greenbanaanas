import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

export default function ArticlePage() {
  const router = useRouter();
  const { id } = router.query;

  const [article, setArticle] = useState(null);
  const [articleType, setArticleType] = useState('legend'); // 'legend' or 'post'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchArticle = async () => {
      try {
        let endpoint;
        let type = 'legend';

        if (id.startsWith('post-')) {
          // Section post
          const postId = id.replace('post-', '');
          endpoint = `https://api.greenbanaanas.com/api/gazette/post/${postId}`;
          type = 'post';
        } else {
          // Market legend
          const articleId = id.startsWith('legend-') ? id.replace('legend-', '') : id;
          endpoint = `https://api.greenbanaanas.com/api/gazette/market-legend/${articleId}`;
          type = 'legend';
        }

        setArticleType(type);
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error('Article not found');

        const data = await res.json();
        setArticle(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading...</div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div style={styles.container}>
        <Head>
          <title>Article Not Found | The Greenbanaanas Gazette</title>
        </Head>
        <div style={styles.errorPage}>
          <h1 style={styles.errorTitle}>Article Not Found</h1>
          <p style={styles.errorText}>The article you're looking for doesn't exist or has been removed.</p>
          <Link href="/" style={styles.backLink}>← Back to The Gazette</Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get title and content based on article type
  const title = articleType === 'post' ? article.title : article.headline;
  const content = articleType === 'post' ? article.content : article.narrative;
  const section = article.section?.name || article.category;

  // Section icons
  const sectionIcons = {
    financial: '💹',
    sports: '⚽',
    crypto: '₿',
    blockamoto: '🎩',
    automoto: '🏎️'
  };

  return (
    <>
      <Head>
        <title>{title} | The Greenbanaanas Gazette</title>
        <meta name="description" content={content?.slice(0, 160)} />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        {/* HEADER */}
        <header style={styles.header}>
          <Link href="/" style={styles.backNav}>
            ← Back to The Gazette
          </Link>
          <div style={styles.mastheadSmall}>
            <span style={styles.mastheadText}>The Greenbanaanas Gazette</span>
          </div>
        </header>

        {/* ARTICLE */}
        <article style={styles.article}>
          {/* Badges - different for legend vs post */}
          {articleType === 'legend' ? (
            <div style={styles.badges}>
              {article.logo_url && (
                <img
                  src={article.logo_url}
                  alt={article.ticker}
                  style={styles.logo}
                  onError={(e) => e.target.style.display = 'none'}
                />
              )}
              <span style={{
                ...styles.tickerBadge,
                background: article.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
              }}>
                ${article.ticker}
              </span>
              <span style={{
                ...styles.moveBadge,
                color: article.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
              }}>
                {article.move}
              </span>
              <span style={styles.typeBadge}>
                {article.story_type === 'burner_phone_alert' ? '📱 BURNER ALERT' :
                 article.story_type === 'winners_circle' ? '🏆 WINNERS CIRCLE' :
                 article.story_type === 'losers_lament' ? '💀 LOSERS LAMENT' :
                 article.story_type === 'battle_report' ? '⚔️ BATTLE REPORT' : '👁️ QUIET ACCUMULATION'}
              </span>
            </div>
          ) : (
            <div style={styles.badges}>
              <span style={styles.sectionBadge}>
                {sectionIcons[article.section?.slug] || '📰'} {article.section?.name?.toUpperCase() || 'NEWS'}
              </span>
              {article.author_name && (
                <span style={styles.authorBadge}>✍️ {article.author_name}</span>
              )}
            </div>
          )}

          {/* Headline */}
          <h1 style={styles.headline}>{title}</h1>

          {/* Meta info */}
          <div style={styles.metaTop}>
            {articleType === 'legend' ? (
              <>
                <span style={styles.metaItem}>📍 {article.location}</span>
                <span style={styles.metaItem}>🔥 Tension: {article.tension}%</span>
                {article.ceo && <span style={styles.metaItem}>👤 {article.ceo.alias}</span>}
              </>
            ) : (
              <>
                {article.section?.name && (
                  <span style={styles.metaItem}>📂 {article.section.name}</span>
                )}
              </>
            )}
            <span style={styles.metaItem}>📅 {formatDate(article.created_at)}</span>
          </div>

          {/* Image */}
          {(article.header_image || article.image_url) && (
            <div style={styles.imageWrapper}>
              <img
                src={article.header_image || article.image_url}
                alt={title}
                style={styles.heroImage}
                onError={(e) => e.target.style.display = 'none'}
              />
            </div>
          )}

          {/* Article Body */}
          <div style={styles.body}>
            <p style={styles.text}>
              <span style={styles.dropCap}>{content?.[0]}</span>
              {content?.slice(1)}
            </p>
          </div>

          {/* Footer Meta */}
          <div style={styles.footer}>
            <div style={styles.footerLeft}>
              {articleType === 'legend' ? (
                <>
                  <span style={styles.category}>{article.category?.replace('_', ' ').toUpperCase()}</span>
                  <span style={styles.price}>${article.price?.toFixed(2)}</span>
                  <span style={styles.volume}>Volume: {article.volume_ratio?.toFixed(1)}x normal</span>
                </>
              ) : (
                <>
                  <span style={styles.category}>{article.section?.name?.toUpperCase() || 'NEWS'}</span>
                  {article.author_name && <span style={styles.author}>By {article.author_name}</span>}
                </>
              )}
            </div>
            <div style={styles.footerRight}>
              {article.entities?.map((entity, i) => (
                <span key={i} style={styles.entityTag}>{entity}</span>
              ))}
            </div>
          </div>
        </article>

        {/* Back to Gazette */}
        <div style={styles.bottomNav}>
          <Link href="/" style={styles.backButton}>
            ← Return to The Gazette
          </Link>
        </div>

        {/* Footer */}
        <footer style={styles.pageFooter}>
          <p>© 2026 The Greenbanaanas Gazette · Metaverse Edition</p>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#FDF5E6',
    fontFamily: '"Libre Baskerville", Georgia, serif',
    color: '#1a1a1a'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '1.2rem',
    color: '#666'
  },
  errorPage: {
    maxWidth: '600px',
    margin: '100px auto',
    textAlign: 'center',
    padding: '2rem'
  },
  errorTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '2rem',
    marginBottom: '1rem'
  },
  errorText: {
    color: '#666',
    marginBottom: '2rem'
  },

  // Header
  header: {
    borderBottom: '2px solid #1a1a1a',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '900px',
    margin: '0 auto'
  },
  backNav: {
    color: '#666',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'color 0.2s'
  },
  mastheadSmall: {
    textAlign: 'right'
  },
  mastheadText: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#1a1a1a'
  },

  // Article
  article: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '2rem'
  },
  badges: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap'
  },
  logo: {
    width: '40px',
    height: '40px',
    borderRadius: '4px',
    objectFit: 'contain',
    background: 'white',
    padding: '4px'
  },
  tickerBadge: {
    fontFamily: 'monospace',
    fontSize: '1.1rem',
    fontWeight: 700,
    padding: '0.4rem 0.8rem',
    color: 'white'
  },
  moveBadge: {
    fontFamily: 'monospace',
    fontSize: '1.3rem',
    fontWeight: 700
  },
  typeBadge: {
    fontSize: '0.8rem',
    padding: '0.3rem 0.6rem',
    background: '#1a1a1a',
    color: '#f5f5f5',
    letterSpacing: '0.05em'
  },
  sectionBadge: {
    fontSize: '0.85rem',
    fontWeight: 700,
    padding: '0.4rem 0.8rem',
    background: '#1a1a1a',
    color: '#f5f5f5',
    letterSpacing: '0.1em'
  },
  authorBadge: {
    fontSize: '0.85rem',
    padding: '0.3rem 0.6rem',
    background: '#f5f5f0',
    color: '#666',
    border: '1px solid #ddd'
  },
  author: {
    fontStyle: 'italic',
    color: '#666'
  },
  headline: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '2.8rem',
    fontWeight: 900,
    fontStyle: 'italic',
    lineHeight: 1.15,
    margin: '0 0 1rem',
    color: '#1a1a1a'
  },
  metaTop: {
    display: 'flex',
    gap: '1.5rem',
    marginBottom: '2rem',
    fontSize: '0.9rem',
    color: '#666',
    flexWrap: 'wrap',
    borderBottom: '1px solid #ddd',
    paddingBottom: '1rem'
  },
  metaItem: {},

  // Image
  imageWrapper: {
    marginBottom: '2rem'
  },
  heroImage: {
    width: '100%',
    maxHeight: '400px',
    objectFit: 'cover',
    border: '1px solid #999',
    boxShadow: '3px 3px 8px rgba(0,0,0,0.2)'
  },

  // Body
  body: {},
  text: {
    fontSize: '1.1rem',
    lineHeight: 1.85,
    textAlign: 'justify',
    columns: '2',
    columnGap: '2.5rem',
    columnRule: '1px solid #ddd'
  },
  dropCap: {
    float: 'left',
    fontSize: '4.5rem',
    fontFamily: '"Playfair Display", serif',
    fontWeight: 900,
    lineHeight: 0.8,
    marginRight: '0.5rem',
    marginTop: '0.1rem',
    color: '#1a1a1a'
  },

  // Footer
  footer: {
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '2px solid #1a1a1a',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  footerLeft: {
    display: 'flex',
    gap: '1.5rem',
    fontSize: '0.9rem',
    color: '#666'
  },
  category: {
    fontWeight: 600,
    letterSpacing: '0.05em'
  },
  price: {
    fontFamily: 'monospace'
  },
  volume: {},
  footerRight: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap'
  },
  entityTag: {
    background: 'transparent',
    border: '1px solid #ccc',
    padding: '0.2rem 0.5rem',
    fontSize: '0.8rem',
    color: '#666'
  },

  // Bottom Nav
  bottomNav: {
    maxWidth: '900px',
    margin: '0 auto 2rem',
    padding: '0 2rem'
  },
  backButton: {
    display: 'inline-block',
    padding: '0.75rem 1.5rem',
    background: '#1a1a1a',
    color: '#FDF5E6',
    textDecoration: 'none',
    fontFamily: '"Playfair Display", serif',
    fontSize: '0.9rem'
  },
  backLink: {
    color: '#1a1a1a',
    textDecoration: 'underline'
  },

  // Page Footer
  pageFooter: {
    borderTop: '2px solid #1a1a1a',
    padding: '1.5rem',
    textAlign: 'center',
    fontSize: '0.85rem',
    color: '#888'
  }
};
