# Blockamotoverse Portal - Deployment Guide

## Overview

The Blockamotoverse portal transforms blockchain data into explorable territory. Each block becomes a district, each transaction a parcel, and your NFT entities become autonomous AI inhabitants that claim, explore, and evolve within this space.

## Features Implemented

### 🌍 Core Blockchain Visualization
- **3D District Grid**: Real-time visualization of blockchain blocks as spatial districts
- **Live Block Feed**: Streaming blockchain data showing new districts as they're created
- **Network Stress Monitor**: Real-time gas usage and network congestion visualization
- **Portal Navigation**: Six main portals (Genesis, Mempool, Timechain, DeFi, Consensus, VOID)

### 🤖 AI Entity System (NFT-Maker Integration)
- **Create AI Entities**: Mint NFT entities with specialized roles
  - **Traders**: DeFi-focused entities that optimize for yield
  - **Explorers**: Frontier district specialists
  - **Builders**: Contract deployment experts
  - **Historians**: Archive curators and data analysts
- **Attention Matrix**: Each entity has unique blockchain data interpretation capabilities
- **Level & Resource System**: Entities grow stronger through interaction
- **Home Districts**: Entities claim territory based on deployment location

### 📱 Burner Phone VOID Strategy
- **Seed-Based Generation**: Enter any phone number or seed to generate unique scenarios
- **10 Scenario Types**: From "The DAO Hack Relived" to "MEV Dark Forest"
- **Environmental Effects**: Each VOID scenario applies stress, volatility, and anomalies
- **District Ranges**: Scenarios affect specific blockchain height ranges
- **Timed Events**: Scenarios remain active for variable durations
- **Rewards System**: Resource and experience rewards for completing scenarios

### 💎 Gameplay Mechanics
- **Wallet Connection**: MetaMask integration for identity and ownership
- **Parcel Claiming**: Your transaction history becomes owned territory
- **Resource Management**: Extract resources from blockchain activity
- **District Governance**: Claim lordship over entire blocks
- **Social Graphs**: AI entities form alliances based on wallet relationships

## Deployment to Greenbanaanas Platform

### Option 1: Direct HTML Deployment (Recommended for Testing)

1. Upload `Blockamotoverse_Standalone.html` to your server
2. Configure the subdomain: `blockamotoverse.greenbanaanas.com`
3. Point DNS to the file location
4. No build process required - ready to use!

### Option 2: Integration with Existing Portal System

If you have an existing Greenbanaanas portal framework:

```javascript
// Import the component
import Blockamotoverse from './Blockamotoverse.jsx';

// Add to your portal router
<Route path="/blockamotoverse" component={Blockamotoverse} />

// Or mount directly
ReactDOM.render(<Blockamotoverse />, document.getElementById('root'));
```

### Option 3: WebSocket Backend Integration

For production deployment with real blockchain data:

```javascript
// Replace the simulated WebSocket in the component with:
const ws = new WebSocket('wss://your-server.com/blockchain-feed');

ws.onmessage = (event) => {
  const blockData = JSON.parse(event.data);
  setBlockData(prev => [blockData, ...prev].slice(0, 50));
};
```

Backend should stream:
```javascript
{
  height: 18000000,
  hash: "0x...",
  timestamp: 1706140800000,
  transactions: 150,
  gasUsed: 12000000,
  difficulty: 1000000000000
}
```

## Configuration

### Blockchain Provider

Replace the simulated data with real provider:

```javascript
// Add to component
import { ethers } from 'ethers';

const provider = new ethers.providers.JsonRpcProvider('YOUR_RPC_URL');
// Or use Infura, Alchemy, etc.

// Listen to new blocks
provider.on('block', async (blockNumber) => {
  const block = await provider.getBlock(blockNumber);
  const blockData = {
    height: block.number,
    hash: block.hash,
    timestamp: block.timestamp * 1000,
    transactions: block.transactions.length,
    gasUsed: block.gasUsed.toNumber()
  };
  setBlockData(prev => [blockData, ...prev].slice(0, 50));
});
```

### NFT Smart Contract Integration

To mint actual NFTs when creating AI entities:

