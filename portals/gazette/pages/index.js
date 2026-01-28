import { useState, useEffect } from 'react';
import Head from 'next/head';
import WalletWidget from '../components/WalletWidget';

export default function Gazette() {
  const [sections, setSections] = useState([]);
  const [news, setNews] = useState([]);
  const [activeSection, setActiveSection] = useState(null);
  const [posts, setPosts] = useState([]);
  const [ads, setAds] = useState([]);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/gazette/sections')
      .then(r => r.json()).then(setSections);
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(setNews);
    fetch('https://api.greenbanaanas.com/api/gazette/ads/active')
      .then(r => r.json()).then(setAds);
  }, []);

  const loadSection = async (slug) => {
    setActiveSection(slug);
    const data = await fetch(`https://api.greenbanaanas.com/api/gazette/section/${slug}`).then(r => r.json());
    setPosts(data.posts || []);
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
        {/* HEADER */}
        <header style={styles.header}>
          <div style={styles.topBar}>
            <span style={styles.date}>{formatDate()}</span>
            <WalletWidget />
          </div>
          <h1 style={styles.masthead}>The Greenbanaanas Gazette</h1>
          <p style={styles.tagline}>"All the news that's fit to fear"</p>
          
          {/* SECTION TABS */}
          <nav style={styles.nav}>
            <button 
              style={{...styles.navBtn, ...(activeSection === null ? styles.navBtnActive : {})}}
              onClick={() => setActiveSection(null)}
            >
              🏠 Headlines
            </button>
            {sections.slice(0, 6).map(s => (
              <button
                key={s.slug}
                style={{...styles.navBtn, ...(activeSection === s.slug ? styles.navBtnActive : {})}}
                onClick={() => loadSection(s.slug)}
              >
                {s.icon} {s.name}
              </button>
            ))}
          </nav>
        </header>

        {/* MAIN CONTENT */}
        {activeSection === null ? (
          <main style={styles.main}>
            {/* HEADLINES */}
            <div style={styles.headlines}>
              {news.slice(0, 1).map(story => (
                <article key={story.id} style={styles.leadStory}>
                  <a href={`/story/${story.id}`} style={styles.storyLink}>
                    <span style={styles.mood}>{story.mood}</span>
                    <h2 style={styles.leadTitle}>{story.title}</h2>
                    <p style={styles.leadNarrative}>{story.narrative?.slice(0, 300)}...</p>
                    <div style={styles.meta}>📍 {story.location_name} · 🔥 {Math.round(story.tension * 100)}%</div>
                  </a>
                </article>
              ))}
              
              <div style={styles.sideStories}>
                {news.slice(1, 4).map(story => (
                  <article key={story.id} style={styles.sideStory}>
                    <a href={`/story/${story.id}`} style={styles.storyLink}>
                      <h3 style={styles.sideTitle}>{story.title}</h3>
                      <span style={styles.sideMeta}>{story.location_name}</span>
                    </a>
                  </article>
                ))}
              </div>
            </div>

            {/* THREE COLUMNS */}
            <div style={styles.columns}>
              {/* FINANCIAL */}
              <section style={styles.column}>
                <h3 style={styles.columnTitle}>💹 Financial</h3>
                <div style={styles.columnContent}>
                  <p style={styles.placeholder}>Market updates coming soon...</p>
                  <a href="#" onClick={(e) => {e.preventDefault(); loadSection('financial')}} style={styles.moreLink}>More Financial →</a>
                </div>
              </section>

              {/* SPORTS */}
              <section style={styles.column}>
                <h3 style={styles.columnTitle}>⚽ Sports</h3>
                <div style={styles.columnContent}>
                  {news.filter(n => ['CONFRONTATION', 'CELEBRATION'].includes(n.mood)).slice(0, 2).map(story => (
                    <a key={story.id} href={`/story/${story.id}`} style={styles.miniStory}>
                      <strong>{story.title}</strong>
                    </a>
                  ))}
                  <a href="#" onClick={(e) => {e.preventDefault(); loadSection('sports')}} style={styles.moreLink}>More Sports →</a>
                </div>
              </section>

              {/* CRYPTO */}
              <section style={styles.column}>
                <h3 style={styles.columnTitle}>₿ Crypto</h3>
                <div style={styles.columnContent}>
                  <p style={styles.placeholder}>Blockchain insights...</p>
                  <a href="#" onClick={(e) => {e.preventDefault(); loadSection('crypto')}} style={styles.moreLink}>More Crypto →</a>
                </div>
              </section>
            </div>

            {/* WIDE COLUMN - ADS & SOCIAL */}
            <div style={styles.wideColumn}>
              <div style={styles.adsSection}>
                <h3 style={styles.adsTitle}>📢 Classifieds</h3>
                {ads.length > 0 ? ads.slice(0, 3).map(ad => (
                  <div key={ad.id} style={styles.adCard}>
                    <span style={styles.adBadge}>AD</span>
                    <strong>{ad.title}</strong>
                    <p>{ad.content}</p>
                    {ad.link_url && <a href={ad.link_url} style={styles.adLink}>Learn more →</a>}
                  </div>
                )) : (
                  <div style={styles.adPlaceholder}>
                    <p>Advertise here! 50 $ECH/day</p>
                    <a href="/advertise" style={styles.adCta}>Place an Ad →</a>
                  </div>
                )}
              </div>

              <div style={styles.socialSection}>
                <h3 style={styles.adsTitle}>📸 Social Feed</h3>
                <a href="#" onClick={(e) => {e.preventDefault(); loadSection('social')}} style={styles.moreLink}>View Social Feed →</a>
              </div>
            </div>
          </main>
        ) : (
          /* SECTION VIEW */
          <main style={styles.sectionMain}>
            <button style={styles.backBtn} onClick={() => setActiveSection(null)}>← Back to Headlines</button>
            <h2 style={styles.sectionTitle}>{sections.find(s => s.slug === activeSection)?.icon} {sections.find(s => s.slug === activeSection)?.name}</h2>
            
            {posts.length > 0 ? (
              <div style={styles.postsGrid}>
                {posts.map(post => (
                  <article key={post.id} style={styles.postCard}>
                    {post.image_url && <img src={post.image_url} style={styles.postImage} alt="" />}
                    <h3 style={styles.postTitle}>{post.title || 'Untitled'}</h3>
                    <p style={styles.postContent}>{post.content.slice(0, 150)}...</p>
                    <div style={styles.postMeta}>
                      <span>📸 {post.author_display || post.author_wallet?.slice(0, 10)}</span>
                      <span>❤️ {post.likes}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div style={styles.emptySection}>
                <p>No posts in this section yet. Be the first!</p>
                <a href="/post" style={styles.postCta}>Create a Post →</a>
              </div>
            )}
          </main>
        )}

        {/* FOOTER */}
        <footer style={styles.footer}>
          <a href="https://greenbanaanas.com">🍌 Home</a>
          <a href="https://park.greenbanaanas.com">🌳 Park</a>
          <a href="https://wallet.greenbanaanas.com">💰 Wallet</a>
          <a href="/post">✍️ Write</a>
          <a href="/advertise">📢 Advertise</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif' },
  header: { textAlign: 'center', padding: '1rem', borderBottom: '3px double #1a1a1a' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  date: { fontSize: '0.85rem', color: '#666' },
  masthead: { fontFamily: '"Playfair Display", serif', fontSize: '3rem', fontWeight: 900, margin: '0.5rem 0', letterSpacing: '-0.02em' },
  tagline: { fontStyle: 'italic', color: '#666', margin: 0 },
  
  nav: { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem', padding: '0.5rem', background: '#f5efe0', borderRadius: '4px' },
  navBtn: { padding: '0.4rem 0.8rem', background: 'transparent', border: '1px solid transparent', borderRadius: '4px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem' },
  navBtnActive: { background: '#1a1a1a', color: '#FDF5E6' },
  
  main: { maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' },
  
  headlines: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' },
  leadStory: { borderRight: '1px solid #ddd', paddingRight: '2rem' },
  storyLink: { textDecoration: 'none', color: 'inherit' },
  mood: { fontSize: '0.75rem', fontWeight: 600, color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' },
  leadTitle: { fontFamily: '"Playfair Display", serif', fontSize: '2.2rem', fontWeight: 900, margin: '0.5rem 0', lineHeight: 1.1 },
  leadNarrative: { fontSize: '1.1rem', lineHeight: 1.6, color: '#333' },
  meta: { marginTop: '1rem', fontSize: '0.85rem', color: '#888' },
  
  sideStories: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  sideStory: { paddingBottom: '1rem', borderBottom: '1px solid #ddd' },
  sideTitle: { fontFamily: '"Playfair Display", serif', fontSize: '1.2rem', margin: 0, lineHeight: 1.3 },
  sideMeta: { fontSize: '0.75rem', color: '#888' },
  
  columns: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '2rem', borderTop: '2px solid #1a1a1a', paddingTop: '1.5rem' },
  column: { },
  columnTitle: { fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem', marginBottom: '1rem' },
  columnContent: { fontSize: '0.9rem' },
  placeholder: { color: '#888', fontStyle: 'italic' },
  miniStory: { display: 'block', marginBottom: '0.75rem', textDecoration: 'none', color: '#1a1a1a', fontSize: '0.9rem', lineHeight: 1.4 },
  moreLink: { display: 'inline-block', marginTop: '0.5rem', fontSize: '0.8rem', color: '#666' },
  
  wideColumn: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', borderTop: '2px solid #1a1a1a', paddingTop: '1.5rem' },
  adsSection: { },
  adsTitle: { fontFamily: '"Playfair Display", serif', fontSize: '1.1rem', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem', marginBottom: '1rem' },
  adCard: { background: '#fff', padding: '1rem', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #ddd', position: 'relative' },
  adBadge: { position: 'absolute', top: '0.5rem', right: '0.5rem', background: '#ff9500', color: '#fff', padding: '0.1rem 0.4rem', borderRadius: '2px', fontSize: '0.65rem', fontWeight: 700 },
  adLink: { fontSize: '0.85rem', color: '#1a1a1a' },
  adPlaceholder: { background: '#f5f5f5', padding: '2rem', textAlign: 'center', borderRadius: '4px', border: '2px dashed #ddd' },
  adCta: { display: 'inline-block', marginTop: '0.5rem', padding: '0.5rem 1rem', background: '#1a1a1a', color: '#FDF5E6', textDecoration: 'none', borderRadius: '4px' },
  socialSection: { },
  
  sectionMain: { maxWidth: '900px', margin: '0 auto', padding: '2rem 1rem' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', color: '#666', marginBottom: '1rem' },
  sectionTitle: { fontFamily: '"Playfair Display", serif', fontSize: '2rem', marginBottom: '1.5rem' },
  postsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' },
  postCard: { background: '#fff', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ddd' },
  postImage: { width: '100%', height: '150px', objectFit: 'cover' },
  postTitle: { margin: '1rem 1rem 0.5rem', fontSize: '1.1rem', fontFamily: '"Playfair Display", serif' },
  postContent: { margin: '0 1rem', fontSize: '0.9rem', color: '#666' },
  postMeta: { display: 'flex', justifyContent: 'space-between', margin: '1rem', fontSize: '0.8rem', color: '#888' },
  emptySection: { textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '8px' },
  postCta: { display: 'inline-block', marginTop: '1rem', padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#FDF5E6', textDecoration: 'none', borderRadius: '4px' },
  
  footer: { borderTop: '2px solid #1a1a1a', padding: '1.5rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }
};
