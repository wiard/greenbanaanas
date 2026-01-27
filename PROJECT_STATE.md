# 🍌 Greenbanaanas Project State

> Upload dit bestand aan het begin van elke nieuwe Claude thread.
> Laatste update: 27 januari 2026

---

## ⚠️ Kritieke Regels

1. **Claude doet NOOIT git push** - Wiard doet dat ALTIJD zelf
2. **Claude geeft commando's** - Wiard voert ze uit
3. **SCP werkt niet** - Gebruik `cat > file << 'EOF'` voor file transfers

---

## 🖥️ VPS Details
```
IP:           46.244.250.52
User:         greenbanaanas
Project path: ~/greenbanaanas/
SSH:          ssh greenbanaanas@46.244.250.52
Node:         >=18.0.0
```

---

## 🚀 Two-Phase Launch 2027
```
┌─────────────────────────────────────────────────────────────────┐
│  📱 JANUARI 2027          │    📞 JUNI 2027                    │
│  Burner Phone (Cardano)   │    Common Phone (Ethereum)         │
│           ↓               │              ↓                     │
│  🏗️ BLOCKAMOTOVERSE       │    🏎️ AUTOMOTOVERSE                │
│  Land Rush, Anonymous     │    Heroes, Cars, Governance        │
│  Capitalism, "I"          │    Commons, "We"                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧬 Ontology: Blobs & Arbs
```
BLOBS = Matter (what EXISTS)
├── ⬛ Bitcoin Blob (Square)   → Physical assets
├── 🔷 Ethereum Blob (Diamond) → Human capital
└── 🔺 Solana Blob (Triangle)  → Technical capacity

