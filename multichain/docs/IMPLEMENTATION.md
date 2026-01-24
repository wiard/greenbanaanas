# Implementation Guide: Real Chain Adapters

This guide shows you how to replace mock adapters with real blockchain connections.

## Prerequisites

Each chain requires different SDKs and setup:

```bash
# Bitcoin (Ordinals)
npm install @ordinalsbot/sdk bitcoinjs-lib

# Ethereum
npm install ethers @openzeppelin/contracts hardhat

# Sui
npm install @mysten/sui.js

# Cardano
npm install @emurgo/cardano-serialization-lib-nodejs

# Solana
npm install @solana/web3.js @metaplex-foundation/js
```

## 1. Bitcoin Adapter (Ordinals)

### Setup

```typescript
import { Ordinals } from '@ordinalsbot/sdk';
import * as bitcoin from 'bitcoinjs-lib';

export class RealBitcoinAdapter implements BitcoinAdapter {
  private ordinals: Ordinals;
  private network: bitcoin.Network;
  
  constructor(config: {
    apiKey: string;
    network: 'mainnet' | 'testnet';
  }) {
    this.ordinals = new Ordinals({
      apiKey: config.apiKey,
      network: config.network
    });
    this.network = config.network === 'mainnet' 
      ? bitcoin.networks.bitcoin 
      : bitcoin.networks.testnet;
  }
  
  async connect(): Promise<void> {
    // Test connection
    await this.ordinals.getStatus();
    console.log('✅ Connected to Bitcoin');
  }
  
  async inscribe(contentHash: ContentHash): Promise<{
    inscription_id: string;
    tx_hash: string;
  }> {
    const inscriptionData = {
      content: JSON.stringify(contentHash.content),
      contentType: 'application/json',
      metadata: {
        world_id: contentHash.content.world_id,
        version: contentHash.content.version,
        content_hash: contentHash.hash
      }
    };
    
    const order = await this.ordinals.createOrder({
      files: [{
        name: `${contentHash.content.type}_${contentHash.hash.substring(0, 8)}.json`,
        ...inscriptionData
      }],
      receiveAddress: process.env.BITCOIN_RECEIVE_ADDRESS!,
      fee: 'medium' // or 'slow', 'fast'
    });
    
    // Wait for inscription
    let status;
    do {
      await new Promise(resolve => setTimeout(resolve, 30000)); // 30s
      status = await this.ordinals.getOrderStatus(order.id);
    } while (status.status === 'pending');
    
    if (status.status !== 'completed') {
      throw new Error(`Inscription failed: ${status.status}`);
    }
    
    return {
      inscription_id: status.inscriptionId,
      tx_hash: status.txid
    };
  }
  
  async getInscription(inscriptionId: string): Promise<ContentHash | null> {
    try {
      const inscription = await this.ordinals.getInscription(inscriptionId);
      return JSON.parse(inscription.content);
    } catch (error) {
      return null;
    }
  }
  
  // ... implement other methods
}
```

### Environment Variables

```bash
BITCOIN_API_KEY=your_ordinalsbot_key
BITCOIN_NETWORK=testnet
BITCOIN_RECEIVE_ADDRESS=your_btc_address
```

## 2. Ethereum Adapter (Smart Contracts)

### Smart Contract (Solidity)

First, create the Scenario Registry contract:

```solidity
// contracts/ScenarioRegistry.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ScenarioRegistry {
    struct Scenario {
        string contentHash;
        address owner;
        string version;
        bool active;
        uint256 registeredAt;
    }
    
    struct Outcome {
        string outcomeHash;
        uint256 committedAt;
    }
    
    mapping(string => Scenario) public scenarios;
    mapping(string => Outcome) public outcomes;
    
    event ScenarioRegistered(
        string indexed scenarioHash,
        string contentHash,
        address owner
    );
    
    event OutcomeCommitted(
        string indexed scenarioHash,
        string outcomeHash
    );
    
    function registerScenario(
        string memory scenarioHash,
        string memory contentHash,
        string memory version
    ) external {
        require(
            scenarios[scenarioHash].registeredAt == 0,
            "Scenario already registered"
        );
        
        scenarios[scenarioHash] = Scenario({
            contentHash: contentHash,
            owner: msg.sender,
            version: version,
            active: true,
            registeredAt: block.timestamp
        });
        
        emit ScenarioRegistered(scenarioHash, contentHash, msg.sender);
    }
    
    function commitOutcome(
        string memory scenarioHash,
        string memory outcomeHash
    ) external {
        require(
            scenarios[scenarioHash].registeredAt > 0,
            "Scenario not found"
        );
        require(
            scenarios[scenarioHash].owner == msg.sender,
            "Not scenario owner"
        );
        
        outcomes[scenarioHash] = Outcome({
            outcomeHash: outcomeHash,
            committedAt: block.timestamp
        });
        
        emit OutcomeCommitted(scenarioHash, outcomeHash);
    }
}
```

