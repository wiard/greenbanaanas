import { useEffect, useState } from 'react';
import Head from 'next/head';

export default function Console() {
    const [echoes, setEchoes] = useState([]);
    const [stats, setStats] = useState({});
    const [events, setEvents] = useState([]);
    const [tick, setTick] = useState(0);
    const [ws, setWs] = useState(false);
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [e, s] = await Promise.all([
                    fetch('/api/proxy?endpoint=echoes').then(r => r.json()),
                    fetch('/api/proxy?endpoint=stats').then(r => r.json())
                ]);
                if (Array.isArray(e)) setEchoes(e);
                if (s && !s.error) setStats(s);
            } catch (err) {}
        };
        fetchData();
        const i = setInterval(fetchData, 5000);
        return () => clearInterval(i);
    }, []);
    
    useEffect(() => {
        const socket = new WebSocket('wss://events.greenbanaanas.com');
        socket.onopen = () => { setWs(true); addEvent('CONNECTED'); };
        socket.onmessage = (e) => {
            try {
                const d = JSON.parse(e.data);
                if (d.type === 'GAME_STATE') setTick(d.tick || 0);
                else addEvent(d.type || 'EVENT');
            } catch {}
        };
        socket.onclose = () => setWs(false);
        return () => socket.close();
    }, []);
    
    const addEvent = (msg) => setEvents(p => [{ msg, time: new Date().toLocaleTimeString() }, ...p].slice(0, 20));
    
    const zoneColor = { void_hub: '#0ff', automotoverse: '#f0f', blockamotoverse: '#ff0', burnerphone: '#f60' };
    const actIcon = { idle: '💤', racing: '🏎️', exploring: '🔍', resting: '😴', questing: '⚔️' };

    return (
        <>
            <Head><title>🍌 CONSOLE</title></Head>
            <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#0f0', fontFamily: 'monospace', padding: 20 }}>
                
                {/* HEADER */}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0f0', paddingBottom: 15, marginBottom: 20 }}>
                    <div style={{ fontSize: 28, fontWeight: 'bold' }}>🍌 GREENBANAANAS CONSOLE</div>
                    <div style={{ display: 'flex', gap: 30 }}>
                        <span>TICK #{tick}</span>
                        <span style={{ color: ws ? '#0f0' : '#f00' }}>{ws ? '● LIVE' : '○ OFF'}</span>
                        <span>SEPOLIA</span>
                    </div>
                </div>
                
                {/* GRID */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: 20 }}>
                    
                    {/* ECHOES */}
                    <div style={{ background: '#0a1a0a', border: '1px solid #0f03', borderRadius: 8, padding: 15 }}>
                        <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 15, borderBottom: '1px solid #0f02', paddingBottom: 10 }}>
                            🤖 ECHO ENTITIES ({echoes.length})
                        </div>
                        {echoes.map(e => (
                            <div key={e.token_id} style={{ background: '#050f05', padding: 12, marginBottom: 10, borderRadius: 6, border: '1px solid #0f02' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                                    <span style={{ fontWeight: 'bold' }}>{e.name}</span>
                                    <span>{actIcon[e.current_activity] || '🎮'}</span>
                                </div>
                                <div style={{ fontSize: 11, color: '#0f08', marginBottom: 8 }}>
                                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: zoneColor[e.current_zone] || '#0f0', marginRight: 5 }}></span>
                                    {e.current_zone}
                                </div>
                                <div style={{ background: '#111', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
                                    <div style={{ height: '100%', width: `${e.energy}%`, background: e.energy > 50 ? '#0f0' : e.energy > 20 ? '#ff0' : '#f00', transition: 'width 0.5s' }}></div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <span>⚡ {e.energy}</span>
                                    <span>⭐ {e.reputation}</span>
                                    <span>📊 Lv.{e.level}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* WORLD MAP */}
                    <div style={{ background: '#0a1a0a', border: '1px solid #0f03', borderRadius: 8, padding: 15 }}>
                        <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 15, borderBottom: '1px solid #0f02', paddingBottom: 10 }}>
                            🌐 WORLD STATE
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15, marginBottom: 20 }}>
                            {Object.entries(zoneColor).map(([zone, color]) => {
                                const zoneEchoes = echoes.filter(e => e.current_zone === zone);
                                return (
                                    <div key={zone} style={{ border: `2px solid ${color}`, borderRadius: 8, padding: 15, background: `${color}10`, boxShadow: `0 0 20px ${color}20` }}>
                                        <div style={{ color, fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 10 }}>{zone.toUpperCase()}</div>
                                        {zoneEchoes.map(e => <div key={e.token_id} style={{ fontSize: 14 }}>{actIcon[e.current_activity]} #{e.token_id} {e.name}</div>)}
                                        {zoneEchoes.length === 0 && <div style={{ color: '#333', fontSize: 12 }}>Empty</div>}
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #0f02', paddingTop: 15 }}>
                            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 24 }}>🤖</div><div style={{ fontSize: 24, fontWeight: 'bold' }}>{stats.total_echoes || 0}</div><div style={{ fontSize: 10, color: '#0f08' }}>TOTAL</div></div>
                            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 24 }}>⚡</div><div style={{ fontSize: 24, fontWeight: 'bold' }}>{stats.active_echoes || 0}</div><div style={{ fontSize: 10, color: '#0f08' }}>ACTIVE</div></div>
                            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 24 }}>📜</div><div style={{ fontSize: 24, fontWeight: 'bold' }}>{stats.active_quests || 0}</div><div style={{ fontSize: 10, color: '#0f08' }}>QUESTS</div></div>
                            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 24 }}>💎</div><div style={{ fontSize: 24, fontWeight: 'bold' }}>{parseFloat(stats.avg_reputation || 0).toFixed(0)}</div><div style={{ fontSize: 10, color: '#0f08' }}>AVG REP</div></div>
                        </div>
                    </div>
                    
                    {/* EVENTS */}
                    <div style={{ background: '#0a1a0a', border: '1px solid #0f03', borderRadius: 8, padding: 15 }}>
                        <div style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 15, borderBottom: '1px solid #0f02', paddingBottom: 10 }}>
                            📡 LIVE EVENTS <span style={{ background: ws ? '#0f0' : '#f00', color: '#000', padding: '2px 8px', borderRadius: 10, fontSize: 10, marginLeft: 10 }}>{ws ? 'LIVE' : 'OFF'}</span>
                        </div>
                        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                            {events.map((e, i) => (
                                <div key={i} style={{ padding: '6px 10px', background: '#050f05', marginBottom: 5, borderRadius: 4, borderLeft: '3px solid #0f0', fontSize: 12 }}>
                                    <span style={{ color: '#0f06', marginRight: 10 }}>{e.time}</span>
                                    <span>{e.msg}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                
                {/* BLOCKCHAIN */}
                <div style={{ marginTop: 20, background: '#0a1a0a', border: '1px solid #0f03', borderRadius: 8, padding: 15 }}>
                    <div style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 10 }}>🔗 BLOCKCHAIN</div>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 12 }}>
                        <div style={{ background: '#050f05', padding: '8px 15px', borderRadius: 4 }}>
                            <span style={{ color: '#0f0', marginRight: 10 }}>ECHONFT</span>
                            <span style={{ color: '#0f06' }}>0x04b41bB3ab923Ad2...</span>
                            <a href="https://sepolia.etherscan.io/address/0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5" target="_blank" style={{ color: '#0ff', marginLeft: 10 }}>↗</a>
                        </div>
                        <div style={{ background: '#050f05', padding: '8px 15px', borderRadius: 4 }}>
                            <span style={{ color: '#0f0', marginRight: 10 }}>NFT SYNC</span>
                            <span style={{ color: '#0f0' }}>● RUNNING</span>
                        </div>
                        <div style={{ background: '#050f05', padding: '8px 15px', borderRadius: 4 }}>
                            <span style={{ color: '#0f0', marginRight: 10 }}>GAME ENGINE</span>
                            <span style={{ color: '#0f0' }}>● TICK #{tick}</span>
                        </div>
                    </div>
                </div>
                
                {/* Scanlines */}
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 1px, transparent 2px)', pointerEvents: 'none' }}></div>
            </div>
        </>
    );
}
