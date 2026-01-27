import HubLayout from '../components/HubLayout';
import PortalEmbed from '../components/PortalEmbed';
const navItems = [{ path: '/phone', name: 'Phone', icon: '📱' },{ path: '/land', name: 'Land', icon: '🏗️' },{ path: '/quests', name: 'Quests', icon: '⚔️' },{ path: '/social', name: 'Social', icon: '💬' }];
export default function Land() { return (<HubLayout currentHub="play" title="Land Rush" navItems={navItems}><PortalEmbed url="https://blockamotoverse.greenbanaanas.com" title="Blockamotoverse" /></HubLayout>); }
