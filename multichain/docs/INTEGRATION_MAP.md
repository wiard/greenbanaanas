# 🔗 Greenbanaanas → Multi-Chain Integration Map

## Complete Conceptuele Mapping

| Jouw Concept | Huidige Locatie | Multi-Chain | Status | Wat ontbreekt |
|--------------|-----------------|-------------|---------|---------------|
| **Blockamotoverse** | `/blockamotoverse/` | Bitcoin (Canon) | ⚠️ Partial | Genesis definition → Chain |
| **Automotoverse** | `/portals/automotoverse/` | Sui (AI entities) | ✅ Bestaat | Chain integration hooks |
| **Burner Phones** | `/portals/burnerphone/` | Cardano (Privacy) | ✅ Bestaat | Chain integration hooks |
| **Quest Terminal** | `/portals/quest-terminal/` | Ethereum (Scenarios) | ✅ Bestaat | Chain integration hooks |
| **NFTs** | ❌ Geen aparte portal | Solana (Achievements) | ❌ Ontbreekt | Reward system bouwen |
| **Player State** | `/server/entities.js` + `/server/world/` | Sui (Avatars) | ✅ Bestaat | Chain sync layer |
| **World Engine** | `/portals/worldengine/` + `/server/world/` | Sui (State) | ✅ Bestaat | Chain sync layer |

---

## 1️⃣ Blockamotoverse → Bitcoin (Canon)

### Wat het is
De **grondwet** van je wereld. De fundamentele regels, origin story, en world definition.

### Huidige locatie
```
/blockamotoverse/
├── Blockamotoverse.jsx          # Visual representation
├── Blockamotoverse_Vision.docx  # Vision document
└── index.html                   # Deployed version
```

### Wat ontbreekt
Een **genesis.json** dat de canon definieert voor Bitcoin inscription.

### Hook Point: `/blockamotoverse/canon.js` (CREATE THIS)

```javascript
// blockamotoverse/canon.js
import { orchestrator } from '../multichain';

export const BLOCKAMOTOVERSE_CANON = {
  world_name: "Greenbanaanas: Blockamotoverse",
  version: "1.0.0",
  epoch: 1,
  
  rules: [
    "AI entities (NFTs) evolve through player interaction",
    "Stress mechanics govern world physics (scarcity, time, information, risk, trust, moral)",
    "Transformer attention drives entity behavior",
    "Weather and time-of-day affect gameplay dynamics",
    "Players own their data, entities, and progress"
  ],
  
  origin_story: `
    In 2042, a mysterious portal opened between the digital and physical realms.
    Through this portal emerged the Blockamotoverse, where automotive entities
    became living, evolving beings powered by transformer neural networks.
    
    Each entity carries an attention matrix—learning, adapting, evolving based
    on driver choices, weather patterns, and the ever-present stress of six
    fundamental forces.
  `,
  
  mechanics: {
    stress_dimensions: ["scarcity", "time", "information", "risk", "trust", "moral"],
    time_cycle: 400,  // ticks for full day/night
    weather_cycle: 200,
    entity_types: ["electric", "gas", "hydrogen", "hybrid", "classic", "ai"]
  },
  
  infrastructure: {
    zones: ["A", "B", "C"],
    track_elements: ["curves", "straights", "hills"],
    services: ["chargers", "gas_stations", "hydrogen_stations"],
    culture: ["festivals", "museums", "meetups"]
  }
};

// Anchor canon to Bitcoin (do this once per season/epoch)
export async function anchorCanonToBitcoin() {
  const result = await orchestrator.anchorCanon(BLOCKAMOTOVERSE_CANON);
  console.log('✅ Canon anchored to Bitcoin:', result.content_hash);
  return result;
}
```

### When to use
- **Season 1 Launch**: Anchor the genesis canon
- **Major updates**: New mechanics, rule changes
- **Epoch transitions**: End of season/year

---

## 2️⃣ Automotoverse → Sui (AI Entities as Living Objects)

### Wat het is
AI entities that are **living NFTs**—mutable, evolving, with attention matrices.

### Huidige locatie
```
/portals/automotoverse/
├── pages/           # Next.js app
└── [entity logic]   # Need to see

/server/entities.js  # "Tokens in transformer sense"
├── getTimeOfDay()
├── getWeather()
└── Track elements, infrastructure, culture
```