ARBS = Laws (how it WORKS)
├── 📊 Economic   → Scarcity, supply/demand, accumulation
├── 💭 Philosophical → Ownership, value, freedom
├── ⚖️ Moral      → Justice, trust, betrayal, redemption
└── 🔄 Lifecycle  → Birth, growth, death, rebirth
```

**Oracles** = Bridge between real world and Greenbanaanas (founder-built)

---

## 🔗 Deployed Contracts (Sepolia)
```
ECHONFT:       0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5
ECHToken:      0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725
LandRegistry:  0x4A969270b35c8660809114D668ba9501d5Ab9351
BurnerPhone:   0xefEEf503BcB182edE5c29835E630a1bb9F75C3b7
EchoRegistry:  0x7b0E4E70cC9b3073319b6A97345ba1faa2f51C9E
```

**Deployer Wallet:** `0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1`

---

## 🌐 PM2 Services (19 actief)

| ID | Service | Port | Functie |
|----|---------|------|---------|
| 12 | api | 3333 | REST API |
| 2 | greenbanaanas-server | - | Main game server |
| 59 | nft-sync | - | Blockchain → DB sync |
| 49 | blockchain-events | - | Event listener |
| 61 | mint | 3001 | Mint portal |
| 60 | console | 3002 | World observer |
| 58 | command | 3003 | Entity control |
| 54 | dashboard | 3004 | Economy monitor |
| 33 | automotoverse-portal | 3005 | Social layer |
| 37 | burnerphone | 3006 | Identity layer |
| 41 | worldengine | 3007 | Unified view |
| 42 | homepage | 3008 | Landing page |
| 27 | quest-terminal | 3009 | Quest interface |
| 40 | playground | 3010 | Testing |
| 47 | void-hub | 3011 | Central hub |
| 63 | **social-bot** | - | X + Discord posting (Di/Vr 10:00 UTC) |
| 64 | **oracles** | - | BTC/ETH/SOL prices (elk uur) |
| - | **oracle-dashboard** | 3099 | Oracle web UI |
| - | **blockrunner** | 3098 | Blockchain tracker |

---

## 🌐 Live Domains

| Domain | Functie |
|--------|---------|
| greenbanaanas.com | Homepage |
| mint.greenbanaanas.com | Mint portal |
| console.greenbanaanas.com | Console |
| command.greenbanaanas.com | Command terminal |
| dashboard.greenbanaanas.com | Dashboard |
| automotoverse.greenbanaanas.com | Automotoverse |
| burnerphone.greenbanaanas.com | Burner Phone |
| worldengine.greenbanaanas.com | World Engine |
| quest.greenbanaanas.com | Quest terminal |
| playground.greenbanaanas.com | Playground |
| api.greenbanaanas.com | API |
| blockamotoverse.greenbanaanas.com | Blockamotoverse |
| **oracle.greenbanaanas.com** | 🔮 Oracle Dashboard |
| **blockrunner.greenbanaanas.com** | ⛓️ Blockchain Tracker |

---

## 📱 Social Media

**Discord:** Greenbanaanas Lab (ID: 1465243710450303100)
- 17 kanalen (welcome, rules, announcements, philosophy, etc.)
- Bot: greenbanaanas

**X (Twitter):** @greenbanaanas
- Automated posting via social-bot
- Schedule: Dinsdag & Vrijdag 10:00 UTC
- 10 posts in library

---

## 🔮 Oracle System
```
ELKE UUR AUTOMATISCH:
1. Oracle haalt BTC/ETH/SOL prijzen (CoinGecko)
2. Update Blob anchor_values in database
3. Reality Engine berekent waarde veranderingen
4. Detecteert: BOOM / GROWTH / STABLE / DECLINE / CRASH
5. Triggert Arbs (natuurwetten)
6. Evolueert Blobs (state verandert)
7. Genereert consequenties (alerts, opportunities)
```

**Database tables:**
- `blobs` - 9 sample Blobs (3 BTC, 3 ETH, 3 SOL)
- `oracle_events` - Event log

---

## 🗄️ Database Schema (PostgreSQL)

**Connection:** `psql -U greenbanaanas -d greenbanaanas`
**Password:** `greenbanaanas2026`

### Core Tables (27 total)
```
echoes, nfts, phones, echo_actions
blobs, oracle_events (NEW)
automotoverse_*, blockamotoverse_*
quests, quest_*, scenarios, leaderboards
```

---

## 📁 Directory Structure
```
~/greenbanaanas/
├── api/                      # REST API
├── server/                   # Game server
├── blockchain/               # Smart contracts
├── portals/                  # Frontend apps (Next.js)
├── oracles/                  # 🔮 Oracle system (NEW)
│   ├── index.js              # Price feeds
│   └── engine.js             # Reality Engine
├── oracle-dashboard/         # 🔮 Web UI (NEW)
├── blockrunner/              # ⛓️ Chain tracker (NEW)
├── social-bot.js             # 📱 X + Discord bot (NEW)
├── discord-setup.js          # Discord channel creator
├── discord-welcome.js        # Welcome messages
└── docs/
    ├── ONTOLOGY.md           # 📜 Blobs, Arbs, Oracles (NEW)
    ├── README.md
    ├── PHILOSOPHY.md
    └── ...
```

---

## 🛠️ Common Commands
```bash
# SSH naar VPS
ssh greenbanaanas@46.244.250.52

# Services beheren
pm2 list
pm2 restart <name>
pm2 logs <name> --lines 50

# Oracle status
pm2 logs oracles --lines 30
pm2 logs social-bot --lines 30

# Database
psql -U greenbanaanas -d greenbanaanas
SELECT * FROM blobs;
SELECT * FROM oracle_events ORDER BY created_at DESC LIMIT 10;

# Git (WIARD DOET PUSH)
git add .
git commit -m "message"
git push origin main
```

---

## 🎯 Automatisch Draaiend
```
📅 Dinsdag 10:00 UTC  → Post naar X + Discord
📅 Vrijdag 10:00 UTC  → Post naar X + Discord
⏰ Elk uur            → Oracles halen prijzen
⏰ Elk uur            → Reality Engine evolueert Blobs
🔄 24/7               → Alle dashboards live
```

---

## 💡 Tips voor Claude

1. **Portals = Next.js 16** met React 19
2. **API = Express op port 3333**
3. **Database = pg Pool** met password `greenbanaanas2026`
4. **Oracles = CoinGecko API** voor prijzen
5. **Social bot = twitter-api-v2 + discord.js**

---

*"What begins in shadow seeks the commons."* 🍌
