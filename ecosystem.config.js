// PM2 Ecosystem Configuration
// Run with: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'gazette-discord',
      script: 'services/discordBot.js',
      cwd: '/home/greenbanaanas/greenbanaanas',
      env: {
        DISCORD_BOT_TOKEN: 'MTQ2NTY1OTU0Mjg4ODI1MTQxMg.GND9DH.RgFb0hB_-yQR4ohnV2fX_Ljiq9nbNVPE2NVsqg',
        DISCORD_GUILD_ID: '1465243710450303100',
        DISCORD_CHANNEL_ID: '1465243711066870014'
      },
      watch: false,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000
    }
  ]
};
