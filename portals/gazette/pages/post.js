import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

const POST_COSTS = {
  mini: { cost: 1, label: 'Mini Update', minRole: 'chronicler' },
  social: { cost: 2, label: 'Social Post', minRole: 'chronicler' },
  toktok: { cost: 5, label: 'TokTok', minRole: 'chronicler' },
  article: { cost: 10, label: 'Article', minRole: 'reporter' }
};

const SECTIONS = {
  chronicler: ['social', 'mini', 'toktok'],
  reporter: ['financial', 'world', 'sports', 'crypto', 'blockamoto', 'automoto', 'social', 'mini', 'toktok'],
  editor: ['financial', 'world', 'sports', 'crypto', 'blockamoto', 'automoto', 'social', 'mini', 'toktok']
};

export default function PostPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [postType, setPostType] = useState('social');
  const [section, setSection] = useState('social');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('ech_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const canPost = (type) => {
    if (!user) return false;
    const minRole = POST_COSTS[type]?.minRole;
    if (minRole === 'chronicler') return ['chronicler', 'reporter', 'editor'].includes(user.role);
    if (minRole === 'reporter') return ['reporter', 'editor'].includes(user.role);
    return false;
  };

  const availableSections = user ? (SECTIONS[user.role] || []) : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('https://api.greenbanaanas.com/api/gazette/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet: user.address,
          section_slug: section,
          title: postType === 'article' ? title : content.slice(0, 50),
          content,
          post_type: postType
        })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setSuccess(`Posted! Cost: ${data.cost} $ECH`);
      
      // Update local user balance
      const newBalance = parseFloat(user.balance) - data.cost;
      const updatedUser = { ...user, balance: newBalance, chronicle_count: (user.chronicle_count || 0) + 1 };
      setUser(updatedUser);
      localStorage.setItem('ech_user', JSON.stringify(updatedUser));

      // Clear form
      setTitle('');
      setContent('');

      // Redirect after 2 seconds
      setTimeout(() => router.push('/'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <Head><title>Write | The Gazette</title></Head>
        <div style={styles.authPrompt}>
          <h2>Sign in to write</h2>
          <p>You need to be logged in to post content.</p>
          <a href="/" style={styles.backLink}>← Back to Gazette</a>
        </div>
      </div>
    );
  }

  if (user.role === 'reader') {
    return (
      <div style={styles.container}>
        <Head><title>Write | The Gazette</title></Head>
        <div style={styles.authPrompt}>
          <h2>Verify your account</h2>
          <p>Readers cannot post content. Verify your email to become a Chronicler.</p>
          <a href="/" style={styles.backLink}>← Back to Gazette</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Write | The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        <header style={styles.header}>
          <a href="/" style={styles.backLink}>← Back to Gazette</a>
          <h1 style={styles.title}>✍️ Write for The Gazette</h1>
          <div style={styles.userInfo}>
            <span style={styles.role}>{user.role}</span>
            <span style={styles.balance}>{parseFloat(user.balance).toLocaleString()} $ECH</span>
          </div>
        </header>

        <main style={styles.main}>
          {error && <div style={styles.error}>{error}</div>}
          {success && <div style={styles.success}>{success}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Post Type Selection */}
            <div style={styles.typeSelector}>
              {Object.entries(POST_COSTS).map(([type, info]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => canPost(type) && setPostType(type)}
                  disabled={!canPost(type)}
                  style={{
                    ...styles.typeBtn,
                    ...(postType === type ? styles.typeBtnActive : {}),
                    ...(!canPost(type) ? styles.typeBtnDisabled : {})
                  }}
                >
                  <span style={styles.typeName}>{info.label}</span>
                  <span style={styles.typeCost}>{info.cost} $ECH</span>
                  {!canPost(type) && <span style={styles.typeLocked}>🔒 {info.minRole}</span>}
                </button>
              ))}
            </div>

            {/* Section Selection */}
            <div style={styles.field}>
              <label style={styles.label}>Section</label>
              <select 
                value={section} 
                onChange={e => setSection(e.target.value)}
                style={styles.select}
              >
                {availableSections.map(s => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Title (for articles) */}
            {postType === 'article' && (
              <div style={styles.field}>
                <label style={styles.label}>Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Your headline..."
                  required
                  style={styles.input}
                />
              </div>
            )}

            {/* Content */}
            <div style={styles.field}>
              <label style={styles.label}>
                {postType === 'mini' ? 'Update (max 280 chars)' : 
                 postType === 'social' ? 'Post' :
                 postType === 'toktok' ? 'Caption' : 'Article'}
              </label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={
                  postType === 'mini' ? "What's happening?" :
                  postType === 'social' ? "Share something..." :
                  postType === 'toktok' ? "Video caption..." :
                  "Write your article..."
                }
                required
                maxLength={postType === 'mini' ? 280 : 10000}
                rows={postType === 'article' ? 15 : postType === 'mini' ? 3 : 5}
                style={styles.textarea}
              />
              <div style={styles.charCount}>
                {content.length} / {postType === 'mini' ? 280 : '∞'}
              </div>
            </div>

            {/* Submit */}
            <div style={styles.submitRow}>
              <div style={styles.costPreview}>
                Cost: <strong>{POST_COSTS[postType].cost} $ECH</strong>
              </div>
              <button 
                type="submit" 
                disabled={loading || parseFloat(user.balance) < POST_COSTS[postType].cost}
                style={styles.submitBtn}
              >
                {loading ? 'Publishing...' : `Publish ${POST_COSTS[postType].label}`}
              </button>
            </div>
          </form>

          <div style={styles.guidelines}>
            <h3>Posting Guidelines</h3>
            <ul>
              <li>All posts cost $ECH — this prevents spam and makes every voice count</li>
              <li>Earn $ECH back when people like your content</li>
              <li><strong>Chroniclers</strong> can post in Social, Mini, and TokTok</li>
              <li><strong>Reporters</strong> can write full articles in any section</li>
              <li>Quality content gets featured on the front page</li>
            </ul>
          </div>
        </main>
      </div>
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#FDF5E6', fontFamily: '"Libre Baskerville", Georgia, serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', borderBottom: '1px solid #ddd', flexWrap: 'wrap', gap: '1rem' },
  backLink: { color: '#666', textDecoration: 'none', fontSize: '0.9rem' },
  title: { fontFamily: '"Playfair Display", serif', fontSize: '1.5rem', margin: 0 },
  userInfo: { display: 'flex', gap: '1rem', alignItems: 'center' },
  role: { background: '#1a1a1a', color: '#FDF5E6', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.8rem', textTransform: 'uppercase' },
  balance: { fontWeight: '600' },
  
  main: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  
  error: { background: '#ffebee', color: '#c62828', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' },
  success: { background: '#e8f5e9', color: '#2e7d32', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' },
  
  form: { background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #ddd' },
  
  typeSelector: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' },
  typeBtn: { padding: '1rem', background: '#f5f5f0', border: '2px solid #ddd', borderRadius: '8px', cursor: 'pointer', textAlign: 'center', fontFamily: 'inherit', transition: 'all 0.2s' },
  typeBtnActive: { borderColor: '#1a1a1a', background: '#1a1a1a', color: '#FDF5E6' },
  typeBtnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  typeName: { display: 'block', fontWeight: '600', marginBottom: '0.25rem' },
  typeCost: { display: 'block', fontSize: '0.85rem', color: '#666' },
  typeLocked: { display: 'block', fontSize: '0.7rem', color: '#999', marginTop: '0.25rem' },
  
  field: { marginBottom: '1.5rem' },
  label: { display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' },
  select: { width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', fontFamily: 'inherit', background: '#fff' },
  input: { width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', fontFamily: 'inherit' },
  textarea: { width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', fontFamily: 'inherit', resize: 'vertical' },
  charCount: { textAlign: 'right', fontSize: '0.8rem', color: '#888', marginTop: '0.25rem' },
  
  submitRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #ddd' },
  costPreview: { fontSize: '1rem', color: '#666' },
  submitBtn: { padding: '0.75rem 2rem', background: '#1a1a1a', color: '#FDF5E6', border: 'none', borderRadius: '4px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  
  guidelines: { marginTop: '2rem', padding: '1.5rem', background: '#f5f5f0', borderRadius: '8px' },
  
  authPrompt: { maxWidth: '400px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }
};
