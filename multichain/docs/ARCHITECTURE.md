# Architecture Documentation

## System Overview

Greenbanaanas Multi-Chain Orchestrator is infrastructure, not just a product. It orchestrates five blockchains, each doing what it does best.

```
┌─────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR                          │
│  (Single Application - Routes to Best Chain)            │
└────────┬────────┬────────┬────────┬────────┬───────────┘
         │        │        │        │        │
    ┌────▼──┐ ┌──▼───┐ ┌──▼──┐ ┌───▼──┐ ┌──▼────┐
    │ BTC   │ │ ETH  │ │ SUI │ │ ADA  │ │ SOL   │
    │Canon  │ │Rules │ │Live │ │IDs   │ │NFTs   │
    └───────┘ └──────┘ └─────┘ └──────┘ └───────┘
```

## Core Principles

### 1. Hash-First, Chain-Second

Every piece of content is represented by a **deterministic content hash**:
- SHA256 of canonical JSON
- Lowercase hex encoding
- Chains store hash pointers, not raw data

### 2. Clear Responsibility Separation

Each chain has a specific purpose:

| Chain | Purpose | Why |
|-------|---------|-----|
| **Bitcoin** | Canon & Genesis | Maximum immutability, cultural legitimacy |
| **Ethereum** | Rules & Scenarios | Smart contract enforcement, auditability |
| **Sui** | World Objects | Fast, mutable, object-centric |
| **Cardano** | Identities | EUTXO containers, privacy |
| **Solana** | Collectibles | Low cost, high throughput |

### 3. Anchors over Bloat

We don't store gigabytes on-chain. We store:
- Content hashes (32 bytes)
- Events and proofs
- Minimal metadata

Large content goes to:
- IPFS (content-addressed storage)
- Arweave (permanent storage)
- Traditional databases (indexed queries)

## Data Flow

### Content Creation Flow

```
1. Create content object
   ↓
2. Compute deterministic hash (canonical JSON + SHA256)
   ↓
3. Orchestrator routes based on content type
   ↓
4. Chain adapter anchors hash + minimal metadata
   ↓
5. Content stored in distributed storage (IPFS/Arweave)
   ↓
6. Indexed for unified world view
```

### Cross-Chain Linking

Content on different chains reference each other via hashes:

```typescript
// Scenario on Ethereum
{
  scenario_hash: "abc123...",
  canon_reference: "def456..." // Points to Bitcoin canon
}

// World Object on Sui
{
  object_id: "xyz789...",
  scenario_hash: "abc123...", // Points to Ethereum scenario
  canon_hash: "def456..."     // Points to Bitcoin canon
}
```

## Component Architecture

### Core Layer (`/core`)

**hash.ts** - Content hashing system
- Canonical JSON serialization
- SHA256 hashing
- Content type definitions
- Helper functions for each content type

**chains.ts** - Chain interface definitions
- Base `ChainAdapter` interface
- Chain-specific interfaces
- Transaction types
- Routing decisions

### Orchestrator Layer (`/orchestrator`)

**index.ts** - The brain
- Routes content to appropriate chains
- Coordinates cross-chain operations
- Manages distributed storage
- Maintains unified world index

Key methods:
- `anchor(contentHash)` - Generic anchoring
- `anchorCanon(manifest)` - Bitcoin-specific
- `registerScenario(scenario)` - Ethereum-specific
- `createWorldObject(obj)` - Sui-specific
- `mintBurnerPhone(phone)` - Cardano-specific
- `mintCollectible(nft)` - Solana-specific

### Chain Adapters (`/chains`)

Each chain has an adapter implementing the chain-specific interface:

**bitcoin.ts**
- Ordinals inscription
- Canon retrieval

**ethereum.ts**
- Scenario registry contract
- Outcome commitments

**sui.ts**
- Object creation/update/transfer
- Session management

**cardano.ts**
- Burner phone minting
- Rotation (burn + mint)

**solana.ts**
- NFT minting
- Collection creation

## Mock vs Real Implementations

The current implementation uses **mock adapters** for testing and development.

### Mock Adapters (Current)
- In-memory storage
- Instant transactions
- No actual blockchain connections
- Perfect for rapid development

### Real Adapters (Next Step)

To implement real chain adapters:

```typescript
// Example: Real Bitcoin Adapter
import * as bitcoin from 'bitcoinjs-lib';
import { Ordinals } from '@ordinalsbot/sdk';

export class RealBitcoinAdapter implements BitcoinAdapter {
  private ordinals: Ordinals;
  
  async connect() {
    this.ordinals = new Ordinals({
      network: 'mainnet',
      apiKey: process.env.BITCOIN_API_KEY
    });
  }
  
  async inscribe(contentHash: ContentHash) {
    const inscription = await this.ordinals.inscribe({
      data: JSON.stringify(contentHash.content),
      contentType: 'application/json'
    });
    
    return {
      inscription_id: inscription.id,
      tx_hash: inscription.txid
    };
  }
}
```

