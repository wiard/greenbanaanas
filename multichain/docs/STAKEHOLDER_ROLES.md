# 👥 Stakeholder Roles & Hash Governance

## Wie doet wat in het Multi-Chain Systeem?

Voor elk blockchain layer moeten we weten:
1. **Wie creëert** de hashes? (Creators)
2. **Wie ziet** de hashes? (Viewers)
3. **Wie beheert** de hashes? (Administrators)
4. **Wie profiteert** van de hashes? (Beneficiaries)

---

## 🔷 Bitcoin - "Wat de wereld IS" (Canon)

### Wat wordt opgeslagen
World rules, origin story, epoch definitions, fundamental mechanics

### Stakeholder Rollen

| Rol | Actor | Verantwoordelijkheid | Frequentie |
|-----|-------|---------------------|-----------|
| **Creator** | Wiard + Core Team | Definieer world canon, schrijf manifesto | 1-4x/jaar |
| **Approver** | Community Council (later) | Stem over major canon changes | Bij updates |
| **Publisher** | Wiard (Genesis Owner wallet) | Execute Bitcoin inscription | Bij approval |
| **Viewer** | IEDEREEN (public) | Verifieer canon via Bitcoin explorer | Altijd |
| **Beneficiary** | Alle spelers + stakeholders | Trust in immutable world rules | Permanent |

### Hash Creation Flow

```
1. Wiard drafts canon update
   ↓
2. [Optional] Community Council reviews
   ↓
3. Core team approves
   ↓
4. Wiard signs transaction with Genesis wallet
   ↓
5. Canon hash inscribed on Bitcoin
   ↓
6. Public verification available
```

### Voorbeeld Code

```javascript
// WHO: Wiard (Genesis Owner)
// WHEN: Season launch, major updates
// WHERE: /blockamotoverse/canon.js

import { orchestrator } from '../multichain';

export async function publishCanon(canonData) {
  // 1. Draft canon
  const canon = {
    world_name: 'Greenbanaanas: Blockamotoverse',
    epoch: canonData.epoch,
    rules: canonData.rules,
    origin_story: canonData.story,
    published_by: 'genesis_wallet',
    published_at: new Date().toISOString()
  };
  
  // 2. Review checkpoint (manual approval needed)
  console.log('Canon ready for review:');
  console.log(JSON.stringify(canon, null, 2));
  
  const approved = await askForApproval(); // Manual confirmation
  if (!approved) return;
  
  // 3. Publish to Bitcoin
  const result = await orchestrator.anchorCanon(canon);
  
  // 4. Log for transparency
  console.log(`✅ Canon published by ${canon.published_by}`);
  console.log(`   Hash: ${result.content_hash}`);
  console.log(`   TX: ${result.primary.tx_hash}`);
  console.log(`   Public verification: ${result.primary.explorer_url}`);
  
  // 5. Notify community
  await notifyCommunity({
    type: 'canon_update',
    hash: result.content_hash,
    explorerUrl: result.primary.explorer_url
  });
  
  return result;
}
```

### Transparantie & Verificatie

**Publiek toegankelijk:**
- Bitcoin explorer link (anyone can verify)
- Canon content via IPFS (anyone can read)
- Git history of canon changes (GitHub public repo)

---

## 🔶 Ethereum - "Wat de regels ZIJN" (Scenarios)

### Wat wordt opgeslagen
Quest rules, participation conditions, outcome commitments

### Stakeholder Rollen

| Rol | Actor | Verantwoordelijkheid | Frequentie |
|-----|-------|---------------------|-----------|
| **Creator** | AI (Claude) + Quest Terminal | Generate quest scenarios | Continu |
| **Reviewer** | Wiard + Moderators | Review AI-generated quests | Per quest |
| **Publisher** | Quest Terminal Server | Register scenario on Ethereum | Per approved quest |
| **Participant** | Players | Play the quest | Per session |
| **Verifier** | IEDEREEN (public) | Check rules & outcomes | Altijd |
| **Beneficiary** | Players + World | Fair, provable gameplay | Per quest |

### Hash Creation Flow

