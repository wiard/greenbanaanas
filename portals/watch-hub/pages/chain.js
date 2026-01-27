import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/console', name: 'Console', icon: '🖥️' },{ path: '/economy', name: 'Economy', icon: '📊' },{ path: '/oracle', name: 'Oracle', icon: '🔮' },{ path: '/chain', name: 'Chain', icon: '⛓️' }];
export default function Chain() { return (<HubLayout currentHub="watch" title="Blockrunner" navItems={navItems}><PortalEmbed url="https://blockrunner.greenbanaanas.com" title="Blockrunner" /></HubLayout>); }
