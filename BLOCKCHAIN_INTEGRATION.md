# 🔗 Greenbanaanas Blockchain Integration

## Overview

Greenbanaanas is a **hybrid blockchain game** that combines on-chain NFT ownership with off-chain gameplay for the best of both worlds: **provable ownership** and **instant gameplay**.

---

## 🏗️ Architecture
```
┌─────────────────────────────────────────────────────────────────────────┐
│                    GREENBANAANAS BLOCKCHAIN ARCHITECTURE                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   SEPOLIA BLOCKCHAIN              NFT SYNC SERVICE           DATABASE   │
│   ━━━━━━━━━━━━━━━━━━              ━━━━━━━━━━━━━━━━          ━━━━━━━━━  │
│   ┌─────────────────┐             ┌──────────────┐         ┌─────────┐ │
│   │   ECHONFT.sol   │────────────▶│  sync-nfts   │────────▶│ echoes  │ │
│   │   (ERC721)      │  Events     │    .js       │  Upsert │  table  │ │
│   └─────────────────┘             └──────────────┘         └─────────┘ │
│          │                              │                       │      │
│          │ Transfer                     │ Real-time             │      │
│          │ ECHOMinted                   │ Sync                  │      │
│          ▼                              ▼                       ▼      │
│   ┌─────────────────┐             ┌──────────────┐         ┌─────────┐ │
│   │  Ownership      │             │  Event       │         │ Game    │ │
│   │  Provenance     │             │  Listeners   │         │ State   │ │
│   │  Immutable      │             │  PM2 Service │         │ Fast!   │ │
│   └─────────────────┘             └──────────────┘         └─────────┘ │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📜 Smart Contracts

### ECHONFT (ERC721)

| Property | Value |
|----------|-------|
| **Address** | `0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5` |
| **Network** | Sepolia Testnet |
| **Standard** | ERC721 (OpenSea compatible) |
| **Total Supply** | 4 NFTs |

#### Contract Features
```solidity
// Core functions
function mint(address to, string memory name, string memory tokenURI) → uint256
function getECHOInfo(uint256 tokenId) → (owner, name, birthBlock, uri)
function totalSupply() → uint256

// Events
event ECHOMinted(uint256 indexed tokenId, address indexed owner, string name)
event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)
```

#### Minted NFTs

| Token ID | Name | Owner |
|----------|------|-------|
| 1 | Echo Alpha | 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1 |
| 2 | Echo Beta | 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1 |
| 3 | Echo Gamma | 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1 |
| 4 | Echo Delta | 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1 |

---

## 🔄 NFT Sync Service

The sync service maintains real-time synchronization between blockchain and database.

### Location
```
~/greenbanaanas/blockchain/sync-nfts.js
```

### PM2 Service
```bash
pm2 start sync-nfts.js --name "nft-sync"
pm2 logs nft-sync
```

### Features

- **Initial Sync**: Reads all NFTs from blockchain on startup
- **Transfer Detection**: Listens for Transfer events, updates ownership
- **Mint Detection**: Listens for ECHOMinted events, adds new NFTs to database
- **Real-time**: Updates database within seconds of blockchain confirmation

### Event Handling
```javascript
// Transfer event (ownership change)
echonft.on('Transfer', async (from, to, tokenId) => {
    await pool.query(`
        UPDATE echoes SET owner_address = $1 WHERE token_id = $2
    `, [to, tokenId]);
});

// Mint event (new NFT created)
echonft.on('ECHOMinted', async (tokenId, owner, name) => {
    await pool.query(`
        INSERT INTO echoes (token_id, owner_address, name)
        VALUES ($1, $2, $3)
    `, [tokenId, owner, name]);
});
```

---

## 🔐 Ownership Validation

Actions on ECHOs require proof of ownership via wallet address.

### Middleware
```
~/greenbanaanas/api/src/middleware/validateOwnership.js
```

### How It Works

1. Client sends wallet address in header: `X-Wallet-Address`
2. Middleware checks database for NFT ownership
3. If wallet matches owner → Action allowed
4. If wallet doesn't match → 403 Forbidden

### API Authorization

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /api/gameplay/echoes` | Public | List all ECHOs |
| `GET /api/gameplay/echo/:id` | Public | View ECHO details |
| `GET /api/gameplay/stats` | Public | Game statistics |
| `POST /api/gameplay/echo/:id/action` | **Owner only** | Perform action |
| `PUT /api/gameplay/echo/:id/attention` | **Owner only** | Update AI profile |
| `GET /api/gameplay/my-echoes` | Wallet required | List your ECHOs |

### Example Requests
```bash
# Public - anyone can view
curl http://localhost:4000/api/gameplay/echoes

# Protected - requires ownership
curl -X POST http://localhost:4000/api/gameplay/echo/1/action \
  -H "Content-Type: application/json" \
  -H "X-Wallet-Address: 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1" \
  -d '{"action":"rest"}'

# Get my ECHOs only
curl http://localhost:4000/api/gameplay/my-echoes \
  -H "X-Wallet-Address: 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1"
```

