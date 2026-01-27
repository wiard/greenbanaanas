import Link from 'next/link';
import { useRouter } from 'next/router';

const hubs = [
  { name: '🏠', href: 'https://greenbanaanas.com', external: true },
  { name: '📱 Play', href: 'https://play.greenbanaanas.com', active: 'play' },
  { name: '🔭 Watch', href: 'https://watch.greenbanaanas.com', active: 'watch' },
  { name: '🛠️ Build', href: 'https://build.greenbanaanas.com', active: 'build' },
];

export default function HubLayout({ children, currentHub, title, navItems }) {
  const router = useRouter();
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#e0e0e0' }}>
      <nav style={{ background: '#111', borderBottom: '1px solid #2a2a2a', padding: '0.5rem 1rem', display: 'flex', gap: '1rem', fontSize: '0.9rem' }}>
        {hubs.map(hub => (
          <a key={hub.name} href={hub.href} style={{ color: hub.active === currentHub ? '#4ade80' : '#888', textDecoration: 'none', padding: '0.5rem 1rem', borderRadius: '4px', background: hub.active === currentHub ? '#1a2a1a' : 'transparent' }}>{hub.name}</a>
        ))}
      </nav>
      <nav style={{ background: '#0f0f0f', borderBottom: '1px solid #222', padding: '0.5rem 1rem', display: 'flex', gap: '0.5rem' }}>
        {navItems.map(item => (
          <Link key={item.path} href={item.path} style={{ color: router.pathname === item.path ? '#4ade80' : '#666', textDecoration: 'none', padding: '0.5rem 1rem', borderRadius: '4px', background: router.pathname === item.path ? '#1a2a1a' : 'transparent', fontSize: '0.85rem' }}>{item.icon} {item.name}</Link>
        ))}
      </nav>
      <main>{children}</main>
    </div>
  );
}
