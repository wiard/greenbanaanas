# 💡 Waarom elke Chain

## Multi-Chain Strategy voor Greenbanaanas

Een wereld die niet op één blockchain leeft, maar op vijf - elk gekozen voor wat het het beste doet.

---

## 📊 Chain Overzicht

| Chain | Rol | Frequentie | Kosten | Waarom |
|-------|-----|-----------|--------|--------|
| **Bitcoin** | Grondwet | 1-4x/jaar | $50 | Immutability, cultural legitimacy |
| **Ethereum** | Wetboek | Per quest | $5-30 | Smart contracts, provable rules |
| **Sui** | Spelmotor | Continuous | $0.003 | Fast, mutable, object-native |
| **Solana** | Beloningen | Per achievement | $0.01 | Cheap NFTs, mass scale |
| **Cardano** | Privacy | Per maand/player | $0.30 | UTXO containers, anti-sybil |

---

## 🔷 Bitcoin - De Grondwet

**Metafoor:** De constitutie van je wereld. Zeldzaam gewijzigd, maar fundamenteel.

### Wanneer gebruiken
- **Season launches** - Genesis moments
- **Major world updates** - Nieuwe mechanics, rule changes
- **Epoch transitions** - Einde van jaar/season
- **Legal milestones** - IP registration, ownership

### Wat wordt opgeslagen
```json
{
  "world_name": "Greenbanaanas: Blockamotoverse",
  "epoch": 1,
  "rules": [
    "AI entities evolve through player interaction",
    "Stress mechanics govern world physics",
    "Players own their data and creations"
  ],
  "origin_story": "In 2042, a portal opened...",
  "map_hash": "ipfs://Qm..."
}
```

### Implementatie
```javascript
// Season 1 Launch
const canon = await orchestrator.anchorCanon({
  world_name: 'Season 1: The Awakening',
  rules: worldEngine.getRules(),
  origin_story: worldEngine.getOriginStory(),
  epoch: 1
});
// → Inscribed on Bitcoin via Ordinals
// → Hash: b47f83bcfaacf2ec...
// → Cost: ~$50
// → Time: ~30 minutes
```

### Waarom Bitcoin
- **Maximum immutability** - Data overleeft eeuwen
- **Cultural legitimacy** - Bitcoin = digital gold standard
- **Independent archival** - Werkt zonder onze servers
- **Trust anchor** - Onweerlegbaar bewijs van "wat was"

### Frequency & Cost
- **1-4x per jaar** tijdens belangrijke momenten
- **~$50 per inscriptie** (acceptabel voor zeldzame, cruciale events)
- **ROI**: Onbetaalbaar - je wereldgeschiedenis is permanent

---

## 🔶 Ethereum - Het Wetboek

**Metafoor:** Het rechtssysteem. Regels die niemand kan veranderen zonder bewijs.

### Wanneer gebruiken
- **Quest creation** - Elke nieuwe quest/scenario
- **Rule enforcement** - Participation conditions, outcomes
- **Governance** - Community decisions (later)
- **Proof of play** - Onweerlegbare completion records

### Wat wordt opgeslagen
```json
{
  "scenario_id": "quest_001",
  "title": "Portal of Consciousness",
  "rules": {
    "min_players": 1,
    "max_players": 4,
    "duration": 30,
    "success_conditions": ["portal_opened", "consciousness_achieved"]
  },
  "participation_conditions": {
    "min_level": 5,
    "required_items": []
  },
  "outcome_commitment": "Winner receives Portal Key NFT"
}
```

### Implementatie
```javascript
// AI generates quest
const quest = await generateQuestWithClaude(context);

// Register scenario on Ethereum
const scenario = await orchestrator.registerScenario({
  scenario_id: quest.id,
  title: quest.title,
  rules: quest.rules,
  participation_conditions: quest.requirements,
  outcome_commitment: quest.rewards
});
// → Smart contract call
// → Hash: 821453f98eb56bb7...
// → Cost: $5-30 (depends on gas)
// → Time: ~2 minutes

// Later: commit outcome
await ethereum.commitOutcome(scenario.hash, outcomeHash);
```

### Waarom Ethereum
- **Smart contracts** - Programmable enforcement
- **Mature ecosystem** - Battle-tested, trusted
- **Composability** - Can interact with DeFi, DAOs later
- **Auditability** - Anyone can verify quest fairness

### Frequency & Cost
- **Per quest** - Could be 10-100+ per day
- **$5-30 per registration** - Gas dependent
- **Optimization**: Batch multiple quests in one transaction

---

## 🔵 Sui - De Spelmotor

**Metafoor:** De physics engine. Real-time, fast, responsive.

### Wanneer gebruiken
- **Avatar state** - Position, health, stress, energy
- **Inventory** - Items, tools, consumables
- **Portal state** - Active players, stress levels
- **Live sessions** - Real-time gameplay updates
- **Object interactions** - Combine, merge, split items

