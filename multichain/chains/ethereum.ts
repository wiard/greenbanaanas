/**
 * Mock Ethereum Adapter
 * Simulates Ethereum smart contracts for scenarios
 */

import {
  ChainId,
  ChainCapability,
  ChainTransaction,
  EthereumAdapter,
} from '../core/chains';
import { ContentHash } from '../core/hash';

interface ScenarioRecord {
  content_hash: string;
  owner: string;
  version: string;
  active: boolean;
  registered_at: string;
}

export class MockEthereumAdapter implements EthereumAdapter {
  chainId = ChainId.ETHEREUM;
  capabilities = [ChainCapability.SMART_CONTRACTS];
  
  private scenarios = new Map<string, ScenarioRecord>();
  private outcomes = new Map<string, string>();
  private registry: string = '0x0000000000000000000000000000000000000000';
  private txCounter = 0;
  
  async connect(): Promise<void> {
    console.log('🔗 Connected to Ethereum (mock)');
  }
  
  async deployRegistry(): Promise<string> {
    this.registry = this.generateAddress();
    console.log(`📜 Deployed Scenario Registry: ${this.registry}`);
    return this.registry;
  }
  
  async registerScenario(
    scenarioHash: string,
    contentHash: ContentHash
  ): Promise<ChainTransaction> {
    const record: ScenarioRecord = {
      content_hash: contentHash.hash,
      owner: this.generateAddress(),
      version: contentHash.content.version,
      active: true,
      registered_at: new Date().toISOString(),
    };
    
    this.scenarios.set(scenarioHash, record);
    const txHash = this.generateTxHash();
    
    console.log(`📋 Registered scenario: ${scenarioHash}`);
    
    return {
      chain_id: this.chainId,
      tx_hash: txHash,
      block_height: this.txCounter++,
      timestamp: new Date().toISOString(),
      content_hash: contentHash.hash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(txHash),
    };
  }
  
  async commitOutcome(
    scenarioHash: string,
    outcomeHash: string
  ): Promise<ChainTransaction> {
    this.outcomes.set(scenarioHash, outcomeHash);
    const txHash = this.generateTxHash();
    
    console.log(`✅ Committed outcome for scenario: ${scenarioHash}`);
    
    return {
      chain_id: this.chainId,
      tx_hash: txHash,
      block_height: this.txCounter++,
      timestamp: new Date().toISOString(),
      content_hash: outcomeHash,
      status: 'confirmed',
      explorer_url: this.getExplorerUrl(txHash),
    };
  }
  
  async getScenario(scenarioHash: string): Promise<{
    content_hash: string;
    owner: string;
    version: string;
    active: boolean;
  } | null> {
    return this.scenarios.get(scenarioHash) || null;
  }
  
  async anchor(contentHash: ContentHash): Promise<ChainTransaction> {
    return this.registerScenario(contentHash.hash, contentHash);
  }
  
  async retrieve(hash: string): Promise<ContentHash | null> {
    const scenario = this.scenarios.get(hash);
    if (!scenario) return null;
    
    // Would fetch actual content from storage
    return null;
  }
  
  async verify(txHash: string): Promise<boolean> {
    return true;
  }
  
  getExplorerUrl(txHash: string): string {
    return `https://etherscan.io/tx/${txHash}`;
  }
  
  async getEstimatedCost(contentHash: ContentHash): Promise<{
    amount: number;
    currency: string;
  }> {
    return {
      amount: 0.01,
      currency: 'ETH',
    };
  }
  
  private generateTxHash(): string {
    return '0x' + Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
  
  private generateAddress(): string {
    return '0x' + Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}
