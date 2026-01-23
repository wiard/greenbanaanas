# 🚀 Deployment Guide - Burner Phone App

Complete guide to deploy burnerphone.greenbanaanas.com to your VPS.

## Prerequisites

- VPS running Ubuntu (your current server: 167.86.127.152)
- Node.js 18+ installed
- Nginx configured
- SSL certificate for burnerphone.greenbanaanas.com
- PM2 for process management

## Step 1: Upload to VPS

### Option A: Git Push/Pull
```bash
# On your local machine
cd burnerphone-app
git init
git add .
git commit -m "Initial burner phone app"
git remote add origin git@github.com:wiard/burnerphone.git
git push -u origin main

# On VPS
ssh root@167.86.127.152
cd /var/www
git clone git@github.com:wiard/burnerphone.git burnerphone
cd burnerphone
```

### Option B: SCP Direct Upload
```bash
# On your local machine
cd burnerphone-app
tar -czf burnerphone-app.tar.gz .
scp burnerphone-app.tar.gz root@167.86.127.152:/var/www/

# On VPS
ssh root@167.86.127.152
cd /var/www
mkdir burnerphone
tar -xzf burnerphone-app.tar.gz -C burnerphone
cd burnerphone
```

## Step 2: Install Dependencies

```bash
# On VPS
cd /var/www/burnerphone
npm install
```

## Step 3: Build Production

```bash
npm run build
```

## Step 4: PM2 Setup

```bash
# Install PM2 globally (if not already installed)
npm install -g pm2

# Start the app
pm2 start npm --name "burnerphone" -- start

# Save PM2 config
pm2 save

# Setup PM2 startup script
pm2 startup
# Follow the command it gives you
```

## Step 5: Nginx Configuration

Create `/etc/nginx/sites-available/burnerphone.greenbanaanas.com`:

```nginx
server {
    listen 80;
    server_name burnerphone.greenbanaanas.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name burnerphone.greenbanaanas.com;

    ssl_certificate /etc/letsencrypt/live/burnerphone.greenbanaanas.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/burnerphone.greenbanaanas.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/burnerphone.greenbanaanas.com /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

## Step 6: SSL Certificate

```bash
# Install certbot (if not already installed)
apt-get install certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d burnerphone.greenbanaanas.com

# Test auto-renewal
certbot renew --dry-run
```

## Step 7: DNS Configuration

Add A record for burnerphone.greenbanaanas.com pointing to 167.86.127.152

## Step 8: Verify Deployment

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs burnerphone

# Check Nginx
systemctl status nginx

# Test the site
curl https://burnerphone.greenbanaanas.com
```

## PM2 Commands

```bash
# View logs
pm2 logs burnerphone

# Restart
pm2 restart burnerphone

# Stop
pm2 stop burnerphone

# Monitor
pm2 monit

# View info
pm2 info burnerphone
```

## Update Deployment

When you push new changes:

```bash
# On VPS
cd /var/www/burnerphone
git pull origin main
npm install
npm run build
pm2 restart burnerphone
```

## Troubleshooting

### Port 3000 already in use
```bash
# Find process
lsof -i :3000
# Kill it
kill -9 <PID>
# Or change port in package.json:
"start": "next start -p 3001"
```

### Build errors
```bash
# Clear cache
rm -rf .next
rm -rf node_modules
npm install
npm run build
```

### Permission issues
```bash
chown -R www-data:www-data /var/www/burnerphone
chmod -R 755 /var/www/burnerphone
```

### Memory issues
```bash
# Increase Node memory
NODE_OPTIONS="--max-old-space-size=2048" npm run build
```

## Environment Variables (Optional)

Create `/var/www/burnerphone/.env.local`:

```bash
NEXT_PUBLIC_API_URL=https://api.greenbanaanas.com
NEXT_PUBLIC_WS_URL=wss://ws.greenbanaanas.com
```

## Performance Optimization

### Enable Nginx Caching
```nginx
# In the server block
location /_next/static {
    alias /var/www/burnerphone/.next/static;
    expires 1y;
    access_log off;
}
```

### Enable Gzip Compression
```nginx
gzip on;
gzip_vary on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

## Monitoring

### Check App Health
```bash
# Add to crontab
*/5 * * * * curl -f https://burnerphone.greenbanaanas.com || systemctl restart nginx
```

### PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

## Backup

```bash
# Backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
tar -czf /backups/burnerphone_$DATE.tar.gz /var/www/burnerphone
# Keep only last 7 days
find /backups -name "burnerphone_*.tar.gz" -mtime +7 -delete
```

## Complete Deployment Checklist

- [ ] Code pushed to git or uploaded to VPS
- [ ] Dependencies installed (`npm install`)
- [ ] Production build created (`npm run build`)
- [ ] PM2 process started
- [ ] Nginx configured and reloaded
- [ ] SSL certificate obtained
- [ ] DNS A record added
- [ ] Site accessible at https://burnerphone.greenbanaanas.com
- [ ] PM2 logs show no errors
- [ ] Test phone generation works
- [ ] Test scenario notifications work
- [ ] Test on mobile devices

---

**Built with 🍌 by Greenbanaanas team**

*Ready to deploy to the void!*
