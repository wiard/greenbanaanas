const { Client, GatewayIntentBits, ChannelType } = require('discord.js');

const TOKEN = 'MTQ2NTY1OTU0Mjg4ODI1MTQxMg.GND9DH.RgFb0hB_-yQR4ohnV2fX_Ljiq9nbNVPE2NVsqg';
const GUILD_ID = '1465243710450303100';

const channels = [
  { name: '📢-info', type: 'category' },
  { name: 'welcome', parent: '📢-info' },
  { name: 'rules', parent: '📢-info' },
  { name: 'announcements', parent: '📢-info' },
  { name: 'roadmap', parent: '📢-info' },
  
  { name: '🍌-greenbanaanas', type: 'category' },
  { name: 'philosophy', parent: '🍌-greenbanaanas' },
  { name: 'lore', parent: '🍌-greenbanaanas' },
  
  { name: '💬-community', type: 'category' },
  { name: 'general-chat', parent: '💬-community' },
  { name: 'introduce-yourself', parent: '💬-community' },
  { name: 'ask-the-bot', parent: '💬-community' },
  
  { name: '🏎️-game', type: 'category' },
  { name: 'burner-phone', parent: '🏎️-game' },
  { name: 'common-phone', parent: '🏎️-game' },
  { name: 'automotoverse', parent: '🏎️-game' },
  { name: 'blockamotoverse', parent: '🏎️-game' },
  
  { name: '🔧-build', type: 'category' },
  { name: 'dev-updates', parent: '🔧-build' },
  { name: 'feedback', parent: '🔧-build' },
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', async () => {
  console.log('🍌 Bot online! Creating channels...\n');
  
  const guild = await client.guilds.fetch(GUILD_ID);
  const categoryMap = {};
  
  for (const ch of channels) {
    try {
      if (ch.type === 'category') {
        const category = await guild.channels.create({
          name: ch.name,
          type: ChannelType.GuildCategory
        });
        categoryMap[ch.name] = category.id;
        console.log(`📁 Category: ${ch.name}`);
      } else {
        await guild.channels.create({
          name: ch.name,
          type: ChannelType.GuildText,
          parent: categoryMap[ch.parent]
        });
        console.log(`  #${ch.name}`);
      }
    } catch (err) {
      console.log(`  ❌ Error: ${ch.name} - ${err.message}`);
    }
  }
  
  console.log('\n🍌 Done! Check your Discord server.');
  process.exit(0);
});

client.login(TOKEN);