### TypeScript Adapter

```typescript
import { ethers } from 'ethers';
import ScenarioRegistryABI from './abis/ScenarioRegistry.json';

export class RealEthereumAdapter implements EthereumAdapter {
  private provider: ethers.Provider;
  private signer: ethers.Signer;
  private registry?: ethers.Contract;
  
  constructor(config: {
    rpcUrl: string;
    privateKey: string;
    registryAddress?: string;
  }) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.signer = new ethers.Wallet(config.privateKey, this.provider);
    
    if (config.registryAddress) {
      this.registry = new ethers.Contract(
        config.registryAddress,
        ScenarioRegistryABI,
        this.signer
      );
    }
  }
  
  async connect(): Promise<void> {
    await this.provider.getBlockNumber();
    console.log('✅ Connected to Ethereum');
  }
  
  async deployRegistry(): Promise<string> {
    const factory = new ethers.ContractFactory(
      ScenarioRegistryABI,
      ScenarioRegistryBytecode,
      this.signer
    );
    
    const contract = await factory.deploy();
    await contract.waitForDeployment();
    
    const address = await contract.getAddress();
    this.registry = contract;
    
    console.log(`📜 Deployed registry at: ${address}`);
    return address;
  }
  
  async registerScenario(
    scenarioHash: string,
    contentHash: ContentHash
  ): Promise<ChainTransaction> {
    if (!this.registry) {
      throw new Error('Registry not deployed');
    }
    
    const tx = await this.registry.registerScenario(
      scenarioHash,
      contentHash.hash,
      contentHash.content.version
    );
    
    const receipt = await tx.wait();
    
    return {
      chain_id: ChainId.ETHEREUM,
      tx_hash: receipt.hash,
      block_height: receipt.blockNumber,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: receipt.status === 1 ? 'confirmed' : 'failed',
      explorer_url: this.getExplorerUrl(receipt.hash)
    };
  }
  
  async getScenario(scenarioHash: string): Promise<{
    content_hash: string;
    owner: string;
    version: string;
    active: boolean;
  } | null> {
    if (!this.registry) return null;
    
    const scenario = await this.registry.scenarios(scenarioHash);
    
    if (scenario.registeredAt === 0n) {
      return null;
    }
    
    return {
      content_hash: scenario.contentHash,
      owner: scenario.owner,
      version: scenario.version,
      active: scenario.active
    };
  }
  
  // ... implement other methods
}
```

### Environment Variables

```bash
ETHEREUM_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/your-key
ETHEREUM_PRIVATE_KEY=0x...
ETHEREUM_REGISTRY_ADDRESS=0x...
```

## 3. Sui Adapter (Move Objects)

### Move Module

```move
// sources/world_objects.move
module greenbanaanas::world_objects {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::String;
    
    struct WorldObject has key, store {
        id: UID,
        object_type: String,
        content_hash: String,
        properties: vector<u8>,
        state: vector<u8>,
        created_at: u64,
    }
    
    public entry fun create_object(
        object_type: String,
        content_hash: String,
        properties: vector<u8>,
        state: vector<u8>,
        ctx: &mut TxContext
    ) {
        let object = WorldObject {
            id: object::new(ctx),
            object_type,
            content_hash,
            properties,
            state,
            created_at: tx_context::epoch(ctx),
        };
        
        transfer::public_transfer(object, tx_context::sender(ctx));
    }
    
    public entry fun update_state(
        object: &mut WorldObject,
        new_state: vector<u8>,
    ) {
        object.state = new_state;
    }
}
```

### TypeScript Adapter

```typescript
import { SuiClient, SuiTransactionBlockResponse } from '@mysten/sui.js/client';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import { TransactionBlock } from '@mysten/sui.js/transactions';

export class RealSuiAdapter implements SuiAdapter {
  private client: SuiClient;
  private keypair: Ed25519Keypair;
  private packageId: string;
  
  constructor(config: {
    rpcUrl: string;
    privateKey: string;
    packageId: string;
  }) {
    this.client = new SuiClient({ url: config.rpcUrl });
    this.keypair = Ed25519Keypair.fromSecretKey(
      Buffer.from(config.privateKey, 'hex')
    );
    this.packageId = config.packageId;
  }
  
  async connect(): Promise<void> {
    await this.client.getChainIdentifier();
    console.log('✅ Connected to Sui');
  }
  
  async createObject(contentHash: ContentHash): Promise<{
    object_id: string;
    tx_hash: string;
  }> {
    const tx = new TransactionBlock();
    
    const properties = JSON.stringify(contentHash.content.content.properties);
    const state = JSON.stringify(contentHash.content.content.state);
    
    tx.moveCall({
      target: `${this.packageId}::world_objects::create_object`,
      arguments: [
        tx.pure(contentHash.content.content.object_type),
        tx.pure(contentHash.hash),
        tx.pure(Array.from(Buffer.from(properties))),
        tx.pure(Array.from(Buffer.from(state))),
      ],
    });
    
    const result = await this.client.signAndExecuteTransactionBlock({
      signer: this.keypair,
      transactionBlock: tx,
      options: {
        showEffects: true,
        showObjectChanges: true,
      },
    });
    
    const objectId = result.objectChanges?.find(
      change => change.type === 'created'
    )?.objectId;
    
    if (!objectId) {
      throw new Error('Failed to get object ID');
    }
    
    return {
      object_id: objectId,
      tx_hash: result.digest,
    };
  }
  
  // ... implement other methods
}
```

