# Greenbanaanas Multi-Chain Orchestrator

**A World Engine that generates meaning, anchors truth, and distributes value across blockchains.**

## Architecture Overview

This implementation follows the five-step execution plan:

1. **Bitcoin (Ordinals)** - Canon & Cultural Bedrock
2. **Ethereum** - Rules & Scenario Registry  
3. **Sui** - Live World Objects (Real-time)
4. **Cardano** - Burner Phone Identities
5. **Solana** - NFTs & Collectibles

## Project Structure

```
/core              # Core hash system, content addressing, world ID
/chains            # Chain-specific modules (btc, eth, sui, ada, sol)
/orchestrator      # The unified orchestrator that routes to chains
/scenarios         # Scenario generation and management
/objects           # World object definitions
/identities        # Burner phone identity system
/storage           # IPFS/Arweave integration
/examples          # Working examples for each chain
```

## Key Principles

- **Hash-First, Chain-Second**: Content hashes are the source of truth
- **Clear Ownership Boundaries**: Human keys for ownership, server keys for relay only
- **Anchors over Bloat**: Store proofs, not gigabytes
- **Chain Orchestration**: Each chain does what it does best

## Quick Start

```bash
npm install
npm run build
npm test
```

## Development Roadmap

- [x] Core hash system
- [x] Chain interfaces
- [x] Orchestrator foundation
- [ ] Bitcoin Ordinals integration
- [ ] Ethereum scenario registry
- [ ] Sui world objects
- [ ] Cardano burner phones
- [ ] Solana collectibles
- [ ] Full integration tests

## 📚 Documentation

- **[CHAIN_STRATEGY.md](./docs/CHAIN_STRATEGY.md)** - Why each blockchain and implementation strategy
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Technical deep dive
- **[IMPLEMENTATION.md](./docs/IMPLEMENTATION.md)** - How to implement real chains
- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 5 minutes

## 📚 Documentation

Complete guides for understanding and implementing the multi-chain orchestrator:

- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 5 minutes
- **[CHAIN_STRATEGY.md](./docs/CHAIN_STRATEGY.md)** - Why each blockchain and cost analysis
- **[INTEGRATION_MAP.md](./docs/INTEGRATION_MAP.md)** - How to integrate with existing Greenbanaanas
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Technical deep dive into system design
- **[IMPLEMENTATION.md](./docs/IMPLEMENTATION.md)** - How to implement real blockchain connections

### Documentation Overview
```
docs/
├── CHAIN_STRATEGY.md      # Strategic: Why 5 chains, costs, philosophy
├── INTEGRATION_MAP.md     # Practical: Hook points in your existing code
├── ARCHITECTURE.md        # Technical: System design and data flow
└── IMPLEMENTATION.md      # Deployment: Real chain adapters
```

**Start here:** [CHAIN_STRATEGY.md](./docs/CHAIN_STRATEGY.md) for the big picture.

## 👥 Governance & Accountability

- **[STAKEHOLDER_ROLES.md](./docs/STAKEHOLDER_ROLES.md)** - Who creates, owns, and benefits from each hash


## 🌱 Philosophy & Design

- **[EMERGENT_PRIMITIVES.md](./docs/EMERGENT_PRIMITIVES.md)** - Building substrate for emergent worlds, not games