### Filosofische mapping
```
Server entities.js = Token embeddings
Portal automotoverse = Visual interface
Sui objects = On-chain living entities
```

### Hook Point: `/server/entities.js` → Sui

**Add to bottom of `/server/entities.js`:**

```javascript
// ========================================
// MULTI-CHAIN INTEGRATION
// ========================================

import { orchestrator } from '../multichain';

/**
 * Create a living entity on Sui
 * This is a "token" in the transformer sense, now on-chain
 */
export async function createEntityOnSui(entityData) {
  const entity = {
    object_id: `entity_${entityData.id}`,
    object_type: 'AutomotoEntity',
    owner: entityData.ownerId,
    
    properties: {
      type: entityData.type,        // electric, gas, hydrogen, etc.
      class: entityData.class,      // performance, efficiency, classic
      tags: entityData.tags,        // array of characteristics
      genesis_tick: entityData.tick // when it was born
    },
    
    state: {
      attention_matrix: entityData.attentionMatrix,
      stress_sensitivity: {
        scarcity: entityData.scarcity || 0.5,
        time: entityData.time || 0.5,
        information: entityData.information || 0.5,
        risk: entityData.risk || 0.5,
        trust: entityData.trust || 0.5,
        moral: entityData.moral || 0.5
      },
      performance: {
        speed: entityData.speed,
        handling: entityData.handling,
        range: entityData.range
      },
      experience: {
        total_ticks: 0,
        weather_exposure: {},
        track_mastery: {}
      }
    }
  };
  
  // Create on Sui
  const result = await orchestrator.createWorldObject(entity);
  console.log(`🎮 Entity created on Sui: ${result.content_hash}`);
  
  return result;
}

/**
 * Update entity state after gameplay
 */
export async function updateEntityOnSui(entityId, updates) {
  const sui = orchestrator.chains.sui;
  
  // Update the living object
  await sui.updateObject(entityId, {
    attention_matrix: updates.attentionMatrix,
    stress_sensitivity: updates.stressSensitivity,
    performance: updates.performance,
    experience: updates.experience
  });
  
  console.log(`🔄 Entity updated on Sui: ${entityId}`);
}
```

### When to use
- **Entity creation**: When player mints/acquires new entity
- **After gameplay**: Update attention matrix, experience
- **Evolution events**: Major changes in entity behavior

---

## 3️⃣ Burner Phones → Cardano (Privacy Layer)

### Wat het is
Privacy-preserving player identities that rotate monthly.

### Huidige locatie
```
/portals/burnerphone/
├── app/
├── components/
└── [existing burner phone UI]
```

### Hook Point: `/portals/burnerphone/app/` (ADD TO EXISTING)

**Create `/portals/burnerphone/lib/cardano-integration.js`:**

```javascript
import { orchestrator } from '../../../multichain';

/**
 * Issue a new burner phone identity
 */
export async function issueBurnerPhone(playerId, canonHash) {
  const phone = {
    phone_id: `phone_${playerId}_${Date.now()}`,
    issued_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString(), // 30 days
    trust_score: 0, // Starts at 0, increases with verified play
    origin_hash: canonHash, // Links to world canon
    link_proofs: [] // Will collect quest completions
  };
  
  const result = await orchestrator.mintBurnerPhone(phone);
  console.log('📱 Burner phone issued:', result.content_hash);
  
  return {
    phoneId: phone.phone_id,
    txHash: result.primary.tx_hash,
    expiresAt: phone.expires_at
  };
}

/**
 * Rotate burner phone for privacy
 */
export async function rotateBurnerPhone(oldPhoneId, trustScore, linkProofs) {
  const cardano = orchestrator.chains.cardano;
  
  const newPhone = {
    phone_id: `phone_${Date.now()}`,
    issued_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString(),
    trust_score: trustScore, // Preserved from old phone
    origin_hash: canonHash,
    link_proofs: linkProofs // Proof history
  };
  
  const result = await cardano.rotateBurnerPhone(oldPhoneId, newPhone);
  console.log('🔄 Phone rotated:', result.new_token_id);
  
  return result;
}

/**
 * Increase trust score after verified action
 */
export async function increaseTrustScore(phoneId, questHash) {
  // Get current phone
  const cardano = orchestrator.chains.cardano;
  const currentPhone = await cardano.getBurnerPhone(phoneId);
  
  if (!currentPhone) return;
  
  // Increase trust
  const newTrustScore = Math.min(100, currentPhone.content.trust_score + 5);
  const newLinkProofs = [...currentPhone.content.link_proofs, questHash];
  
  // Rotate with increased trust
  await rotateBurnerPhone(phoneId, newTrustScore, newLinkProofs);
}
```

