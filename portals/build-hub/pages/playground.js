import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/command', name: 'Command', icon: '⌨️' },{ path: '/mint', name: 'Mint', icon: '🪙' },{ path: '/playground', name: 'Playground', icon: '🧪' }];
export default function Playground() { return (<HubLayout currentHub="build" title="Playground" navItems={navItems}><PortalEmbed url="https://playground.greenbanaanas.com" title="Playground" /></HubLayout>); }
