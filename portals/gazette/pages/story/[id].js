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
          <div style={styles.narrative}>{story.narrative}</div>
          <div style={styles.participants}>
            <h3>The Cast</h3>
            <div style={styles.castGrid}>
              {story.participants?.map(p => (
                <div key={p.id} style={styles.castMember}>
                  <div style={styles.castIcon}>{p.category === 'ATHLETE' ? '🏆' : p.category === 'STAR' ? '🎬' : p.category === 'VEHICLE' ? '🚗' : '🏙️'}</div>
                  <div style={styles.castName}>{p.name}</div>
                  <div style={styles.castCategory}>{p.category} · {p.era}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={styles.imagesSection}>
            <h3>📸 Chronicle This Moment</h3>
            <p style={styles.imageSubtitle}>Add your image to the story. Become a chronicler.</p>
            <div style={styles.uploadBox}>
              <input type="text" placeholder="Caption your image..." value={caption} onChange={(e) => setCaption(e.target.value)} style={styles.captionInput} />
              <label style={styles.uploadButton}>
                {uploading ? 'Uploading...' : '📷 Choose Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
              </label>
            </div>
            {story.images?.length > 0 ? (
              <div style={styles.imageGrid}>
                {story.images.map(img => (
                  <div key={img.id} style={styles.imageCard}>
                    <img src={`https://api.greenbanaanas.com${img.image_url}`} alt={img.caption} style={styles.image} />
                    <div style={styles.imageCaption}>{img.caption}</div>
                    <div style={styles.imageMeta}>
                      <span>📸 {img.uploader_name}</span>
                      <button onClick={() => handleLike(img.id)} style={styles.likeButton}>❤️ {img.likes}</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.noImages}>No images yet. Be the first chronicler.</div>
            )}
          </div>
          {story.status === 'active' && (
            <div style={styles.parkCTA}>
              <div>This scene is still unfolding. Place your wager.</div>
              <a href={`https://park.greenbanaanas.com/scene/${story.id}`} style={styles.parkButton}>🌳 BET IN THE PARK →</a>
            </div>
          )}
        </article>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif', color: '#1a1a1a', padding: '2rem 1rem' },
  backLink: { display: 'inline-block', marginBottom: '1rem', color: '#666', textDecoration: 'none' },
  article: { maxWidth: '800px', margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  mood: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '1rem' },
  headline: { fontFamily: '"Playfair Display", serif', fontSize: 'clamp(2rem, 6vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, margin: '0.5rem 0' },
  meta: { color: '#666', fontSize: '0.95rem' },
  narrative: { fontSize: '1.2rem', lineHeight: 1.8, marginBottom: '2rem', textAlign: 'justify' },
  participants: { borderTop: '1px solid #ccc', borderBottom: '1px solid #ccc', padding: '1.5rem 0', marginBottom: '2rem' },
  castGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginTop: '1rem' },
  castMember: { textAlign: 'center', padding: '1rem', background: '#fff', border: '1px solid #ddd' },
  castIcon: { fontSize: '2rem', marginBottom: '0.5rem' },
  castName: { fontWeight: 600, fontSize: '1rem' },
  castCategory: { fontSize: '0.8rem', color: '#888' },
  imagesSection: { marginBottom: '2rem' },
  imageSubtitle: { fontStyle: 'italic', color: '#666', marginBottom: '1rem' },
  uploadBox: { display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  captionInput: { flex: 1, minWidth: '200px', padding: '0.75rem', border: '1px solid #ccc', fontFamily: 'inherit', fontSize: '1rem' },
  uploadButton: { padding: '0.75rem 1.5rem', background: '#1a1a1a', color: '#fff', cursor: 'pointer', fontFamily: 'inherit' },
  imageGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' },
  imageCard: { background: '#fff', border: '1px solid #ddd', overflow: 'hidden' },
  image: { width: '100%', height: '200px', objectFit: 'cover' },
  imageCaption: { padding: '0.75rem', fontStyle: 'italic' },
  imageMeta: { padding: '0 0.75rem 0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#666' },
  likeButton: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' },
  noImages: { textAlign: 'center', padding: '2rem', color: '#888', fontStyle: 'italic', border: '2px dashed #ccc' },
  parkCTA: { background: '#1a3a1a', color: '#fff', padding: '1.5rem', textAlign: 'center' },
  parkButton: { display: 'inline-block', marginTop: '0.75rem', background: '#4CAF50', color: '#fff', padding: '0.75rem 1.5rem', textDecoration: 'none', fontWeight: 600 }
};
