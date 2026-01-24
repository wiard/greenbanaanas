/**
 * Mock Bitcoin Adapter
 * Simulates Bitcoin Ordinals inscriptions
 */

import {
  ChainId,
  ChainCapability,
  ChainTransaction,
  BitcoinAdapter,
} from '../core/chains';
import { ContentHash } from '../core/hash';

export class MockBitcoinAdapter implements BitcoinAdapter {
  chainId = ChainId.BITCOIN;
  capabilities = [ChainCapability.IMMUTABLE_CANON];
  
  private inscriptions = new Map<string, ContentHash>();
  private txCounter = 0;
  
  async connect(): Promise<void> {
    console.log('🔗 Connected to Bitcoin (mock)');
  }
  
  async inscribe(contentHash: ContentHash): Promise<{
    inscription_id: string;
    tx_hash: string;
  }> {
    const inscriptionId = `i${this.txCounter}`;
    const txHash = this.generateTxHash();
    this.txCounter++;
    
    this.inscriptions.set(inscriptionId, contentHash);
    this.inscriptions.set(contentHash.hash, contentHash);
    
    console.log(`📝 Inscribed to Bitcoin: ${inscriptionId}`);
    
    return {
      inscription_id: inscriptionId,
      tx_hash: txHash,
    };
  }
  
  async getInscription(inscriptionId: string): Promise<ContentHash | null> {
    return this.inscriptions.get(inscriptionId) || null;
  }
  
  async anchor(contentHash: ContentHash): Promise<ChainTransaction> {
    const result = await this.inscribe(contentHash);
    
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
    return this.inscriptions.get(hash) || null;
  }
  
  async verify(txHash: string): Promise<boolean> {
    // Mock always returns true
    return true;
  }
  
  getExplorerUrl(txHash: string): string {
    return `https://ordinals.com/tx/${txHash}`;
  }
  
  async getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }> {
    return {
      amount: 0.001,
      currency: 'BTC',
    };
  }
  
  private generateTxHash(): string {
    return Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}
