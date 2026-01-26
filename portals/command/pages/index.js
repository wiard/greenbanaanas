import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const Terminal = dynamic(() => import('../components/Terminal'), {
    ssr: false
});

export default function CommandCenter() {
    const [stats, setStats] = useState({});
    const [connected, setConnected] = useState(false);
    
    useEffect(() => {
        fetch('/api/stats')
            .then(r => r.json())
            .then(data => setStats(data))
            .catch(err => console.log('Stats loading...'));
        
        const ws = new WebSocket('wss://events.greenbanaanas.com');
        ws.onopen = () => setConnected(true);
        ws.onclose = () => setConnected(false);
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'GAME_STATE') {
                setStats(data.stats);
            }
        };
        
        return () => ws.close();
    }, []);
    
    return (
        <div style={{
            background: '#000',
            color: '#0f0',
            minHeight: '100vh',
            fontFamily: 'monospace',
            padding: '20px'
        }}>
            <div style={{
                borderBottom: '2px solid #0f0',
                paddingBottom: '20px',
                marginBottom: '20px'
            }}>
                <h1 style={{ fontSize: '32px', margin: 0 }}>
                    ⚡ GREENBANAANAS COMMAND CENTER
                </h1>
                <div style={{ marginTop: '10px', opacity: 0.7 }}>
                    <span>Status: {connected ? '🟢 ONLINE' : '🔴 OFFLINE'}</span>
                    <span style={{ marginLeft: '20px' }}>ECHOs: {stats.total_echoes || 0}</span>
                    <span style={{ marginLeft: '20px' }}>Active: {stats.active_echoes || 0}</span>
                    <span style={{ marginLeft: '20px' }}>Quests: {stats.active_quests || 0}</span>
                </div>
            </div>
            
            <Terminal />
        </div>
    );
}
