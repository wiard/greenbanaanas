import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/command', name: 'Command', icon: '⌨️' },{ path: '/mint', name: 'Mint', icon: '🪙' },{ path: '/playground', name: 'Playground', icon: '🧪' }];
export default function Mint() { return (<HubLayout currentHub="build" title="Mint" navItems={navItems}><PortalEmbed url="https://mint.greenbanaanas.com" title="Mint Portal" /></HubLayout>); }
