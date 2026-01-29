import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import TwitterFeed from '../components/TwitterFeed';

/**
 * Social Feed Page - Full view of Discord + Twitter + Community posts
 */
export default function SocialPage() {
  const [discordPosts, setDiscordPosts] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'discord', 'twitter', 'community'

  useEffect(() => {
    Promise.all([
      fetch('https://api.greenbanaanas.com/api/gazette/social/discord?limit=50')
        .then(r => r.json()).catch(() => []),
      fetch('https://api.greenbanaanas.com/api/gazette/section/social')
        .then(r => r.json()).catch(() => ({ posts: [] }))
    ]).then(([discord, social]) => {
      setDiscordPosts(Array.isArray(discord) ? discord : []);
      setCommunityPosts(social.posts || []);
      setLoading(false);
    });
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <Head>
        <title>Social Feed | The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        {/* Header */}
        <header style={styles.header}>
          <Link href="/" style={styles.backLink}>← Back to Gazette</Link>
          <h1 style={styles.title}>📱 Social Feed</h1>
          <p style={styles.subtitle}>Discord • Twitter • Community</p>
        </header>

        {/* Filters */}
        <div style={styles.filters}>
          {['all', 'discord', 'twitter', 'community'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...styles.filterBtn,
                ...(filter === f ? styles.filterBtnActive : {})
              }}
            >
              {f === 'discord' ? '💬 Discord' :
               f === 'twitter' ? '𝕏 Twitter' :
               f === 'community' ? '👥 Community' : '📱 All'}
            </button>
          ))}
        </div>

        <main style={styles.main}>
          {/* Twitter Column */}
          {(filter === 'all' || filter === 'twitter') && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>𝕏 Twitter / X</h2>
              <div style={styles.twitterContainer}>
                <TwitterFeed handle="greenbanaanas" height={600} theme="light" />
              </div>
            </section>
          )}

          {/* Discord Column */}
          {(filter === 'all' || filter === 'discord') && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>💬 Discord</h2>
              {loading ? (
                <div style={styles.loading}>Loading Discord messages...</div>
              ) : discordPosts.length > 0 ? (
                <div style={styles.postGrid}>
                  {discordPosts.map(post => (
                    <article key={post.id} style={styles.discordPost}>
                      <div style={styles.postMeta}>
                        {post.author_avatar && (
                          <img
                            src={post.author_avatar}
                            alt={post.author}
                            style={styles.avatar}
                          />
                        )}
                        <span style={styles.author}>{post.author}</span>
                        <span style={styles.channel}>#{post.channel}</span>
                        <span style={styles.time}>{formatDate(post.posted_at)}</span>
                      </div>
                      <p style={styles.content}>{post.content}</p>
                      {post.attachments && JSON.parse(post.attachments || '[]').length > 0 && (
                        <div style={styles.attachments}>
                          {JSON.parse(post.attachments).map((att, i) => (
                            att.type?.startsWith('image') && (
                              <img
                                key={i}
                                src={att.url}
                                alt={att.name}
                                style={styles.attachmentImg}
                              />
                            )
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div style={styles.empty}>
                  <p>No Discord messages yet</p>
                  <p style={styles.emptyHint}>Join our Discord to be part of the conversation!</p>
                  <a
                    href="https://discord.gg/greenbanaanas"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.discordLink}
                  >
                    Join Discord →
                  </a>
                </div>
              )}
            </section>
          )}

          {/* Community Posts Column */}
          {(filter === 'all' || filter === 'community') && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>👥 Community Posts</h2>
              {communityPosts.length > 0 ? (
                <div style={styles.postGrid}>
                  {communityPosts.map(post => (
                    <article key={post.id} style={styles.communityPost}>
                      <div style={styles.postMeta}>
                        <span style={styles.author}>
                          {post.author_display || post.author_name || 'Anonymous'}
                        </span>
                        <span style={styles.postType}>{post.post_type}</span>
                        <span style={styles.time}>{formatDate(post.created_at)}</span>
                      </div>
                      {post.title && <h4 style={styles.postTitle}>{post.title}</h4>}
                      <p style={styles.content}>{post.content}</p>
                      <div style={styles.postStats}>
                        <span>❤️ {post.likes || 0}</span>
                        <span>👁️ {post.views || 0}</span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={styles.empty}>
                  <p>No community posts yet</p>
                  <Link href="/post" style={styles.postLink}>
                    Write the first post →
                  </Link>
                </div>
              )}
            </section>
          )}
        </main>

        {/* Footer */}
        <footer style={styles.footer}>
          <Link href="/">← Back to Gazette</Link>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#FDF5E6',
    fontFamily: '"Libre Baskerville", Georgia, serif'
  },
  header: {
    textAlign: 'center',
    padding: '2rem',
    borderBottom: '2px solid #1a1a1a'
  },
  backLink: {
    color: '#666',
    textDecoration: 'none',
    fontSize: '0.9rem'
  },
  title: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '2.5rem',
    margin: '1rem 0 0.5rem',
    fontWeight: 900
  },
  subtitle: {
    color: '#666',
    fontStyle: 'italic',
    margin: 0
  },
  filters: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: '#f5f5f0',
    borderBottom: '1px solid #ddd',
    flexWrap: 'wrap'
  },
  filterBtn: {
    padding: '0.5rem 1rem',
    border: '1px solid #ddd',
    background: 'white',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    transition: 'all 0.2s'
  },
  filterBtnActive: {
    background: '#1a1a1a',
    color: '#FDF5E6',
    borderColor: '#1a1a1a'
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '2rem'
  },
  section: {
    background: 'white',
    border: '1px solid #ddd',
    padding: '1.5rem',
    borderRadius: '4px'
  },
  sectionTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '1.25rem',
    margin: '0 0 1rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #1a1a1a'
  },
  twitterContainer: {
    maxHeight: '600px',
    overflow: 'hidden'
  },
  loading: {
    padding: '2rem',
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic'
  },
  empty: {
    padding: '2rem',
    textAlign: 'center',
    color: '#888'
  },
  emptyHint: {
    fontSize: '0.85rem',
    marginTop: '0.5rem'
  },
  discordLink: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.5rem 1rem',
    background: '#5865F2',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px'
  },
  postLink: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.5rem 1rem',
    background: '#1a1a1a',
    color: '#FDF5E6',
    textDecoration: 'none'
  },
  postGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  discordPost: {
    padding: '1rem',
    background: '#f9f9f9',
    border: '1px solid #eee',
    borderRadius: '4px'
  },
  communityPost: {
    padding: '1rem',
    background: '#f9f9f9',
    border: '1px solid #eee',
    borderRadius: '4px'
  },
  postMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
    flexWrap: 'wrap'
  },
  avatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%'
  },
  author: {
    fontWeight: 600,
    fontSize: '0.9rem'
  },
  channel: {
    fontSize: '0.8rem',
    color: '#5865F2',
    background: '#f0f0ff',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px'
  },
  postType: {
    fontSize: '0.75rem',
    color: '#666',
    background: '#f0f0f0',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px',
    textTransform: 'uppercase'
  },
  time: {
    marginLeft: 'auto',
    fontSize: '0.8rem',
    color: '#888'
  },
  postTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '1.1rem',
    margin: '0.5rem 0'
  },
  content: {
    fontSize: '0.95rem',
    lineHeight: 1.5,
    margin: '0.5rem 0',
    color: '#333',
    wordBreak: 'break-word'
  },
  attachments: {
    marginTop: '0.75rem'
  },
  attachmentImg: {
    maxWidth: '100%',
    maxHeight: '300px',
    borderRadius: '4px'
  },
  postStats: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    color: '#666'
  },
  footer: {
    textAlign: 'center',
    padding: '2rem',
    borderTop: '1px solid #ddd'
  }
};
