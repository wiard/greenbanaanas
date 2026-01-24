/**
 * Greenbanaanas Multi-Chain Orchestrator
 * 
 * The brain that decides where content goes and coordinates cross-chain operations.
 * "One Application to Rule Them All"
 */

import {
  ContentHash,
  ContentType,
  WorldManifest,
  Scenario,
  WorldObject,
  BurnerPhone,
  Collectible,
  Outcome,
} from '../core/hash';

import {
  ChainId,
  ChainCapability,
  ChainAdapter,
  ChainRegistry,
  ChainTransaction,
  RoutingDecision,
  BitcoinAdapter,
  EthereumAdapter,
  SuiAdapter,
  CardanoAdapter,
  SolanaAdapter,
} from '../core/chains';

/**
 * Orchestrator configuration
 */
export interface OrchestratorConfig {
  autoRoute: boolean; // Automatically choose best chain
  confirmations: {
    bitcoin: number;
    ethereum: number;
    solana: number;
    cardano: number;
    sui: number;
  };
  storage: {
    ipfs?: string;
    arweave?: string;
  };
}

/**
 * Cross-chain anchor result
 */
export interface AnchorResult {
  primary: ChainTransaction;
  secondary?: ChainTransaction[];
  content_hash: string;
  routing: RoutingDecision;
  storage_links?: {
    ipfs?: string;
    arweave?: string;
  };
}

/**
 * The Orchestrator
 * 
 * Responsibilities:
 * 1. Route content to appropriate chains
 * 2. Handle cross-chain linking
 * 3. Manage storage layer
 * 4. Coordinate multi-chain operations
 */
export class Orchestrator {
  private chains: ChainRegistry;
  private config: OrchestratorConfig;
  private indexedContent: Map<string, AnchorResult> = new Map();
  
  constructor(chains: ChainRegistry, config: OrchestratorConfig) {
    this.chains = chains;
    this.config = config;
  }
  
  /**
   * Initialize all chain connections
   */
  async initialize(): Promise<void> {
    await Promise.all([
      this.chains.bitcoin.connect(),
      this.chains.ethereum.connect(),
      this.chains.sui.connect(),
      this.chains.cardano.connect(),
      this.chains.solana.connect(),
    ]);
    
    console.log('✅ All chains connected');
  }
  
  /**
   * Route content to the best chain based on type and purpose
   */
  private route(contentHash: ContentHash): RoutingDecision {
    const { type } = contentHash.content;
    
    // Routing logic based on content type
    switch (type) {
      case ContentType.WORLD_MANIFEST:
      case ContentType.CANON_SNAPSHOT:
        return {
          chain_id: ChainId.BITCOIN,
          reason: 'Canon requires maximum immutability and cultural legitimacy',
          estimated_cost: 0.001, // BTC
          estimated_time: '~30 minutes',
        };
        
      case ContentType.SCENARIO:
        return {
          chain_id: ChainId.ETHEREUM,
          reason: 'Scenarios require smart contract enforcement and auditability',
          estimated_cost: 0.01, // ETH
          estimated_time: '~2 minutes',
        };
        
      case ContentType.WORLD_OBJECT:
        return {
          chain_id: ChainId.SUI,
          reason: 'World objects need fast, mutable, object-centric storage',
          estimated_cost: 0.001, // SUI
          estimated_time: '~3 seconds',
        };
        
      case ContentType.IDENTITY:
        return {
          chain_id: ChainId.CARDANO,
          reason: 'Identities use EUTXO container pattern for privacy',
          estimated_cost: 0.5, // ADA
          estimated_time: '~30 seconds',
        };
        
      case ContentType.COLLECTIBLE:
        return {
          chain_id: ChainId.SOLANA,
          reason: 'Collectibles need low-cost, high-throughput minting',
          estimated_cost: 0.01, // SOL
          estimated_time: '~1 second',
        };
        
      case ContentType.OUTCOME:
        return {
          chain_id: ChainId.ETHEREUM,
          reason: 'Outcomes must be anchored with scenario proofs',
          estimated_cost: 0.005, // ETH
          estimated_time: '~2 minutes',
        };
        
      default:
        throw new Error(`Unknown content type: ${type}`);
    }
  }
  
