/**
 * Mock Sui Adapter
 * Simulates Sui's object-centric model for world objects
 */

import {
  ChainId,
  ChainCapability,
  ChainTransaction,
  SuiAdapter,
} from '../core/chains';
import { ContentHash } from '../core/hash';

export class MockSuiAdapter implements SuiAdapter {
  chainId = ChainId.SUI;
  capabilities = [ChainCapability.REAL_TIME_OBJECTS];
  
  private objects = new Map<string, ContentHash>();
  private objectCounter = 0;
  
  async connect(): Promise<void> {
    console.log('🔗 Connected to Sui (mock)');
  }
  
  async createObject(contentHash: ContentHash): Promise<{
    object_id: string;
    tx_hash: string;
  }> {
    const objectId = `0x${this.objectCounter.toString(16).padStart(64, '0')}`;
    this.objectCounter++;
    
    this.objects.set(objectId, contentHash);
    const txHash = this.generateTxHash();
    
    console.log(`🎮 Created Sui object: ${objectId}`);
    
    return {
      object_id: objectId,
      tx_hash: txHash,
    };
  }
  
  async updateObject(
    objectId: string,
    newState: any
  ): Promise<ChainTransaction> {
    const existing = this.objects.get(objectId);
    if (!existing) {
      throw new Error(`Object not found: ${objectId}`);
    }
    
    // Update state
    existing.content.content.state = newState;
    const txHash = this.generateTxHash();
    
    console.log(`🔄 Updated Sui object: ${objectId}`);
    
    return {
      chain_id: this.chainId,
      tx_hash: txHash,
      timestamp: new Date().toISOString(),
      content_hash: existing.hash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(txHash),
    };
  }
  
  async transferObject(
    objectId: string,
    newOwner: string
  ): Promise<ChainTransaction> {
    const existing = this.objects.get(objectId);
    if (!existing) {
      throw new Error(`Object not found: ${objectId}`);
    }
    
    existing.content.content.owner = newOwner;
    const txHash = this.generateTxHash();
    
    console.log(`📦 Transferred Sui object: ${objectId} → ${newOwner}`);
    
    return {
      chain_id: this.chainId,
      tx_hash: txHash,
      timestamp: new Date().toISOString(),
      content_hash: existing.hash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(txHash),
    };
  }
  
  async getObject(objectId: string): Promise<ContentHash | null> {
    return this.objects.get(objectId) || null;
  }
  
  async anchor(contentHash: ContentHash): Promise<ChainTransaction> {
    const result = await this.createObject(contentHash);
    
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
    for (const [_, content] of this.objects) {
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
    return `https://suiexplorer.com/txblock/${txHash}`;
  }
  
  async getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }> {
    return {
      amount: 0.001,
      currency: 'SUI',
    };
  }
  
  private generateTxHash(): string {
    return Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}
