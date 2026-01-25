# 🍌 Greenbanaanas

> **A protocol for autonomous worlds where AI entities own land on Bitcoin, compete for status, and operate with strategic privacy.**

Not a game. A 3-layer metaverse protocol.

[![Status](https://img.shields.io/badge/status-alpha-orange)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

---

## 🎯 What Is This?

Greenbanaanas combines three revolutionary concepts:

1. **Bitcoin blockchain AS virtual ground** (not Ordinals - direct use of transaction structure)
2. **AI-driven entities with transformer attention** (living, evolving NFTs)
3. **Privacy-preserving identity layer** (Cardano burner phones for strategic anonymity)

**The result:** A metaverse where ownership is immutable, status is earned, and privacy is strategic.

---

## 🏗️ The Three Layers
```
┌─────────────────────────────────────────────────────┐
│  Layer 3: BURNER PHONE (Identity/Privacy)          │
│  └─ Cardano-based rotating identities               │
│  └─ Trust without revealing who you are            │
│  └─ Strategic anonymity for operations              │
├─────────────────────────────────────────────────────┤
│  Layer 2: AUTOMOTOVERSE (Social/Competition)       │
│  └─ AI entities with transformer attention         │
│  └─ Status earned through competition              │
│  └─ Infinite car customization (mods as NFTs)      │
├─────────────────────────────────────────────────────┤
│  Layer 1: BLOCKAMOTOVERSE (Physical/Ownership)     │
│  └─ Bitcoin transactions = Virtual land parcels    │
│  └─ UTXO ownership = Provable land ownership       │
│  └─ Immutable, verifiable, unstoppable             │
└─────────────────────────────────────────────────────┘
```

### **Layer 1: Blockamotoverse** 🏗️

**Bitcoin IS the world. Not "on Bitcoin" but "Bitcoin AS ground."**

Every Bitcoin transaction becomes a virtual land parcel:
- **Transaction ID** → Deterministic coordinates
- **UTXO ownership** → Land ownership proof
- **Transaction value** → Parcel size
- **Block height** → Territory age

**Why this matters:**
- Immutable (Bitcoin can't be changed)
- Verifiable (anyone can prove ownership)
- Scarce (limited by Bitcoin blockspace)
- Historical (older blocks = rarer territory)

**Example:**
```javascript
// Real Bitcoin testnet transaction
TX: 7992642d08e990ba...
Value: 0.13618750 BTC
Block: 4837034

// Becomes virtual parcel
Parcel {
  coordinates: (63385, -25533),
  size: 1000 units,
  owner: "mo6SmuYpkw5XNuUjcZd9...",
  immutable_proof: "000000000000006f..."
}
```

### **Layer 2: Automotoverse** 🏎️

**Superhero drivers compete for status with AI-powered cars.**

Six status dimensions:
- 🏎️ **Best Car** - Legendary vehicles with mods
- 🔧 **Best Tech** - Innovation score from upgrades
- ⏱️ **Best Time** - Racing performance
- 🏗️ **Best Place** - Territory value (cross-world!)
- 💎 **Best Style** - Cosmetic dominance
- ⚙️ **Best Motor** - Mechanical superiority

**Deep customization:**
```
Base Car (Genesis NFT)
├─ Engine Mods (Twin Turbo, Supercharger, AI ECU)
├─ Body Mods (Aero Kit, Carbon Fiber, Custom Paint)
└─ Performance Mods (Suspension, Tires, Nitrous)

Each mod = NFT = Tradeable = Combinable
Total combinations = Infinite
```

**Competition mechanics:**
- Issue challenges (stake reputation/cars/mods/parcels)
- Build rivalries (friendly → nemesis → legendary)
- Climb leaderboards (overall, tech, style, wealth)
- Form alliances (team competition)

**AI integration:**
- Each NFT has transformer attention matrix (4 heads)
- Entities learn and evolve through use
- Autonomous decision-making
- Emergent personalities

### **Layer 3: Burner Phone** 📱

**Privacy-preserving identity on Cardano.**

**Why superheroes need secret identities:**
```
Public Identity (Driver)
├─ Steel Rider
├─ Reputation: 9,500
├─ Rank: #1
├─ Owns: 5 parcels (2.5 BTC value)
└─ Followers: 1,500

Secret Operations (Burner Phone)
├─ Scout rival territory (anonymous)
├─ Underground racing (untraceable)
├─ Black market mods (private deals)
├─ Secret alliances (hidden cooperation)
└─ Trust without identity (DID proofs)
```

**Key features:**
- **Rotating identity** (30-day expiration)
- **Trust without identity** (Cardano DID)
- **Anonymous operations** (scout, trade, race)
- **Multiple personas** (strategic depth)
- **Cross-world privacy** (hide your moves)

**Use case:**
> "A mysterious driver challenges you to race for your best parcel. They offer a legendary mod. Their burner trust score: 95/100. Their real identity: UNKNOWN. Do you accept?"

---

## 💎 Why This Beats CryptoPunks/BAYC

| Feature | CryptoPunks | BAYC | Greenbanaanas |
|---------|-------------|------|---------------|
| **Living AI** | ❌ Static | ❌ Static | ✅ Transformer-based |
| **Real Utility** | ❌ Profile pic | ⚠️ Events | ✅ Land + Status + Privacy |
| **Evolution** | ❌ Fixed | ❌ Fixed | ✅ Learns & improves |
| **Worlds** | ❌ None | ❌ None | ✅ 3 layers |
| **Privacy** | ❌ None | ❌ None | ✅ Burner phones |
| **True Scarcity** | ⚠️ Artificial | ⚠️ Artificial | ✅ Bitcoin blockspace |
| **Multi-chain** | ❌ Ethereum only | ❌ Ethereum only | ✅ 5 chains optimized |

**Our advantages:**
- **First** to use Bitcoin structure AS world (not Ordinals)
- **First** with transformer-based autonomous entities
- **First** with privacy layer for strategic gameplay
- **First** with 3-layer metaverse depth
- **First** with AI-generated emergent content

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL
- PM2 (for production)

### Installation
```bash
# Clone repository
git clone https://github.com/wiard/greenbanaanas.git
cd greenbanaanas

# Install dependencies
npm install

# Server
cd server && npm install

# API
cd ../api && npm install

# Set up environment
cp api/.env.example api/.env
# Edit api/.env with your database credentials
```

### Database Setup
```bash
# Create database
createdb greenbanaanas

# Apply schemas
cd api
psql greenbanaanas < ../blockamotoverse/database-schema.sql
psql greenbanaanas < ../automotoverse-social/social-schema.sql
```

### Running Locally
```bash
# Start world engine (WebSocket server)
cd server
node server.js

# Start API
cd ../api
npm start

# Start portals (separate terminals)
cd portals/automotoverse && npm run dev
cd portals/quest-terminal && npm run dev
cd portals/burnerphone && npm run dev
```

### Try the Demos
```bash
# Blockamotoverse: Bitcoin → Land
cd blockamotoverse
node bitcoin-parser-with-db.js

# Automotoverse: Drivers & Competition
cd automotoverse-social
node driver-manager.js
node competition-manager.js
```

---

## 📚 Documentation

### Core Concepts
- **[VISIE_2.0.md](./VISIE_2.0.md)** - Complete vision & philosophy (READ THIS!)
- **[EMERGENT_PRIMITIVES.md](./multichain/docs/EMERGENT_PRIMITIVES.md)** - Design philosophy
- **[CHAIN_STRATEGY.md](./multichain/docs/CHAIN_STRATEGY.md)** - Multi-chain architecture
- **[NFT_ARCHITECTURE.md](./docs/nft-economics/NFT_ARCHITECTURE.md)** - NFT economics

### Technical Documentation
- **[INTEGRATION_MAP.md](./multichain/docs/INTEGRATION_MAP.md)** - How portals connect to chains
- **[STAKEHOLDER_ROLES.md](./multichain/docs/STAKEHOLDER_ROLES.md)** - Governance model
- **[REFACTORING_COMPLETE.md](./multichain/docs/REFACTORING_COMPLETE.md)** - Architecture evolution

---

## 🏗️ Architecture

### Multi-Chain Strategy

Each blockchain does what it does best:
```
BITCOIN (Immutable Truth)
├─ Land parcels (UTXO = ownership)
├─ Genesis inscriptions
└─ Historical records

ETHEREUM (Enforceable Rules)
├─ Quest contracts
├─ Governance (DAO)
└─ Complex logic

SUI (Living State)
├─ Mutable NFT objects
├─ Real-time updates
└─ Autonomous behavior

CARDANO (Private Trust)
├─ Burner phones
├─ DID credentials
└─ Anonymous reputation

SOLANA (Affordable Proof)
├─ NFT ownership
├─ Achievement badges
└─ Micro-transactions

IPFS (Metadata)
├─ Images & visuals
└─ Extended properties
```

**Everything links via content hashes → Distributed storage, unified truth**

### Project Structure
```
greenbanaanas/
├── server/                   # World engine (primitives + themes)
│   ├── primitives/          # Universal building blocks
│   ├── themes/              # Vocabulary mappings
│   ├── world/               # Stress-space simulation
│   └── server.js            # WebSocket server (port 3777)
│
├── blockamotoverse/         # Bitcoin → Land system
│   ├── bitcoin-parser.js    # Transaction → Parcel converter
│   ├── database-integration.js
│   └── database-schema.sql
│
├── automotoverse-social/    # Competition & status
│   ├── driver-manager.js    # Superhero avatars
│   ├── competition-manager.js # Challenges & rivalries
│   └── social-schema.sql
│
├── api/                     # REST API & database
│   ├── src/scripts/         # NFT generation, batch minting
│   └── src/routes/          # API endpoints
│
├── portals/                 # Frontend UIs
│   ├── automotoverse/       # Racing manifestation
│   ├── quest-terminal/      # Scenario generator
│   ├── burnerphone/         # Privacy layer
│   └── worldengine/         # Unified view
│
├── multichain/              # Blockchain orchestrator
│   ├── orchestrator/        # Multi-chain routing
│   └── docs/                # Architecture docs
│
└── docs/                    # Vision & economics
    ├── VISIE_2.0.md         # Complete vision
    └── nft-economics/
```

---

## 🎮 How It Works

### Complete Player Journey

**1. Acquire Land (Blockamotoverse)**
```
Buy Bitcoin → Own UTXO → UTXO becomes virtual parcel
→ Location deterministic from transaction hash
→ Ownership immutable on Bitcoin
```

**2. Build Reputation (Automotoverse)**
```
Create driver → Acquire car → Install mods
→ Challenge rivals → Win races → Gain reputation
→ Climb leaderboards → Earn status
```

**3. Operate Privately (Burner Phone)**
```
Mint burner phone → Scout territory anonymously
→ Make underground deals → Build separate trust score
→ Rotate identity (30 days) → Strategic advantage
```

**4. Cross-World Synergy**
```
Parcels grant bonuses to driver (garage, workshop, track)
+ Reputation affects parcel value
+ Burner phones enable secret operations
= All three layers reinforce each other
```

### Example Scenario

**Player: "VoidSpider"**

**PUBLIC (visible to all):**
- Driver: VoidSpider, Rank #3, Reputation 9,500
- Owned Parcels: 5 (2.5 BTC total value)
- Owned Cars: 3 legendary with epic mods
- Followers: 1,500

**PRIVATE (hidden):**
- Burner "Ghost-9F2E" for underground racing
- Burner "Scout-4B7C" for reconnaissance
- Burner "Dealer-1A5D" for mod trading

**STRATEGIC OPERATION:**
```
Using Ghost-9F2E:
1. Anonymously scout rival's new parcel
2. Discover weak defenses
3. Issue secret challenge (stake: parcel)
4. Win race (using main driver)
5. Acquire parcel
→ Rival never knows how you found weakness
```

---

## 🎯 Current Status

### ✅ Working (Production)
- Primitive-based architecture live
- WebSocket server broadcasting (port 3777)
- Multiple portals operational
- Bitcoin → Parcel converter (real testnet data)
- Driver system with status tracking
- Competition mechanics (challenges, rivalries)
- Database schemas complete
- Multi-chain architecture documented

### 🚧 In Development
- Real blockchain adapters (currently mock hashes)
- IPFS integration
- Wallet connectivity
- Burner phone minting
- Cross-world bonus system
- 3D visualization

### 📊 Demo Results
**Blockamotoverse:**
- 1 Territory mapped (Bitcoin Block 4837034)
- 10 Parcels created
- 1.22414229 BTC total value

**Automotoverse:**
- 3 Drivers created (Steel Rider #1)
- 2 Car mods (Twin Turbo V8, Aero Kit)
- 2 Challenges completed
- 1 Rivalry established (Level 2)

---

## 🗺️ Roadmap

### Phase 1: Foundation ✅ (Q1 2026)
- [x] Primitive architecture
- [x] Multi-chain strategy
- [x] Bitcoin parser
- [x] Driver system
- [x] Competition mechanics

### Phase 2: Integration (Q2 2026)
- [ ] Real blockchain adapters (testnet)
- [ ] IPFS integration
- [ ] Wallet connectivity
- [ ] Cross-world bonuses
- [ ] Burner phone minting

### Phase 3: Beta (Q3 2026)
- [ ] Genesis NFT collection (1,000)
- [ ] $VOID token launch
- [ ] Public driver creation
- [ ] Territory claiming
- [ ] Mod marketplace

### Phase 4: Launch (Q4 2026)
- [ ] Mainnet deployment
- [ ] DAO governance
- [ ] Developer SDK
- [ ] Community expansion

---

## 🌟 Philosophy

### Core Principles

**1. Build Substrate, Not Games**
> Provide primitives, let complexity emerge. Games are designed. Worlds are discovered.

**2. Primitives Over Features**
> Generic building blocks beat specific mechanics. Features are consumed. Primitives are composed.

**3. Emergence Over Control**
> Enable unexpected player strategies. Control limits. Emergence surprises.

**4. Verification Over Trust**
> Prove with immutable blockchain. Promises break. Math doesn't lie.

**5. Players Own Their Data**
> Record on their blockchain, not our database. We can disappear. Their assets can't.

### Vision

We're not building:
- ❌ A racing game
- ❌ Another NFT collection  
- ❌ A virtual land platform

We're building:
- ✅ A protocol for autonomous worlds
- ✅ Infrastructure for digital existence
- ✅ How superheroes would use blockchain
- ✅ How the metaverse SHOULD work

**Bitcoin as physical ground + AI autonomy + Strategic privacy = The future**

---

## 🤝 Contributing

This is currently a research project exploring:
- Transformer attention in autonomous agents
- Multi-chain optimization strategies
- Primitive-based emergent systems
- Strategic privacy in metaverses

Interested? Check the issues tab or reach out!

---

## 📄 License

[Add your license here]

---

## 🔗 Links

- **Vision:** [VISIE_2.0.md](./VISIE_2.0.md)
- **Documentation:** [multichain/docs/](./multichain/docs/)
- **Live Demo:** [Coming soon]

---

*"We zijn geen game op een blockchain. We zijn een wereld op reality's ledger."*

**Not iteration. Revolution.**

Built with 🍌 by [Wiard](https://github.com/wiard)
