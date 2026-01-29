/**
 * Discord Bot Service - Syncs Discord messages to Gazette
 *
 * Environment variables (from ~/.bashrc):
 * - DISCORD_BOT_TOKEN
 * - DISCORD_GUILD_ID
 * - DISCORD_CHANNEL_ID
 */

const { Client, GatewayIntentBits, Events } = require('discord.js');
const { Pool } = require('pg');

// Database connection
const pool = new Pool({
  host: 'localhost',
  database: 'greenbanaanas',
  user: 'greenbanaanas',
  password: process.env.DB_PASSWORD || '',
  port: 5432
});

// Discord client
// Note: MessageContent intent requires enabling in Discord Developer Portal
// Settings > Bot > Privileged Gateway Intents > Message Content Intent
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
    // GatewayIntentBits.MessageContent  // Enable after setting in Discord Portal
  ]
});

// Channels to monitor (can add more)
const MONITORED_CHANNELS = [
  process.env.DISCORD_CHANNEL_ID,
  '1465243711066870014'  // announcements fallback
].filter(Boolean);

/**
 * Save message to database
 */
async function saveMessage(message) {
  try {
    // Skip bot messages and empty content
    if (message.author.bot) return;
    if (!message.content && message.attachments.size === 0) return;

    // Extract attachments
    const attachments = message.attachments.map(a => ({
      url: a.url,
      name: a.name,
      type: a.contentType
    }));

    await pool.query(`
      INSERT INTO social_posts (platform, external_id, content, author, author_avatar, channel, attachments, posted_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (external_id) DO UPDATE SET
        content = EXCLUDED.content,
        attachments = EXCLUDED.attachments
    `, [
      'discord',
      message.id,
      message.content,
      message.author.username,
      message.author.displayAvatarURL({ size: 64 }),
      message.channel.name,
      JSON.stringify(attachments),
      message.createdAt
    ]);

    console.log(`[Discord] Saved message from ${message.author.username} in #${message.channel.name}`);
  } catch (err) {
    console.error('[Discord] Error saving message:', err.message);
  }
}

/**
 * Fetch historical messages from a channel
 */
async function fetchHistory(channel, limit = 50) {
  try {
    console.log(`[Discord] Fetching last ${limit} messages from #${channel.name}...`);
    const messages = await channel.messages.fetch({ limit });

    for (const [, message] of messages) {
      await saveMessage(message);
    }

    console.log(`[Discord] Synced ${messages.size} messages from #${channel.name}`);
  } catch (err) {
    console.error('[Discord] Error fetching history:', err.message);
  }
}

// Bot ready
client.once(Events.ClientReady, async (c) => {
  console.log(`[Discord] Bot ready as ${c.user.tag}`);
  console.log(`[Discord] Monitoring channels: ${MONITORED_CHANNELS.join(', ')}`);

  // Fetch history from monitored channels
  for (const channelId of MONITORED_CHANNELS) {
    try {
      const channel = await client.channels.fetch(channelId);
      if (channel) {
        await fetchHistory(channel, 50);
      }
    } catch (err) {
      console.error(`[Discord] Could not fetch channel ${channelId}:`, err.message);
    }
  }
});

// New message
client.on(Events.MessageCreate, async (message) => {
  if (MONITORED_CHANNELS.includes(message.channel.id)) {
    await saveMessage(message);
  }
});

// Message update
client.on(Events.MessageUpdate, async (oldMessage, newMessage) => {
  if (MONITORED_CHANNELS.includes(newMessage.channel.id)) {
    await saveMessage(newMessage);
  }
});

// Message delete
client.on(Events.MessageDelete, async (message) => {
  if (MONITORED_CHANNELS.includes(message.channel.id)) {
    try {
      await pool.query(
        'UPDATE social_posts SET is_visible = false WHERE external_id = $1',
        [message.id]
      );
      console.log(`[Discord] Marked message ${message.id} as deleted`);
    } catch (err) {
      console.error('[Discord] Error marking deleted:', err.message);
    }
  }
});

// Error handling
client.on(Events.Error, (err) => {
  console.error('[Discord] Client error:', err.message);
});

// Login
const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  console.error('[Discord] DISCORD_BOT_TOKEN not set!');
  process.exit(1);
}

client.login(token)
  .then(() => console.log('[Discord] Login successful'))
  .catch(err => {
    console.error('[Discord] Login failed:', err.message);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('[Discord] Shutting down...');
  client.destroy();
  pool.end();
  process.exit(0);
});