---

## 💾 Database Schema

### echoes table
```sql
CREATE TABLE echoes (
    id SERIAL PRIMARY KEY,
    token_id INTEGER UNIQUE NOT NULL,        -- From blockchain
    owner_address VARCHAR(42),                -- Synced from blockchain!
    name VARCHAR(100) NOT NULL,
    
    -- Game state (off-chain, fast)
    energy INTEGER DEFAULT 100,
    reputation INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    attention_profile JSONB,
    current_zone VARCHAR(50),
    current_activity VARCHAR(50),
    
    -- Timestamps
    last_action_at TIMESTAMP,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

---

## 🎮 Hybrid Model Benefits

### On-Chain (Blockchain)
- ✅ **Provable ownership** - Can't be faked
- ✅ **Transferable** - Trade on OpenSea, gift to friends
- ✅ **Immutable history** - Permanent record
- ✅ **Decentralized** - No single point of failure

### Off-Chain (Database)
- ✅ **Instant actions** - No gas fees, no waiting
- ✅ **Complex queries** - Leaderboards, stats, filtering
- ✅ **Game state** - Energy, XP, zones (changes frequently)
- ✅ **Scalable** - Millions of actions per day

### Best of Both Worlds
```
Ownership: Blockchain (secure, provable)
Gameplay: Database (fast, free)
Sync: Real-time service (always in sync)
```

---

## 🚀 Services Overview

| Service | Port | PM2 Name | Description |
|---------|------|----------|-------------|
| API | 4000 | api | Main game API |
| NFT Sync | - | nft-sync | Blockchain sync |
| Command Terminal | 3010 | command | Interactive terminal |
| Dashboard | 3009 | dashboard | Economy monitoring |
| Blockchain Events | 3778 | blockchain-events | Event listener |

### Check Status
```bash
pm2 list
pm2 logs nft-sync
pm2 logs api
```

---

## 🔧 Configuration

### Environment Variables
```bash
# ~/greenbanaanas/blockchain/.env

# Blockchain
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/...
DEPLOYER_PRIVATE_KEY=0x...
ECHO_NFT_ADDRESS=0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=greenbanaanas
DB_USER=greenbanaanas
DB_PASSWORD=...
```

---

## 🎯 Usage Flow

### Minting New ECHO
```bash
cd ~/greenbanaanas/blockchain
node mint-test.js
# NFT minted → Sync service detects → Database updated
```

### Playing the Game

1. **Connect wallet** (send X-Wallet-Address header)
2. **View your ECHOs** (`GET /api/gameplay/my-echoes`)
3. **Perform actions** (`POST /api/gameplay/echo/:id/action`)
4. **Check stats** (`GET /api/gameplay/stats`)

### Transferring NFT

1. Transfer on Sepolia (via MetaMask, OpenSea, etc.)
2. Sync service detects Transfer event
3. Database ownership updated automatically
4. New owner can now control the ECHO!

---

## 📊 Monitoring

### View NFT Sync Logs
```bash
pm2 logs nft-sync --lines 50
```

### Check Database Ownership
```bash
psql -U greenbanaanas -d greenbanaanas -c "SELECT token_id, name, owner_address FROM echoes;"
```

### Test Ownership Validation
```bash
# Should fail (no wallet)
curl -X POST http://localhost:4000/api/gameplay/echo/1/action \
  -d '{"action":"rest"}'

# Should work (correct owner)
curl -X POST http://localhost:4000/api/gameplay/echo/1/action \
  -H "X-Wallet-Address: 0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1" \
  -d '{"action":"rest"}'
```

---

## 🍌 Summary

Greenbanaanas demonstrates a **production-ready hybrid blockchain game** architecture:

- **Real NFTs** on Ethereum (Sepolia testnet)
- **Real-time sync** between chain and database
- **Ownership-based authorization** for game actions
- **Scalable gameplay** without gas fees
- **OpenSea compatible** for trading

**This is how modern blockchain games should be built!** 🚀

---

## 📚 Related Files

- Contract: `~/greenbanaanas/blockchain/contracts/ECHONFT.sol`
- Deploy script: `~/greenbanaanas/blockchain/deploy-echonft.js`
- Sync service: `~/greenbanaanas/blockchain/sync-nfts.js`
- Ownership middleware: `~/greenbanaanas/api/src/middleware/validateOwnership.js`
- Gameplay routes: `~/greenbanaanas/api/src/routes/gameplay.js`
- Database schema: `~/greenbanaanas/database/schema-gameplay.sql`

---

*Last updated: January 27, 2026*
*Greenbanaanas Blockchain Gaming Platform*
