import { useState, useEffect } from 'react';

const POST_TYPES = [
  { id: 'tip', label: 'Tip', icon: '💡', desc: 'Share market intel' },
  { id: 'advertisement', label: 'Advertisement', icon: '📢', desc: 'Promote your project' },
  { id: 'bounty', label: 'Bounty', icon: '🎯', desc: 'Request information' },
  { id: 'announcement', label: 'Announcement', icon: '📣', desc: 'Make it official' },
  { id: 'opinion', label: 'Opinion', icon: '💬', desc: 'Share your take' }
];

export default function PostForm({ walletId, onSuccess, onClose }) {
  const [step, setStep] = useState('form'); // 'form', 'confirm', 'success'
  const [type, setType] = useState('tip');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [durationDays, setDurationDays] = useState(1);
  const [bountyAmount, setBountyAmount] = useState(50);
  const [prices, setPrices] = useState(null);
  const [confirmData, setConfirmData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/api/gazette/posts/prices')
      .then(r => r.json())
      .then(setPrices)
      .catch(() => setPrices({ prices: { tip: 10, advertisement: 50, bounty: 0, announcement: 25, opinion: 20 } }));
  }, []);

  const calculateCost = () => {
    if (!prices) return 0;
    if (type === 'advertisement') return prices.prices.advertisement * durationDays;
    if (type === 'bounty') return bountyAmount;
    return prices.prices[type] || 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('https://api.greenbanaanas.com/api/gazette/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet_id: walletId,
          type,
          title: title || null,
          content,
          duration_days: type === 'advertisement' ? durationDays : 1,
          bounty_amount: type === 'bounty' ? bountyAmount : 0
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setConfirmData(data);
      setStep('confirm');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`https://api.greenbanaanas.com${confirmData.confirm_url}`, {
        method: 'POST'
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setStep('success');
      if (onSuccess) onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!walletId) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Place a Post</h3>
          {onClose && <button onClick={onClose} style={styles.closeBtn}>×</button>}
        </div>
        <div style={styles.body}>
          <p style={styles.loginMessage}>Connect your wallet to place a post</p>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Post Published!</h3>
        </div>
        <div style={styles.body}>
          <div style={styles.successIcon}>✓</div>
          <p style={styles.successText}>Your {type} is now live on the Gazette.</p>
          <button onClick={onClose} style={styles.submitBtn}>Close</button>
        </div>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>Confirm Post</h3>
          {onClose && <button onClick={onClose} style={styles.closeBtn}>×</button>}
        </div>
        <div style={styles.body}>
          <div style={styles.confirmBox}>
            <div style={styles.confirmRow}>
              <span>Type:</span>
              <span>{POST_TYPES.find(t => t.id === type)?.icon} {type}</span>
            </div>
            {title && (
              <div style={styles.confirmRow}>
                <span>Title:</span>
                <span>{title}</span>
              </div>
            )}
            <div style={styles.confirmRow}>
              <span>Content:</span>
              <span style={styles.confirmContent}>{content.slice(0, 100)}{content.length > 100 ? '...' : ''}</span>
            </div>
            {type === 'advertisement' && (
              <div style={styles.confirmRow}>
                <span>Duration:</span>
                <span>{durationDays} day{durationDays > 1 ? 's' : ''}</span>
              </div>
            )}
            <div style={styles.confirmDivider}></div>
            <div style={styles.confirmRow}>
              <span style={styles.confirmCostLabel}>Total Cost:</span>
              <span style={styles.confirmCost}>{confirmData?.cost} $ECH</span>
            </div>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <div style={styles.confirmButtons}>
            <button onClick={() => setStep('form')} style={styles.backBtn} disabled={loading}>
              ← Back
            </button>
            <button onClick={handleConfirm} style={styles.payBtn} disabled={loading}>
              {loading ? 'Processing...' : `Pay ${confirmData?.cost} $ECH`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Place a Post</h3>
        {onClose && <button onClick={onClose} style={styles.closeBtn}>×</button>}
      </div>

      <form onSubmit={handleSubmit} style={styles.body}>
        {/* Type Selector */}
        <div style={styles.typeGrid}>
          {POST_TYPES.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setType(t.id)}
              style={{
                ...styles.typeBtn,
                ...(type === t.id ? styles.typeBtnActive : {})
              }}
            >
              <span style={styles.typeIcon}>{t.icon}</span>
              <span style={styles.typeLabel}>{t.label}</span>
              <span style={styles.typePrice}>
                {t.id === 'bounty' ? 'You set' :
                 t.id === 'advertisement' ? `${prices?.prices?.advertisement || 50}/day` :
                 `${prices?.prices?.[t.id] || 0} $ECH`}
              </span>
            </button>
          ))}
        </div>

        {/* Title (optional) */}
        <div style={styles.field}>
          <label style={styles.label}>Title (optional)</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Catchy headline..."
            style={styles.input}
            maxLength={255}
          />
        </div>

        {/* Content */}
        <div style={styles.field}>
          <label style={styles.label}>Content *</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={
              type === 'tip' ? 'Share your market insight...' :
              type === 'bounty' ? 'Describe what information you need...' :
              type === 'advertisement' ? 'Promote your project, collection, or service...' :
              'Write your message...'
            }
            style={styles.textarea}
            required
            maxLength={2000}
          />
          <span style={styles.charCount}>{content.length}/2000</span>
        </div>

        {/* Duration (for ads) */}
        {type === 'advertisement' && (
          <div style={styles.field}>
            <label style={styles.label}>Duration</label>
            <div style={styles.durationBtns}>
              {[1, 3, 7, 14, 30].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationDays(d)}
                  style={{
                    ...styles.durationBtn,
                    ...(durationDays === d ? styles.durationBtnActive : {})
                  }}
                >
                  {d} day{d > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bounty Amount */}
        {type === 'bounty' && (
          <div style={styles.field}>
            <label style={styles.label}>Bounty Reward</label>
            <div style={styles.bountyInput}>
              <input
                type="number"
                value={bountyAmount}
                onChange={e => setBountyAmount(Math.max(10, parseInt(e.target.value) || 10))}
                min={10}
                style={styles.input}
              />
              <span style={styles.bountyEch}>$ECH</span>
            </div>
            <span style={styles.hint}>Minimum 10 $ECH. Paid when bounty is claimed.</span>
          </div>
        )}

        {/* Price Preview */}
        <div style={styles.pricePreview}>
          <span style={styles.priceLabel}>Cost:</span>
          <span style={styles.priceValue}>{calculateCost()} $ECH</span>
          {type === 'opinion' && <span style={styles.priceNote}>(requires approval)</span>}
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.submitBtn} disabled={loading || !content}>
          {loading ? 'Creating...' : 'Preview & Pay'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    background: 'var(--bg-paper, #fdf5e6)',
    border: '2px solid var(--border-dark, #1a1a1a)',
    maxWidth: '500px',
    width: '100%',
    fontFamily: 'var(--font-body, Georgia, serif)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    borderBottom: '2px solid var(--border-dark, #1a1a1a)',
    background: 'var(--bg-secondary, #ebe6de)'
  },
  title: {
    margin: 0,
    fontSize: '1.25rem',
    fontFamily: 'var(--font-display, Playfair Display, serif)',
    fontWeight: 700
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    padding: '0 0.5rem'
  },
  body: {
    padding: '1rem'
  },
  typeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
    gap: '0.5rem',
    marginBottom: '1rem'
  },
  typeBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '0.75rem 0.5rem',
    border: '1px solid var(--border-medium, #ccc)',
    background: 'var(--bg-paper, #fdf5e6)',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  },
  typeBtnActive: {
    border: '2px solid var(--border-dark, #1a1a1a)',
    background: 'var(--bg-secondary, #ebe6de)'
  },
  typeIcon: {
    fontSize: '1.25rem',
    marginBottom: '0.25rem'
  },
  typeLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    marginBottom: '0.125rem'
  },
  typePrice: {
    fontSize: '0.625rem',
    color: 'var(--text-muted, #888)'
  },
  field: {
    marginBottom: '1rem'
  },
  label: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.5rem',
    color: 'var(--text-secondary, #4a4a4a)'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid var(--border-medium, #ccc)',
    background: 'white',
    fontSize: '1rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box'
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid var(--border-medium, #ccc)',
    background: 'white',
    fontSize: '1rem',
    fontFamily: 'inherit',
    minHeight: '120px',
    resize: 'vertical',
    boxSizing: 'border-box'
  },
  charCount: {
    display: 'block',
    textAlign: 'right',
    fontSize: '0.75rem',
    color: 'var(--text-muted, #888)',
    marginTop: '0.25rem'
  },
  durationBtns: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap'
  },
  durationBtn: {
    padding: '0.5rem 1rem',
    border: '1px solid var(--border-medium, #ccc)',
    background: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem'
  },
  durationBtnActive: {
    border: '2px solid var(--border-dark, #1a1a1a)',
    background: 'var(--bg-secondary, #ebe6de)',
    fontWeight: 600
  },
  bountyInput: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  bountyEch: {
    fontWeight: 600,
    color: 'var(--text-secondary, #4a4a4a)'
  },
  hint: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--text-muted, #888)',
    marginTop: '0.25rem'
  },
  pricePreview: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: 'var(--bg-secondary, #ebe6de)',
    marginBottom: '1rem',
    border: '1px solid var(--border-medium, #ccc)'
  },
  priceLabel: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary, #4a4a4a)'
  },
  priceValue: {
    fontSize: '1.25rem',
    fontWeight: 700,
    fontFamily: 'var(--font-display, Playfair Display, serif)'
  },
  priceNote: {
    fontSize: '0.75rem',
    color: 'var(--text-muted, #888)',
    fontStyle: 'italic'
  },
  error: {
    color: '#dc2626',
    fontSize: '0.875rem',
    marginBottom: '1rem',
    padding: '0.5rem',
    background: '#fef2f2',
    border: '1px solid #fecaca'
  },
  submitBtn: {
    width: '100%',
    padding: '1rem',
    background: 'var(--bg-dark, #1a1a1a)',
    color: 'white',
    border: 'none',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '0.05em'
  },
  loginMessage: {
    textAlign: 'center',
    color: 'var(--text-muted, #888)',
    padding: '2rem'
  },
  // Confirm step styles
  confirmBox: {
    background: 'white',
    border: '1px solid var(--border-medium, #ccc)',
    padding: '1rem',
    marginBottom: '1rem'
  },
  confirmRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    fontSize: '0.875rem'
  },
  confirmContent: {
    maxWidth: '60%',
    textAlign: 'right',
    color: 'var(--text-secondary, #4a4a4a)'
  },
  confirmDivider: {
    height: '1px',
    background: 'var(--border-medium, #ccc)',
    margin: '0.5rem 0'
  },
  confirmCostLabel: {
    fontWeight: 600
  },
  confirmCost: {
    fontWeight: 700,
    fontSize: '1.25rem',
    fontFamily: 'var(--font-display, Playfair Display, serif)'
  },
  confirmButtons: {
    display: 'flex',
    gap: '0.5rem'
  },
  backBtn: {
    flex: 1,
    padding: '1rem',
    background: 'white',
    border: '1px solid var(--border-medium, #ccc)',
    fontSize: '1rem',
    cursor: 'pointer'
  },
  payBtn: {
    flex: 2,
    padding: '1rem',
    background: '#16a34a',
    color: 'white',
    border: 'none',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  // Success styles
  successIcon: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: '#16a34a',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    margin: '1rem auto'
  },
  successText: {
    textAlign: 'center',
    marginBottom: '1rem'
  }
};