### Wat wordt opgeslagen
```javascript
// Avatar (mutable object)
{
  object_id: "0x742d35Cc...",
  object_type: "Avatar",
  owner: "0x8f3e2a...",
  properties: {
    name: "Alice",
    level: 5,
    class: "Explorer",
    skills: ["portal_nav", "stress_resistance"]
  },
  state: {
    location: "portal_consciousness",
    health: 85,
    stress: 42,
    energy: 100,
    current_quest: "quest_001",
    inventory: ["item_001", "item_002"]
  }
}

// Item (composable object)
{
  object_id: "0x9f2a1b...",
  object_type: "Item",
  properties: {
    name: "Portal Key",
    type: "consumable",
    rarity: "rare"
  },
  state: {
    durability: 80,
    charges: 2
  }
}
```

### Implementatie
```javascript
// Create avatar (once)
const avatar = await orchestrator.createWorldObject({
  object_id: `avatar_${playerId}`,
  object_type: 'Avatar',
  owner: player.wallet,
  properties: { name: 'Alice', level: 1 },
  state: { health: 100, location: 'start' }
});
// → Sui object created
// → Cost: ~$0.003
// → Time: ~3 seconds

// Update during gameplay (frequent!)
await sui.updateObject(avatar.object_id, {
  location: 'portal_time',
  stress: 55,
  health: 90,
  energy: 75
});
// → Instant update
// → Cost: ~$0.003
// → Time: ~3 seconds

// Transfer item to another player
await sui.transferObject(item.object_id, otherPlayer.wallet);
```

### Waarom Sui
- **Object-centric architecture** - Designed for games
- **Parallel execution** - Multiple players at once
- **Fast finality** - ~3 second confirmations
- **Cheap transactions** - $0.003 per update
- **Composability** - Objects can interact, merge, split

### Frequency & Cost
- **Continuous** - Every player action
- **$0.003 per update** - Extremely affordable at scale
- **Example**: 1000 players, 10 updates/hour = $30/hour ($720/month)

---

## 🟣 Solana - Beloningen

**Metafoor:** De trophy case. Fast, cheap badges en collectibles.

### Wanneer gebruiken
- **Quest completion** - Achievement badges
- **Level milestones** - Level 10, 50, 100 badges
- **Seasonal rewards** - End-of-season NFTs
- **Special events** - Limited edition drops
- **Community rewards** - Supporter badges

### Wat wordt opgeslagen
```json
{
  "collectible_id": "badge_quest_001",
  "name": "Consciousness Explorer",
  "description": "Completed the Portal of Consciousness",
  "image": "ipfs://QmBadge001...",
  "attributes": {
    "rarity": "legendary",
    "series": "Season 1",
    "achievement": "First Portal",
    "completion_date": "2026-01-24",
    "player_level": 5
  },
  "canon_hash": "b47f83bcfaacf2ec..." // Links to world epoch
}
```

### Implementatie
```javascript
// Quest completed
const badge = await orchestrator.mintCollectible({
  collectible_id: `badge_${questId}_${playerId}`,
  name: quest.completionBadge.name,
  description: quest.completionBadge.description,
  image_url: await uploadToIPFS(badgeImage),
  attributes: {
    rarity: quest.difficulty,
    series: currentSeason,
    achievement: quest.title
  },
  canon_hash: currentEpochHash
});
// → Solana NFT minted
// → Hash: 95231c978d9b8b17...
// → Cost: ~$0.01
// → Time: ~1 second
```

### Waarom Solana
- **Low cost** - $0.01 per NFT, affordable at scale
- **High throughput** - Can mint 1000s per second
- **Fast finality** - ~1 second confirmation
- **Mass market** - Familiar to crypto users
- **Metaplex** - Standard NFT tooling

### Frequency & Cost
- **Per achievement** - Could be 100+ per day
- **$0.01 per mint** - $1 for 100 badges
- **Example**: 1000 players, 5 badges each = $50 total

---

## 🟠 Cardano - Privacy Laag

**Metafoor:** Maskers bij een bal. Je kunt spelen zonder je identiteit te onthullen.

### Wanneer gebruiken
- **Anti-bot protection** - Verifiable humans without doxxing
- **Privacy-preserving leaderboards** - Compete anonymously
- **Rotating identities** - Monthly identity refresh
- **Trust scores** - Reputation without revealing wallet
- **Anti-harassment** - Can't be tracked across sessions

### Wat wordt opgeslagen
```json
{
  "phone_id": "phone_anon_7f2a",
  "issued_at": "2026-01-24T12:00:00Z",
  "expires_at": "2026-02-24T12:00:00Z",
  "trust_score": 75,
  "origin_hash": "b47f83bcfaacf2ec...",
  "link_proofs": [
    "quest_001_completion",
    "quest_005_completion",
    "level_10_milestone"
  ]
}
```

