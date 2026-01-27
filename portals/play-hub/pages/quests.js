import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/phone', name: 'Phone', icon: '📱' },{ path: '/land', name: 'Land', icon: '🏗️' },{ path: '/quests', name: 'Quests', icon: '⚔️' },{ path: '/social', name: 'Social', icon: '💬' }];
export default function Quests() { return (<HubLayout currentHub="play" title="Quests" navItems={navItems}><PortalEmbed url="https://quest.greenbanaanas.com" title="Quest Terminal" /></HubLayout>); }
