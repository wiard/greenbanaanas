/**
 * Mock Solana Adapter
 * Simulates Solana's high-throughput model for NFT collectibles
 */

import {
  ChainId,
  ChainCapability,
  ChainTransaction,
  SolanaAdapter,
} from '../core/chains';
import { ContentHash } from '../core/hash';

export class MockSolanaAdapter implements SolanaAdapter {
  chainId = ChainId.SOLANA;
  capabilities = [ChainCapability.MASS_COLLECTIBLES];
  
  private nfts = new Map<string, ContentHash>();
  private collections = new Map<string, {
    name: string;
    symbol: string;
    canon_hash: string;
  }>();
  private nftCounter = 0;
  
  async connect(): Promise<void> {
    console.log('🔗 Connected to Solana (mock)');
  }
  
  async mintNFT(contentHash: ContentHash): Promise<{
    mint_address: string;
    tx_hash: string;
  }> {
    const mintAddress = this.generateAddress();
    this.nfts.set(mintAddress, contentHash);
    const txHash = this.generateTxHash();
    
    console.log(`🎨 Minted NFT: ${mintAddress}`);
    
    return {
      mint_address: mintAddress,
      tx_hash: txHash,
    };
  }
  
  async createCollection(
    name: string,
    symbol: string,
    canonHash: string
  ): Promise<{
    collection_address: string;
    tx_hash: string;
  }> {
    const collectionAddress = this.generateAddress();
    this.collections.set(collectionAddress, {
      name,
      symbol,
      canon_hash: canonHash,
    });
    
    const txHash = this.generateTxHash();
    
    console.log(`📚 Created collection: ${name} (${symbol})`);
    
    return {
      collection_address: collectionAddress,
      tx_hash: txHash,
    };
  }
  
  async getNFT(mintAddress: string): Promise<ContentHash | null> {
    return this.nfts.get(mintAddress) || null;
  }
  
  async anchor(contentHash: ContentHash): Promise<ChainTransaction> {
    const result = await this.mintNFT(contentHash);
    
    return {
      chain_id: this.chainId,
      tx_hash: result.tx_hash,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(result.tx_hash),
    };
  }
  
  async retrieve(hash: string): Promise<ContentHash | null> {
    for (const [_, content] of this.nfts) {
      if (content.hash === hash) {
        return content;
      }
    }
    return null;
  }
  
  async verify(txHash: string): Promise<boolean> {
    return true;
  }
  
  getExplorerUrl(txHash: string): string {
    return `https://solscan.io/tx/${txHash}`;
  }
  
  async getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }> {
    return {
      amount: 0.01,
      currency: 'SOL',
    };
  }
  
  private generateTxHash(): string {
    return Array.from({ length: 88 }, () =>
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[
        Math.floor(Math.random() * 62)
      ]
    ).join('');
  }
  
  private generateAddress(): string {
    return Array.from({ length: 44 }, () =>
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[
        Math.floor(Math.random() * 62)
      ]
    ).join('');
  }
}
