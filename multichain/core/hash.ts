/**
 * Core Hash System for Greenbanaanas
 * 
 * Provides deterministic content hashing and addressing
 * used across all blockchains in the ecosystem.
 */

import crypto from 'crypto';

export const WORLD_ID = 'greenbanaanas:blockamotoverse';

/**
 * Content types that can be hashed and anchored
 */
export enum ContentType {
  WORLD_MANIFEST = 'WorldManifest',
  CANON_SNAPSHOT = 'CanonSnapshot',
  SCENARIO = 'Scenario',
  WORLD_OBJECT = 'WorldObject',
  IDENTITY = 'Identity',
  COLLECTIBLE = 'Collectible',
  OUTCOME = 'Outcome',
}

/**
 * Base interface for all content that can be hashed
 */
export interface HashableContent {
  type: ContentType;
  world_id: string;
  version: string;
  created_at: string;
  content: any;
}

/**
 * Result of hashing content
 */
export interface ContentHash {
  hash: string;
  content: HashableContent;
  links?: {
    ipfs?: string;
    arweave?: string;
    git?: string;
  };
}

/**
 * Canonical JSON serialization for deterministic hashing
 * Sorts keys recursively and removes whitespace
 */
export function canonicalJSON(obj: any): string {
  if (obj === null) return 'null';
  if (typeof obj !== 'object') return JSON.stringify(obj);
  
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalJSON).join(',') + ']';
  }
  
  const keys = Object.keys(obj).sort();
  const pairs = keys.map(key => {
    return `"${key}":${canonicalJSON(obj[key])}`;
  });
  
  return '{' + pairs.join(',') + '}';
}

/**
 * Compute SHA256 hash of content
 * Uses canonical JSON to ensure determinism
 */
export function computeHash(content: HashableContent): string {
  const canonical = canonicalJSON(content);
  const hash = crypto.createHash('sha256');
  hash.update(canonical, 'utf8');
  return hash.digest('hex').toLowerCase();
}

/**
 * Create a hashable content object with metadata
 */
export function createContent(
  type: ContentType,
  content: any,
  version: string = '1.0.0'
): HashableContent {
  return {
    type,
    world_id: WORLD_ID,
    version,
    created_at: new Date().toISOString(),
    content,
  };
}

/**
 * Hash content and return both hash and original
 */
export function hashContent(content: HashableContent): ContentHash {
  const hash = computeHash(content);
  return {
    hash,
    content,
  };
}

/**
 * Verify that a hash matches its content
 */
export function verifyHash(contentHash: ContentHash): boolean {
  const recomputed = computeHash(contentHash.content);
  return recomputed === contentHash.hash;
}

/**
 * Create a world manifest (Bitcoin Canon)
 */
export interface WorldManifest {
  world_name: string;
  description: string;
  rules: string[];
  origin_story: string;
  map_hash?: string;
  epoch: number;
}

export function createWorldManifest(manifest: WorldManifest): ContentHash {
  const content = createContent(ContentType.WORLD_MANIFEST, manifest);
  return hashContent(content);
}

/**
 * Create a scenario (Ethereum Rules)
 */
export interface Scenario {
  scenario_id: string;
  title: string;
  description: string;
  rules: any;
  participation_conditions: any;
  outcome_commitment: string;
}

export function createScenario(scenario: Scenario): ContentHash {
  const content = createContent(ContentType.SCENARIO, scenario);
  return hashContent(content);
}

/**
 * Create a world object (Sui Objects)
 */
export interface WorldObject {
  object_id: string;
  object_type: string;
  owner?: string;
  properties: any;
  state: any;
}

export function createWorldObject(obj: WorldObject): ContentHash {
  const content = createContent(ContentType.WORLD_OBJECT, obj);
  return hashContent(content);
}

/**
 * Create a burner phone identity (Cardano)
 */
export interface BurnerPhone {
  phone_id: string;
  issued_at: string;
  expires_at: string;
  trust_score: number;
  origin_hash: string;
  link_proofs: string[];
}

export function createBurnerPhone(phone: BurnerPhone): ContentHash {
  const content = createContent(ContentType.IDENTITY, phone);
  return hashContent(content);
}

/**
 * Create a collectible NFT (Solana)
 */
export interface Collectible {
  collectible_id: string;
  name: string;
  description: string;
  image_url: string;
  attributes: Record<string, any>;
  canon_hash: string;
}

export function createCollectible(collectible: Collectible): ContentHash {
  const content = createContent(ContentType.COLLECTIBLE, collectible);
  return hashContent(content);
}

/**
 * Create an outcome record
 */
export interface Outcome {
  outcome_id: string;
  scenario_hash: string;
  participants: string[];
  results: any;
  timestamp: string;
}

export function createOutcome(outcome: Outcome): ContentHash {
  const content = createContent(ContentType.OUTCOME, outcome);
  return hashContent(content);
}
