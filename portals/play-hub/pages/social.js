import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/phone', name: 'Phone', icon: '📱' },{ path: '/land', name: 'Land', icon: '🏗️' },{ path: '/quests', name: 'Quests', icon: '⚔️' },{ path: '/social', name: 'Social', icon: '💬' }];
export default function Social() { return (<HubLayout currentHub="play" title="Social" navItems={navItems}><PortalEmbed url="https://automotoverse.greenbanaanas.com" title="Automotoverse" /></HubLayout>); }
