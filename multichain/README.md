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
