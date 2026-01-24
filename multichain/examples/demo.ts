/**
 * Greenbanaanas Multi-Chain Demo
 * 
 * Demonstrates the five-step execution plan:
 * 1. Canon on Bitcoin
 * 2. Scenarios on Ethereum
 * 3. World Objects on Sui
 * 4. Burner Phones on Cardano
 * 5. Collectibles on Solana
 */

import { Orchestrator } from '../orchestrator';
import { ChainRegistry } from '../core/chains';
import { MockBitcoinAdapter } from '../chains/bitcoin';
import { MockEthereumAdapter } from '../chains/ethereum';
import { MockSuiAdapter } from '../chains/sui';
import { MockCardanoAdapter } from '../chains/cardano';
import { MockSolanaAdapter } from '../chains/solana';

import {
  WorldManifest,
  Scenario,
  WorldObject,
  BurnerPhone,
  Collectible,
} from '../core/hash';

async function runDemo() {
  console.log('🌍 Greenbanaanas Multi-Chain Orchestrator Demo\n');
  console.log('═══════════════════════════════════════════════\n');
  
  // Initialize chain adapters
  const chains: ChainRegistry = {
    bitcoin: new MockBitcoinAdapter(),
    ethereum: new MockEthereumAdapter(),
    sui: new MockSuiAdapter(),
    cardano: new MockCardanoAdapter(),
    solana: new MockSolanaAdapter(),
  };
  
  // Create orchestrator
  const orchestrator = new Orchestrator(chains, {
    autoRoute: true,
    confirmations: {
      bitcoin: 6,
      ethereum: 12,
      solana: 32,
      cardano: 15,
      sui: 1,
    },
    storage: {
      ipfs: 'https://ipfs.io',
      arweave: 'https://arweave.net',
    },
  });
  
  // Initialize all chains
  await orchestrator.initialize();
  console.log('\n');
  
  // ═══════════════════════════════════════════════════════════════
  // STEP 1: Establish the Canon (Bitcoin)
  // ═══════════════════════════════════════════════════════════════
  console.log('📜 STEP 1: Establish the Canon (Bitcoin)\n');
  
  const worldManifest: WorldManifest = {
    world_name: 'Greenbanaanas: Blockamotoverse',
    description: 'A living world where NFTs are autonomous AI entities',
    rules: [
      'All world elements are hash-addressed',
      'Canon is immutable once anchored',
      'Players own their data',
      'AI entities evolve through gameplay',
    ],
    origin_story: `In the year 2042, a mysterious portal opened between the digital 
      and physical realms. Through this portal emerged the Blockamotoverse, a world 
      where thoughts become code and code becomes life.`,
    epoch: 1,
  };
  
  const canonResult = await orchestrator.anchorCanon(worldManifest);
  console.log(`✅ Canon anchored to Bitcoin`);
  console.log(`   Hash: ${canonResult.content_hash}`);
  console.log(`   TX: ${canonResult.primary.tx_hash}\n`);
  
  // ═══════════════════════════════════════════════════════════════
  // STEP 2: Encode Rules & Scenarios (Ethereum)
  // ═══════════════════════════════════════════════════════════════
  console.log('📋 STEP 2: Encode Rules & Scenarios (Ethereum)\n');
  
  const scenario: Scenario = {
    scenario_id: 'quest_001',
    title: 'The First Portal',
    description: 'Navigate through the initial portal and discover your AI companion',
    rules: {
      min_players: 1,
      max_players: 4,
      duration_minutes: 30,
      success_conditions: ['portal_opened', 'companion_found'],
    },
    participation_conditions: {
      min_trust_score: 0,
      required_items: [],
    },
    outcome_commitment: 'Winner receives Portal Key NFT',
  };
  
  const scenarioResult = await orchestrator.registerScenario(scenario);
  console.log(`✅ Scenario registered on Ethereum`);
  console.log(`   Hash: ${scenarioResult.content_hash}`);
  console.log(`   TX: ${scenarioResult.primary.tx_hash}\n`);
  
  // ═══════════════════════════════════════════════════════════════
  // STEP 3: Run the Living World (Sui)
  // ═══════════════════════════════════════════════════════════════
  console.log('🎮 STEP 3: Run the Living World (Sui)\n');
  
  const worldObject: WorldObject = {
    object_id: 'avatar_alice',
    object_type: 'Avatar',
    owner: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    properties: {
      name: 'Alice',
      level: 1,
      class: 'Explorer',
    },
    state: {
      location: 'portal_entrance',
      health: 100,
      energy: 100,
    },
  };
  
  const objectResult = await orchestrator.createWorldObject(worldObject);
  console.log(`✅ World object created on Sui`);
  console.log(`   Hash: ${objectResult.content_hash}`);
  console.log(`   TX: ${objectResult.primary.tx_hash}\n`);
  
  // ═══════════════════════════════════════════════════════════════
  // STEP 4: Distribute Identity (Cardano)
  // ═══════════════════════════════════════════════════════════════
  console.log('📱 STEP 4: Distribute Identity (Cardano)\n');
  
  const burnerPhone: BurnerPhone = {
    phone_id: 'phone_alice_001',
    issued_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    trust_score: 50,
    origin_hash: canonResult.content_hash,
    link_proofs: [scenarioResult.content_hash],
  };
  
  const phoneResult = await orchestrator.mintBurnerPhone(burnerPhone);
  console.log(`✅ Burner phone minted on Cardano`);
  console.log(`   Hash: ${phoneResult.content_hash}`);
  console.log(`   TX: ${phoneResult.primary.tx_hash}\n`);
  
  // ═══════════════════════════════════════════════════════════════
  // STEP 5: Distribute Assets (Solana)
  // ═══════════════════════════════════════════════════════════════
  console.log('🎨 STEP 5: Distribute Assets (Solana)\n');
  
  const collectible: Collectible = {
    collectible_id: 'badge_first_portal',
    name: 'First Portal Explorer Badge',
    description: 'Awarded to those brave enough to step through the first portal',
    image_url: 'ipfs://QmPortalBadge001',
    attributes: {
      rarity: 'Legendary',
      series: 'Genesis',
      achievement: 'First Portal',
    },
    canon_hash: canonResult.content_hash,
  };
  
  const nftResult = await orchestrator.mintCollectible(collectible);
  console.log(`✅ Collectible minted on Solana`);
  console.log(`   Hash: ${nftResult.content_hash}`);
  console.log(`   TX: ${nftResult.primary.tx_hash}\n`);
  
  // ═══════════════════════════════════════════════════════════════
  // Final Report
  // ═══════════════════════════════════════════════════════════════
  console.log('═══════════════════════════════════════════════\n');
  console.log('📊 ORCHESTRATION COMPLETE\n');
  
  const stats = orchestrator.getStats();
  console.log(`Total anchors: ${stats.total_anchors}`);
  console.log(`\nBy chain:`);
  console.log(`  Bitcoin:  ${stats.by_chain.bitcoin} (Canon)`);
  console.log(`  Ethereum: ${stats.by_chain.ethereum} (Scenarios)`);
  console.log(`  Sui:      ${stats.by_chain.sui} (World Objects)`);
  console.log(`  Cardano:  ${stats.by_chain.cardano} (Identities)`);
  console.log(`  Solana:   ${stats.by_chain.solana} (Collectibles)`);
  
  console.log('\n✅ One Application - Multiple Chains - Zero Complexity for Players\n');
  
  // Show world view
  console.log('🗺️  Unified World View:\n');
  const worldView = orchestrator.getWorldView();
  worldView.forEach((result, hash) => {
    console.log(`  ${result.primary.chain_id.toUpperCase()}: ${hash.substring(0, 16)}...`);
  });
  
  console.log('\n═══════════════════════════════════════════════\n');
  console.log('🎯 Result: Greenbanaanas is now chain-orchestrated infrastructure,');
  console.log('   not just a product. A world that survives its creators.\n');
}

// Run the demo
runDemo().catch(console.error);
