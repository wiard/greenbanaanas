import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

const MOODS = {
  CONFRONTATION: { icon: '⚔️', color: '#ff4444' },
  SEDUCTION: { icon: '💋', color: '#ff69b4' },
  BETRAYAL: { icon: '🗡️', color: '#8b0000' },
  REDEMPTION: { icon: '🕊️', color: '#90EE90' },
  CELEBRATION: { icon: '🎉', color: '#FFD700' },
  FAREWELL: { icon: '👋', color: '#4682B4' },
  CONSPIRACY: { icon: '🤫', color: '#4B0082' },
  REVELATION: { icon: '💡', color: '#FFA500' }
};

const CATEGORIES = {
  CITY: '🏙️', ATHLETE: '🏆', STAR: '🎬', VEHICLE: '🚗'
};

export default function Story() {
  const router = useRouter();
  const { id } = router.query;
  const [story, setStory] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`https://api.greenbanaanas.com/api/gazette/story/${id}`)
      .then(r => r.json()).then(setStory).catch(console.error);
  }, [id]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);
    formData.append('scene_id', id);
    formData.append('wallet', '0x' + Math.random().toString(16).slice(2, 42));
    formData.append('caption', caption || 'A moment captured...');
    formData.append('uploader_name', 'Anonymous Chronicler');
    try {
      const res = await fetch('https://api.greenbanaanas.com/api/gazette/image', { method: 'POST', body: formData });
      const newImage = await res.json();
      setStory(prev => ({ ...prev, images: [...(prev.images || []), newImage] }));
      setCaption('');
    } catch (err) { console.error('Upload failed:', err); }
    setUploading(false);
  };

  const handleLike = async (imageId) => {
    try {
      await fetch(`https://api.greenbanaanas.com/api/gazette/image/${imageId}/like`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet: '0x' + Math.random().toString(16).slice(2, 42) })
      });
      setStory(prev => ({ ...prev, images: prev.images.map(img => img.id === imageId ? { ...img, likes: img.likes + 1 } : img) }));
    } catch (err) { console.error('Like failed:', err); }
  };

  if (!story) return <div style={{ textAlign: 'center', padding: '4rem', fontStyle: 'italic', fontFamily: 'Georgia' }}>Loading story...</div>;

  // Get featured image (most likes, or is_featured, or first)
  const sortedImages = [...(story.images || [])].sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return b.likes - a.likes;
  });
  const featuredImage = sortedImages[0];
  const otherImages = sortedImages.slice(1);

  return (
    <>
      <Head>
        <title>{story.title} | The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>
      <div style={styles.container}>
        <a href="/" style={styles.backLink}>← Back to Gazette</a>
        
        <article style={styles.article}>
          <header style={styles.header}>
            <div style={styles.mood}>
              <span style={{ fontSize: '2rem' }}>{MOODS[story.mood]?.icon}</span>
              <span style={{ color: MOODS[story.mood]?.color }}>{story.mood}</span>
            </div>
            <h1 style={styles.headline}>{story.title}</h1>
            <div style={styles.meta}>
              📍 {story.location_name} · 🔥 Tension: {Math.round(story.tension * 100)}% · {story.status === 'active' ? '🟢 ACTIVE' : '⚫ RESOLVED'}
            </div>
          </header>

          {/* FEATURED IMAGE - Hero position */}
          {featuredImage && (
            <div style={styles.featuredContainer}>
              <img 
                src={`https://api.greenbanaanas.com${featuredImage.image_url}`} 
                alt={featuredImage.caption}
                style={styles.featuredImage}
              />
              <div style={styles.featuredCaption}>
                <span style={styles.featuredBadge}>⭐ FEATURED</span>
                <em>{featuredImage.caption}</em>
                <span style={styles.featuredCredit}>📸 {featuredImage.uploader_name} · ❤️ {featuredImage.likes}</span>
              </div>
            </div>
          )}

          <div style={styles.narrative}>{story.narrative}</div>

          {/* OUTCOME for resolved scenes */}
          {story.status === 'resolved' && story.outcome && (
            <div style={styles.outcome}>
              <h3 style={styles.outcomeTitle}>📜 The Outcome</h3>
              <p style={styles.outcomeText}>{story.outcome}</p>
              {story.winner_name && (
                <div style={styles.winner}>🏆 Victor: <strong>{story.winner_name}</strong></div>
              )}
            </div>
          )}

          {/* THE CAST */}
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>The Cast</h2>
            <div style={styles.cast}>
              {story.participants?.map(p => (
                <div key={p.id} style={styles.castMember}>
                  <span style={styles.castIcon}>{CATEGORIES[p.category] || '❓'}</span>
                  <h4 style={styles.castName}>{p.name}</h4>
                  <div style={styles.castMeta}>{p.category} · {p.era}</div>
                </div>
              ))}
            </div>
          </section>

          {/* CHRONICLE THIS MOMENT */}
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📸 Chronicle This Moment</h2>
            <p style={styles.uploadSubtitle}>Add your image to the story. Become a chronicler.</p>
            {featuredImage && <p style={styles.challengeText}>🏆 Beat {featuredImage.likes} likes to become the new featured image!</p>}
            
            <div style={styles.uploadArea}>
              <input 
                type="text" 
                placeholder="Caption your image..." 
                value={caption}
                onChange={e => setCaption(e.target.value)}
                style={styles.captionInput}
              />
              <label style={styles.uploadBtn}>
                📷 Choose Image
                <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
              </label>
            </div>
            {uploading && <p style={{ textAlign: 'center', color: '#666' }}>Uploading...</p>}
          </section>

          {/* OTHER IMAGES */}
          <section style={styles.section}>
            {otherImages.length > 0 ? (
              <div style={styles.imageGrid}>
                {otherImages.map(img => (
                  <div key={img.id} style={styles.imageCard}>
                    <img 
                      src={`https://api.greenbanaanas.com${img.image_url}`} 
                      alt={img.caption}
                      style={styles.imageThumb}
                    />
                    <div style={styles.imageInfo}>
                      <em>{img.caption}</em>
                      <div style={styles.imageMeta}>
                        <span>📸 {img.uploader_name}</span>
                        <button style={styles.likeBtn} onClick={() => handleLike(img.id)}>
                          ❤️ {img.likes}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !featuredImage && (
              <div style={styles.noImages}>
                <em>No images yet. Be the first chronicler.</em>
              </div>
            )}
          </section>

          {/* BETTING CTA */}
          {story.status === 'active' && (
            <div style={styles.betCta}>
              <a href={`https://park.greenbanaanas.com?scene=${story.id}`} style={styles.betLink}>
                This scene is still unfolding. Place your wager. →
              </a>
            </div>
          )}
        </article>

        <footer style={styles.footer}>
          <a href="https://greenbanaanas.com">🍌 Greenbanaanas</a>
          <a href="https://park.greenbanaanas.com">🌳 The Park</a>
        </footer>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif' },
  backLink: { display: 'inline-block', padding: '1rem 2rem', color: '#666', textDecoration: 'none', fontSize: '0.9rem' },
  article: { maxWidth: '800px', margin: '0 auto', padding: '0 1.5rem 3rem' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  mood: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.1em', fontSize: '0.85rem' },
  headline: { fontFamily: '"Playfair Display", Georgia, serif', fontSize: '2.8rem', fontWeight: 900, margin: '0 0 1rem', lineHeight: 1.1 },
  meta: { color: '#666', fontSize: '0.9rem' },
  featuredContainer: { margin: '2rem 0', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' },
  featuredImage: { width: '100%', height: 'auto', display: 'block' },
  featuredCaption: { background: '#1a1a1a', color: '#fff', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  featuredBadge: { background: '#FFD700', color: '#000', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, alignSelf: 'flex-start' },
  featuredCredit: { fontSize: '0.85rem', color: '#aaa' },
  narrative: { fontSize: '1.2rem', lineHeight: 1.8, marginBottom: '2rem', textAlign: 'justify' },
  outcome: { background: '#f0e6d3', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', borderLeft: '4px solid #8B4513' },
  outcomeTitle: { margin: '0 0 0.5rem', fontFamily: '"Playfair Display", serif' },
  outcomeText: { margin: '0 0 1rem', lineHeight: 1.6 },
  winner: { fontStyle: 'italic', color: '#666' },
  section: { marginBottom: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #ddd' },
  sectionTitle: { fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', marginBottom: '1rem' },
  cast: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' },
  castMember: { background: '#fff', padding: '1rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #ddd' },
  castIcon: { fontSize: '2rem' },
  castName: { margin: '0.5rem 0 0.25rem', fontSize: '1rem' },
  castMeta: { fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' },
  uploadSubtitle: { color: '#666', fontStyle: 'italic', marginBottom: '0.5rem' },
  challengeText: { color: '#8B4513', fontWeight: 600, marginBottom: '1rem' },
  uploadArea: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  captionInput: { flex: 1, minWidth: '200px', padding: '0.75rem 1rem', border: '1px solid #ccc', borderRadius: '6px', fontFamily: 'inherit', fontSize: '1rem' },
  uploadBtn: { padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 },
  imageGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' },
  imageCard: { background: '#fff', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ddd' },
  imageThumb: { width: '100%', height: '180px', objectFit: 'cover' },
  imageInfo: { padding: '1rem' },
  imageMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.85rem', color: '#666' },
  likeBtn: { background: 'none', border: '1px solid #ddd', padding: '0.25rem 0.75rem', borderRadius: '20px', cursor: 'pointer', fontFamily: 'inherit' },
  noImages: { textAlign: 'center', padding: '2rem', border: '2px dashed #ccc', borderRadius: '8px', color: '#888' },
  betCta: { background: '#1a3a1a', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' },
  betLink: { color: '#90EE90', textDecoration: 'none', fontSize: '1.1rem', fontWeight: 600 },
  footer: { borderTop: '1px solid #ddd', padding: '2rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '2rem' }
};