  /**
   * Anchor content to appropriate chain(s)
   */
  async anchor(contentHash: ContentHash): Promise<AnchorResult> {
    const routing = this.route(contentHash);
    const chain = this.getChain(routing.chain_id);
    
    console.log(`📌 Anchoring ${contentHash.content.type} to ${routing.chain_id}`);
    console.log(`   Reason: ${routing.reason}`);
    
    // Primary anchor
    const primary = await chain.anchor(contentHash);
    
    // Store in distributed storage if configured
    const storage_links = await this.storeContent(contentHash);
    
    const result: AnchorResult = {
      primary,
      content_hash: contentHash.hash,
      routing,
      storage_links,
    };
    
    // Index for quick lookup
    this.indexedContent.set(contentHash.hash, result);
    
    console.log(`✅ Anchored: ${primary.tx_hash}`);
    console.log(`   Explorer: ${primary.explorer_url}`);
    
    return result;
  }
  
  /**
   * Anchor canon to Bitcoin and reference in other chains
   */
  async anchorCanon(manifest: WorldManifest): Promise<AnchorResult> {
    const contentHash = require('../core/hash').createWorldManifest(manifest);
    
    // Always goes to Bitcoin
    const btc = this.chains.bitcoin as BitcoinAdapter;
    const inscription = await btc.inscribe(contentHash);
    
    // Create reference transaction
    const primary: ChainTransaction = {
      chain_id: ChainId.BITCOIN,
      tx_hash: inscription.tx_hash,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: btc.getExplorerUrl(inscription.tx_hash),
    };
    
    const result: AnchorResult = {
      primary,
      content_hash: contentHash.hash,
      routing: {
        chain_id: ChainId.BITCOIN,
        reason: 'World canon',
        estimated_cost: 0.001,
        estimated_time: '~30 minutes',
      },
    };
    
    this.indexedContent.set(contentHash.hash, result);
    return result;
  }
  
  /**
   * Register scenario on Ethereum
   */
  async registerScenario(scenario: Scenario): Promise<AnchorResult> {
    const contentHash = require('../core/hash').createScenario(scenario);
    
    const eth = this.chains.ethereum as EthereumAdapter;
    const tx = await eth.registerScenario(contentHash.hash, contentHash);
    
    const result: AnchorResult = {
      primary: tx,
      content_hash: contentHash.hash,
      routing: {
        chain_id: ChainId.ETHEREUM,
        reason: 'Scenario registry',
        estimated_cost: 0.01,
        estimated_time: '~2 minutes',
      },
    };
    
    this.indexedContent.set(contentHash.hash, result);
    return result;
  }
  
  /**
   * Create world object on Sui
   */
  async createWorldObject(obj: WorldObject): Promise<AnchorResult> {
    const contentHash = require('../core/hash').createWorldObject(obj);
    
    const sui = this.chains.sui as SuiAdapter;
    const result = await sui.createObject(contentHash);
    
    const tx: ChainTransaction = {
      chain_id: ChainId.SUI,
      tx_hash: result.tx_hash,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: sui.getExplorerUrl(result.tx_hash),
    };
    
    const anchorResult: AnchorResult = {
      primary: tx,
      content_hash: contentHash.hash,
      routing: {
        chain_id: ChainId.SUI,
        reason: 'Live world object',
        estimated_cost: 0.001,
        estimated_time: '~3 seconds',
      },
    };
    
    this.indexedContent.set(contentHash.hash, anchorResult);
    return anchorResult;
  }
  
