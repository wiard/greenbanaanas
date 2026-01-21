# Greenbanaanas Domains

## Active Domains

### Production
- **automotoverse.greenbanaanas.com** - Live game with SSL ✅
  - WebSocket server on port 3000
  - Nginx reverse proxy with Let's Encrypt SSL
  - Mobile responsive

### Coming Soon
- **car.greenbanaanas.com** - Vehicle NFT marketplace
- **character.greenbanaanas.com** - Player/character NFTs  
- **playground.greenbanaanas.com** - Level design & tracks
- **gameengine.greenbanaanas.com** - Core engine & tools
- **world.greenbanaanas.com** - Multi-world portal
- **blockamotoverse.greenbanaanas.com** - Blockchain native world

## DNS Configuration
All domains point to: `46.224.250.52` (Hetzner VPS)

## Nginx Configuration
- Main config: `/etc/nginx/sites-available/greenbanaanas`
- Coming Soon page: `/var/www/coming-soon/index.html`

## SSL Certificates
- Automotoverse: Let's Encrypt (auto-renewal enabled)
- Other domains: HTTP only (add SSL when ready for launch)