### Environment Variables

```bash
SUI_RPC_URL=https://fullnode.testnet.sui.io:443
SUI_PRIVATE_KEY=your_private_key_hex
SUI_PACKAGE_ID=0x...
```

## 4. Cardano Adapter (Native Assets)

```typescript
import * as CardanoWasm from '@emurgo/cardano-serialization-lib-nodejs';
import { BlockFrostAPI } from '@blockfrost/blockfrost-js';

export class RealCardanoAdapter implements CardanoAdapter {
  private api: BlockFrostAPI;
  private policyId: string;
  
  constructor(config: {
    blockfrostApiKey: string;
    network: 'mainnet' | 'testnet';
    policyId: string;
  }) {
    this.api = new BlockFrostAPI({
      projectId: config.blockfrostApiKey,
      network: config.network,
    });
    this.policyId = config.policyId;
  }
  
  async mintBurnerPhone(contentHash: ContentHash): Promise<{
    token_id: string;
    tx_hash: string;
  }> {
    // Construct minting transaction
    const assetName = `burner_${contentHash.hash.substring(0, 16)}`;
    
    // Metadata according to CIP-25
    const metadata = {
      "721": {
        [this.policyId]: {
          [assetName]: {
            name: contentHash.content.content.phone_id,
            image: "ipfs://...",
            ...contentHash.content.content
          }
        }
      }
    };
    
    // Build and submit transaction
    // (Implementation details depend on your wallet setup)
    
    return {
      token_id: `${this.policyId}.${assetName}`,
      tx_hash: txHash
    };
  }
  
  // ... implement other methods
}
```

## 5. Solana Adapter (Metaplex)

```typescript
import { Connection, Keypair, PublicKey } from '@solana/web3.js';
import { Metaplex, keypairIdentity } from '@metaplex-foundation/js';

export class RealSolanaAdapter implements SolanaAdapter {
  private connection: Connection;
  private metaplex: Metaplex;
  
  constructor(config: {
    rpcUrl: string;
    privateKey: Uint8Array;
  }) {
    this.connection = new Connection(config.rpcUrl);
    const keypair = Keypair.fromSecretKey(config.privateKey);
    
    this.metaplex = Metaplex.make(this.connection)
      .use(keypairIdentity(keypair));
  }
  
  async mintNFT(contentHash: ContentHash): Promise<{
    mint_address: string;
    tx_hash: string;
  }> {
    const { nft, response } = await this.metaplex.nfts().create({
      name: contentHash.content.content.name,
      symbol: 'GBANA',
      uri: `ipfs://${contentHash.hash}`,
      sellerFeeBasisPoints: 500, // 5%
      collection: contentHash.content.content.canon_hash
        ? new PublicKey(contentHash.content.content.canon_hash)
        : undefined,
    });
    
    return {
      mint_address: nft.address.toString(),
      tx_hash: response.signature,
    };
  }
  
  // ... implement other methods
}
```

### Environment Variables

```bash
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_PRIVATE_KEY=base58_encoded_key
```

## Testing Real Adapters

Create a test file:

```typescript
// tests/real-chains.test.ts
import { Orchestrator } from '../orchestrator';
import { RealBitcoinAdapter } from '../chains/bitcoin-real';
import { RealEthereumAdapter } from '../chains/ethereum-real';
// ... etc

describe('Real Chain Integration', () => {
  it('should anchor canon to real Bitcoin', async () => {
    const bitcoin = new RealBitcoinAdapter({
      apiKey: process.env.BITCOIN_API_KEY!,
      network: 'testnet'
    });
    
    // ... test
  });
});
```

## Deployment Checklist

- [ ] All environment variables set
- [ ] Smart contracts deployed (Ethereum)
- [ ] Move packages published (Sui)
- [ ] Minting policies created (Cardano)
- [ ] Collection created (Solana)
- [ ] Inscription service configured (Bitcoin)
- [ ] IPFS/Arweave configured
- [ ] Error handling tested
- [ ] Retry logic implemented
- [ ] Monitoring set up