```
1. Player requests quest
   ↓
2. Claude AI generates scenario
   ↓
3. Moderator reviews (auto or manual)
   ↓
4. Quest Terminal registers on Ethereum
   ↓
5. Player plays quest
   ↓
6. Outcome committed on-chain
   ↓
7. Anyone can verify fairness
```

### Voorbeeld Code

```javascript
// WHO: Quest Terminal (on behalf of player)
// WHEN: Quest generation
// WHERE: /portals/quest-terminal/lib/ethereum-integration.js

export async function generateAndRegisterQuest(playerContext) {
  // 1. AI generates quest
  const quest = await generateQuestWithClaude(playerContext);
  
  // 2. Moderator review (can be automated)
  const approved = await moderatorReview(quest);
  if (!approved) {
    console.log('Quest rejected by moderator');
    return null;
  }
  
  // 3. Register on Ethereum
  const scenario = {
    scenario_id: quest.id,
    title: quest.title,
    rules: quest.rules,
    created_by: 'quest_terminal',
    created_for: playerContext.playerId,
    created_at: new Date().toISOString()
  };
  
  const result = await orchestrator.registerScenario(scenario);
  
  // 4. Log for transparency
  console.log(`📋 Quest registered on Ethereum`);
  console.log(`   Created by: ${scenario.created_by}`);
  console.log(`   For player: ${scenario.created_for}`);
  console.log(`   Scenario hash: ${result.content_hash}`);
  console.log(`   TX: ${result.primary.tx_hash}`);
  console.log(`   Verification: ${result.primary.explorer_url}`);
  
  // 5. Return to player
  return {
    quest,
    scenarioHash: result.content_hash,
    proofUrl: result.primary.explorer_url
  };
}

// WHO: Quest Terminal + Player
// WHEN: Quest completion
export async function commitQuestOutcome(scenarioHash, outcome) {
  // 1. Compile outcome
  const outcomeData = {
    scenario_hash: scenarioHash,
    participants: outcome.participants,
    success: outcome.success,
    committed_by: 'quest_terminal',
    committed_at: new Date().toISOString()
  };
  
  // 2. Commit to Ethereum
  const result = await ethereum.commitOutcome(scenarioHash, outcomeData);
  
  // 3. Log for transparency
  console.log(`✅ Outcome committed`);
  console.log(`   Participants: ${outcome.participants.join(', ')}`);
  console.log(`   Success: ${outcome.success}`);
  console.log(`   Proof: ${result.explorer_url}`);
  
  return result;
}
```

### Transparantie & Verificatie

**Publiek toegankelijk:**
- Ethereum explorer (anyone can verify rules)
- Scenario content hash (anyone can compare)
- Outcome proof (anyone can check results)

---

## 🔵 Sui - "Wat er NU gebeurt" (Living State)

### Wat wordt opgeslagen
Avatar state, entity behavior, inventory, real-time world state

### Stakeholder Rollen

| Rol | Actor | Verantwoordelijkheid | Frequentie |
|-----|-------|---------------------|-----------|
| **Creator** | Players | Create avatars, entities | Bij join |
| **Updater** | Players + Game Server | Update state during play | Continu |
| **Owner** | Players | Own their objects | Permanent |
| **Viewer** | Player + Friends | See public state | Altijd |
| **Beneficiary** | Players | Own their progress | Permanent |

### Hash Creation Flow

```
1. Player creates avatar
   ↓
2. Game server creates Sui object
   ↓
3. Player plays game
   ↓
4. Server updates Sui object state
   ↓
5. Player always owns the object
   ↓
6. State is publicly verifiable
```

### Voorbeeld Code

