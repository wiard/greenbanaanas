# ₿ Bitcoin Integration: Immutable Ground

## Bitcoin's Role in Greenbanaanas
```
BITCOIN = The Foundation Layer

What lives here:
├─ Land parcels (every transaction = territory)
├─ Genesis inscriptions (Gen 0 NFT records)
├─ Ownership proofs (UTXO = deed)
├─ Historical canon (immutable world history)
└─ Territory boundaries (deterministic from tx data)
```

**Key Difference from Ethereum:**
- Ethereum: Smart contracts execute logic
- Bitcoin: Transactions ARE the data structure

---

## How Greenbanaanas Uses Bitcoin

### Architecture Overview
```
┌─────────────────────────────────────────────────────────┐
│  GREENBANAANAS SERVER                                   │
│  ├─ Reads Bitcoin blockchain (passive)                  │
│  ├─ Interprets transactions as parcels                  │
│  └─ Writes to Bitcoin for claims (active)               │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│  BITCOIN PARSER (blockamotoverse/bitcoin-parser.js)     │
│  ├─ Fetches transactions from Blockstream API           │
│  ├─ Converts tx → parcel deterministically              │
│  └─ Stores in database for fast queries                 │
└─────────────────────────────────────────────────────────┘
                    ↓
         ┌──────────┴──────────┐
         ↓                     ↓
┌─────────────────┐   ┌─────────────────┐
│  BITCOIN READ   │   │  BITCOIN WRITE  │
│  (Passive)      │   │  (Active)       │
│  - Parse txs    │   │  - Create txs   │
│  - Map parcels  │   │  - Claim land   │
│  - Verify UTXO  │   │  - Transfer     │
└─────────────────┘   └─────────────────┘
```

---

## 1. Reading Bitcoin (Passive Discovery)

### How We Already Do This
```javascript
// blockamotoverse/bitcoin-parser.js

// STEP 1: Fetch Bitcoin transaction
const tx = await fetchTransaction(txid);

// STEP 2: Extract parcel data (deterministic)
const parcel = {
  id: `PARCEL-${txid.substring(0, 16)}`,
  coordinates: hashToCoordinates(txid), // Deterministic from hash
  size: calculateParcelSize(tx.value),   // Based on BTC amount
  owner: tx.outputs[0].address,          // UTXO owner
  block_height: tx.blockHeight,
  immutable: true // Can never be changed
};

// STEP 3: Store in database
await saveParcel(parcel);
```

**This runs continuously:**
```javascript
// Server watches Bitcoin blockchain
async function monitorBitcoin() {
  while (true) {
    // Get latest block
    const latestBlock = await getLatestBlock();
    
    // Parse all transactions in block
    const parcels = await blockToTerritory(latestBlock);
    
    // Save newly discovered parcels
    for (const parcel of parcels) {
      await saveParcel(parcel);
    }
    
    // Wait for next block (~10 minutes)
    await sleep(600000);
  }
}
```

**What This Gives Us:**
- Complete map of Bitcoin as virtual world
- Every transaction ever = A piece of land
- Constantly expanding (new blocks = new territory)
- No need to "mint" anything - it already exists!

---

## 2. Writing to Bitcoin (Active Claims)

### The Challenge

Bitcoin has NO smart contracts. So how do we:
- Claim a parcel?
- Transfer ownership?
- Prove you own it?

### Solution: UTXO Ownership + OP_RETURN Data
```
Bitcoin Transaction Structure:

Inputs (Spending):
├─ Previous UTXO being spent
└─ Signature proving ownership

Outputs (Creating):
├─ Output 1: Payment address (new UTXO)
├─ Output 2: OP_RETURN data (metadata)
└─ Output 3: Change address (return excess)
```

### Claiming a Parcel

