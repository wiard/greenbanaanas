# Quick Start Guide

Get Greenbanaanas Multi-Chain Orchestrator running in 5 minutes.

## Installation

```bash
cd greenbanaanas-multichain
npm install
```

## Run the Demo

The demo shows all five chains working together:

```bash
npm run demo
```

You should see output like:

```
🌍 Greenbanaanas Multi-Chain Orchestrator Demo

═══════════════════════════════════════════════

🔗 Connected to Bitcoin (mock)
🔗 Connected to Ethereum (mock)
🔗 Connected to Sui (mock)
🔗 Connected to Cardano (mock)
🔗 Connected to Solana (mock)

✅ All chains connected

📜 STEP 1: Establish the Canon (Bitcoin)

📝 Inscribed to Bitcoin: i0
📌 Anchoring WorldManifest to btc
   Reason: Canon requires maximum immutability and cultural legitimacy
✅ Anchored: a4f3e2...
   Explorer: https://ordinals.com/tx/a4f3e2...
✅ Canon anchored to Bitcoin
   Hash: 3c5f8a...
   TX: a4f3e2...

[... continues with all 5 steps ...]

═══════════════════════════════════════════════

📊 ORCHESTRATION COMPLETE

Total anchors: 5

By chain:
  Bitcoin:  1 (Canon)
  Ethereum: 1 (Scenarios)
  Sui:      1 (World Objects)
  Cardano:  1 (Identities)
  Solana:   1 (Collectibles)

✅ One Application - Multiple Chains - Zero Complexity for Players
```

## Basic Usage

### 1. Import the Orchestrator

```typescript
import { 
  Orchestrator,
  MockBitcoinAdapter,
  MockEthereumAdapter,
  MockSuiAdapter,
  MockCardanoAdapter,
  MockSolanaAdapter
} from 'greenbanaanas-multichain';
```

### 2. Set Up Chains

```typescript
const chains = {
  bitcoin: new MockBitcoinAdapter(),
  ethereum: new MockEthereumAdapter(),
  sui: new MockSuiAdapter(),
  cardano: new MockCardanoAdapter(),
  solana: new MockSolanaAdapter(),
};
```

### 3. Create Orchestrator

```typescript
const orchestrator = new Orchestrator(chains, {
  autoRoute: true,
  confirmations: {
    bitcoin: 6,
    ethereum: 12,
    solana: 32,
    cardano: 15,
    sui: 1,
  },
  storage: {
    ipfs: 'https://ipfs.io',
    arweave: 'https://arweave.net',
  },
});

await orchestrator.initialize();
```

### 4. Anchor Content

The orchestrator automatically routes to the right chain:

```typescript
// Canon → Bitcoin
const canon = await orchestrator.anchorCanon({
  world_name: 'My World',
  description: 'A living metaverse',
  rules: ['Rule 1', 'Rule 2'],
  origin_story: 'Once upon a time...',
  epoch: 1,
});

// Scenario → Ethereum
const scenario = await orchestrator.registerScenario({
  scenario_id: 'quest_001',
  title: 'First Quest',
  description: 'Begin your adventure',
  rules: { min_players: 1 },
  participation_conditions: {},
  outcome_commitment: 'Win or learn',
});

// Object → Sui
const object = await orchestrator.createWorldObject({
  object_id: 'avatar_1',
  object_type: 'Avatar',
  properties: { name: 'Hero', level: 1 },
  state: { health: 100 },
});

// Identity → Cardano
const phone = await orchestrator.mintBurnerPhone({
  phone_id: 'phone_001',
  issued_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
  trust_score: 50,
  origin_hash: canon.content_hash,
  link_proofs: [],
});

// Collectible → Solana
const nft = await orchestrator.mintCollectible({
  collectible_id: 'badge_001',
  name: 'First Badge',
  description: 'Awarded to pioneers',
  image_url: 'ipfs://...',
  attributes: { rarity: 'Legendary' },
  canon_hash: canon.content_hash,
});
```

### 5. Retrieve Content

```typescript
// Get by hash
const retrieved = await orchestrator.retrieve(canon.content_hash);

// Get world view
const worldView = orchestrator.getWorldView();
console.log(`Total items: ${worldView.size}`);

// Get stats
const stats = orchestrator.getStats();
console.log(stats);
```

## Next Steps

### For Development
1. Read [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system design
2. Explore the mock adapters in `/chains`
3. Modify the demo in `/examples/demo.ts`
4. Build your own content types

### For Production
1. Read [IMPLEMENTATION.md](./docs/IMPLEMENTATION.md)
2. Implement real chain adapters
3. Set up IPFS/Arweave storage
4. Deploy smart contracts
5. Configure monitoring

## Project Structure

```
greenbanaanas-multichain/
├── core/                  # Core hash system and interfaces
│   ├── hash.ts           # Content hashing
│   └── chains.ts         # Chain interfaces
├── orchestrator/         # The brain
│   └── index.ts          # Routing and coordination
├── chains/               # Chain adapters
│   ├── bitcoin.ts        # Bitcoin/Ordinals
│   ├── ethereum.ts       # Ethereum contracts
│   ├── sui.ts            # Sui objects
│   ├── cardano.ts        # Cardano tokens
│   └── solana.ts         # Solana NFTs
├── examples/             # Demos
│   └── demo.ts           # Full 5-step demo
├── docs/                 # Documentation
│   ├── ARCHITECTURE.md   # System design
│   └── IMPLEMENTATION.md # Real chain guide
└── README.md             # This file
```

## Common Tasks

### Create a New Content Type

```typescript
import { createContent, hashContent, ContentType } from './core/hash';

// Define your type
interface CustomType {
  custom_id: string;
  data: any;
}

// Add to ContentType enum in hash.ts
// Then create helper:
export function createCustomType(custom: CustomType): ContentHash {
  const content = createContent(ContentType.CUSTOM, custom);
  return hashContent(content);
}
```

### Add Routing for New Type

```typescript
// In orchestrator/index.ts, add to route() method:
case ContentType.CUSTOM:
  return {
    chain_id: ChainId.ETHEREUM, // or whichever chain
    reason: 'Custom types use Ethereum',
    estimated_cost: 0.005,
    estimated_time: '~2 minutes',
  };
```

### Test with Real Chains

```bash
# Set environment variables
export BITCOIN_API_KEY=your_key
export ETHEREUM_RPC_URL=https://...
# ... etc

# Replace mock adapters with real ones
# See IMPLEMENTATION.md for details

# Run tests
npm test
```

## Support

- **Documentation**: See `/docs` folder
- **Examples**: See `/examples` folder
- **Issues**: Open a GitHub issue
- **Architecture Questions**: Read ARCHITECTURE.md

## Philosophy

> "We are not putting a game on the blockchain.  
> We are putting a world on reality's ledger."

Greenbanaanas doesn't live on one chain.  
It orchestrates five chains, each doing what it does best.

- **Bitcoin** = Cultural bedrock
- **Ethereum** = Rule of law
- **Sui** = Physics engine
- **Cardano** = Privacy layer
- **Solana** = Social layer

Together, they form a world that survives its creators.
