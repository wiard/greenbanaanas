/**
 * Chain Interfaces for Multi-Chain Orchestration
 * 
 * Defines the contract each chain adapter must implement
 */

import { ContentHash, ContentType } from './hash';

/**
 * Chain identifiers
 */
export enum ChainId {
  BITCOIN = 'btc',
  ETHEREUM = 'eth',
  SOLANA = 'sol',
  CARDANO = 'ada',
  SUI = 'sui',
}

/**
 * Chain capabilities - what each chain is good at
 */
export enum ChainCapability {
  IMMUTABLE_CANON = 'immutable_canon',
  SMART_CONTRACTS = 'smart_contracts',
  REAL_TIME_OBJECTS = 'real_time_objects',
  IDENTITY_CONTAINERS = 'identity_containers',
  MASS_COLLECTIBLES = 'mass_collectibles',
}

/**
 * Transaction result from any chain
 */
export interface ChainTransaction {
  chain_id: ChainId;
  tx_hash: string;
  block_height?: number;
  timestamp: string;
  content_hash: string;
  status: 'pending' | 'confirmed' | 'failed';
  explorer_url?: string;
}

/**
 * Base interface all chain adapters must implement
 */
export interface ChainAdapter {
  /**
   * Chain identifier
   */
  chainId: ChainId;
  
  /**
   * What this chain is good at
   */
  capabilities: ChainCapability[];
  
  /**
   * Initialize connection to chain
   */
  connect(): Promise<void>;
  
  /**
   * Anchor a content hash to this chain
   */
  anchor(contentHash: ContentHash): Promise<ChainTransaction>;
  
  /**
   * Retrieve content by hash
   */
  retrieve(hash: string): Promise<ContentHash | null>;
  
  /**
   * Verify a transaction exists and is confirmed
   */
  verify(txHash: string): Promise<boolean>;
  
  /**
   * Get chain-specific explorer URL
   */
  getExplorerUrl(txHash: string): string;
  
  /**
   * Get estimated cost for anchoring
   */
  getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }>;
}

/**
 * Bitcoin-specific interface for canon storage
 */
export interface BitcoinAdapter extends ChainAdapter {
  /**
   * Inscribe content as Ordinal
   */
  inscribe(contentHash: ContentHash): Promise<{
    inscription_id: string;
    tx_hash: string;
  }>;
  
  /**
   * Get inscription by ID
   */
  getInscription(inscriptionId: string): Promise<ContentHash | null>;
}

/**
 * Ethereum-specific interface for scenarios
 */
export interface EthereumAdapter extends ChainAdapter {
  /**
   * Deploy scenario registry contract
   */
  deployRegistry(): Promise<string>;
  
  /**
   * Register a scenario
   */
  registerScenario(
    scenarioHash: string,
    contentHash: ContentHash
  ): Promise<ChainTransaction>;
  
  /**
   * Commit an outcome
   */
  commitOutcome(
    scenarioHash: string,
    outcomeHash: string
  ): Promise<ChainTransaction>;
  
  /**
   * Get scenario details
   */
  getScenario(scenarioHash: string): Promise<{
    content_hash: string;
    owner: string;
    version: string;
    active: boolean;
  } | null>;
}

/**
 * Sui-specific interface for world objects
 */
export interface SuiAdapter extends ChainAdapter {
  /**
   * Create a new world object
   */
  createObject(contentHash: ContentHash): Promise<{
    object_id: string;
    tx_hash: string;
  }>;
  
  /**
   * Update object state
   */
  updateObject(
    objectId: string,
    newState: any
  ): Promise<ChainTransaction>;
  
  /**
   * Transfer object ownership
   */
  transferObject(
    objectId: string,
    newOwner: string
  ): Promise<ChainTransaction>;
  
  /**
   * Get object by ID
   */
  getObject(objectId: string): Promise<ContentHash | null>;
}

/**
 * Cardano-specific interface for burner phones
 */
export interface CardanoAdapter extends ChainAdapter {
  /**
   * Mint a new burner phone token
   */
  mintBurnerPhone(contentHash: ContentHash): Promise<{
    token_id: string;
    tx_hash: string;
  }>;
  
  /**
   * Rotate (burn old, mint new) burner phone
   */
  rotateBurnerPhone(
    oldTokenId: string,
    newContentHash: ContentHash
  ): Promise<{
    new_token_id: string;
    tx_hash: string;
  }>;
  
  /**
   * Burn (destroy) burner phone
   */
  burnBurnerPhone(tokenId: string): Promise<ChainTransaction>;
  
  /**
   * Get burner phone details
   */
  getBurnerPhone(tokenId: string): Promise<ContentHash | null>;
}

/**
 * Solana-specific interface for collectibles
 */
export interface SolanaAdapter extends ChainAdapter {
  /**
   * Mint a new NFT collectible
   */
  mintNFT(contentHash: ContentHash): Promise<{
    mint_address: string;
    tx_hash: string;
  }>;
  
  /**
   * Create a collection
   */
  createCollection(
    name: string,
    symbol: string,
    canonHash: string
  ): Promise<{
    collection_address: string;
    tx_hash: string;
  }>;
  
  /**
   * Get NFT metadata
   */
  getNFT(mintAddress: string): Promise<ContentHash | null>;
}

/**
 * Registry of all chain adapters
 */
export interface ChainRegistry {
  bitcoin: BitcoinAdapter;
  ethereum: EthereumAdapter;
  sui: SuiAdapter;
  cardano: CardanoAdapter;
  solana: SolanaAdapter;
}

/**
 * Routing decision for where to anchor content
 */
export interface RoutingDecision {
  chain_id: ChainId;
  reason: string;
  estimated_cost: number;
  estimated_time: string;
}