```javascript
// WHO: Player (via game client)
// WHEN: First join
// WHERE: /server/world/world.js

export async function createPlayerAvatar(playerId, walletAddress, name) {
  const avatar = {
    object_id: `avatar_${playerId}`,
    object_type: 'Avatar',
    owner: walletAddress, // PLAYER OWNS THIS
    
    properties: {
      name: name,
      level: 1,
      created_by: playerId,
      created_at: new Date().toISOString()
    },
    
    state: {
      location: 'start',
      health: 100,
      stress: { /* ... */ }
    }
  };
  
  // Create on Sui - PLAYER BECOMES OWNER
  const result = await orchestrator.createWorldObject(avatar);
  
  console.log(`👤 Avatar created`);
  console.log(`   Owner: ${walletAddress}`);
  console.log(`   Object ID: ${avatar.object_id}`);
  console.log(`   Sui TX: ${result.primary.tx_hash}`);
  
  return result;
}

// WHO: Player (implicitly) + Game Server (executor)
// WHEN: During gameplay
export async function updatePlayerState(playerId, updates) {
  const sui = orchestrator.chains.sui;
  const avatarId = `avatar_${playerId}`;
  
  // Update - but ownership stays with player
  await sui.updateObject(avatarId, {
    ...updates,
    updated_at: new Date().toISOString(),
    updated_by: 'game_server' // Transparent who updated
  });
  
  console.log(`🔄 Avatar state updated`);
  console.log(`   Avatar: ${avatarId}`);
  console.log(`   Updated by: game_server`);
  console.log(`   Owner unchanged: player maintains ownership`);
}
```

### Eigenaarschap Model

**Belangrijk:** Spelers BEZITTEN hun Sui objecten, zelfs als de server updates.

```javascript
// Example ownership verification
async function verifyOwnership(avatarId, playerWallet) {
  const sui = orchestrator.chains.sui;
  const object = await sui.getObject(avatarId);
  
  if (object.owner === playerWallet) {
    console.log('✅ Player owns this avatar');
    console.log('   Even if server updates state, ownership stays with player');
    return true;
  }
  
  return false;
}
```

---

## 🟠 Cardano - "Dat je ECHT bent" (Identity)

### Wat wordt opgeslagen
Burner phone credentials, trust scores, privacy-preserving identity

### Stakeholder Rollen

| Rol | Actor | Verantwoordelijkheid | Frequentie |
|-----|-------|---------------------|-----------|
| **Issuer** | Burner Phone System | Mint initial identity | Bij join |
| **Owner** | Player | Hold burner phone token | 30 dagen |
| **Rotator** | Player (automated) | Rotate for privacy | Monthly |
| **Trust Scorer** | Game System | Update trust score | Per achievement |
| **Verifier** | Anyone | Check trust without identity | Altijd |

### Hash Creation Flow

```
1. Player joins game
   ↓
2. Burner Phone System mints identity token
   ↓
3. Player receives anonymous ID
   ↓
4. Player plays, trust score increases
   ↓
5. After 30 days: auto-rotate to new ID
   ↓
6. Trust score preserved, identity new
```

### Voorbeeld Code

```javascript
// WHO: Burner Phone System (on behalf of player)
// WHEN: Player registration
// WHERE: /portals/burnerphone/lib/cardano-integration.js

export async function issueBurnerPhoneForPlayer(playerId, canonHash) {
  // Generate anonymous ID (not linked to real identity)
  const anonymousId = generateAnonymousId();
  
  const phone = {
    phone_id: anonymousId,
    issued_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30*24*60*60*1000).toISOString(),
    trust_score: 0,
    issued_by: 'burner_phone_system',
    issued_for: 'anonymous', // Real player ID NOT stored
    origin_hash: canonHash
  };
  
  const result = await orchestrator.mintBurnerPhone(phone);
  
  console.log(`📱 Burner phone issued`);
  console.log(`   Anonymous ID: ${anonymousId}`);
  console.log(`   Real player: [PRIVATE]`);
  console.log(`   Issued by: ${phone.issued_by}`);
  console.log(`   TX: ${result.primary.tx_hash}`);
  
  // Return to player privately (not on-chain)
  return {
    phoneId: anonymousId,
    privateKey: generatePrivateKey(), // Player keeps this secret
    txHash: result.primary.tx_hash
  };
}

// WHO: Player (automated monthly)
// WHEN: 30 days after issuance
export async function autoRotateBurnerPhone(oldPhoneId, trustScore) {
  console.log(`🔄 Auto-rotating burner phone for privacy`);
  console.log(`   Old ID: ${oldPhoneId}`);
  console.log(`   Trust score: ${trustScore} (preserved)`);
  
  const newAnonymousId = generateAnonymousId();
  
  const result = await cardano.rotateBurnerPhone(oldPhoneId, {
    phone_id: newAnonymousId,
    trust_score: trustScore, // Carried over
    // Real player identity NEVER stored
  });
  
  console.log(`   New ID: ${newAnonymousId}`);
  console.log(`   Identity refreshed, trust preserved`);
  
  return result;
}
```