### When to use
- **Player registration**: Issue first burner phone
- **Monthly rotation**: Automatic privacy refresh
- **Quest completion**: Increase trust score
- **Anti-bot**: Check trust score before allowing actions

---

## 4️⃣ Quest Terminal → Ethereum (Scenarios)

### Wat het is
AI-generated quests with provable, enforceable rules.

### Huidige locatie
```
/portals/quest-terminal/
├── pages/
└── [quest generation logic]
```

### Hook Point: Quest generation → Ethereum registration

**Create `/portals/quest-terminal/lib/ethereum-integration.js`:**

```javascript
import { orchestrator } from '../../../multichain';

/**
 * Register a quest scenario on Ethereum
 */
export async function registerQuestScenario(questData) {
  const scenario = {
    scenario_id: questData.id,
    title: questData.title,
    description: questData.description,
    
    rules: {
      min_players: questData.minPlayers || 1,
      max_players: questData.maxPlayers || 4,
      duration_ticks: questData.duration || 100,
      success_conditions: questData.successConditions,
      failure_conditions: questData.failureConditions
    },
    
    participation_conditions: {
      min_level: questData.minLevel || 0,
      required_items: questData.requiredItems || [],
      min_trust_score: questData.minTrustScore || 0
    },
    
    outcome_commitment: questData.rewards || "Experience + Trust"
  };
  
  const result = await orchestrator.registerScenario(scenario);
  console.log('📋 Scenario registered on Ethereum:', result.content_hash);
  
  return {
    scenarioHash: result.content_hash,
    txHash: result.primary.tx_hash,
    explorerUrl: result.primary.explorer_url
  };
}

/**
 * Commit quest outcome to Ethereum
 */
export async function commitQuestOutcome(scenarioHash, outcome) {
  const ethereum = orchestrator.chains.ethereum;
  
  const outcomeData = {
    outcome_id: `outcome_${Date.now()}`,
    scenario_hash: scenarioHash,
    participants: outcome.participants,
    results: {
      success: outcome.success,
      scores: outcome.scores,
      completion_time: outcome.completionTime,
      rewards_issued: outcome.rewards
    },
    timestamp: new Date().toISOString()
  };
  
  // Create outcome content
  const outcomeContent = require('../../../multichain/core/hash').createOutcome(outcomeData);
  
  // Commit to Ethereum
  await ethereum.commitOutcome(scenarioHash, outcomeContent.hash);
  
  console.log('✅ Outcome committed:', outcomeContent.hash);
  
  return outcomeContent.hash;
}
```

### When to use
- **Quest generation**: Register immediately on Ethereum
- **Quest completion**: Commit outcome with proofs
- **Dispute resolution**: Anyone can verify the rules

---

## 5️⃣ NFTs → Solana (MISSING - MUST BUILD)

### Wat het is
Achievement badges, completion rewards, collectibles.

### Wat ontbreekt
Een **reward system** die automatisch NFTs mint bij achievements.

### Hook Point: CREATE NEW `/server/rewards.js`