### Implementatie
```javascript
// New player joins
const burnerPhone = await orchestrator.mintBurnerPhone({
  phone_id: generateAnonymousId(),
  issued_at: new Date().toISOString(),
  expires_at: addDays(30),
  trust_score: 0, // Starts low
  origin_hash: currentCanonHash,
  link_proofs: []
});
// → Cardano native token
// → Cost: ~$0.30
// → Time: ~30 seconds

// After 30 days: rotate for privacy
const newPhone = await cardano.rotateBurnerPhone(oldPhone.id, {
  phone_id: generateAnonymousId(), // New ID
  trust_score: 75, // Preserved from old
  link_proofs: [...achievements] // Proof carried over
});
// → Old token burned, new minted
// → Privacy preserved
```

### Waarom Cardano
- **UTXO model** - Identity as container, not profile
- **Consume & reissue** - Perfect for rotation
- **Deterministic** - Predictable, verifiable
- **Privacy by design** - No permanent on-chain identity
- **Trust without doxxing** - Score proves play, not identity

### Frequency & Cost
- **Per player per month** - Monthly rotation
- **$0.30 per rotation** - Affordable privacy
- **Example**: 1000 players = $300/month for full privacy layer

### When to Skip
- If players are okay with public wallets
- If anti-bot isn't critical yet
- Can add later without breaking architecture

---

## 🎯 Implementation Priority

### Phase 1: Core Gameplay (Now)
1. **Sui** - Avatar/inventory system ⭐ CRITICAL
2. **Ethereum** - Quest scenarios
3. **Solana** - Achievement NFTs
4. **Bitcoin** - Genesis canon (1x)

### Phase 2: Advanced (Later)
5. **Cardano** - Privacy layer (optional)

### Phase 3: Optimization
- Batch Ethereum transactions
- Layer 2 for cheaper Ethereum
- IPFS for media storage
- GraphQL indexer for queries

---

## 💰 Cost Projections

### Small Scale (100 active players/day)
- **Bitcoin**: $50/season (4 seasons/year) = **$200/year**
- **Ethereum**: 10 quests/day × $15 = **$150/day** = **$4,500/month**
- **Sui**: 100 players × 10 updates/hour × 24h × $0.003 = **$72/day** = **$2,160/month**
- **Solana**: 100 players × 3 badges/day × $0.01 = **$3/day** = **$90/month**
- **Cardano**: 100 players × $0.30/month = **$30/month**

**Total: ~$6,880/month** for 100 active players

### Medium Scale (1000 active players/day)
- **Bitcoin**: **$200/year**
- **Ethereum**: 50 quests/day × $15 = **$22,500/month**
- **Sui**: **$21,600/month**
- **Solana**: **$900/month**
- **Cardano**: **$300/month**

**Total: ~$45,500/month** for 1000 active players

### Optimizations
- **Batch quests**: 10 quests in 1 Ethereum tx → $150/day instead of $1500
- **Optimistic updates**: Update Sui only on critical changes
- **Season passes**: Pre-mint Solana NFTs in bulk
- **L2 rollups**: Use Arbitrum/Optimism for 10x cheaper Ethereum

**Optimized Medium Scale: ~$10,000/month**

---

## 🔗 Cross-Chain Links

Alle chains verwijzen naar elkaar via **content hashes**:

```javascript
// Bitcoin Canon
{
  world_id: "greenbanaanas:blockamotoverse",
  epoch: 1,
  hash: "b47f83bc..."
}

// Ethereum Scenario
{
  scenario_id: "quest_001",
  canon_hash: "b47f83bc...", // ← Links to Bitcoin
  hash: "821453f9..."
}

// Sui Avatar
{
  object_id: "avatar_001",
  canon_hash: "b47f83bc...", // ← Links to Bitcoin
  current_quest: "821453f9...", // ← Links to Ethereum
}

// Solana Badge
{
  collectible_id: "badge_001",
  canon_hash: "b47f83bc...", // ← Links to Bitcoin
  scenario_hash: "821453f9...", // ← Links to Ethereum
}

// Cardano Phone
{
  phone_id: "phone_001",
  origin_hash: "b47f83bc...", // ← Links to Bitcoin
  link_proofs: ["821453f9..."] // ← Links to Ethereum scenarios
}
```

**Result:** Een coherente wereld verspreid over 5 chains, maar unified door hashes.

---

## 🌍 Philosophy

> "We zijn geen game op een blockchain.  
> We zijn een wereld op reality's ledger."

Elke chain speelt zijn rol:
- Bitcoin bewijst **wat was**
- Ethereum bewijst **wat de regels zijn**
- Sui bewijst **wat nu gebeurt**
- Solana bewijst **wat je verdient hebt**
- Cardano bewijst **dat je echt bent zonder te zeggen wie**

Samen vormen ze een wereld die zijn creators overleeft.

---

## 📚 See Also

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical deep dive
- [IMPLEMENTATION.md](./IMPLEMENTATION.md) - How to implement real chains
- [QUICKSTART.md](./QUICKSTART.md) - Get started with the orchestrator