**Scenario:** Player wants to claim parcel from old Bitcoin transaction
```javascript
// SERVER SIDE
async function claimParcel(playerId, txid) {
  // 1. Check if parcel exists and is unclaimed
  const parcel = await getParcelByTxid(txid);
  
  if (!parcel) {
    return { error: 'Parcel not found' };
  }
  
  if (parcel.claimed) {
    return { error: 'Already claimed' };
  }
  
  // 2. Player must prove they own the original UTXO
  //    OR pay a claim fee to register it
  const playerAddress = await getPlayerBitcoinAddress(playerId);
  
  // Option A: Direct UTXO ownership
  if (parcel.owner === playerAddress) {
    // They already own the Bitcoin UTXO!
    // Just register the claim in our database
    await updateParcel(parcel.id, {
      claimed: true,
      claimedBy: playerId,
      claimMethod: 'direct_ownership'
    });
    
    return { success: true, method: 'direct' };
  }
  
  // Option B: Claim by inscription
  // Player creates new Bitcoin transaction with claim data
  const claimTx = await createClaimTransaction({
    claimer: playerAddress,
    parcelTxid: txid,
    parcelId: parcel.id,
    timestamp: Date.now()
  });
  
  return {
    success: true,
    method: 'inscription',
    claimTx: claimTx.txid,
    instructions: 'Broadcast this transaction to claim'
  };
}
```

### Creating a Claim Transaction
```javascript
// multichain/orchestrator/bitcoin.js

const bitcoin = require('bitcoinjs-lib');

async function createClaimTransaction(claimData) {
  const {
    claimer,        // Player's Bitcoin address
    parcelTxid,     // Original parcel transaction
    parcelId,       // Our internal parcel ID
    timestamp
  } = claimData;
  
  // 1. Create claim data (JSON)
  const claimPayload = {
    protocol: 'greenbanaanas',
    version: '1.0',
    action: 'claim_parcel',
    parcel_txid: parcelTxid,
    parcel_id: parcelId,
    claimer: claimer,
    timestamp: timestamp
  };
  
  // 2. Encode as OP_RETURN data
  const claimData = Buffer.from(JSON.stringify(claimPayload), 'utf8');
  const opReturnScript = bitcoin.script.compile([
    bitcoin.opcodes.OP_RETURN,
    claimData
  ]);
  
  // 3. Build transaction
  const psbt = new bitcoin.Psbt({ network: bitcoin.networks.testnet });
  
  // Input: Player's UTXO (they pay for claim)
  psbt.addInput({
    hash: playerUtxo.txid,
    index: playerUtxo.vout,
    witnessUtxo: {
      script: Buffer.from(playerUtxo.scriptPubKey, 'hex'),
      value: playerUtxo.value
    }
  });
  
  // Output 1: OP_RETURN with claim data
  psbt.addOutput({
    script: opReturnScript,
    value: 0 // OP_RETURN outputs have 0 value
  });
  
  // Output 2: Change back to player
  psbt.addOutput({
    address: claimer,
    value: playerUtxo.value - 1000 // Minus fee
  });
  
  // 4. Sign (player must sign with their key)
  // In real implementation, this is done client-side
  
  return {
    psbt: psbt.toBase64(),
    txid: 'pending', // Will be known after broadcast
    claimData: claimPayload
  };
}
```