## Content Types

### 1. World Manifest (Bitcoin)

```typescript
{
  type: 'WorldManifest',
  world_id: 'greenbanaanas:blockamotoverse',
  version: '1.0.0',
  created_at: '2026-01-24T...',
  content: {
    world_name: string,
    description: string,
    rules: string[],
    origin_story: string,
    epoch: number
  }
}
```

### 2. Scenario (Ethereum)

```typescript
{
  type: 'Scenario',
  world_id: 'greenbanaanas:blockamotoverse',
  version: '1.0.0',
  created_at: '2026-01-24T...',
  content: {
    scenario_id: string,
    title: string,
    description: string,
    rules: object,
    participation_conditions: object,
    outcome_commitment: string
  }
}
```

### 3. World Object (Sui)

```typescript
{
  type: 'WorldObject',
  world_id: 'greenbanaanas:blockamotoverse',
  version: '1.0.0',
  created_at: '2026-01-24T...',
  content: {
    object_id: string,
    object_type: string,
    owner?: string,
    properties: object,
    state: object
  }
}
```

### 4. Burner Phone (Cardano)

```typescript
{
  type: 'Identity',
  world_id: 'greenbanaanas:blockamotoverse',
  version: '1.0.0',
  created_at: '2026-01-24T...',
  content: {
    phone_id: string,
    issued_at: string,
    expires_at: string,
    trust_score: number,
    origin_hash: string,
    link_proofs: string[]
  }
}
```

### 5. Collectible (Solana)

```typescript
{
  type: 'Collectible',
  world_id: 'greenbanaanas:blockamotoverse',
  version: '1.0.0',
  created_at: '2026-01-24T...',
  content: {
    collectible_id: string,
    name: string,
    description: string,
    image_url: string,
    attributes: object,
    canon_hash: string
  }
}
```

## Routing Logic

The orchestrator automatically routes content based on type:

| Content Type | Chain | Reason |
|--------------|-------|--------|
| WorldManifest | Bitcoin | Canon requires immutability |
| CanonSnapshot | Bitcoin | Historical archive |
| Scenario | Ethereum | Needs smart contract enforcement |
| Outcome | Ethereum | Links to scenario proofs |
| WorldObject | Sui | Fast, mutable state |
| Identity | Cardano | EUTXO container pattern |
| Collectible | Solana | Mass minting, low cost |

## Security Considerations

### Key Management
- Human keys for ownership
- Server keys for operational relay only
- Never give server keys ultimate custody

### Privacy
- Burner phones are rotatable
- Time-limited credentials
- Trust scores without full identity

### Integrity
- All content is hash-verified
- Chains provide tamper-proof anchors
- Canon prevents retroactive changes

## Extending the System

### Adding a New Content Type

1. Define interface in `core/hash.ts`
2. Add to `ContentType` enum
3. Create helper function
4. Update routing logic in orchestrator
5. Test with mock adapters

### Adding a New Chain

1. Create interface in `core/chains.ts`
2. Implement mock adapter
3. Add to `ChainRegistry`
4. Update orchestrator routing
5. Test with examples

### Adding Real Chain Connections

1. Install chain SDK
2. Implement real adapter
3. Add configuration
4. Handle errors and retries
5. Add confirmation logic

## Performance Considerations

### Batch Operations
For high-volume operations (e.g., minting 1000 NFTs):
```typescript
const promises = collectibles.map(c => 
  orchestrator.mintCollectible(c)
);
await Promise.all(promises);
```

### Caching
Cache frequently accessed content:
```typescript
const cache = new Map<string, ContentHash>();
// Check cache before retrieval
```

### Confirmations
Different chains need different confirmation counts:
```typescript
{
  bitcoin: 6,   // ~1 hour
  ethereum: 12, // ~3 minutes
  solana: 32,   // ~15 seconds
  cardano: 15,  // ~5 minutes
  sui: 1        // ~3 seconds
}
```

## Future Enhancements

### Planned Features
- [ ] Real chain adapters
- [ ] IPFS/Arweave integration
- [ ] GraphQL query layer
- [ ] WebSocket subscriptions
- [ ] Multi-sig governance
- [ ] Cross-chain bridges
- [ ] Analytics dashboard

### Experimental Ideas
- zk-SNARKs for privacy-preserving proofs
- Rollups for high-frequency gameplay
- Decentralized storage with Filecoin
- Cross-chain atomic swaps
