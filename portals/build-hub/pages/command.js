import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/command', name: 'Command', icon: '⌨️' },{ path: '/mint', name: 'Mint', icon: '🪙' },{ path: '/playground', name: 'Playground', icon: '🧪' }];
export default function Command() { return (<HubLayout currentHub="build" title="Command" navItems={navItems}><PortalEmbed url="https://command.greenbanaanas.com" title="Command Terminal" /></HubLayout>); }
