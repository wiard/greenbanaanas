import { useState } from 'react';

export default function AuthModal({ isOpen, onClose, onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' 
        ? 'https://api.greenbanaanas.com/api/auth/login'
        : 'https://api.greenbanaanas.com/api/auth/register';

      const body = mode === 'login' 
        ? { email, password }
        : { email, password, username };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      
      if (data.error) throw new Error(data.error);

      // Store in localStorage
      localStorage.setItem('ech_wallet', data.address);
      localStorage.setItem('ech_user', JSON.stringify(data));

      onLogin(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>×</button>
        
        <h2 style={styles.title}>
          {mode === 'login' ? 'Welcome Back' : 'Join The Gazette'}
        </h2>
        
        {mode === 'register' && (
          <p style={styles.subtitle}>Create an account and receive 100 $ECH</p>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'register' && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              style={styles.input}
            />
          )}
          
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
            style={styles.input}
          />

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? '...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={styles.switchMode}>
          {mode === 'login' ? (
            <p>Don't have an account? <button style={styles.switchBtn} onClick={() => setMode('register')}>Sign up</button></p>
          ) : (
            <p>Already have an account? <button style={styles.switchBtn} onClick={() => setMode('login')}>Sign in</button></p>
          )}
        </div>

        <div style={styles.roles}>
          <h4 style={styles.rolesTitle}>User Roles</h4>
          <div style={styles.rolesList}>
            <div style={styles.role}><strong>Reader</strong> — Read, like, comment</div>
            <div style={styles.role}><strong>Chronicler</strong> — Post in Social/Mini/TokTok</div>
            <div style={styles.role}><strong>Reporter</strong> — Write in all sections</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#FDF5E6', borderRadius: '8px', padding: '2rem', maxWidth: '400px', width: '90%', position: 'relative', fontFamily: '"Libre Baskerville", Georgia, serif' },
  closeBtn: { position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#666' },
  title: { fontFamily: '"Playfair Display", serif', fontSize: '1.8rem', margin: '0 0 0.5rem', textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem' },
  error: { background: '#ffebee', color: '#c62828', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  input: { padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', fontFamily: 'inherit' },
  submitBtn: { padding: '0.75rem', background: '#1a1a1a', color: '#FDF5E6', border: 'none', borderRadius: '4px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' },
  switchMode: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#666' },
  switchBtn: { background: 'none', border: 'none', color: '#1a1a1a', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline', fontFamily: 'inherit' },
  roles: { marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #ddd' },
  rolesTitle: { fontSize: '0.85rem', color: '#888', margin: '0 0 0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' },
  rolesList: { fontSize: '0.85rem', color: '#555' },
  role: { marginBottom: '0.4rem' }
};
