# 🍌 Greenbanaanas Project State

> Upload dit bestand aan het begin van elke nieuwe Claude thread.
> Laatste update: 27 januari 2025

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

**Core Concept:**
- Burner Phone = Anonymous, shadow, capitalism, darkness
- Common Phone = Transparent, commons, collective, light
- Zelfde $ECH tokens voor beide
- Automotoverse = 1950s USA, pimped oldtimers
- Character classes: Superman, Superwoman, Superkid, Supersenior

---

## 🔗 Deployed Contracts (Sepolia)
```solidity
ECHONFT:       0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5  // ERC721 Living entities
ECHToken:      0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725  // ERC20 Economy
LandRegistry:  0x4A969270b35c8660809114D668ba9501d5Ab9351  // Land ownership
BurnerPhone:   0xefEEf503BcB182edE5c29835E630a1bb9F75C3b7  // Shadow identity
```

---

## 🌐 PM2 Services (15 actief)

| ID | Service | Functie |
|----|---------|---------|
| 12 | api | REST API (port 3333) |
| 2 | greenbanaanas-server | Main game server |
| 59 | nft-sync | Blockchain → DB sync |
| 49 | blockchain-events | Event listener |
| 61 | mint | Mint portal |
| 60 | console | World observer |
| 58 | command | Entity control |
| 54 | dashboard | Economy monitor |
| 33 | automotoverse-portal | Social layer |
| 37 | burnerphone | Identity layer |
| 41 | worldengine | Unified view |
| 42 | homepage | Landing page |
| 27 | quest-terminal | Quest interface |
| 40 | playground | Testing |
| 47 | void-hub | Central hub |

**Beheer:**
```bash
pm2 list                    # Status
pm2 restart <name>          # Herstart
pm2 logs <name>             # Logs bekijken
pm2 logs <name> --lines 50  # Laatste 50 regels
```

---

## 🌐 Live Domains (Nginx)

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
| world.greenbanaanas.com | World (alias) |
| quest.greenbanaanas.com | Quest terminal |
| playground.greenbanaanas.com | Playground |
| api.greenbanaanas.com | API |
| blockamotoverse | Blockamotoverse |

---

## 🗄️ Database Schema (PostgreSQL)

**Connection:** `psql -U greenbanaanas -d greenbanaanas`

### Core Tables (25 total)
```
echoes                    - AI entities (NFTs in DB)
nfts                      - Blockchain NFT records
phones                    - Burner/Common phone instances
echo_actions              - Action history
```

### Automotoverse
```
automotoverse_drivers        - Driver profiles
automotoverse_car_loadouts   - Vehicle configurations
automotoverse_mods           - Car modifications
automotoverse_challenges     - Racing challenges
automotoverse_rivalries      - Driver rivalries
automotoverse_leaderboards   - Rankings
automotoverse_parcel_bonuses - Land bonuses
```

### Blockamotoverse
```
blockamotoverse_parcels      - Land parcels (Bitcoin blocks)
blockamotoverse_territories  - Territory groupings
```

### Quest System
```
quests                    - Quest definitions
quest_instances           - Active quests
quest_participants        - Who's in which quest
quest_scenarios           - Quest storylines
nft_quest_history         - Completed quests
```

### Other
```
scenarios                 - Game scenarios
scenario_deliveries       - Scenario outcomes
phone_scenario_mappings   - Phone-scenario links
ai_suggestions            - AI-generated content
item_definitions          - Game items
leaderboards              - General rankings
nft_evolution             - NFT progression
```

---

## 📁 Directory Structure
```
~/greenbanaanas/
├── api/                      # REST API (Express)
│   └── src/
│       ├── server.js         # API server (port 3333)
│       └── routes/
│           ├── nfts.js       # NFT endpoints
│           └── scenarios.js  # Scenario endpoints
│
├── server/                   # Game server
│   ├── server.js             # Main server + WebSocket
│   └── world_http.js         # World state HTTP
│
├── blockchain/               # Smart contracts
│   ├── contracts/            # Solidity files
│   ├── scripts/              # Deploy scripts
│   └── event-listener.js     # Blockchain events → DB
│
├── portals/                  # Frontend apps (Next.js)
│   ├── mint/
│   ├── console/
│   ├── command/
│   ├── dashboard/
│   ├── automotoverse/
│   ├── burnerphone/          # TODO: ook commonphone
│   ├── worldengine/
│   ├── homepage/
│   ├── quest-terminal/
│   └── playground/
│
├── client/                   # Shared client code
│   ├── main.js
│   └── ui.js
│
├── pages/                    # Legacy Next.js pages
│   ├── index.jsx
│   └── quest-terminal.jsx
│
└── docs/
    ├── README.md
    ├── PHILOSOPHY.md
    ├── THE_ARC.md
    ├── ACTIONS_POST_LAUNCH.md
    └── SEQUENCE_OF_LAUNCH_2027.md
```

