# ⚖️ EQUAL VALUE MINT ALGORITHM

## Core Principle

**ALL entities start with IDENTICAL value.**

No early-bird advantage. No category bonus. No position privilege.
Value is created AFTER minting, through user actions.

---

## 🎯 The Rule
```
MINT PRICE = 100 $ECH

Always.
For everything.
No exceptions.
```

---

## 🧬 BLOBS (Automotoverse Entities)

### At Mint
```
┌─────────────────────────────────────────────────────────────┐
│  Diego Maradona    = 100 $ECH                               │
│  Random City Blob  = 100 $ECH                               │
│  First Blob minted = 100 $ECH                               │
│  Last Blob minted  = 100 $ECH                               │
│  ATHLETE category  = 100 $ECH                               │
│  STAR category     = 100 $ECH                               │
│  CITY category     = 100 $ECH                               │
│  VEHICLE category  = 100 $ECH                               │
│  CLASSIC era       = 100 $ECH                               │
│  MODERN era        = 100 $ECH                               │
│  FUTURE era        = 100 $ECH                               │
└─────────────────────────────────────────────────────────────┘

category_bonus = 0
era_bonus = 0
position_bonus = 0
rarity_at_mint = COMMON
```

### After Mint (Value Evolution)
```javascript
function calculateBlobValue(blob) {
  const BASE = 100;  // Always starts here
  
  // Value ONLY increases through actions:
  const factors = {
    scene_appearances:    blob.scenes_count * 0.5,    // Relevance
    confrontation_wins:   blob.wins * 2.0,            // Victory
    chronicle_features:   blob.featured_in * 1.0,     // Community love
    likes_received:       blob.likes * 0.1,           // Social proof
    times_sold:           blob.transfers * 5.0,       // Market demand
    days_held:            Math.min(blob.days * 0.1, 50), // Loyalty
    arb_combinations:     blob.arb_synergies * 1.0,   // Strategy
  };
  
  const bonus = Object.values(factors).reduce((a, b) => a + b, 0);
  return Math.round(BASE + bonus);
}
```

### Rarity Evolution
```
Rarity is EARNED, not assigned.

VALUE / BASE PRICE    RARITY
─────────────────────────────────
< 1.5x                COMMON
1.5x - 2.5x           UNCOMMON  
2.5x - 5x             RARE
5x - 10x              EPIC
> 10x                 LEGENDARY

Example:
- Blob minted at 100 $ECH
- After 6 months: 50 scene appearances, 12 wins, 200 likes
- Current value: 100 + 25 + 24 + 20 = 169 $ECH
- Rarity: 1.69x = UNCOMMON
```

---

## 🎩 BLOCKS (Blockamotoverse Territory)

### At Mint
```
┌─────────────────────────────────────────────────────────────┐
│  Block #1 (corner)     = 100 $ECH                           │
│  Block #5000 (center)  = 100 $ECH                           │
│  Block #10000 (edge)   = 100 $ECH                           │
│  Any position          = 100 $ECH                           │
└─────────────────────────────────────────────────────────────┘

position_bonus = 0
neighbor_bonus = 0
early_bonus = 0
```

### After Mint (Value Evolution)
```javascript
function calculateBlockValue(block) {
  const BASE = 100;
  
  const factors = {
    structures_built:     block.buildings * 2.0,      // Development
    stories_passed:       block.scene_visits * 0.5,   // Traffic
    neighbor_quality:     block.neighbor_score * 1.0, // Location luck
    visitor_count:        block.visitors * 0.1,       // Popularity
    time_held:            Math.min(block.days * 0.1, 50),
    community_events:     block.events_hosted * 5.0,  // Activity
  };
  
  const bonus = Object.values(factors).reduce((a, b) => a + b, 0);
  return Math.round(BASE + bonus);
}
```

### Territory Dynamics
```
Your block becomes valuable when:

├── Stories pass through it
│   └── Scene locations attract attention
│
├── Neighbors build interesting things
│   └── Clusters form organically
│
├── You develop it
│   └── Structures, events, community
│
└── Time passes
    └── History accumulates

Your block does NOT become valuable because:
├── It was minted early
├── It has a "good" position
├── It's "rare" by category
└── Someone famous owns the next one
```

