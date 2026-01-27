const { Client, GatewayIntentBits } = require('discord.js');

const TOKEN = 'MTQ2NTY1OTU0Mjg4ODI1MTQxMg.GND9DH.RgFb0hB_-yQR4ohnV2fX_Ljiq9nbNVPE2NVsqg';
const GUILD_ID = '1465243710450303100';

const welcomeMessages = {
  'welcome': `# 🍌 Welcome to Greenbanaanas Lab

> *"What begins in shadow seeks the commons."*

You've entered a world that doesn't exist yet. But it will.

**Greenbanaanas** is a blockchain gaming metaverse launching in 2027. A world where:
- 📱 **Burner Phones** let you operate in shadow (January 2027)
- 📞 **Common Phones** give you voice in the commons (June 2027)
- 🏎️ **Pimped 1950s Oldtimers** race across Bitcoin-block territories
- 🦸 **Heroes** (Superman, Superwoman, Superkid, Supersenior) shape governance

**The experiment:** When given the choice between shadow and commons, what do people choose?

---

🔗 **Links**
- Website: https://greenbanaanas.com
- Mint (testnet): https://mint.greenbanaanas.com
- Console: https://console.greenbanaanas.com

Start by introducing yourself in #introduce-yourself!

🍌`,

  'rules': `# 📜 Rules

Simple rules for a complex world.

1. **Be respectful** — Shadow and commons can coexist
2. **No spam** — Quality over quantity
3. **No scams** — We're building trust here
4. **Stay on topic** — Use the right channels
5. **Have fun** — This is a game, after all

Breaking rules = timeout or ban. We keep this space safe.

*"The tension is the point."* 🍌`,

  'announcements': `# 📢 Announcements

Official updates from the Greenbanaanas team.

This channel is read-only. Important news will be posted here.

🔔 Turn on notifications to stay updated!

🍌`,

  'roadmap': `# 🗺️ Roadmap

**2026: Proof of Concept** *(NOW)*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Technology works
✅ Testnet deployed
✅ 8 portals live
⏳ Building toward launch

**JANUARY 2027: Phase 1 - Darkness**
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 Burner Phone mint (Cardano)
🏗️ Blockamotoverse opens
🏃 Bitcoin Land Rush begins
🌑 Anonymous accumulation

**JUNE 2027: Phase 2 - Light**
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 Common Phone mint (Ethereum)
🏎️ Automotoverse opens
🦸 Heroes emerge
☀️ Governance begins

**2027+: The Living World**
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌓 Shadow and light coexist
📈 Emergence observable
🎮 The experiment runs

🍌`,

  'philosophy': `# 🌓 Philosophy

> *"What begins in shadow seeks the commons. Or does it?"*

Greenbanaanas stages the oldest question in political philosophy:

**Can individual interest and common good coexist?**

───────────────────────────────

📱 **BURNER PHONE** = Shadow
- Anonymous identity
- Capitalism, self-interest
- "I come first"
- Freedom from governance

📞 **COMMON PHONE** = Light  
- Transparent identity
- The Commons, collective good
- "We rise together"
- Freedom through governance

───────────────────────────────

The naming is deliberate. "Common" evokes both:
- **The Commons** (shared resources, public good)
- **Communism** (the specter, collective ownership)

The discomfort is productive. The tension is the point.

Greenbanaanas doesn't resolve this debate. It **stages** it. In a bounded world. With real stakes. Observable from above.

The philosophers debate. The politicians promise. The economists model.

**Greenbanaanas runs the experiment.**

🍌`,

  'lore': `# 📖 Lore

**The world of Greenbanaanas**

───────────────────────────────

🏗️ **BLOCKAMOTOVERSE** (Layer 1: The Ground)

Bitcoin blocks become virtual land. Each block is a parcel. Genesis blocks (0-1000) are legendary. The Land Rush begins in January 2027.

All claims are anonymous. Via Burner Phone.

───────────────────────────────

🏎️ **AUTOMOTOVERSE** (Layer 2: The Society)

1950s America reborn. Chrome dreams and tail fins. Pimped oldtimers racing down Route 66. Drive-in theaters. Neon-lit diners.

Your vehicle is your identity. Your character is your role.

───────────────────────────────

🦸 **THE HEROES**

- **Superman** — The Leader (+50% governance)
- **Superwoman** — The Connector (+50% alliance size)
- **Superkid** — The Scout (+50% exploration)
- **Supersenior** — The Wise (+100% reputation)

───────────────────────────────

📱📞 **THE PHONES**

Two phones. Two worlds. One choice.

Or hold both. The world accommodates all.

*More lore will be revealed as we approach launch...*

🍌`,

  'general-chat': `# 💬 General Chat

The main hangout. Talk about anything Greenbanaanas-related.

- Share ideas
- Ask questions  
- Meet fellow future inhabitants
- Speculate about the metaverse

Keep it friendly. Shadow and commons can chat together.

🍌`,

  'introduce-yourself': `# 👋 Introduce Yourself

New here? Tell us about yourself!

**Template:**
\`\`\`
🍌 Name/Handle:
🌍 Where from:
🎮 What brought you here:
📱 or 📞: Shadow or Commons?
🚗 Dream 1950s car:
\`\`\`

Don't be shy. Every world needs inhabitants.

🍌`,

  'ask-the-bot': `# 🤖 Ask The Bot

Got questions about Greenbanaanas?

Ask here and our AI assistant will help you.

**Try asking:**
- "What is a Burner Phone?"
- "How does the Land Rush work?"
- "What's the difference between shadow and commons?"
- "When is the launch?"

*Bot coming soon...*

🍌`,

  'burner-phone': `# 📱 Burner Phone

> *"Your shadow self."*

The Burner Phone is your anonymous identity. Launching **January 2027** on Cardano.

**Properties:**
- Rotating alias (changes every 30 days)
- Anonymous trust score
- Enables land claims in the Blockamotoverse
- Cannot vote in governance

**What you can do:**
- Claim land anonymously
- Underground racing
- Secret alliances
- Strategic accumulation

**What you cannot do:**
- Vote
- Build public reputation
- Lead official alliances

The shadow is not evil. It's necessary. Capitalism before commons.

🍌`,

  'common-phone': `# 📞 Common Phone

> *"Your voice in the commons."*

The Common Phone is your transparent identity. Launching **June 2027** on Ethereum.

**Properties:**
- Permanent public name
- Visible reputation (compounds over time)
- Governance voting power
- Character class (Superman/Superwoman/Superkid/Supersenior)

**What you can do:**
- Vote on proposals
- Lead public alliances
- Build reputation
- Participate in official racing leagues
- Steward the commons

**What you cannot do:**
- Hide
- Operate anonymously

The commons is not naive. It's powerful. Light after darkness.

🍌`,

  'automotoverse': `# 🏎️ Automotoverse

> *"Where heroes ride and dreams have fins."*

The social layer of Greenbanaanas. 1950s America reborn.

**THE AESTHETIC:**
- Chrome everything
- Tail fins that touch the sky
- Neon-lit diners
- Drive-in theaters
- Route 66 stretching to infinity

**THE VEHICLES:**
- '57 Chevrolet Bel Air
- '59 Cadillac Eldorado
- '55 Ford Thunderbird
- '56 Lincoln Continental
- '58 Plymouth Fury
- ...and more

**THE ACTIVITIES:**
- Official racing leagues
- Oldtimer shows
- Hero rankings
- Mentorship programs
- Drive-in events
- Route 66 Rallies

*The Automotoverse opens June 2027 with the Common Phone launch.*

🍌`,

  'blockamotoverse': `# 🏗️ Blockamotoverse

> *"Where Bitcoin becomes ground."*

The physical layer of Greenbanaanas. Virtual land derived from Bitcoin blocks.

**HOW IT WORKS:**
- Every Bitcoin block = one land parcel
- Block number determines location
- Block data determines terrain properties
- Transaction history affects land value

**LAND TIERS:**
- 🏆 **Genesis** (blocks 0-1000) — Legendary
- ⭐ **Early** (blocks 1001-10000) — Rare
- 📜 **Historic** (blocks 10001-100000) — Uncommon
- 🏠 **Standard** (blocks 100001+) — Common

**THE LAND RUSH:**
Starting January 2027, Burner Phone holders can claim land anonymously. First come, first served.

Genesis blocks will be the most valuable. But they'll also be the most contested.

*Choose your strategy wisely.*

🍌`,

  'dev-updates': `# 🔧 Dev Updates

Technical updates from the development team.

- New features
- Bug fixes
- Infrastructure changes
- Contract deployments

This channel is for announcements. Discuss in #feedback.

🍌`,

  'feedback': `# 💡 Feedback

Share your ideas, suggestions, and bug reports.

**For bugs:**
\`\`\`
🐛 Bug: [description]
📍 Where: [which portal/feature]
🔄 Steps to reproduce:
📸 Screenshot: [if applicable]
\`\`\`

**For suggestions:**
\`\`\`
💡 Idea: [description]
🎯 Why: [what problem does it solve]
\`\`\`

We read everything. Good ideas shape the world.

🍌`
};

const client = new Client({ 
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] 
});

client.once('ready', async () => {
  console.log('🍌 Bot online! Posting welcome messages...\n');
  
  const guild = await client.guilds.fetch(GUILD_ID);
  const channels = await guild.channels.fetch();
  
  for (const [channelName, message] of Object.entries(welcomeMessages)) {
    const channel = channels.find(ch => ch.name === channelName);
    if (channel) {
      try {
        await channel.send(message);
        console.log(`✅ #${channelName}`);
      } catch (err) {
        console.log(`❌ #${channelName}: ${err.message}`);
      }
    } else {
      console.log(`⚠️ #${channelName} not found`);
    }
  }
  
  console.log('\n🍌 Done! Check your Discord server.');
  process.exit(0);
});

client.login(TOKEN);
