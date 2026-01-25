# 🍌 Greenbanaanas

> **Building substrate for emergent worlds, not games**

A protocol for autonomous agent worlds where AI and blockchain primitives compose into emergent structures. Racing is just the first theme.

---

## 🌟 What Is This?

Greenbanaanas is not a blockchain game. It's a **primitive-based substrate** where:
- Autonomous AI entities (transformer-based) navigate multi-dimensional stress-space
- Multi-chain architecture routes different content types to optimal blockchains
- Players own their living, evolving NFTs across multiple manifestations
- Worlds emerge from composable primitives rather than prescribed gameplay

### Current Manifestations

**🏎️ Automotoverse** - AI entities with transformer attention matrices  
**🏗️ Blockamotoverse** - Immutable land parcels and territory  
**📱 Burner Phones** - Privacy-preserving rotating identities  
**🎯 Quest Terminal** - AI-generated scenarios and challenges  

Each manifestation is powered by the same universal primitives but themed differently.

---

## 🏗️ Architecture

### 3-Layer Design
```
Layer 1: PRIMITIVES (universal)
├── Agents (autonomous entities with attributes)
├── Attention (transformer-based awareness)
├── Environment (contextual tokens)
├── Stress (6-dimensional pressure space)
└── Blockchain (multi-chain orchestrator)

Layer 2: THEMES (vocabulary mapping)
├── Automotoverse (racing/vehicles)
├── Blockamotoverse (land/territory)
└── Burner Phones (privacy/identity)

Layer 3: UI (portals)
├── /portals/automotoverse
├── /portals/quest-terminal
├── /portals/burnerphone
└── /portals/worldengine
```

### Multi-Chain Strategy

We route different content types to optimal blockchains:

| Chain | Purpose | What Lives Here |
|-------|---------|-----------------|
| **Bitcoin** | Immutable truth | Canon, genesis inscriptions |
| **Ethereum** | Enforceable rules | Scenarios, quest contracts |
| **Sui** | Living state | Mutable objects, real-time entities |
| **Cardano** | Private trust | Anonymous identities, burner phones |
| **Solana** | Affordable proof | NFT ownership, achievements |

Everything links via content hashes → distributed world, unified truth.

---

## 💎 NFT Innovation

### Living AI Entities, Not Static Collectibles

Our NFTs are **autonomous agents** with:
- **Transformer attention matrices** (4-head neural networks)
- **Evolution systems** (attributes improve through usage)
- **Multi-chain existence**:
  - Sui: Living object (can evolve)
  - Solana: Ownership proof (can trade)
  - Bitcoin: Genesis reference (immutable)
  - IPFS: Metadata storage

### Neural Complexity Tiers

- **Simple Neural** (Common): 1-2 attention heads, predictable
- **Balanced Neural** (Rare): 2-3 heads, moderate variance
- **Complex Neural** (Epic): 3-4 heads, high variance
- **Chaotic Neural** (Legendary): All 4 heads active, emergent behavior

### Generation Hierarchy

- **Genesis** (Gen 0): Hand-crafted, limited to 1,000
- **Evolved** (Gen 1): Generated through gameplay
- **Merged** (Gen 2): Fusion of parent entities
- **Autonomous** (Gen 3): Self-generated (ultra-rare)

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

# Set up environment variables
cp api/.env.example api/.env
# Edit api/.env with your database credentials
```

### Running Locally
```bash
# Start world engine (WebSocket server)
cd server
node server.js

# Start API
cd ../api
npm start

# Start portals (in separate terminals)
cd portals/automotoverse && npm run dev
cd portals/quest-terminal && npm run dev
cd portals/burnerphone && npm run dev
```

### Production (PM2)
```bash
# Check running services
pm2 list