---

## ⚖️ ARBS (Laws/Rules)

### At Mint
```
┌─────────────────────────────────────────────────────────────┐
│  GRAVITY Arb        = 100 $ECH                              │
│  FRICTION Arb       = 100 $ECH                              │
│  MOMENTUM Arb       = 100 $ECH                              │
│  TIME Arb           = 100 $ECH                              │
│  CHAOS Arb          = 100 $ECH                              │
│  ORDER Arb          = 100 $ECH                              │
│  Any of 12 types    = 100 $ECH                              │
└─────────────────────────────────────────────────────────────┘

domain_bonus = 0
power_level_at_mint = 1.0 (identical)
```

### After Mint (Power Evolution)
```javascript
function calculateArbPower(arb) {
  const BASE_POWER = 1.0;
  
  const factors = {
    times_activated:      arb.activations * 0.01,     // Experience
    successful_uses:      arb.successes * 0.02,       // Effectiveness
    combo_discoveries:    arb.combos_found * 0.05,    // Synergy
    scenes_influenced:    arb.scene_impacts * 0.01,   // Reach
    cooldown_discipline:  arb.optimal_timing * 0.02,  // Skill
  };
  
  const bonus = Object.values(factors).reduce((a, b) => a + b, 0);
  return BASE_POWER + bonus;
}
```

### The 12 Arb Domains
```
PHYSICS           SOCIAL            ECONOMIC
─────────         ─────────         ─────────
GRAVITY           TRUST             SCARCITY
FRICTION          FEAR              ABUNDANCE
MOMENTUM          LOVE              DEBT
TIME              CHAOS             VALUE

All start at power 1.0
All cost 100 $ECH to mint
Power grows through USE, not holding
```

---

## 🔐 FAIRNESS VALIDATION

Every mint generates a fairness hash:
```javascript
function validateMintFairness(type, id, buyer) {
  return {
    price: 100,                    // Always
    power: 1.0,                    // Always
    rarity: 'COMMON',              // Always
    category_bonus: 0,             // Always
    position_bonus: 0,             // Always
    early_bonus: 0,                // Always
    
    fairness_hash: generateHash(type, id, 100),
    validated_at: new Date(),
    
    message: "This entity started equal to all others."
  };
}
```

The hash is stored on-chain as proof that no preferential treatment occurred.

---

## 📊 RESALE MECHANICS

When selling an entity AFTER mint:
```javascript
function calculateResalePrice(entity) {
  const currentValue = calculateValue(entity);  // Based on actions
  const marketDemand = getMarketDemand(entity.type);  // 0.5 - 2.0
  
  const listPrice = currentValue * marketDemand;
  const treasuryFee = listPrice * 0.10;  // 10% fee
  const sellerReceives = listPrice - treasuryFee;
  
  return {
    list_price: listPrice,
    seller_receives: sellerReceives,
    treasury_fee: treasuryFee,
    value_source: "actions, not mint position"
  };
}
```

---

## 🎭 PHILOSOPHY

### What This Prevents
```
❌ "I got in early so I'm rich"
❌ "My category is rarer"
❌ "I got lucky with mint order"
❌ "Floor price speculation"
❌ "Snipe the good ones"
```

### What This Enables
```
✅ "I made my Blob legendary through play"
✅ "My Block became valuable because I built there"
✅ "My Arb is powerful because I mastered it"
✅ "Value reflects contribution, not timing"
✅ "Everyone can still win"
```

---

## 🔮 SUMMARY
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   MINT PRICE:     100 $ECH (all entities, always)          │
│   STARTING POWER: 1.0 (all entities, always)               │
│   STARTING RARITY: COMMON (all entities, always)           │
│   BONUSES AT MINT: 0 (no exceptions)                       │
│                                                             │
│   VALUE AFTER MINT: f(your actions)                        │
│   POWER AFTER MINT: f(your skill)                          │
│   RARITY AFTER MINT: f(your contribution)                  │
│                                                             │
│   The playing field is level.                              │
│   What you build on it is up to you.                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

*Last updated: January 28, 2026*
