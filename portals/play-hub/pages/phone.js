import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/phone', name: 'Phone', icon: '📱' },{ path: '/land', name: 'Land', icon: '🏗️' },{ path: '/quests', name: 'Quests', icon: '⚔️' },{ path: '/social', name: 'Social', icon: '💬' }];
export default function Phone() { return (<HubLayout currentHub="play" title="Burner Phone" navItems={navItems}><PortalEmbed url="https://burnerphone.greenbanaanas.com" title="Burner Phone" /></HubLayout>); }
