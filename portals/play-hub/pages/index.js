import HubLayout from '../components/HubLayout';
import Link from 'next/link';
const navItems = [
  { path: '/phone', name: 'Phone', icon: '📱' },
  { path: '/land', name: 'Land', icon: '🏗️' },
  { path: '/quests', name: 'Quests', icon: '⚔️' },
  { path: '/social', name: 'Social', icon: '💬' },
];
export default function PlayHome() {
  return (
    <HubLayout currentHub="play" title="Play" navItems={navItems}>
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>📱 PLAY</h1>
        <p style={{ color: '#888', marginBottom: '3rem' }}>Enter the Greenbanaanas world</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
          {navItems.map(item => (
            <Link key={item.path} href={item.path} style={{ background: '#151515', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '2rem', textDecoration: 'none', color: '#e0e0e0' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{item.icon}</div>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </HubLayout>
  );
}