### Privacy Model

**Wie weet wat:**
- **Player:** Knows their own anonymous IDs (past and present)
- **System:** Knows anonymous ID → trust score mapping
- **Public:** Can verify trust score, cannot link to real person
- **NIEMAND:** Knows anonymous ID → real identity mapping (by design!)

---

## 🟣 Solana - "Wat je hebt BEREIKT" (Achievements)

### Wat wordt opgeslagen
Achievement badges, completion NFTs, milestone rewards

### Stakeholder Rollen

| Rol | Actor | Verantwoordelijkheid | Frequentie |
|-----|-------|---------------------|-----------|
| **Earner** | Player | Complete achievements | Per achievement |
| **Issuer** | Reward System | Mint NFT badges | Automatically |
| **Owner** | Player | Hold NFT in wallet | Permanent |
| **Viewer** | IEDEREEN | See achievements | Altijd |
| **Beneficiary** | Player | Prove accomplishments | Permanent |

### Hash Creation Flow

```
1. Player completes quest
   ↓
2. Reward System detects completion
   ↓
3. System mints NFT badge on Solana
   ↓
4. NFT sent to player's wallet
   ↓
5. Player owns proof of achievement
   ↓
6. Anyone can verify the badge
```

### Voorbeeld Code

```javascript
// WHO: Reward System (triggered by player achievement)
// WHEN: Quest completion, level milestone, etc.
// WHERE: /server/rewards.js

export async function rewardPlayerAchievement(achievement) {
  const collectible = {
    collectible_id: `badge_${achievement.type}_${achievement.playerId}`,
    name: achievement.name,
    description: achievement.description,
    
    // Attribution metadata
    earned_by: achievement.playerId,
    earned_at: new Date().toISOString(),
    scenario_hash: achievement.scenarioHash, // Links to Ethereum quest
    canon_hash: achievement.canonHash, // Links to Bitcoin epoch
    
    // Issued by system
    issued_by: 'greenbanaanas_reward_system',
    
    attributes: achievement.attributes
  };
  
  // Mint on Solana
  const result = await orchestrator.mintCollectible(collectible);
  
  console.log(`🎨 Achievement NFT minted`);
  console.log(`   Earned by: ${achievement.playerId}`);
  console.log(`   Type: ${achievement.type}`);
  console.log(`   Issued by: ${collectible.issued_by}`);
  console.log(`   Mint address: ${result.primary.tx_hash}`);
  console.log(`   Owner: ${achievement.playerId} (player's wallet)`);
  
  // Notify player
  await notifyPlayer(achievement.playerId, {
    type: 'achievement_unlocked',
    nft: collectible,
    explorerUrl: result.primary.explorer_url
  });
  
  return result;
}
```

### Verification & Transparency

**Anyone can verify:**
- Solana explorer shows: mint address, metadata, owner
- Metadata links to: Ethereum quest, Bitcoin canon
- Full achievement history is public
- But: Player can choose to keep wallet anonymous

---

## 📊 Unified Stakeholder Matrix

### Complete Overview

| Chain | What | Creator | Publisher | Owner | Viewer | Beneficiary |
|-------|------|---------|-----------|-------|--------|-------------|
| **Bitcoin** | Canon | Wiard + Team | Wiard (Genesis wallet) | Public | EVERYONE | All stakeholders |
| **Ethereum** | Rules | AI + Moderators | Quest Terminal | Public ledger | EVERYONE | Players |
| **Sui** | State | Players | Game Server | **PLAYERS** | Players + Friends | Players |
| **Cardano** | Identity | System | Burner Phone System | **PLAYERS** | Trust score public | Players |
| **Solana** | Achievements | Reward System | Reward System | **PLAYERS** | EVERYONE | Players |

### Key Principles

1. **Players own their data** (Sui objects, Cardano phones, Solana NFTs)
2. **System publishes on behalf** (but doesn't own)
3. **Everything is verifiable** (public explorers)
4. **Privacy is preserved** (Cardano anonymous IDs)
5. **Trust is transparent** (but identity is not)

---

## 🔐 Wallet & Key Management

### Who holds what keys?

```
Genesis Wallet (Wiard)
├── Bitcoin inscriptions (canon)
└── Used for: World-level changes only

