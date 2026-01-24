/**
 * Greenbanaanas Multi-Chain Orchestrator
 * Main entry point
 */

// Core
export * from './core/hash';
export * from './core/chains';

// Orchestrator
export { Orchestrator, OrchestratorConfig, AnchorResult } from './orchestrator';

// Chain Adapters (Mock implementations)
export { MockBitcoinAdapter } from './chains/bitcoin';
export { MockEthereumAdapter } from './chains/ethereum';
export { MockSuiAdapter } from './chains/sui';
export { MockCardanoAdapter } from './chains/cardano';
export { MockSolanaAdapter } from './chains/solana';

// Version
export const VERSION = '1.0.0';
export const WORLD_ID = 'greenbanaanas:blockamotoverse';
