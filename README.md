# Greenbanaanas

> **A simulation of reality. Not a game.**

Greenbanaanas demonstrates that code, blockchain, AI, and economic principles can synthesize into a bounded world with emergent behavior, real ownership, and measurable value.

[![Status](https://img.shields.io/badge/status-BUILDING-yellow)]()
[![Network](https://img.shields.io/badge/network-Sepolia-blue)]()
[![Portals](https://img.shields.io/badge/portals-20_live-orange)]()
[![Oracles](https://img.shields.io/badge/oracles-ACTIVE-green)]()

---

## The Ontology

Everything in Greenbanaanas emerges from two primitives:
```
BLOBS = Matter (what EXISTS)
ARBS  = Laws (how it WORKS)
```

### Blobs — Assets with Real Value
```
BITCOIN BLOB (Square)    -> Physical assets (land, factories)
ETHEREUM BLOB (Diamond)  -> Human capital (skills, reputation)
SOLANA BLOB (Triangle)   -> Technical capacity (compute, storage)
```

### Arbs — Forces That Act on Blobs
```
Economic      -> Scarcity, supply/demand, accumulation
Philosophical -> Ownership, value, freedom
Moral         -> Justice, trust, betrayal, redemption
Lifecycle     -> Birth, growth, death, rebirth
```

### Oracles — The Bridge

Oracles connect the real world to Greenbanaanas:
```
REAL WORLD          ORACLE          BLOB
Factory 2M/year  ->  measures    ->   Bitcoin Blob value
Developer skills ->  validates   ->   Ethereum Blob evolves
Server uptime    ->  verifies    ->   Solana Blob capacity
```

---

## $ECH — Internal Points System

$ECH is the internal points currency of Greenbanaanas. **Not crypto. Not blockchain. Just database points.**

### How It Works
```
+-------------+     +-----------+     +-------------+
|   WALLETS   | <-> |    $ECH   | <-> |  FEATURES   |
| (PostgreSQL)|     |  (points) |     | (unlocks)   |
+-------------+     +-----------+     +-------------+
```

### Earning $ECH
| Action | Amount | Requirement |
|--------|--------|-------------|
| Signup bonus | 100 $ECH | Must own a Blob NFT |
| Daily login | 5 $ECH | Must own a Blob NFT |
| 7-day streak | +10 $ECH | Consecutive daily logins |
| 30-day streak | +25 $ECH | Consecutive daily logins |
| Referral bonus | 25 $ECH | Referred user active 7 days + has Blob |
| Prediction win | Variable | Based on pool odds |

### Spending $ECH
| Action | Cost |
|--------|------|
| Burner Phone subscription | 50 $ECH/month |
| Read premium article | 5 $ECH |
| Read exclusive article | 10 $ECH |
| Place prediction bet | 5-1000 $ECH |
| Post article | 10 $ECH |
| Post social | 2 $ECH |

### Security: No Blob = No $ECH

The $ECH system is secured against abuse:

```
REQUIREMENT: Must own a Blob NFT to earn $ECH

Checks:
- Signup bonus    -> Blob ownership verified
- Daily login     -> Blob ownership verified
- Referral        -> Both parties need Blob + 7-day wait
- All earning     -> Blob ownership verified

Rate Limits:
- /earn           -> Max 10 requests/hour
- /spend          -> Max 50 requests/hour
- /transfer       -> Max 20 requests/hour

Cooldowns:
- Daily claim     -> 24 hours between claims
- Signup bonus    -> One-time per wallet

Audit Trail:
- All actions logged to ech_audit_log
- Flagged events tracked (denied, cooldown, rate limit)
```

### API Endpoints
```
GET  /api/ech/balance?wallet_id=X     -> Get balance
POST /api/ech/signup-bonus            -> Claim signup bonus (requires Blob)
POST /api/ech/daily-claim             -> Claim daily bonus (requires Blob)
POST /api/ech/earn                    -> Earn $ECH (requires Blob)
POST /api/ech/spend                   -> Spend $ECH
POST /api/ech/transfer                -> Transfer between wallets
GET  /api/ech/history?wallet_id=X     -> Transaction history
GET  /api/ech/leaderboard             -> Top $ECH holders
GET  /api/ech/rates                   -> Current earn/spend rates
POST /api/ech/verify-blob             -> Verify Blob ownership
POST /api/ech/referral                -> Process referral (7-day wait)
```

---

## The Gazette

The central hub where stories unfold, predictions are made, and $ECH flows.

### The Flow
```
1. GAZETTE ANNOUNCES  ->  "Tomorrow in The Park: NVDA prediction opens"
2. USERS PREDICT      ->  Place $ECH bets on outcomes
3. PHONE ADVANTAGE    ->  Burner Phone users get hints 24h early
4. EVENT HAPPENS      ->  Oracle verifies result
5. GAZETTE REPORTS    ->  Winners celebrated, losers mourned
6. $ECH DISTRIBUTED   ->  To those who knew
```

### Phone Hierarchy
|  | COMMON PHONE | BURNER PHONE |
|---|---|---|
| Cost | Free | 50 $ECH/month |
| News | 24h delayed | First access |
| Hints | None | Insider tips |
| Win rate | ~40% | ~65% |

### Content Types
| Type | Description |
|------|-------------|
| Market Legend | Stock moves & CEO drama |
| Blob Report | How winners played it |
| Arb Alert | How losers lost it |
| Burner Exclusive | Insider scoops (Burner only) |
| Prediction Result | The Park outcomes |

### Core Principles
1. **NO EXTERNAL LINKS** — All content internal
2. **TWO PERSPECTIVES** — Every story has Blob + Arb version
3. **PHONE GATES** — Burner users see first
4. **$ECH FLOWS** — Every action has economic consequence
5. **STORIES > MENUS** — Narrative-driven discovery

Full documentation: [GAZETTE.md](./docs/GAZETTE.md)

---

## Two-Phase Launch 2027
```
+---------------------------------------------------------------+
|                                                               |
|   JANUARY 2027                    JUNE 2027                   |
|                                                               |
|   BURNER PHONE                    COMMON PHONE                |
|                                                               |
|   BLOCKAMOTOVERSE                 AUTOMOTOVERSE               |
|   Land Rush, Anonymous            Heroes, Cars, Governance    |
|                                                               |
|   Capitalism, "I"                 Commons, "We"               |
|   Shadow                          Light                       |
|                                                               |
|              +---------- $ECH POINTS ----------+              |
|                                                               |
+---------------------------------------------------------------+
```

---

## What You Buy
```
TYPICAL NFT:    "I buy a thing. I know what it is."
GREENBANAANAS:  "I buy potential. I discover what it becomes."
```

When you buy a Blob or Arb:
- You do NOT know what it will become
- You do NOT know its future value
- You ARE participating in an experiment
- You ARE planting a seed

**This is not speculation. This is exploration.**

---

## Live Now

### Core Portals
| Portal | URL | Description |
|--------|-----|-------------|
| Homepage | [greenbanaanas.com](https://greenbanaanas.com) | Main landing page |
| Mint | [mint.greenbanaanas.com](https://mint.greenbanaanas.com) | Mint Blobs & Arbs |
| Console | [console.greenbanaanas.com](https://console.greenbanaanas.com) | Game console interface |
| Command | [command.greenbanaanas.com](https://command.greenbanaanas.com) | Terminal interface |
| Dashboard | [dashboard.greenbanaanas.com](https://dashboard.greenbanaanas.com) | Overview dashboard |
| Burner Phone | [burnerphone.greenbanaanas.com](https://burnerphone.greenbanaanas.com) | Anonymous identity |
| World Engine | [world.greenbanaanas.com](https://world.greenbanaanas.com) | Reality simulation |

### Game Worlds
| Portal | URL | Description |
|--------|-----|-------------|
| Automotoverse | [automotoverse.greenbanaanas.com](https://automotoverse.greenbanaanas.com) | Heroes & Cars |
| Blobs | [blobs.greenbanaanas.com](https://blobs.greenbanaanas.com) | Blob management |
| Park | [park.greenbanaanas.com](https://park.greenbanaanas.com) | Prediction market |
| Playground | [playground.greenbanaanas.com](https://playground.greenbanaanas.com) | Experimental zone |

### Social & Community
| Portal | URL | Description |
|--------|-----|-------------|
| Profile | [profile.greenbanaanas.com](https://profile.greenbanaanas.com) | User profiles |
| Gazette | [gazette.greenbanaanas.com](https://gazette.greenbanaanas.com) | News & market legends |
| Unify | [unify.greenbanaanas.com](https://unify.greenbanaanas.com) | Community hub |

### Economy
| Portal | URL | Description |
|--------|-----|-------------|
| Bank | [bank.greenbanaanas.com](https://bank.greenbanaanas.com) | $ECH banking |
| Wallet | [wallet.greenbanaanas.com](https://wallet.greenbanaanas.com) | Wallet management |

### Hubs
| Portal | URL | Description |
|--------|-----|-------------|
| Build Hub | [build.greenbanaanas.com](https://build.greenbanaanas.com) | Builder tools |
| Play Hub | [play.greenbanaanas.com](https://play.greenbanaanas.com) | Gaming hub |
| Watch Hub | [watch.greenbanaanas.com](https://watch.greenbanaanas.com) | Spectator mode |
| Quest Terminal | [quest.greenbanaanas.com](https://quest.greenbanaanas.com) | Quests & missions |

### Dashboards
| Dashboard | URL | Function |
|-----------|-----|----------|
| Oracle | [oracle.greenbanaanas.com](https://oracle.greenbanaanas.com) | Live Blob values & evolution |
| Blockrunner | [blockrunner.greenbanaanas.com](https://blockrunner.greenbanaanas.com) | 5-chain tracker + contracts |

### Community
| Platform | Link |
|----------|------|
| X (Twitter) | [@greenbanaanas](https://x.com/greenbanaanas) |
| Discord | Greenbanaanas Lab |

---

## Deployed Contracts (Sepolia)

| Contract | Address |
|----------|---------|
| ECHONFT | `0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5` |
| ECHToken | `0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725` |
| LandRegistry | `0x4A969270b35c8660809114D668ba9501d5Ab9351` |
| BurnerPhone | `0xefEEf503BcB182edE5c29835E630a1bb9F75C3b7` |
| EchoRegistry | `0x7b0E4E70cC9b3073319b6A97345ba1faa2f51C9E` |

---

## The Reality Engine

The world runs autonomously through interconnected systems:

```
+---------------------------------------------------------------+
|  ORACLES (oracles/)                                           |
|  +-- engine.js          -> Price feeds & data aggregation     |
|  +-- scene-engine.js    -> Dynamic scene generation           |
|  +-- scene-resolver.js  -> Scene state management             |
|  +-- world-cycle.js     -> Automated world progression        |
+---------------------------------------------------------------+
|  REALITY (reality/)                                           |
|  +-- index.js           -> Reality simulation core            |
+---------------------------------------------------------------+
```

Every cycle, automatically:
```
1. Oracles fetch BTC/ETH/SOL prices
2. Blob values update based on real data
3. Changes detected: BOOM / GROWTH / STABLE / DECLINE / CRASH
4. Arbs trigger based on changes
5. Scenes generate dynamically
6. Blobs evolve (state, reputation, stability)
7. World cycle advances
```

The world runs itself. Evolution is emergent.

---

## Tech Stack

```
Backend:    Node.js + Express + PostgreSQL
Frontend:   Next.js + React
Blockchain: Ethers.js + Sepolia testnet
Realtime:   WebSocket
Process:    PM2 (20+ services)
```

---

## Documentation

### Core Concepts
| Document | Content |
|----------|---------|
| [ONTOLOGY.md](./docs/ONTOLOGY.md) | Blobs, Arbs, Oracles, The Purchase |
| [GAZETTE.md](./docs/GAZETTE.md) | The Gazette, Phone System, The Park |
| [PHILOSOPHY.md](./PHILOSOPHY.md) | Why this exists |
| [THE_ARC.md](./THE_ARC.md) | From darkness to light |

### Architecture & Technical
| Document | Content |
|----------|---------|
| [ARCHITECTURE_SOCIAL_NETWORK.md](./ARCHITECTURE_SOCIAL_NETWORK.md) | Social infrastructure design |
| [BLOCKCHAIN_INTEGRATION.md](./BLOCKCHAIN_INTEGRATION.md) | Multi-chain integration |
| [PROJECT_STATE.md](./PROJECT_STATE.md) | Current development status |

### Economics
| Document | Content |
|----------|---------|
| [TOKENOMICS.md](./TOKENOMICS.md) | $ECH token economics |
| [BANK.md](./BANK.md) | Banking system design |
| [MINT-ALGORITHM.md](./MINT-ALGORITHM.md) | Minting mechanics |
| [ECONOMICS.md](./ECONOMICS.md) | Economic principles |

### Strategy
| Document | Content |
|----------|---------|
| [LAUNCH_STRATEGY.md](./LAUNCH_STRATEGY.md) | Go-to-market plan |
| [SEQUENCE_OF_LAUNCH_2027.md](./SEQUENCE_OF_LAUNCH_2027.md) | Detailed launch timeline |
| [90_DAY_SPRINT.md](./90_DAY_SPRINT.md) | Development sprint plan |

---

## The Experiment

Greenbanaanas is a **simulation of reality**.

> When given the choice between shadow and commons,
> what do people choose?

The outcome is discovered, not predicted.

---

## Principles

1. **Value is anchored, not speculated**
2. **Evolution is emergent, not designed**
3. **Shadow and light coexist**
4. **Simple primitives create complex systems**
5. **Oracles are the truth-makers**
6. **The experiment is the purpose**
7. **No Blob = No $ECH**

---

*"What begins in shadow seeks the commons."*

Or does it?