System Wallets (Server)
├── Ethereum scenario registration
├── Sui object updates (on behalf of players)
├── Cardano identity issuance
└── Solana reward minting

Player Wallets (Players)
├── Sui object ownership
├── Cardano burner phone ownership
├── Solana NFT ownership
└── NEVER controlled by system
```

### Security Model

```javascript
// Example: Clear separation of concerns

// Server can UPDATE Sui objects
async function serverUpdateAvatar(avatarId, newState) {
  await sui.updateObject(avatarId, newState);
  // BUT: ownership stays with player
}

// Server CANNOT transfer player's objects
async function serverCannotStealAvatar(avatarId, maliciousAddress) {
  await sui.transferObject(avatarId, maliciousAddress);
  // ❌ FAILS: Only player (owner) can transfer
}

// Only player can transfer their own objects
async function playerTransfersOwnAvatar(avatarId, newOwner, playerWallet) {
  await sui.transferObject(avatarId, newOwner, { signer: playerWallet });
  // ✅ SUCCESS: Player controls their assets
}
```

---

## 📢 Transparency & Accountability

### Public Audit Trail

Every hash operation is logged and verifiable:

```javascript
// Unified logging system
export function logHashOperation(operation) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    chain: operation.chain,
    operation_type: operation.type, // create, update, transfer
    content_hash: operation.hash,
    actor: operation.actor, // who initiated
    owner: operation.owner, // who owns the result
    tx_hash: operation.txHash,
    explorer_url: operation.explorerUrl,
    
    // Attribution
    created_by: operation.createdBy,
    on_behalf_of: operation.onBehalfOf,
  };
  
  // Log to database
  await db.hashOperations.insert(logEntry);
  
  // Log to console for transparency
  console.log('📝 Hash Operation Logged:');
  console.log(JSON.stringify(logEntry, null, 2));
  
  // Optional: publish to public dashboard
  await publishToPublicDashboard(logEntry);
}
```

### Public Dashboard Concept

```
Greenbanaanas Multi-Chain Explorer
───────────────────────────────────

Recent Operations:

✅ Canon Update (Bitcoin)
   Published by: genesis_wallet
   Hash: b47f83bc...
   Verify: [Bitcoin Explorer →]

✅ Quest Registered (Ethereum)
   Created by: quest_terminal
   For player: [anonymous]
   Hash: 821453f9...
   Verify: [Etherscan →]

✅ Avatar Created (Sui)
   Owner: 0x742d35...
   Object: avatar_123
   Verify: [Sui Explorer →]
```

---

## 🎯 Summary: Clear Accountability

### Bitcoin (Canon)
- **Created by:** Wiard + Core Team
- **Beneficiaries:** Everyone in the ecosystem
- **Transparency:** 100% public

### Ethereum (Scenarios)
- **Created by:** AI + Moderators
- **Published by:** Quest Terminal
- **Beneficiaries:** Players
- **Transparency:** 100% public

### Sui (Living State)
- **Created by:** Players
- **Updated by:** Game Server (with player permission)
- **Owned by:** Players (always)
- **Beneficiaries:** Players
- **Transparency:** Public, but players can choose privacy

### Cardano (Identity)
- **Issued by:** Burner Phone System
- **Owned by:** Players (anonymously)
- **Beneficiaries:** Players (privacy protection)
- **Transparency:** Trust score public, identity private

### Solana (Achievements)
- **Earned by:** Players
- **Minted by:** Reward System
- **Owned by:** Players
- **Beneficiaries:** Players
- **Transparency:** 100% public

---

## 📝 Implementation Checklist

- [ ] Set up Genesis wallet for Bitcoin canon
- [ ] Create system wallets for automated operations
- [ ] Implement hash operation logging
- [ ] Build public transparency dashboard
- [ ] Add attribution metadata to all hashes
- [ ] Document wallet security procedures
- [ ] Create player wallet connection flow
- [ ] Implement ownership verification
- [ ] Set up automated privacy rotation (Cardano)
- [ ] Build public audit trail viewer

---

**Core Principle:** Players own their data. System publishes on their behalf. Everything is verifiable. Privacy is preserved where needed.
