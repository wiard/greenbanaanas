/**
 * Mock Cardano Adapter
 * Simulates Cardano's EUTXO model for burner phone identities
 */

import {
  ChainId,
  ChainCapability,
  ChainTransaction,
  CardanoAdapter,
} from '../core/chains';
import { ContentHash } from '../core/hash';

export class MockCardanoAdapter implements CardanoAdapter {
  chainId = ChainId.CARDANO;
  capabilities = [ChainCapability.IDENTITY_CONTAINERS];
  
  private phones = new Map<string, ContentHash>();
  private phoneCounter = 0;
  
  async connect(): Promise<void> {
    console.log('🔗 Connected to Cardano (mock)');
  }
  
  async mintBurnerPhone(contentHash: ContentHash): Promise<{
    token_id: string;
    tx_hash: string;
  }> {
    const tokenId = `phone_${this.phoneCounter}`;
    this.phoneCounter++;
    
    this.phones.set(tokenId, contentHash);
    const txHash = this.generateTxHash();
    
    console.log(`📱 Minted burner phone: ${tokenId}`);
    
    return {
      token_id: tokenId,
      tx_hash: txHash,
    };
  }
  
  async rotateBurnerPhone(
    oldTokenId: string,
    newContentHash: ContentHash
  ): Promise<{
    new_token_id: string;
    tx_hash: string;
  }> {
    const oldPhone = this.phones.get(oldTokenId);
    if (!oldPhone) {
      throw new Error(`Phone not found: ${oldTokenId}`);
    }
    
    // Burn old phone (consume UTXO)
    this.phones.delete(oldTokenId);
    
    // Mint new phone
    const result = await this.mintBurnerPhone(newContentHash);
    
    console.log(`🔄 Rotated burner phone: ${oldTokenId} → ${result.token_id}`);
    
    return { new_token_id: result.token_id, tx_hash: result.tx_hash };
  }
  
  async burnBurnerPhone(tokenId: string): Promise<ChainTransaction> {
    const phone = this.phones.get(tokenId);
    if (!phone) {
      throw new Error(`Phone not found: ${tokenId}`);
    }
    
    this.phones.delete(tokenId);
    const txHash = this.generateTxHash();
    
    console.log(`🔥 Burned burner phone: ${tokenId}`);
    
    return {
      chain_id: this.chainId,
      tx_hash: txHash,
      timestamp: new Date().toISOString(),
      content_hash: phone.hash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(txHash),
    };
  }
  
  async getBurnerPhone(tokenId: string): Promise<ContentHash | null> {
    return this.phones.get(tokenId) || null;
  }
  
  async anchor(contentHash: ContentHash): Promise<ChainTransaction> {
    const result = await this.mintBurnerPhone(contentHash);
    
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
    for (const [_, content] of this.phones) {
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
    return `https://cardanoscan.io/transaction/${txHash}`;
  }
  
  async getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }> {
    return {
      amount: 0.5,
      currency: 'ADA',
    };
  }
  
  private generateTxHash(): string {
    return Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}