# View logs
pm2 logs greenbanaanas-server
pm2 logs automotoverse-portal
```

---

## 📚 Documentation

### Architecture & Philosophy
- [**EMERGENT_PRIMITIVES.md**](./multichain/docs/EMERGENT_PRIMITIVES.md) - Core design philosophy
- [**CHAIN_STRATEGY.md**](./multichain/docs/CHAIN_STRATEGY.md) - Multi-chain architecture
- [**INTEGRATION_MAP.md**](./multichain/docs/INTEGRATION_MAP.md) - How portals connect to chains
- [**STAKEHOLDER_ROLES.md**](./multichain/docs/STAKEHOLDER_ROLES.md) - Governance & attribution

### NFT Economics
- [**NFT_ARCHITECTURE.md**](./docs/nft-economics/NFT_ARCHITECTURE.md) - NFT design & economics

### Development
- [**REFACTORING_COMPLETE.md**](./multichain/docs/REFACTORING_COMPLETE.md) - Recent architecture evolution

---

## 🌱 Philosophy

### Core Principles

1. **Build substrate, not game** - Provide primitives, let complexity emerge
2. **Primitives over features** - Generic building blocks > specific mechanics
3. **Composability over integration** - Things should combine in unexpected ways
4. **Emergence over control** - Users discover what the world becomes
5. **Verification over trust** - Blockchain proves, servers don't dictate
6. **Multi-chain optimization** - Each chain does what it does best

### The Vision

We're not building "a racing game with NFTs." We're building:
- Protocols for autonomous agent worlds
- Primitives that enable emergence
- Infrastructure for user-generated themes
- A substrate that outlives its creators

**Racing is one manifestation. Medieval, space, or things we haven't imagined could be others.**

---

## 🛠️ Project Structure
```
greenbanaanas/
├── server/              # World engine (primitives + themes)
│   ├── primitives/      # Universal building blocks
│   ├── themes/          # Vocabulary mappings
│   ├── world/           # Stress-space simulation
│   └── server.js        # WebSocket server
├── api/                 # REST API & database
│   ├── src/
│   │   ├── scripts/     # NFT generation, batch minting
│   │   └── routes/      # API endpoints
│   └── db/              # PostgreSQL schemas
├── portals/             # Frontend UIs
│   ├── automotoverse/   # Racing manifestation
│   ├── quest-terminal/  # Scenario generator
│   ├── burnerphone/     # Privacy layer
│   └── worldengine/     # Unified view
├── multichain/          # Blockchain orchestrator
│   ├── orchestrator/    # Multi-chain routing
│   └── docs/            # Architecture docs
└── docs/                # Economics, guides
```

---

## 🎯 Current Status

### ✅ Production Ready
- Primitive-based architecture live
- WebSocket server broadcasting (port 3777)
- Multiple portals operational
- Genesis NFT collection minted (10 NFTs)
- Multi-chain architecture documented

### 🚧 In Development
- Actual blockchain adapters (currently mock hashes)
- IPFS integration
- Wallet connectivity
- Cross-manifestation interactions

### 📋 Roadmap
1. **Phase 1:** Deploy to testnets (Bitcoin, Sui, Solana, Cardano)
2. **Phase 2:** Add missing primitives (messaging, resources, governance)
3. **Phase 3:** Enable cross-manifestation emergence
4. **Phase 4:** Public genesis sale & $VOID token launch

---

## 🤝 Contributing

This is currently a personal research project exploring:
- Transformer attention in autonomous agents
- Multi-chain optimization strategies
- Primitive-based emergent systems
- AI + Blockchain synergies

Interested in contributing? Reach out or check the issues tab.

---

## 📄 License

[Add your license here]

---

## 🔗 Links

- **Live Demo:** [Coming soon]
- **Documentation:** [./multichain/docs/](./multichain/docs/)
- **Twitter:** [Add if applicable]
- **Discord:** [Add if applicable]

---

*"We zijn geen game op een blockchain. We zijn een wereld op reality's ledger."*

Built with 🍌 by [Wiard](https://github.com/wiard)
