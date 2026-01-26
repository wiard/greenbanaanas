import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const wsUrl = 'wss://events.greenbanaanas.com';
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
    
    ws.onclose = () => setConnected(false);
    return () => ws.close();
  }, []);

  function copyCommand(cmd, name) {
    navigator.clipboard.writeText(cmd);
    alert(`✅ Command copied to clipboard!\n\n${name}\n\nPaste in your terminal and run!\n\nWatch this dashboard for live blockchain updates! 🚀`);
  }

  return (
    <div style={{ background: '#0a0a0f', color: '#fff', minHeight: '100vh', padding: '40px', fontFamily: 'monospace' }}>
      <h1 style={{ fontSize: '48px', color: '#ffd700', textAlign: 'center' }}>
        📊 BLOCKCHAIN ECONOMY DASHBOARD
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
        <div style={{ 
          background: 'rgba(0,0,0,0.5)', 
          padding: '30px', 
          borderRadius: '20px', 
          border: '2px solid #00d4ff',
          marginBottom: '40px'
        }}>
          <h2 style={{ color: '#00d4ff', marginBottom: '10px', textAlign: 'center' }}>
            🎮 TRIGGER BLOCKCHAIN EVENTS
          </h2>
          <p style={{ color: '#888', textAlign: 'center', marginBottom: '20px', fontSize: '14px' }}>
            Click to copy command → Paste in terminal → Watch live updates here! ✨
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <CommandButton
              emoji="🏎️"
              title="WIN RACE"
              description="+1000 $ECH"
              color="#00ff41"
              command="cd ~/greenbanaanas/blockchain && node test-race-win.js"
              onClick={() => copyCommand('cd ~/greenbanaanas/blockchain && node test-race-win.js', 'WIN RACE: +1000 $ECH')}
            />
            
            <CommandButton
              emoji="🏗️"
              title="CLAIM PARCEL"
              description="-500 $ECH"
              color="#ffc400"
              command="cd ~/greenbanaanas/blockchain && node test-live-event.js"
              onClick={() => copyCommand('cd ~/greenbanaanas/blockchain && node test-live-event.js', 'CLAIM PARCEL: -500 $ECH')}
            />
            
            <CommandButton
              emoji="📱"
              title="MINT PHONE"
              description="-500 $ECH"
              color="#ff0080"
              command="cd ~/greenbanaanas/blockchain && node test-phone-mint.js"
              onClick={() => copyCommand('cd ~/greenbanaanas/blockchain && node test-phone-mint.js', 'MINT PHONE: -500 $ECH')}
            />
            
            <div style={{
              background: 'rgba(255,215,0,0.1)',
              border: '2px solid #ffd700',
              borderRadius: '15px',
              padding: '25px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>⚡</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffd700', marginBottom: '5px' }}>
                REAL-TIME
              </div>
              <div style={{ fontSize: '14px', color: '#888' }}>Live Updates</div>
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'rgba(0,0,0,0.5)', 
          padding: '30px', 
          borderRadius: '20px', 
          border: '2px solid #ffd700'
        }}>
          <h2 style={{ color: '#ffd700', marginBottom: '20px' }}>📜 Live Blockchain Events</h2>
          
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#888', marginBottom: '10px' }}>
                No events yet... Waiting for blockchain activity! 👀
              </p>
              <p style={{ color: '#666', fontSize: '14px' }}>
                Click a button above to copy a command, then run it in your terminal!
              </p>
            </div>
          ) : (
            events.map((event, i) => (
              <div 
                key={i} 
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  padding: '20px',
                  marginBottom: '15px',
                  borderRadius: '10px',
                  border: `2px solid ${getEventColor(event.type)}`,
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
                <div style={{ fontSize: '14px', color: '#888', wordBreak: 'break-all' }}>
                  TX: {event.data?.txHash}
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
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

function CommandButton({ emoji, title, description, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: `rgba(${hexToRgb(color)}, 0.1)`,
        border: `2px solid ${color}`,
        borderRadius: '15px',
        padding: '25px',
        cursor: 'pointer',
        transition: 'all 0.3s',
        fontFamily: 'monospace',
        textAlign: 'center'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      <div style={{ fontSize: '48px', marginBottom: '10px' }}>{emoji}</div>
      <div style={{ fontSize: '18px', fontWeight: 'bold', color, marginBottom: '5px' }}>
        {title}
      </div>
      <div style={{ fontSize: '14px', color: '#888', marginBottom: '8px' }}>{description}</div>
      <div style={{ fontSize: '12px', color: '#666' }}>Click to copy</div>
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
  return { 'ECH_BURNED': '#ff0080', 'ECH_MINTED': '#00ff41', 'PARCEL_CLAIMED': '#ffc400', 'PHONE_MINTED': '#ff0080' }[type] || '#ffd700';
}

function getEventEmoji(type) {
  return { 'ECH_BURNED': '🔥', 'ECH_MINTED': '💰', 'PARCEL_CLAIMED': '🏗️', 'PHONE_MINTED': '📱' }[type] || '⚡';
}
