/**
 * GREENBANAANAS ENGINE
 * 
 * Unified substrate for all manifestations
 * Philosophy: Build primitives that enable emergence
 */

import { getEnvironmentalEntities } from './primitives/environment.js';
import { computeAttentionMatrix } from './primitives/attention.js';
import { makeWorldState, worldTick } from './world/world.js';
import { orchestrator } from '../multichain/orchestrator/index.js';

// ============================================
// CORE ENGINE
// ============================================

class GreenbannanasEngine {
  constructor() {
    this.worldState = makeWorldState();
    this.tick = 0;
    this.manifestations = new Map();
    
    // Register default manifestations
    this.registerManifestation('automotoverse', {
      type: 'kinetic',
      blockchain: 'sui',
      nftType: 'living_entity'
    });
    
    this.registerManifestation('blockamotoverse', {
      type: 'spatial',
      blockchain: 'bitcoin',
      nftType: 'immutable_parcel'
    });
    
    this.registerManifestation('burnerphone', {
      type: 'identity',
      blockchain: 'cardano',
      nftType: 'rotating_identity'
    });
  }
  
  registerManifestation(name, config) {
    this.manifestations.set(name, config);
  }
  
  // ============================================
  // UNIVERSAL NFT MINTING
  // ============================================
  
  async mintNFT(nftData) {
    const manifestation = this.manifestations.get(nftData.manifestation);
    
    if (!manifestation) {
      throw new Error(`Unknown manifestation: ${nftData.manifestation}`);
    }
    
    // Route to optimal blockchain(s)
    switch(manifestation.nftType) {
      case 'living_entity':
        return this.mintLivingEntity(nftData);
      
      case 'immutable_parcel':
        return this.mintImmutableParcel(nftData);
      
      case 'rotating_identity':
        return this.mintRotatingIdentity(nftData);
      
      default:
        return this.mintGenericNFT(nftData);
    }
  }
  
  // ============================================
  // LIVING ENTITY (Automotoverse)
  // ============================================
  
  async mintLivingEntity(nftData) {
    console.log('🎨 Minting Living Entity on Sui...');
    
    // 1. Create living object on Sui
    const suiObject = await orchestrator.createWorldObject({
      object_id: `entity_${nftData.tokenId}`,
      object_type: 'AutomotoEntity',
      owner: nftData.owner,
      
      properties: {
        name: nftData.name,
        type: nftData.type,
        rarity: nftData.rarity,
        superpower: nftData.superpower
      },
      
      state: {
        attributes: nftData.attributes,
        attention_matrix: nftData.attentionMatrix,
        visual: nftData.visual,
        experience: {
          total_distance: 0,
          victories: 0,
          portals_visited: []
        }
      }
    });
    
    // 2. Mint ownership proof on Solana
    const solanaProof = await orchestrator.mintCollectible({
      collectible_id: nftData.tokenId,
      name: nftData.name,
      description: `Living entity: ${nftData.name}`,
      image_url: `ipfs://${nftData.imageHash}`,
      attributes: {
        ...nftData.attributes,
        rarity: nftData.rarity,
        sui_object_id: suiObject.object_id
      }
    });
    
    return {
      tokenId: nftData.tokenId,
      suiObject: suiObject.content_hash,
      solanaProof: solanaProof.content_hash,
      manifestation: 'automotoverse'
    };
  }
  
  // ============================================
  // IMMUTABLE PARCEL (Blockamotoverse)
  // ============================================
  
  async mintImmutableParcel(nftData) {
    console.log('🏗️ Minting Immutable Parcel on Bitcoin...');
    
    // 1. Inscribe on Bitcoin (permanent land record)
    const parcel = {
      parcel_id: nftData.tokenId,
      coordinates: nftData.coordinates,
      size: nftData.size,
      type: nftData.type,
      owner: nftData.owner,
      genesis_block: nftData.genesisBlock
    };
    
    const bitcoinInscription = await orchestrator.anchorCanon(parcel);
    
    // 2. Mint proof on Solana (for trading)
    const solanaProof = await orchestrator.mintCollectible({
      collectible_id: nftData.tokenId,
      name: `Parcel ${nftData.coordinates}`,
      description: `Immutable land in Blockamotoverse`,
      attributes: {
        coordinates: nftData.coordinates,
        size: nftData.size,
        bitcoin_inscription: bitcoinInscription.content_hash
      }
    });
    
    return {
      tokenId: nftData.tokenId,
      bitcoinInscription: bitcoinInscription.content_hash,
      solanaProof: solanaProof.content_hash,
      manifestation: 'blockamotoverse'
    };
  }
  
  // ============================================
  // ROTATING IDENTITY (Burner Phone)
  // ============================================
  
  async mintRotatingIdentity(nftData) {
    console.log('📱 Minting Rotating Identity on Cardano...');
    
    const phone = await orchestrator.mintBurnerPhone({
      phone_id: nftData.tokenId,
      issued_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString(),
      trust_score: 0,
      origin_hash: nftData.canonHash,
      link_proofs: []
    });
    
    return {
      tokenId: nftData.tokenId,
      cardanoPhone: phone.content_hash,
      manifestation: 'burnerphone'
    };
  }
  
  // ============================================
  // WORLD TICK (Unified)
  // ============================================
  
  step() {
    this.tick += 1;
    worldTick(this.worldState);
    
    // All manifestations share the same world tick
    return {
      tick: this.tick,
      worldState: this.worldState
    };
  }
  
  // ============================================
  // UNIFIED STATE (All Manifestations)
  // ============================================
  
  getUnifiedState() {
    return {
      tick: this.tick,
      worldState: this.worldState,
      manifestations: Array.from(this.manifestations.keys()),
      primitives: {
        environment: getEnvironmentalEntities(this.tick),
        attention: 'available',
        stress: this.worldState.zones,
        blockchain: 'multi-chain',
        ai: 'transformer'
      }
    };
  }
}

// Export singleton
export const engine = new GreenbannanasEngine();