```javascript
import { orchestrator } from '../multichain';

/**
 * Reward types
 */
export const REWARD_TYPES = {
  QUEST_COMPLETION: 'quest_completion',
  LEVEL_MILESTONE: 'level_milestone',
  FIRST_PORTAL: 'first_portal',
  ENTITY_EVOLUTION: 'entity_evolution',
  SEASON_COMPLETION: 'season_completion'
};

/**
 * Mint achievement NFT on Solana
 */
export async function mintAchievementNFT(achievement) {
  const collectible = {
    collectible_id: `badge_${achievement.type}_${achievement.playerId}_${Date.now()}`,
    name: achievement.name,
    description: achievement.description,
    image_url: achievement.imageUrl, // IPFS link
    
    attributes: {
      rarity: achievement.rarity,
      series: achievement.series || 'Season 1',
      achievement_type: achievement.type,
      completion_date: new Date().toISOString(),
      player_level: achievement.playerLevel,
      scenario_hash: achievement.scenarioHash // Links to Ethereum quest
    },
    
    canon_hash: achievement.canonHash // Links to Bitcoin epoch
  };
  
  const result = await orchestrator.mintCollectible(collectible);
  console.log('🎨 NFT minted on Solana:', result.content_hash);
  
  return {
    nftId: collectible.collectible_id,
    mintAddress: result.primary.tx_hash,
    metadata: collectible
  };
}

/**
 * Quest completion reward
 */
export async function rewardQuestCompletion(questId, playerId, scenarioHash, canonHash) {
  return mintAchievementNFT({
    type: REWARD_TYPES.QUEST_COMPLETION,
    playerId,
    name: `Quest ${questId} Completion`,
    description: `Successfully completed quest ${questId}`,
    imageUrl: `ipfs://QmQuest${questId}Badge`,
    rarity: 'common',
    series: 'Season 1',
    scenarioHash,
    canonHash
  });
}

/**
 * Level milestone reward
 */
export async function rewardLevelMilestone(playerId, level, canonHash) {
  const rarityMap = {
    10: 'uncommon',
    25: 'rare',
    50: 'epic',
    100: 'legendary'
  };
  
  return mintAchievementNFT({
    type: REWARD_TYPES.LEVEL_MILESTONE,
    playerId,
    name: `Level ${level} Achieved`,
    description: `Reached level ${level} in the Blockamotoverse`,
    imageUrl: `ipfs://QmLevel${level}Badge`,
    rarity: rarityMap[level] || 'common',
    playerLevel: level,
    series: 'Season 1',
    canonHash
  });
}
```

### Integration with existing code

**Add to `/server/world/events.js`:**

```javascript
import { rewardQuestCompletion, rewardLevelMilestone } from '../rewards.js';

// After quest completion
async function onQuestComplete(questId, playerId, scenarioHash, canonHash) {
  // ... existing logic ...
  
  // Mint reward NFT
  await rewardQuestCompletion(questId, playerId, scenarioHash, canonHash);
}

// After level up
async function onLevelUp(playerId, newLevel, canonHash) {
  // ... existing logic ...
  
  // Mint milestone NFT if applicable
  if ([10, 25, 50, 100].includes(newLevel)) {
    await rewardLevelMilestone(playerId, newLevel, canonHash);
  }
}
```

---

## 6️⃣ Player State → Sui (Avatars/Inventory)

### Wat het is
Player progress, stats, inventory—all as mutable Sui objects.

### Huidige locatie
```
/server/world/world.js
/server/entities.js
```

### Hook Point: World state sync

**Add to `/server/world/world.js`:**

```javascript
import { orchestrator } from '../../multichain';

/**
 * Create player avatar on Sui
 */
export async function createPlayerAvatar(playerId, initialState) {
  const avatar = {
    object_id: `avatar_${playerId}`,
    object_type: 'Avatar',
    owner: initialState.walletAddress,
    
    properties: {
      name: initialState.name,
      level: 1,
      class: initialState.class || 'Explorer',
      created_at: new Date().toISOString()
    },
    
    state: {
      location: 'start',
      health: 100,
      stress: {
        scarcity: 0,
        time: 0,
        information: 0,
        risk: 0,
        trust: 0,
        moral: 0
      },
      energy: 100,
      current_quest: null,
      inventory: [],
      stats: {
        quests_completed: 0,
        entities_owned: 0,
        total_playtime: 0
      }
    }
  };
  
  const result = await orchestrator.createWorldObject(avatar);
  console.log('👤 Avatar created on Sui:', result.content_hash);
  
  return result;
}

/**
 * Update player state on Sui
 */
export async function syncPlayerStateToSui(playerId, updates) {
  const sui = orchestrator.chains.sui;
  const avatarId = `avatar_${playerId}`;
  
  await sui.updateObject(avatarId, updates);
  console.log('🔄 Player state synced to Sui');
}
```

---

## 7️⃣ World Engine → Sui (World State)

### Wat het is
Global world state (zones, stress levels, active events).

### Huidige locatie
```
/portals/worldengine/
/server/world/world.js  # makeWorldState()
```

### Hook Point: World state sync

**Add to `/server/world/world.js`:**

```javascript
/**
 * Sync world state to Sui (periodic)
 */
