const { Client, GatewayIntentBits } = require('discord.js');
const DISCORD_TOKEN = 'MTQ2NTY1OTU0Mjg4ODI1MTQxMg.GND9DH.RgFb0hB_-yQR4ohnV2fX_Ljiq9nbNVPE2NVsqg';
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', async () => {
  const guild = await client.guilds.fetch('1465243710450303100');
  const channels = await guild.channels.fetch();
  
  console.log('\n📢 Text Channels:\n');
  channels.forEach(ch => {
    if (ch && ch.type === 0) {
      console.log('#' + ch.name + ': ' + ch.id);
    }
  });
  
  process.exit(0);
});

client.login(DISCORD_TOKEN);
