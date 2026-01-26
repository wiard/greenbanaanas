import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState({});

  useEffect(() => {
    console.log('🎧 Setting up WebSocket...');
    
    const wsUrl = 'wss://events.greenbanaanas.com';
    console.log('📡 Connecting to:', wsUrl);
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('✅ WebSocket CONNECTED!');
      setConnected(true);
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('📡 EVENT RECEIVED:', data);
      setEvents(prev => [data, ...prev].slice(0, 10));
    };
    
    ws.onerror = (error) => {
      console.error('❌ WebSocket ERROR:', error);
    };
    
    ws.onclose = () => {
      console.log('🔴 WebSocket DISCONNECTED');
      setConnected(false);
    };
    
    return () => ws.close();
  }, []);

  async function triggerEvent(eventType) {
    setLoading(prev => ({ ...prev, [eventType]: true }));
    
    try {
      // Use correct API URL - port 4000
      const response = await fetch(`http://greenbanaanas.com:4000/api/trigger/${eventType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const result = await response.json();
      console.log('✅ Triggered:', result);
    } catch (error) {
      console.error('❌ Error:', error);
    } finally {
      setLoading(prev => ({ ...prev, [eventType]: false }));
    }
  }

  return (
    <div style={{ background: '#0a0a0f', color: '#fff', minHeight: '100vh', padding: '40px', fontFamily: 'monospace' }}>
      <h1 style={{ fontSize: '48px', color: '#ffd700', textAlign: 'center' }}>
        📊 ECONOMY DASHBOARD
      </h1>
      
      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <span style={{ 
          padding: '10px 20px', 
          background: connected ? 'rgba(0,255,65,0.2)' : 'rgba(255,0,0,0.2)',
          border: `2px solid ${connected ? '#00ff41' : '#ff0000'}`,
          borderRadius: '20px',
          display: 'inline-block'
        }}>
          {connected ? '🟢 LIVE' : '🔴 Connecting...'}
        </span>
      </div>

      <div style={{ maxWidth: '1200px', margin: '40px auto' }}>
        {/* CONTROL PANEL */}
        <div style={{ 
          background: 'rgba(0,0,0,0.5)', 
          padding: '30px', 
          borderRadius: '20px', 
          border: '2px solid #00d4ff',
          marginBottom: '40px'
        }}>
          <h2 style={{ color: '#00d4ff', marginBottom: '20px', textAlign: 'center' }}>
            🎮 TRIGGER BLOCKCHAIN EVENTS
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            {/* Mint Tokens - ONLY ONE THAT WORKS FOR NOW */}
            <TriggerButton
              emoji="💰"
              title="MINT $ECH"
              description="+100 $ECH"
              color="#ffd700"
              onClick={() => triggerEvent('mint-tokens')}
              loading={loading['mint-tokens']}
            />
            
            <div style={{
              background: 'rgba(100,100,100,0.3)',
              border: '2px solid #666',
              borderRadius: '15px',
              padding: '25px',
              opacity: 0.5
            }}>
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>🏎️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#666' }}>COMING SOON</div>
              <div style={{ fontSize: '14px', color: '#888' }}>Race Win</div>
            </div>
            
            <div style={{
              background: 'rgba(100,100,100,0.3)',
              border: '2px solid #666',
              borderRadius: '15px',
              padding: '25px',
              opacity: 0.5
            }}>
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>🏗️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#666' }}>COMING SOON</div>
              <div style={{ fontSize: '14px', color: '#888' }}>Claim Parcel</div>
            </div>
            
            <div style={{
              background: 'rgba(100,100,100,0.3)',
              border: '2px solid #666',
              borderRadius: '15px',
              padding: '25px',
              opacity: 0.5
            }}>
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>📱</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#666' }}>COMING SOON</div>
              <div style={{ fontSize: '14px', color: '#888' }}>Mint Phone</div>
            </div>
          </div>
        </div>

        {/* LIVE EVENTS */}
        <div style={{ 
          background: 'rgba(0,0,0,0.5)', 
          padding: '30px', 
          borderRadius: '20px', 
          border: '2px solid #ffd700'
        }}>
          <h2 style={{ color: '#ffd700', marginBottom: '20px' }}>📜 Live Events</h2>
          
          {events.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '40px' }}>
              Waiting for blockchain events... Click "MINT $ECH" to test!
            </p>
          ) : (
            events.map((event, i) => (
              <div 
                key={i} 
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  padding: '20px',
                  marginBottom: '15px',
                  borderRadius: '10px',
                  border: '2px solid #ffd700',
                  animation: 'slideIn 0.3s ease-out'
                }}
              >
                <div style={{ 
                  fontSize: '18px', 
                  fontWeight: 'bold', 
                  color: getEventColor(event.type),
                  marginBottom: '10px'
                }}>
                  {getEventEmoji(event.type)} {event.type}
                </div>
                <div style={{ fontSize: '14px', color: '#888' }}>
                  TX: {event.data?.txHash?.slice(0, 30)}...
                </div>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                  {new Date().toLocaleTimeString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

function TriggerButton({ emoji, title, description, color, onClick, loading }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        background: loading ? 'rgba(100,100,100,0.5)' : `rgba(${hexToRgb(color)}, 0.1)`,
        border: `2px solid ${color}`,
        borderRadius: '15px',
        padding: '25px',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'all 0.3s',
        fontFamily: 'monospace'
      }}
      onMouseEnter={(e) => !loading && (e.currentTarget.style.transform = 'scale(1.05)')}
      onMouseLeave={(e) => !loading && (e.currentTarget.style.transform = 'scale(1)')}
    >
      <div style={{ fontSize: '48px', marginBottom: '10px' }}>{emoji}</div>
      <div style={{ fontSize: '18px', fontWeight: 'bold', color, marginBottom: '5px' }}>
        {loading ? '⏳ PROCESSING...' : title}
      </div>
      <div style={{ fontSize: '14px', color: '#888' }}>{description}</div>
    </button>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

function getEventColor(type) {
  const colors = {
    'ECH_BURNED': '#ff0080',
    'ECH_MINTED': '#00ff41',
    'PARCEL_CLAIMED': '#ffc400',
    'PHONE_MINTED': '#ff0080'
  };
  return colors[type] || '#ffd700';
}

function getEventEmoji(type) {
  const emojis = {
    'ECH_BURNED': '🔥',
    'ECH_MINTED': '💰',
    'PARCEL_CLAIMED': '🏗️',
    'PHONE_MINTED': '📱'
  };
  return emojis[type] || '⚡';
}