**Client-Side (Player's Wallet):**
```javascript
// Player receives PSBT, signs it, broadcasts

async function signAndBroadcastClaim(psbtBase64) {
  // 1. Decode PSBT
  const psbt = bitcoin.Psbt.fromBase64(psbtBase64);
  
  // 2. Sign with player's private key (in their wallet)
  psbt.signInput(0, playerKeyPair);
  psbt.finalizeAllInputs();
  
  // 3. Extract transaction
  const tx = psbt.extractTransaction();
  const txHex = tx.toHex();
  
  // 4. Broadcast to Bitcoin network
  const txid = await broadcastTransaction(txHex);
  
  // 5. Notify Greenbanaanas server
  await notifyServer({
    action: 'claim_broadcasted',
    txid: txid
  });
  
  return { txid, success: true };
}
```

**Server Monitors for Claim:**
```javascript
// Server watches Bitcoin for claim transactions

async function monitorClaims() {
  // 1. Listen for transactions with our protocol marker
  const recentTxs = await getRecentTransactions();
  
  for (const tx of recentTxs) {
    // 2. Check for OP_RETURN data
    const opReturnData = extractOpReturn(tx);
    
    if (!opReturnData) continue;
    
    // 3. Try to parse as claim
    try {
      const claim = JSON.parse(opReturnData);
      
      if (claim.protocol !== 'greenbanaanas') continue;
      if (claim.action !== 'claim_parcel') continue;
      
      // 4. Verify claim is valid
      const parcel = await getParcel(claim.parcel_id);
      
      if (!parcel.claimed) {
        // 5. Mark as claimed!
        await updateParcel(parcel.id, {
          claimed: true,
          claimedBy: claim.claimer,
          claimTx: tx.txid,
          claimMethod: 'inscription',
          claimTime: claim.timestamp
        });
        
        console.log(`✅ Parcel ${parcel.id} claimed by ${claim.claimer}`);
      }
      
    } catch (e) {
      // Not our protocol, skip
      continue;
    }
  }
}
```

---

## 3. Genesis Inscriptions (Gen 0 NFTs)

### The Problem

We want to create 1,000 Genesis NFTs. But Bitcoin doesn't have NFTs like Ethereum.

### The Solution: Taproot Inscriptions

**Similar to Ordinals, but for our protocol:**
```javascript
// Create Genesis NFT inscription

async function inscribeGenesisNFT(nftData) {
  const {
    tokenId,      // GENESIS-CAR-1234567-ABC123
    name,         // "Yellow Thunder"
    attributes,   // { speed: 95, handling: 88, ... }
    imageHash,    // IPFS hash of image
    metadata      // Full NFT metadata
  } = nftData;
  
  // 1. Create inscription data
  const inscription = {
    protocol: 'greenbanaanas-genesis',
    version: '1.0',
    token_id: tokenId,
    name: name,
    attributes: attributes,
    image: imageHash,
    metadata: metadata,
    minted_at: Date.now()
  };
  
  // 2. Encode as Taproot script
  const inscriptionScript = createTaprootInscription(inscription);
  
  // 3. Create Bitcoin transaction with inscription
  const tx = await createInscriptionTransaction({
    script: inscriptionScript,
    recipient: GENESIS_VAULT_ADDRESS
  });
  
  // 4. Broadcast to Bitcoin
  const txid = await broadcastTransaction(tx);
  
  // 5. Store reference
  await saveGenesisInscription({
    tokenId,
    bitcoinTxid: txid,
    inscriptionData: inscription
  });
  
  return {
    tokenId,
    bitcoinProof: txid,
    immutable: true
  };
}
```

**Why This Matters:**
```
Genesis NFT on Bitcoin:
├─ Immutable forever (can't change metadata)
├─ Provably limited (1,000 inscriptions max)
├─ Verifiable (anyone can check Bitcoin)
└─ Historically significant (early blocks = rarer)

Then reference on other chains:
├─ Sui: Living object (can evolve)
├─ Solana: Trading token (can buy/sell)
└─ Both link back to Bitcoin proof
```

---

## 4. Transferring Parcels

### Two Methods

**Method 1: Pure Bitcoin (Trustless)**
```javascript
// Transfer parcel by transferring the actual Bitcoin UTXO

async function transferParcelOnChain(parcelTxid, fromAddress, toAddress) {
  // 1. Find the original UTXO
  const utxo = await getUtxo(parcelTxid);
  
  // 2. Create transfer transaction
  const tx = new bitcoin.Transaction();
  
  // Input: Original UTXO
  tx.addInput(utxo.txid, utxo.vout);
  
  // Output: To new owner
  tx.addOutput(toAddress, utxo.value);
  
  // 3. Sign with current owner's key
  tx.sign(0, fromPrivateKey);
  
  // 4. Broadcast
  const newTxid = await broadcastTransaction(tx);
  
  // 5. Update our database
  await updateParcel(parcelId, {
    owner: toAddress,
    transferTx: newTxid
  });
  
  return { success: true, txid: newTxid };
}
```

**Method 2: Off-Chain with Bitcoin Proof (Fast)**
```javascript
// Transfer parcel in database, optionally settle on Bitcoin later

async function transferParcelOffChain(parcelId, fromPlayer, toPlayer) {
  // 1. Verify current ownership
  const parcel = await getParcel(parcelId);
  
  if (parcel.claimedBy !== fromPlayer) {
    return { error: 'Not the owner' };
  }
  
  // 2. Create transfer record
  const transfer = {
    parcelId,
    from: fromPlayer,
    to: toPlayer,
    timestamp: Date.now(),
    settledOnChain: false
  };
  
  // 3. Update database immediately (fast!)
  await updateParcel(parcelId, {
    claimedBy: toPlayer,
    lastTransfer: transfer
  });
  
  // 4. Queue for Bitcoin settlement later (optional)
  await queueBitcoinSettlement(transfer);
  
  return { success: true, instant: true };
}

// Later, batch settle on Bitcoin
async function settleBatchOnBitcoin(transfers) {
  // Create single Bitcoin tx with multiple OP_RETURN records
  // Much cheaper than individual transactions
  
  const batchData = transfers.map(t => ({
    parcel: t.parcelId,
    from: t.from,
    to: t.to,
    timestamp: t.timestamp
  }));
  
  const merkleRoot = createMerkleRoot(batchData);
  
  // Single Bitcoin transaction proves all transfers
  const tx = await createBatchSettlement(merkleRoot);
  
  return { txid: tx.txid, settled: transfers.length };
}
```

---

## 5. Verifying Ownership

### The Bitcoin Way
```javascript
// Verify someone owns a parcel

async function verifyParcelOwnership(parcelId, claimedOwner) {
  const parcel = await getParcel(parcelId);
  
  // METHOD 1: Check original UTXO
  if (parcel.originalTxid) {
    const utxo = await getUtxo(parcel.originalTxid);
    
    if (utxo.address === claimedOwner) {
      return {
        verified: true,
        method: 'direct_utxo',
        proof: utxo.txid
      };
    }
  }
  
  // METHOD 2: Check claim transaction
  if (parcel.claimTx) {
    const claimTx = await getTransaction(parcel.claimTx);
    const claimData = extractOpReturn(claimTx);
    
    if (claimData.claimer === claimedOwner) {
      return {
        verified: true,
        method: 'inscription_claim',
        proof: claimTx.txid
      };
    }
  }
  
  // METHOD 3: Check transfer chain
  const transferChain = await getTransferChain(parcelId);
  const currentOwner = transferChain[transferChain.length - 1].to;
  
  if (currentOwner === claimedOwner) {
    return {
      verified: true,
      method: 'transfer_chain',
      proof: transferChain
    };
  }
  
  return { verified: false };
}
```

---

## 6. Bitcoin Orchestrator Implementation
```javascript
// multichain/orchestrator/bitcoin.js

const bitcoin = require('bitcoinjs-lib');
const axios = require('axios');

class BitcoinAdapter {
  constructor(config) {
    this.network = config.network === 'mainnet' 
      ? bitcoin.networks.bitcoin 
      : bitcoin.networks.testnet;
      
    this.apiUrl = config.apiUrl || 'https://blockstream.info/testnet/api';
  }
  
  // ==========================================
  // READ OPERATIONS (Passive)
  // ==========================================
  
  async discoverParcels(blockHash) {
    // Already implemented in bitcoin-parser.js
    const territory = await blockToTerritory(blockHash);
    return territory.parcels;
  }
  
  async getUtxo(txid, vout = 0) {
    const response = await axios.get(`${this.apiUrl}/tx/${txid}`);
    const tx = response.data;
    
    return {
      txid,
      vout,
      value: tx.vout[vout].value,
      address: tx.vout[vout].scriptpubkey_address,
      scriptPubKey: tx.vout[vout].scriptpubkey
    };
  }
  
  async verifyOwnership(address, txid) {
    const utxo = await this.getUtxo(txid);
    return utxo.address === address;
  }
  
  // ==========================================
  // WRITE OPERATIONS (Active)
  // ==========================================
  
  async anchorCanon(data) {
    // Store immutable data on Bitcoin
    const opReturnData = Buffer.from(JSON.stringify(data), 'utf8');
    
    // Check size limit (80 bytes for OP_RETURN)
    if (opReturnData.length > 80) {
      // Use hash instead
      const hash = crypto.createHash('sha256')
        .update(JSON.stringify(data))
        .digest('hex');
      
      opReturnData = Buffer.from(hash, 'hex');
    }
    
    const psbt = new bitcoin.Psbt({ network: this.network });
    
    // Build transaction with OP_RETURN
    // (Requires UTXO to spend - handled by caller)
    
    return {
      content_hash: opReturnData.toString('hex'),
      instructions: 'Broadcast to Bitcoin network'
    };
  }
  
  async createClaimInscription(claimData) {
    // Create inscription for claiming parcel
    const inscription = {
      p: 'greenbanaanas',
      op: 'claim',
      parcel: claimData.parcelId,
      by: claimData.claimer,
      t: Date.now()
    };
    
    // Encode as OP_RETURN
    const data = Buffer.from(JSON.stringify(inscription), 'utf8');
    
    return {
      opReturnData: data,
      size: data.length
    };
  }
  
  async monitorAddress(address) {
    // Watch Bitcoin address for incoming transactions
    const response = await axios.get(
      `${this.apiUrl}/address/${address}/txs`
    );
    
    return response.data;
  }
  
  // ==========================================
  // LISTENER (Event-driven)
  // ==========================================
  
  async listenForClaims(callback) {
    // Poll for new transactions (Bitcoin has no event system)
    setInterval(async () => {
      try {
        const latestBlock = await this.getLatestBlock();
        const txs = await this.getBlockTransactions(latestBlock);
        
        for (const tx of txs) {
          const opReturn = this.extractOpReturn(tx);
          
          if (opReturn && opReturn.p === 'greenbanaanas') {
            callback(opReturn, tx.txid);
          }
        }
      } catch (error) {
        console.error('Error monitoring Bitcoin:', error);
      }
    }, 60000); // Check every minute
  }
  
  extractOpReturn(tx) {
    for (const output of tx.vout) {
      if (output.scriptpubkey_type === 'op_return') {
        const data = output.scriptpubkey_asm.split(' ')[1];
        
        try {
          const decoded = Buffer.from(data, 'hex').toString('utf8');
          return JSON.parse(decoded);
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  }
}

module.exports = BitcoinAdapter;
```

---

## 7. Comparison: Bitcoin vs Ethereum
```
ETHEREUM APPROACH:
├─ Smart contract defines rules
├─ Contract executes automatically
├─ State stored on-chain
├─ Events emitted in real-time
└─ Instant state updates

Example: Challenge stake
├─ Deploy ChallengeStake.sol
├─ Both players deposit() → Locked
├─ Server calls declareWinner()
├─ Contract transfers() → Automatic payout

BITCOIN APPROACH:
├─ Transaction structure IS the data
├─ No automatic execution
├─ State derived from UTXOs
├─ No events (must poll)
└─ Updates via new transactions

Example: Parcel claim
├─ Find parcel (existing UTXO)
├─ Create claim tx (OP_RETURN data)
├─ Broadcast to network
├─ Server monitors for confirmation
└─ Update database after confirmation
```

---

## 8. Why Bitcoin for Land?

### Advantages

**1. TRUE Immutability**
```
Ethereum: Can theoretically hard fork
Bitcoin: 15+ years, never changed history
```

**2. REAL Scarcity**
```
Ethereum: Infinite land possible (deploy more contracts)
Bitcoin: Limited by blockspace (2-3 tx/second max)
```

**3. Historical Significance**
```
Ethereum: Started 2015
Bitcoin: Started 2009
└─ Block 500 (2009) is historically significant
└─ Can't create more 2009 blocks
```

**4. Universal Recognition**
```
Everyone knows Bitcoin
Bitcoin = Digital gold
Owning a piece of Bitcoin history = Prestigious
```

**5. Simplicity**
```
No complex contracts to exploit
Just UTXO ownership
Easy to verify
```

### Disadvantages

**1. No Smart Contracts**
```
Solution: Off-chain logic + on-chain proof
```

**2. Slow Confirmations**
```
Solution: Accept 0-conf for low-value, require 6 for high-value
```

**3. Expensive Transactions**
```
Solution: Batch operations, Layer 2 (Lightning), or off-chain transfers
```

**4. No Events**
```
Solution: Poll blockchain + maintain own database
```

---

## 9. Complete Flow Example

### Player Claims Ancient Parcel
```
1. PLAYER DISCOVERS (Off-chain)
   └─ Browse map, find Block 500 parcel
   └─ "This parcel is from 2009! I want it!"
   
2. CHECK AVAILABILITY (Server query)
   └─ SELECT * FROM parcels WHERE block_height = 500
   └─ Status: Unclaimed
   
3. INITIATE CLAIM (Server creates tx)
   └─ orchestrator.createClaimInscription()
   └─ Returns unsigned PSBT
   
4. PLAYER SIGNS (Client-side wallet)
   └─ User opens wallet
   └─ Signs transaction with their Bitcoin key
   
5. BROADCAST (To Bitcoin network)
   └─ Transaction sent to miners
   └─ Waiting for confirmation...
   
6. CONFIRMATION (Bitcoin blockchain)
   └─ Transaction included in block
   └─ 1 confirmation... 2... 3... 6 ✓
   
7. SERVER DETECTS (Monitoring)
   └─ BitcoinAdapter.listenForClaims()
   └─ Sees claim transaction
   └─ Extracts OP_RETURN data
   
8. UPDATE DATABASE (Server)
   └─ UPDATE parcels SET claimed = true, owner = player
   └─ Player now owns parcel!
   
9. CROSS-LAYER EFFECT (Automatic)
   └─ Player's Automotoverse status increases
   └─ "You now own ancient territory! +1000 reputation"
```

---

## Summary
```
BITCOIN IN GREENBANAANAS:

What: Immutable foundation layer
When: Land ownership, genesis records
How: UTXO tracking + OP_RETURN inscriptions
Why: True scarcity, historical significance

Reading Bitcoin (Passive):
├─ Parse transactions → Parcels
├─ Monitor blocks → New territory
├─ Verify UTXOs → Ownership proof

Writing Bitcoin (Active):
├─ Create claim txs → Register ownership
├─ OP_RETURN data → Immutable records
├─ Genesis inscriptions → Limited NFTs

Key Differences from Ethereum:
├─ No smart contracts (simpler, more secure)
├─ No automatic execution (manual verification)
├─ UTXO model (not account model)
├─ Polling (not events)
└─ Slower but more immutable

Flow:
Discover parcel → Create claim → Sign → Broadcast → Confirm → Update

The Result:
└─ Every piece of Bitcoin history becomes ownable territory
└─ True digital land, backed by the most secure blockchain
```

**Key Principle:**
*"Bitcoin doesn't execute. Bitcoin IS. We read its structure, not run its contracts."*

