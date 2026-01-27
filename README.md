# 🍌 Greenbanaanas

> **A hybrid blockchain gaming ecosystem where AI-powered NFTs live, compete, and evolve autonomously.**

Not just NFTs. Living digital entities with provable ownership.

[![Status](https://img.shields.io/badge/status-alpha--LIVE-green)]()
[![Network](https://img.shields.io/badge/network-Sepolia-blue)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

---

## 🎯 What Is This?

Greenbanaanas is a **production-ready hybrid blockchain game** that combines:

1. **On-chain NFT ownership** (ERC721 on Ethereum/Sepolia)
2. **Off-chain gameplay** (instant actions, no gas fees)
3. **AI-driven entities** (transformer attention profiles)
4. **Real-time synchronization** (blockchain ↔ database)

**The result:** NFTs that are truly alive, owned on-chain, but playable instantly.

---

## 🚀 Live Infrastructure

### Deployed Contracts (Sepolia Testnet)

| Contract | Address | Purpose |
|----------|---------|---------|
| **ECHONFT** | `0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5` | ERC721 Game Characters |
| **ECHToken** | `0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725` | $ECH Utility Token |
| **ECHORegistry** | `0x7b0E4E70cC9b3073319b6A97345ba1faa2f51C9E` | Achievement System |
| **LandRegistry** | `0x4A969270b35c8660809114D668ba9501d5Ab9351` | Virtual Land |
| **BurnerPhone** | `0xefEEf503BcB182edE5c29835E630a1bb9F75C3b7` | Privacy Layer |

### Live Portals

| Portal | URL | Description |
|--------|-----|-------------|
| 🎮 **Command Terminal** | [command.greenbanaanas.com](https://command.greenbanaanas.com) | Interactive game terminal |
| 📊 **Dashboard** | [dashboard.greenbanaanas.com](https://dashboard.greenbanaanas.com) | Blockchain economy monitor |
| 🏎️ **Automotoverse** | [automotoverse.greenbanaanas.com](https://automotoverse.greenbanaanas.com) | Racing portal |
| 🏗️ **Blockamotoverse** | [blockamotoverse.greenbanaanas.com](https://blockamotoverse.greenbanaanas.com) | Land management |
| 📱 **Burner Phone** | [burnerphone.greenbanaanas.com](https://burnerphone.greenbanaanas.com) | Privacy operations |
| 🌐 **World Engine** | [world.greenbanaanas.com](https://world.greenbanaanas.com) | Unified world view |
| 🔌 **WebSocket Events** | [events.greenbanaanas.com](wss://events.greenbanaanas.com) | Real-time updates |

---

## 🏗️ Architecture

### Hybrid Model: Best of Both Worlds
```
┌─────────────────────────────────────────────────────────────────────────┐
│                     GREENBANAANAS HYBRID ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   BLOCKCHAIN (Sepolia)              SYNC SERVICE           DATABASE     │
│   ━━━━━━━━━━━━━━━━━━━━              ━━━━━━━━━━━━          ━━━━━━━━━━   │
│   ┌──────────────────┐              ┌───────────┐         ┌──────────┐ │
│   │  ECHONFT.sol     │──Transfer───▶│  nft-sync │────────▶│  echoes  │ │
│   │  (ERC721)        │──Mint───────▶│   .js     │  Upsert │  table   │ │
│   └──────────────────┘              └───────────┘         └──────────┘ │
│          │                               │                      │      │
│          │ Ownership                     │ Real-time            │      │
│          │ Provenance                    │ Events               │      │
│          │ Immutable                     │                      │      │
│          ▼                               ▼                      ▼      │
│   ┌──────────────────┐              ┌───────────┐         ┌──────────┐ │
│   │  What's ON-CHAIN │              │  PM2      │         │  What's  │ │
│   │  • Token ID      │              │  Service  │         │ OFF-CHAIN│ │
│   │  • Owner address │              │  Always   │         │  • Energy│ │
│   │  • Name          │              │  Running  │         │  • Level │ │
│   │  • Birth block   │              │           │         │  • Zone  │ │
│   └──────────────────┘              └───────────┘         │  • XP    │ │
│                                                           └──────────┘ │
│                                                                         │
│   OWNERSHIP VALIDATION                                                  │
│   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│   ✅ View any ECHO    → Public (no wallet needed)                       │
│   🔐 Control your ECHO → Requires blockchain ownership proof!           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Why Hybrid?

| Aspect | Pure On-Chain | Pure Off-Chain | **Hybrid** ✅ |
|--------|---------------|----------------|---------------|
| Ownership | ✅ Provable | ❌ Trusted | ✅ Provable |
| Speed | ❌ 15s blocks | ✅ Instant | ✅ Instant |
| Cost | ❌ Gas fees | ✅ Free | ✅ Mostly free |
| Queries | ❌ Limited | ✅ Complex | ✅ Complex |
| Trading | ✅ OpenSea | ❌ None | ✅ OpenSea |

---

## 🎮 The Three Layers
```
┌─────────────────────────────────────────────────────┐
│  Layer 3: BURNER PHONE (Identity/Privacy)          │
│  └─ Rotating anonymous identities                   │
│  └─ Trust without revealing who you are            │
│  └─ Strategic operations                            │
├─────────────────────────────────────────────────────┤
│  Layer 2: AUTOMOTOVERSE (Social/Competition)       │
│  └─ AI entities with transformer attention         │
│  └─ Racing, challenges, rivalries                  │
│  └─ Status earned through competition              │
├─────────────────────────────────────────────────────┤
│  Layer 1: BLOCKAMOTOVERSE (Physical/Ownership)     │
│  └─ Virtual land parcels                           │
│  └─ NFT ownership = Land ownership                 │
│  └─ Immutable, verifiable, tradeable               │
└─────────────────────────────────────────────────────┘
```

---

## 🤖 ECHO NFTs: Living Digital Entities

### What Makes ECHOs Special?

ECHOs are not static JPEGs. They are **autonomous AI entities** with:
```javascript
ECHO {
  // On-chain (immutable, tradeable)
  tokenId: 1,
  owner: "0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1",
  name: "Echo Alpha",
  birthBlock: 7234567,
  
  // Off-chain (dynamic, instant)
  energy: 100,          // Regenerates over time
  reputation: 500,      // Earned through actions
  level: 5,             // Progress indicator
  experience: 2500,     // XP towards next level
  currentZone: "automotoverse",
  currentActivity: "racing",
  
  // AI Personality (transformer-inspired)
  attentionProfile: {
    racing: 0.40,       // Prefers speed
    exploration: 0.30,  // Curious
    trading: 0.20,      // Economic
    social: 0.10        // Community
  }
}
```

### Transformer Attention Profiles

Each ECHO has an AI personality based on **transformer attention weights**:
```
         ┌─────────────────────────────────────┐
         │     ECHO ATTENTION PROFILE          │
         ├─────────────────────────────────────┤
         │  Racing      ████████████░░░░  40%  │
         │  Exploration ██████████░░░░░░  30%  │
         │  Trading     ██████░░░░░░░░░░  20%  │
         │  Social      ████░░░░░░░░░░░░  10%  │
         └─────────────────────────────────────┘
```

This profile determines:
- **Autonomous decisions** (what the ECHO does when idle)
- **Quest preferences** (which quests to join)
- **Social behavior** (how it interacts with others)

---

## 🔐 Ownership Validation

Only NFT owners can control their ECHOs:
```bash
# ❌ Without wallet → Rejected
curl -X POST /api/gameplay/echo/1/action
→ {"error": "No wallet connected"}

# ❌ Wrong wallet → Rejected  
curl -X POST /api/gameplay/echo/1/action \
  -H "X-Wallet-Address: 0x1234..."
→ {"error": "Not your ECHO"}

# ✅ Correct owner → Allowed
curl -X POST /api/gameplay/echo/1/action \
  -H "X-Wallet-Address: 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1"
→ {"success": true, "message": "Action completed"}
```

---

## 🎮 Command Terminal

Interactive terminal for game management:
```
╔═══════════════════════════════════════════════════════════╗
║  GREENBANAANAS COMMAND CENTER v1.0                        ║
║  Blockchain Gaming Economy - Gameplay System              ║
╚═══════════════════════════════════════════════════════════╝

> echoes

ID  | Name         | Energy | Rep  | Level | Zone         | Activity
─────────────────────────────────────────────────────────────────────
1   | Echo Alpha   | 100    | 500  | 5     | automotoverse| racing
2   | Echo Beta    | 80     | 300  | 3     | void_hub     | idle
3   | Echo Gamma   | 60     | 800  | 7     | blockamoto...| exploring
4   | Echo Delta   | 100    | 100  | 1     | void_hub     | idle

> action 1 rest
✓ Rested and recovered energy
  +20 energy

> stats
Game Statistics:
  Total ECHOs:     4
  Active ECHOs:    2
  Active Quests:   3
  Avg Energy:      85.0
  Avg Reputation:  425
```

**Available Commands:**
- `echoes` - List all ECHOs
- `echo <id>` - View ECHO details
- `action <id> <action>` - Perform action (move, rest, explore)
- `quests` - List available quests
- `stats` - Game statistics
- `actions` - Recent action log

---

## 📊 API Endpoints

### Public (No Auth Required)
```
GET  /api/gameplay/echoes         # List all ECHOs
GET  /api/gameplay/echo/:id       # View ECHO details
GET  /api/gameplay/quests         # List quests
GET  /api/gameplay/stats          # Game statistics
GET  /api/gameplay/actions/recent # Action log
```

### Protected (Ownership Required)
```
POST /api/gameplay/echo/:id/action    # Perform action
PUT  /api/gameplay/echo/:id/attention # Update AI profile
```

### Wallet-Specific
```
GET  /api/gameplay/my-echoes      # List your ECHOs
     Header: X-Wallet-Address
```

---

## 🛠️ Technical Stack

### Backend Services

| Service | Technology | Purpose |
|---------|------------|---------|
| API | Express.js | REST endpoints |
| GameEngine | Node.js | 10s tick loop, AI behavior |
| NFT Sync | Node.js | Blockchain event listener |
| WebSocket | ws | Real-time updates |
| Database | PostgreSQL | Game state storage |

### Frontend Portals

| Portal | Technology | Purpose |
|--------|------------|---------|
| Command Terminal | Next.js + xterm.js | Interactive CLI |
| Dashboard | Next.js + React | Economy monitoring |
| World Portals | Next.js | Game interfaces |

### Blockchain

| Component | Technology | Purpose |
|-----------|------------|---------|
| NFT Contract | Solidity (ERC721) | Character ownership |
| Token Contract | Solidity (ERC20) | $ECH economy |
| Network | Sepolia Testnet | Development & testing |
| Provider | Alchemy | RPC access |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- PM2 (production)

### Installation
```bash
# Clone
git clone https://github.com/wiard/greenbanaanas.git
cd greenbanaanas

# Install dependencies
npm install
cd api && npm install
cd ../blockchain && npm install

# Configure environment
cp api/.env.example api/.env
cp blockchain/.env.example blockchain/.env
# Edit with your credentials

# Setup database
psql -U postgres -c "CREATE DATABASE greenbanaanas;"
psql -U greenbanaanas -d greenbanaanas -f database/schema-gameplay.sql
```

### Run Services
```bash
# Start all with PM2
pm2 start api/src/server.js --name api
pm2 start blockchain/sync-nfts.js --name nft-sync
pm2 start portals/command npm --name command -- start

# Or run individually
cd api && npm start
cd blockchain && node sync-nfts.js
```

### Mint Your First ECHO
```bash
cd blockchain
node mint-test.js
# Creates new ECHO NFT on Sepolia
# Auto-syncs to database within seconds
```

---

## 📈 Current Status

### ✅ Production Ready

- [x] ECHONFT Contract deployed (Sepolia)
- [x] Real-time NFT sync service
- [x] Ownership validation middleware
- [x] GameEngine with AI behavior
- [x] Command terminal interface
- [x] Economy dashboard
- [x] WebSocket real-time updates
- [x] 6 live portals

### 🚧 In Development

- [ ] MetaMask wallet integration (frontend)
- [ ] Quest completion rewards
- [ ] IPFS metadata storage
- [ ] OpenSea collection page
- [ ] Mainnet deployment

### 📊 Current Metrics

- **NFTs Minted:** 4 (Alpha, Beta, Gamma, Delta)
- **Contracts Deployed:** 5
- **Active Services:** 12 (PM2 managed)
- **Portals Live:** 6

---

## 🗺️ Roadmap

### Phase 1: Foundation ✅ (Q1 2026)

- [x] Hybrid architecture design
- [x] Smart contract deployment
- [x] NFT sync service
- [x] Ownership validation
- [x] GameEngine implementation
- [x] Command terminal

### Phase 2: Integration (Q2 2026)

- [ ] MetaMask connect
- [ ] OpenSea integration
- [ ] Quest rewards (on-chain)
- [ ] Land claiming system
- [ ] Racing mechanics

### Phase 3: Economy (Q3 2026)

- [ ] $ECH token utility
- [ ] Marketplace
- [ ] Staking rewards
- [ ] DAO governance

### Phase 4: Mainnet (Q4 2026)

- [ ] Security audit
- [ ] Mainnet deployment
- [ ] Genesis collection
- [ ] Public launch

---

## 🌟 Philosophy

### Core Principles

**1. Ownership Must Be Real**
> If you can't trade it on OpenSea, you don't own it. On-chain or nothing.

**2. Gameplay Must Be Instant**
> Nobody waits 15 seconds to move. Hybrid architecture enables this.

**3. Entities Must Be Alive**
> Static JPEGs are boring. AI-driven behavior creates emergent gameplay.

**4. Privacy Is Strategic**
> Sometimes you need to operate anonymously. Burner phones enable this.

**5. Complexity Must Emerge**
> Don't design games. Build primitives. Let players discover the game.

---

## 📚 Documentation

- **[BLOCKCHAIN_INTEGRATION.md](./BLOCKCHAIN_INTEGRATION.md)** - Technical blockchain details
- **[VISIE_2.0.md](./VISIE_2.0.md)** - Complete vision & philosophy
- **[multichain/docs/](./multichain/docs/)** - Architecture documentation

---

## 🤝 Contributing

Interested in building the future of blockchain gaming?

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

Or just open an issue to discuss ideas!

---

## 📄 License

MIT License - Build freely, credit kindly.

---

## 🔗 Links

- **Command Terminal:** [command.greenbanaanas.com](https://command.greenbanaanas.com)
- **Dashboard:** [dashboard.greenbanaanas.com](https://dashboard.greenbanaanas.com)
- **Contract:** [Etherscan](https://sepolia.etherscan.io/address/0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5)

---

*"Not just NFTs. Living digital entities with provable ownership."*

**Built with 🍌 by [Wiard](https://github.com/wiard)**

---

*Last updated: January 27, 2026*
