import { useState, useEffect } from 'react';
import TwitterFeed from './TwitterFeed';

/**
 * Social Widget - Shows Discord messages + Twitter feed
 * For sidebar or homepage use
 */
export default function SocialWidget({ showTwitter = true, showDiscord = true, limit = 5 }) {
  const [discordPosts, setDiscordPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (showDiscord) {
      fetch(`https://api.greenbanaanas.com/api/gazette/social/discord?limit=${limit}`)
        .then(r => r.json())
        .then(data => {
          setDiscordPosts(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [showDiscord, limit]);

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div style={styles.container}>
      {/* Discord Section */}
      {showDiscord && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionIcon}>💬</span>
            <span style={styles.sectionTitle}>DISCORD</span>
          </div>

          {loading ? (
            <div style={styles.loading}>Loading...</div>
          ) : discordPosts.length > 0 ? (
            <div style={styles.postList}>
              {discordPosts.map(post => (
                <div key={post.id} style={styles.discordPost}>
                  <div style={styles.postHeader}>
                    {post.author_avatar && (
                      <img
                        src={post.author_avatar}
                        alt={post.author}
                        style={styles.avatar}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                    <span style={styles.author}>{post.author}</span>
                    <span style={styles.time}>{formatTime(post.posted_at)}</span>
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
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.empty}>No Discord posts yet</div>
          )}
        </div>
      )}

      {/* Twitter Section */}
      {showTwitter && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionIcon}>𝕏</span>
            <span style={styles.sectionTitle}>TWITTER</span>
          </div>
          <TwitterFeed handle="greenbanaanas" height={300} theme="light" />
        </div>
      )}

      {/* View All Link */}
      <a href="/social" style={styles.viewAll}>
        View all social →
      </a>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-secondary, #f5f5f0)',
    border: '2px solid var(--border-dark, #1a1a1a)',
    padding: 0,
    overflow: 'hidden'
  },
  section: {
    borderBottom: '1px solid var(--border-medium, #ddd)'
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1rem',
    background: 'var(--bg-dark, #1a1a1a)',
    color: 'var(--text-inverse, #fdf5e6)'
  },
  sectionIcon: {
    fontSize: '1rem'
  },
  sectionTitle: {
    fontSize: '0.75rem',
    fontWeight: 700,
    letterSpacing: '0.1em',
    fontFamily: 'var(--font-display, Playfair Display, serif)'
  },
  loading: {
    padding: '1rem',
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic'
  },
  empty: {
    padding: '1rem',
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic'
  },
  postList: {
    maxHeight: '300px',
    overflowY: 'auto'
  },
  discordPost: {
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border-light, #eee)'
  },
  postHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.25rem'
  },
  avatar: {
    width: '20px',
    height: '20px',
    borderRadius: '50%'
  },
  author: {
    fontWeight: 600,
    fontSize: '0.8rem',
    color: 'var(--text-primary, #1a1a1a)'
  },
  time: {
    marginLeft: 'auto',
    fontSize: '0.7rem',
    color: '#888'
  },
  content: {
    fontSize: '0.85rem',
    lineHeight: 1.4,
    margin: 0,
    color: 'var(--text-secondary, #4a4a4a)',
    wordBreak: 'break-word'
  },
  attachments: {
    marginTop: '0.5rem'
  },
  attachmentImg: {
    maxWidth: '100%',
    maxHeight: '150px',
    borderRadius: '4px'
  },
  viewAll: {
    display: 'block',
    padding: '0.75rem 1rem',
    textAlign: 'center',
    color: 'var(--text-primary, #1a1a1a)',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.85rem',
    background: 'var(--bg-paper, #fdf5e6)'
  }
};