```javascript
const mintAiEntity = async (entityData) => {
  // Connect to your NFT contract
  const contract = new ethers.Contract(
    'YOUR_CONTRACT_ADDRESS',
    contractABI,
    signer
  );
  
  const metadata = {
    name: entityData.name,
    specialization: entityData.type,
    attentionMatrix: entityData.attentionMatrix,
    homeDistrict: currentDistrict?.height || 0
  };
  
  // Upload metadata to IPFS
  const metadataURI = await uploadToIPFS(metadata);
  
  // Mint NFT
  const tx = await contract.mint(wallet, metadataURI);
  await tx.wait();
};
```

### District Inscription System

For `.blockamoto` inscription claims (following Bitmap model):

```javascript
const claimDistrict = async (blockHeight) => {
  const inscriptionData = `${blockHeight}.blockamoto`;
  
  // Create inscription transaction (Bitcoin Ordinals-style)
  // Or implement your own on-chain registry
  const tx = await registryContract.inscribe(
    inscriptionData,
    { value: ethers.utils.parseEther('0.01') }
  );
  
  await tx.wait();
  console.log(`Claimed District #${blockHeight}`);
};
```

## Environment Variables

Create `.env` file:

```bash
VITE_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
VITE_NFT_CONTRACT=0x... 
VITE_REGISTRY_CONTRACT=0x...
VITE_WEBSOCKET_URL=wss://your-backend.com/ws
```

## File Structure for Platform Integration

```
greenbanaanas/
├── portals/
│   ├── blockamotoverse/
│   │   ├── Blockamotoverse.jsx          # Main component
│   │   ├── components/
│   │   │   ├── DistrictGrid.jsx         # 3D visualization
│   │   │   ├── AIEntityPanel.jsx        # Entity management
│   │   │   ├── VoidGenerator.jsx        # Burner phone scenarios
│   │   │   └── PortalNav.jsx            # Portal navigation
│   │   ├── hooks/
│   │   │   ├── useBlockchain.js         # Blockchain data hook
│   │   │   ├── useWallet.js             # Wallet connection
│   │   │   └── useWebSocket.js          # Real-time updates
│   │   └── utils/
│   │       ├── districtMapping.js       # Block → spatial conversion
│   │       ├── attentionMatrix.js       # AI entity logic
│   │       └── voidScenarios.js         # VOID generation
│   └── ...other portals
```

## Next Steps

### Phase 1: Enhanced Visualization
- [ ] Improve 3D terrain generation from block hashes
- [ ] Add particle effects for transactions
- [ ] Implement camera controls (orbit, zoom, fly-to)
- [ ] Add district detail view on click

### Phase 2: AI Entity Intelligence
- [ ] Implement Claude API for entity dialogue
- [ ] Add quest generation system
- [ ] Create entity memory/learning system
- [ ] Build social graph between entities

### Phase 3: Economic System
- [ ] Resource extraction mechanics
- [ ] Trading between entities
- [ ] Parcel marketplace
- [ ] MEV opportunity detection

### Phase 4: Multi-Chain Support
- [ ] Add Bitcoin districts (original Bitmap)
- [ ] Polygon, BSC, Arbitrum support
- [ ] Cross-chain bridge portals
- [ ] Chain-specific visual themes

## Testing Checklist

- [ ] Wallet connects successfully
- [ ] Live blocks appear in feed
- [ ] AI entities can be created
- [ ] VOID scenarios generate correctly
- [ ] 3D scene renders smoothly
- [ ] Network stress monitor updates
- [ ] Portal navigation works
- [ ] Responsive on mobile

## Performance Optimization

```javascript
// Use React.memo for expensive components
const DistrictGrid = React.memo(({ blocks }) => {
  // Only re-render when blocks change
});

// Throttle blockchain updates
const throttledUpdate = useCallback(
  throttle((newBlock) => setBlockData(prev => [...prev, newBlock]), 1000),
  []
);

// Lazy load portal views
const DeFiPortal = lazy(() => import('./portals/DeFiPortal'));
```

## Support & Documentation

- Vision Document: `Blockamotoverse_Vision.docx`
- Discord: [Your community link]
- GitHub: [Your repo]
- Docs: https://docs.greenbanaanas.com/blockamotoverse

## License

[Your License Here]

---

**Built by Wiard for the Greenbanaanas Metaverse**

*"The blockchain was always a metaverse. We just needed the right lens to see it."*