---

## ⚙️ Tech Stack

### Frontend
```javascript
React 19.2.3
Next.js 16.1.4
TailwindCSS
Framer Motion 12.28.1
ethers.js 6.16.0
socket.io-client 4.8.3
xterm 5.3.0 (terminal UI)
```

### Backend
```javascript
Node.js 18+
Express
PostgreSQL (pg 8.17.2)
WebSocket
PM2
Nginx + Let's Encrypt
```

### Blockchain
```javascript
Hardhat 3.1.5
ethers.js 6.16.0
OpenZeppelin 5.4.0
Sepolia testnet (nu)
Cardano (Burner Phone productie)
Ethereum (Common Phone productie)
```

---

## 🔑 Environment Variables
```bash
# Server
HOST=0.0.0.0
PORT=3333

# Blockchain
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/***
MINTER_PRIVATE_KEY=***
ECHO_REGISTRY_ADDRESS=0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5
ECH_TOKEN_ADDRESS=0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725

# Database (implicit via pg defaults)
# PGUSER=greenbanaanas
# PGDATABASE=greenbanaanas
```

---

## 🔧 Code Patterns

### Next.js Page Component
```jsx
'use client';
import { useState, useEffect } from 'react';

export default function MyPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://api.greenbanaanas.com/endpoint')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-green-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-green-400 p-8">
      {/* content */}
    </div>
  );
}
```

### API Route (Express)
```javascript
const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const pool = new Pool();

router.get('/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
```

### WebSocket Client
```javascript
import { io } from 'socket.io-client';

const socket = io('wss://api.greenbanaanas.com');

socket.on('connect', () => console.log('Connected'));
socket.on('update', (data) => {
  // Handle real-time updates
});
```

### Blockchain Call
```javascript
import { ethers } from 'ethers';

const ECHONFT = '0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5';

async function getOwner(tokenId) {
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const contract = new ethers.Contract(ECHONFT, ['function ownerOf(uint256) view returns (address)'], provider);
  return await contract.ownerOf(tokenId);
}
```

---

## 🎨 Design System
```
Background:  bg-black / bg-gray-900
Primary:     text-green-400 / text-green-500
Accent:      text-yellow-400 (bananas!)
Error:       text-red-500
Border:      border-green-500/30

Font:        System default (monospace voor terminals)
```

---

## 📚 Key Documentation

| File | Content |
|------|---------|
| README.md | Overview + Two-Phase Launch |
| PHILOSOPHY.md | Turing→Nakamoto lineage |
| THE_ARC.md | Burner→Common narrative |
| ACTIONS_POST_LAUNCH.md | Gameplay after June 2027 |
| SEQUENCE_OF_LAUNCH_2027.md | Launch timeline |

---

## 🛠️ Common Commands
```bash
# SSH naar VPS
ssh greenbanaanas@46.244.250.52

# Portal rebuilden
cd ~/greenbanaanas/portals/<name>
npm run build
pm2 restart <name>

# Logs checken
pm2 logs <name> --lines 100

# Database query
psql -U greenbanaanas -d greenbanaanas -c "SELECT * FROM echoes LIMIT 5;"

# Nginx herladen
sudo nginx -t && sudo systemctl reload nginx

# Git workflow (WIARD DOET PUSH)
git add .
git commit -m "message"
git push origin main
```

---

## 🎯 Huidige Focus

[UPDATE DIT PER SESSIE]
```
Waar werk ik aan:
- 

Volgende stappen:
- 

Blokkades:
- 
```

---

## 💡 Tips voor Claude

1. **Portals = Next.js 16** met React 19 - gebruik `'use client'`
2. **API = Express op port 3333** - endpoints via api.greenbanaanas.com
3. **WebSocket in server/server.js** - voor real-time
4. **Database = pg Pool** - geen ORM, raw queries
5. **Styling = TailwindCSS** - donker thema met groen accent
6. **Contracts = Sepolia** - test met gratis ETH
7. **File transfer = cat << EOF** - geen scp

---

*"What begins in shadow seeks the commons."* 🍌