export async function syncWorldStateToSui(worldState) {
  const sui = orchestrator.chains.sui;
  
  // World is also a Sui object!
  const worldObjectId = 'world_blockamotoverse';
  
  await sui.updateObject(worldObjectId, {
    tick: worldState.tick,
    zones: worldState.zones,
    active_events: worldState.activeEvents,
    time_of_day: getTimeOfDay(worldState.tick),
    weather: getWeather(worldState.tick)
  });
  
  console.log(`🌍 World state synced to Sui (tick ${worldState.tick})`);
}
```

---

## 📋 Implementation Checklist

### Phase 1: Foundation (Week 1-2)
- [ ] Create `/blockamotoverse/canon.js` with genesis definition
- [ ] Anchor canon to Bitcoin (one-time, Season 1)
- [ ] Add Sui integration to `/server/entities.js`
- [ ] Add Ethereum integration to quest terminal
- [ ] Test end-to-end: Canon → Quest → Entity creation

### Phase 2: Player Systems (Week 3-4)
- [ ] Add Cardano burner phone issuance
- [ ] Create player avatar on Sui
- [ ] Sync player state to Sui
- [ ] Test: Player joins → Gets burner phone → Avatar created

### Phase 3: Rewards (Week 5)
- [ ] Create `/server/rewards.js`
- [ ] Build reward NFT system (Solana)
- [ ] Integrate with quest completion
- [ ] Test: Complete quest → Get NFT badge

### Phase 4: Real Chains (Week 6-8)
- [ ] Replace mock Bitcoin adapter with real Ordinals
- [ ] Replace mock Ethereum adapter with real contracts
- [ ] Replace mock Sui adapter with real Move modules
- [ ] Replace mock Cardano adapter with real native assets
- [ ] Replace mock Solana adapter with real Metaplex

### Phase 5: Polish (Week 9-10)
- [ ] IPFS/Arweave for NFT images
- [ ] GraphQL indexer for queries
- [ ] Analytics dashboard
- [ ] Monitoring & alerts

---

## 🌍 Filosofische Cohesie

### Hoe alles samenhangt

```
Bitcoin (Canon)
    ↓
    Defines world rules
    ↓
Ethereum (Scenarios)  ←→  Solana (Achievements)
    ↓                            ↑
    Quest rules              Rewards minted
    ↓                            ↑
Sui (Entities + Avatars + World)
    ↓
    Living gameplay
    ↓
Cardano (Burner Phones)
    ↓
    Privacy layer
```

### Cross-chain links via hashes

```javascript
// Everything references the canon
{
  canon_hash: "b47f83bc..."  // Bitcoin genesis
}

// Quests reference canon
{
  scenario_id: "quest_001",
  canon_hash: "b47f83bc...",  // ← Bitcoin
  hash: "821453f9..."          // → Ethereum
}

// Entities reference canon + quest
{
  entity_id: "entity_001",
  canon_hash: "b47f83bc...",      // ← Bitcoin
  genesis_quest: "821453f9...",   // ← Ethereum
  sui_object_id: "0x742d..."      // → Sui
}

// NFTs reference everything
{
  nft_id: "badge_001",
  canon_hash: "b47f83bc...",       // ← Bitcoin
  scenario_hash: "821453f9...",    // ← Ethereum
  entity_used: "entity_001",       // ← Sui
  minted_on_solana: "g39DjNt..."   // → Solana
}
```

### Result
Een coherente wereld waar:
- Bitcoin bewijst **wat de wereld is**
- Ethereum bewijst **wat de regels zijn**
- Sui bewijst **wat er nu gebeurt** (living state)
- Cardano bewijst **dat je echt bent** (zonder doxxing)
- Solana bewijst **wat je hebt bereikt**

---

## 🚀 Next Steps

1. **Read this document** completely
2. **Choose Phase 1** (canon + quest + entity)
3. **I'll build the integration hooks** for you
4. **Test with mock chains** first
5. **Deploy to real chains** incrementally

Klaar om te beginnen? Zeg welke fase je wilt aanpakken!
