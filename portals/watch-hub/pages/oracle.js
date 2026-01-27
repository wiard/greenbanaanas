import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/console', name: 'Console', icon: '🖥️' },{ path: '/economy', name: 'Economy', icon: '📊' },{ path: '/oracle', name: 'Oracle', icon: '🔮' },{ path: '/chain', name: 'Chain', icon: '⛓️' }];
export default function Oracle() { return (<HubLayout currentHub="watch" title="Oracle" navItems={navItems}><PortalEmbed url="https://oracle.greenbanaanas.com" title="Oracle Dashboard" /></HubLayout>); }
