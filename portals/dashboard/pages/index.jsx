import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]);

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
      setEvents(prev => [data, ...prev].slice(0, 5));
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

      <div style={{ maxWidth: '800px', margin: '40px auto' }}>
        <h2 style={{ color: '#ffd700', marginBottom: '20px' }}>📜 Live Events</h2>
        
        {events.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center', padding: '40px' }}>
            Waiting for blockchain events...
          </p>
        ) : (
          events.map((event, i) => (
            <div key={i} style={{
              background: 'rgba(0,0,0,0.5)',
              padding: '20px',
              marginBottom: '15px',
              borderRadius: '10px',
              border: '2px solid #ffd700'
            }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffd700' }}>
                {event.type}
              </div>
              <div style={{ fontSize: '14px', color: '#888' }}>
                TX: {event.data?.txHash?.slice(0, 20)}...
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
