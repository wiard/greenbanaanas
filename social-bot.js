const { TwitterApi } = require('twitter-api-v2');
const { Client, GatewayIntentBits } = require('discord.js');
const cron = require('node-cron');

// === CREDENTIALS ===
const twitterClient = new TwitterApi({
  appKey: '4ErQzzdI3xAiDvqzLF01sECyn',
  appSecret: 'XekwQ8R7haWTZTTHu0CJiPwT7VcoYpHTAHR3RTZbb7XSmKCVFc',
  accessToken: '2013280593648209920-SSRpZg8vEBwm5TLjIaPzIaxUhFZ6pO',
  accessSecret: 'UxjNcyTKfUwfR08tWPgtjTFYxPCIzBjDbVHDoKhfsGCCV',
});

const DISCORD_TOKEN = 'MTQ2NTY1OTU0Mjg4ODI1MTQxMg.GND9DH.RgFb0hB_-yQR4ohnV2fX_Ljiq9nbNVPE2NVsqg';
const DISCORD_CHANNEL_ID = '1465661779437813854';

// === POSTS LIBRARY ===
const posts = [
  "🍌 What begins in shadow seeks the commons.\n\nGreenbanaanas launches 2027.\n\n#blockchain #gaming #metaverse",
  "The philosophers debate.\nThe politicians promise.\nThe economists model.\n\nGreenbanaanas runs the experiment.\n\n🍌",
  "Shadow is not evil.\nCommons is not naive.\n\nBoth are necessary.\nThe tension is the point.\n\n🍌",
  "📱 Burner Phone = anonymous identity\n📞 Common Phone = voice in the commons\n\nTwo phones. One world. Your choice.\n\n2027 🍌",
  "When you give people the choice between shadow and commons, what do they choose?\n\nGreenbanaanas answers this question.\n\n🍌",
  "🏎️ The Automotoverse:\n\n• 1950s America reborn\n• Chrome dreams and tail fins\n• Pimped oldtimers on Route 66\n\nComing 2027 🍌",
  "🏗️ Every Bitcoin block becomes land.\n\nGenesis blocks (0-1000) = Legendary\n\nThe Land Rush begins 2027. 🍌",
  "You can hold both phones.\n\nSuperman by day.\nShadow by night.\n\nThe world accommodates all. 🍌",
  "What's a green banana?\n\nUnripe. Full of potential.\nNot ready yet. But becoming.\n\nThat's the world we're building. 🍌",
  "gm to everyone building worlds 🍌\n\n#gm #buildinpublic",
];

let postedIndices = [];

function getRandomPost() {
  if (postedIndices.length >= posts.length) {
    postedIndices = [];
  }
  let index;
  do {
    index = Math.floor(Math.random() * posts.length);
  } while (postedIndices.includes(index));
  postedIndices.push(index);
  return posts[index];
}

async function postToX(text) {
  try {
    const tweet = await twitterClient.v2.tweet(text);
    console.log('✅ X Posted:', tweet.data.id);
    return true;
  } catch (err) {
    console.error('❌ X Error:', err.message);
    return false;
  }
}

async function postToDiscord(text, client) {
  try {
    const channel = await client.channels.fetch(DISCORD_CHANNEL_ID);
    await channel.send('📢 **New Announcement**\n\n' + text);
    console.log('✅ Discord Posted');
    return true;
  } catch (err) {
    console.error('❌ Discord Error:', err.message);
    return false;
  }
}

const discordClient = new Client({ intents: [GatewayIntentBits.Guilds] });

discordClient.once('ready', async () => {
  console.log('🍌 Social Bot Online!');
  console.log('⏰ Schedule: Tuesday & Friday at 10:00 UTC');
  console.log('📚 Posts:', posts.length);
  console.log('');

  // TEST POST NOW
  console.log('🧪 Sending test post...\n');
  const post = getRandomPost();
  console.log('📝', post.substring(0, 50) + '...\n');
  await postToX(post);
  await postToDiscord(post, discordClient);
  console.log('\n✅ Test complete! Bot now running on schedule.\n');

  // Tuesday at 10:00 UTC
  cron.schedule('0 10 * * 2', async () => {
    console.log('\n⏰', new Date().toISOString(), '- Tuesday post!\n');
    const post = getRandomPost();
    await postToX(post);
    await postToDiscord(post, discordClient);
  });

  // Friday at 10:00 UTC
  cron.schedule('0 10 * * 5', async () => {
    console.log('\n⏰', new Date().toISOString(), '- Friday post!\n');
    const post = getRandomPost();
    await postToX(post);
    await postToDiscord(post, discordClient);
  });
});

discordClient.login(DISCORD_TOKEN);
console.log('🚀 Starting Greenbanaanas Social Bot...');