  /**
   * Mint burner phone on Cardano
   */
  async mintBurnerPhone(phone: BurnerPhone): Promise<AnchorResult> {
    const contentHash = require('../core/hash').createBurnerPhone(phone);
    
    const ada = this.chains.cardano as CardanoAdapter;
    const result = await ada.mintBurnerPhone(contentHash);
    
    const tx: ChainTransaction = {
      chain_id: ChainId.CARDANO,
      tx_hash: result.tx_hash,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: ada.getExplorerUrl(result.tx_hash),
    };
    
    const anchorResult: AnchorResult = {
      primary: tx,
      content_hash: contentHash.hash,
      routing: {
        chain_id: ChainId.CARDANO,
        reason: 'Burner phone identity',
        estimated_cost: 0.5,
        estimated_time: '~30 seconds',
      },
    };
    
    this.indexedContent.set(contentHash.hash, anchorResult);
    return anchorResult;
  }
  
  /**
   * Mint collectible on Solana
   */
  async mintCollectible(collectible: Collectible): Promise<AnchorResult> {
    const contentHash = require('../core/hash').createCollectible(collectible);
    
    const sol = this.chains.solana as SolanaAdapter;
    const result = await sol.mintNFT(contentHash);
    
    const tx: ChainTransaction = {
      chain_id: ChainId.SOLANA,
      tx_hash: result.tx_hash,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: sol.getExplorerUrl(result.tx_hash),
    };
    
    const anchorResult: AnchorResult = {
      primary: tx,
      content_hash: contentHash.hash,
      routing: {
        chain_id: ChainId.SOLANA,
        reason: 'Collectible NFT',
        estimated_cost: 0.01,
        estimated_time: '~1 second',
      },
    };
    
    this.indexedContent.set(contentHash.hash, anchorResult);
    return anchorResult;
  }
  
  /**
   * Retrieve content by hash from any chain
   */
  async retrieve(hash: string): Promise<ContentHash | null> {
    // Check local index first
    const indexed = this.indexedContent.get(hash);
    if (indexed) {
      const chain = this.getChain(indexed.primary.chain_id);
      return chain.retrieve(hash);
    }
    
    // Search all chains
    const results = await Promise.all([
      this.chains.bitcoin.retrieve(hash),
      this.chains.ethereum.retrieve(hash),
      this.chains.sui.retrieve(hash),
      this.chains.cardano.retrieve(hash),
      this.chains.solana.retrieve(hash),
    ]);
    
    return results.find((r: any) => r !== null) || null;
  }
  
  /**
   * Store content in distributed storage (IPFS/Arweave)
   */
  private async storeContent(contentHash: ContentHash): Promise<{
    ipfs?: string;
    arweave?: string;
  }> {
    const links: any = {};
    
    // In a real implementation, this would upload to IPFS/Arweave
    if (this.config.storage.ipfs) {
      // links.ipfs = await uploadToIPFS(contentHash);
      links.ipfs = `ipfs://Qm${contentHash.hash.substring(0, 44)}`;
    }
    
    if (this.config.storage.arweave) {
      // links.arweave = await uploadToArweave(contentHash);
      links.arweave = `ar://${contentHash.hash.substring(0, 43)}`;
    }
    
    return links;
  }
  
  /**
   * Get chain adapter by ID
   */
  private getChain(chainId: ChainId): ChainAdapter {
    switch (chainId) {
      case ChainId.BITCOIN:
        return this.chains.bitcoin;
      case ChainId.ETHEREUM:
        return this.chains.ethereum;
      case ChainId.SUI:
        return this.chains.sui;
      case ChainId.CARDANO:
        return this.chains.cardano;
      case ChainId.SOLANA:
        return this.chains.solana;
      default:
        throw new Error(`Unknown chain: ${chainId}`);
    }
  }
  
  /**
   * Get unified world view - all content indexed
   */
  getWorldView(): Map<string, AnchorResult> {
    return this.indexedContent;
  }
  
  /**
   * Get statistics
   */
  getStats() {
    const stats = {
      total_anchors: this.indexedContent.size,
      by_chain: {
        bitcoin: 0,
        ethereum: 0,
        sui: 0,
        cardano: 0,
        solana: 0,
      },
    };
    
    this.indexedContent.forEach(result => {
      stats.by_chain[result.primary.chain_id as keyof typeof stats.by_chain]++;
    });
    
    return stats;
  }
}
