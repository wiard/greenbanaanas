# blockchains.md
## Greenbanaanas — World_on_the_Blockchain Architecture

**Vision:** Greenbanaanas is a *wereld_op_de_blockchain* (world on the blockchain) ecosystem:  
a living world with **canon**, **rules**, **objects**, **identity**, **collectibles**, and **proof**.  
Not everything should live on one chain. Each chain has a *character* (strengths + tradeoffs).  
So we design a **multi-chain architecture** where each blockchain is used for what it does best.

---

## 0. Core Principles

### P0 — The World has Layers
1. **Canon Layer** (immutable history & cultural truth)
2. **Rules Layer** (enforceable logic & coordination)
3. **Objects Layer** (stateful, mutable world entities)
4. **Identity Layer** (temporary, privacy-aware credentials)
5. **Collectibles Layer** (fast minting & broad distribution)
6. **Storage Layer** (media, articles, large assets)
7. **Indexing/UX Layer** (read models, search, explorers)

### P1 — Hash-First, Chain-Second
Every meaningful piece of content is represented by a deterministic **Content Hash**.
Chains store **hash pointers** and **events**; large data lives in storage (IPFS/Arweave/etc).

### P2 — Anchors over Bloat
We avoid heavy on-chain storage except where it provides unique value.
We anchor *proof* and *authority*, not gigabytes.

### P3 — Clear Ownership Boundaries
- Human keys for ownership, minting, governance.
- Server keys only for operational relaying (if needed), never for ultimate custody.

---

## 1. Chain Roles & Characters (Why each chain)

### 1.1 Bitcoin (Ordinals) — The Canon & Genesis Archive
**Character:** slow, expensive, extremely durable, culturally “final”.  
**Use for:** permanent canon, genesis artefacts, world manifests, foundational art.

**Greenbanaanas mapping:**
- **Blockamotoverse on Bitcoin (Ordinals)**
- “Genesis” assets: world laws, maps, initial assets, origin statements

**What goes on-chain (BTC):**
- `blockamotoverse_manifest.json` (or `.md`) as inscription
- Canon snapshots: periodic hashes representing releases (seasons/epochs)
- Immutable reference set: “this is the world’s source of truth”

**Avoid on BTC:**
- Frequent state updates, high-churn interactions

---

### 1.2 Ethereum — The Rules & Scenario Contracts
**Character:** most expressive programmable settlement layer; strongest contract ecosystem.  
**Use for:** rules, registries, enforcement, scenario lifecycle, commitments, escrow patterns.

**Greenbanaanas mapping:**
- **Scenarios on Ethereum** (smart contracts / state machines)
- Scenario registration, governance, outcomes, “proof of play”

**What goes on-chain (ETH):**
- Scenario Registry (scenarioID → contentHash, creator, version)
- Events of participation & outcome commitments
- Optional: escrow/bonding for scenario integrity (later)

**Avoid on ETH:**
- heavy media storage
- high-frequency micro-state (use Sui for live objects)

---

### 1.3 Solana — Collectibles at Scale (NFTs, Badges, Tickets)
**Character:** fast, low fees, great for high-volume minting and consumer-grade UX.  
**Use for:** mass NFT issuance, badges, tickets, in-world items marketed broadly.

**Greenbanaanas mapping:**
- **NFTs on Solana**: collectibles, supporter badges, drops, editions
- Fast “social layer” assets that travel

**What goes on-chain (SOL):**
- NFT ownership + mint history
- Metadata pointers (IPFS/Arweave)
- Collection structures

**Avoid on SOL:**
- complex legal enforcement logic (ETH is better)
- identity credential logic (Cardano is better for consume/reissue pattern)

---

### 1.4 Cardano — Burner Phones as Credential Containers (EUTXO)
**Character:** EUTXO determinism, “container” logic, good for constrained credential flows.  
**Use for:** **Burner Phones** as temporary identity tokens, rotate/burn, trust snapshots.

**Greenbanaanas mapping:**
- **Burner Phones on Cardano**
- Each “phone” is a tokenized credential container:
  - expiry (time-bound)
  - burn/rotate rules
  - trust score snapshot
  - scenario participation proof link

**What goes on-chain (ADA):**
- Native assets under a minting policy (BurnerPhone policy)
- UTXO consumption to rotate/burn (strong “consume & reissue” semantics)
- Datum carrying credential state (compact, structured)

**Avoid on ADA:**
- high-churn mutable objects (Sui is better)
- mass consumer NFTs (Solana is better)

---

### 1.5 Sui — Live World Objects (Mutable, Composable, Fast)
**Character:** object-centric, mutable state, high throughput, designed for game-like mechanics.  
**Use for:** live objects, inventories, sessions, active world-state.

**Greenbanaanas mapping:**
- **Sui for “World Objects”**
- Dynamic entities:
  - avatars, tools, devices
  - inventories
  - session objects
  - “Orb” objects (modular functions)
  - active world “rooms” / “locations”

**What goes on-chain (SUI):**
- Move modules defining object types and rules
- Ownership transfers, upgrades, merges/splits
- Session-level gameplay state & transitions (fast)

**Avoid on SUI:**
- canon archive (BTC)
- broad enforcement registries (ETH)

---

## 2. Data Types: What we store where

### 2.1 Canon (Bitcoin Ordinals)
**Examples**
- `WorldManifest`
- `CanonSnapshot`
- `GenesisArt`

**Fields (suggested minimal):**
- `type` (e.g., "WorldManifest")
- `world_id` (stable ID)
- `version` (semantic: 1.0.0)
- `content_hash` (sha256 of off-chain bundle)
- `created_at` (ISO8601)
- `links` (optional: IPFS, Git commit, ETH scenario registry address, etc.)

**Policy:**
- Canon changes happen as new inscriptions, never mutation.

---

### 2.2 Rules & Scenarios (Ethereum)
**Key contracts (initial):**
1. `ScenarioRegistry`
2. `OutcomeLedger` (optional later)
3. `Governance` (optional later)

**Scenario lifecycle (suggested):**
- `Draft` (off-chain)
- `Published` (registry + hash)
- `Active` (playable)
- `OutcomeCommitted` (hash of results)
- `Finalized` (anchor to BTC canon snapshot)

**On-chain stores:**
- `scenarioId -> contentHash -> version -> owner`
- Events: `ScenarioPublished`, `ScenarioPlayed`, `OutcomeCommitted`

**Off-chain content:**
- the scenario text, scripts, UI assets, media

---

### 2.3 Collectibles (Solana NFTs)
**Use-cases:**
- “supporter badge”
- “season pass”
- “in-world item”
- “ticket to scenario event”

**On-chain:** mint + ownership  
**Off-chain:** metadata JSON + media

**Link to canon:**
- Each collection references `world_id` + `canon_hash` so it belongs to a specific epoch.

---

### 2.4 Burner Phones (Cardano)
**Concept:** a *Burner Phone* is a token that represents a temporary identity container.

**Capabilities:**
- Can be “burned” (destroyed) to end identity
- Can be “rotated” (consume old UTXO -> issue new) to refresh privacy
- Carries a compact “trust snapshot” and constraints (expiry)

**Suggested datum:**
- `phone_id`
- `issued_at`
- `expires_at`
- `trust_score` (0..100)
- `origin_hash` (hash pointer to issuance context)
- `link_proofs[]` (hashes to ETH/SUI events)

**Rules:**
- Only mint under policy
- Rotate requires consuming previous UTXO and creating a new one
- Expiry enforced by script conditions

---

### 2.5 Live Objects (Sui)
**Objects:**
- `AvatarObject`
- `InventoryObject`
- `PhoneObject` (optional mirror of Burner Phone capability)
- `OrbObject`
- `SessionObject`
- `LocationObject`

**Key idea:** Sui is the “physics engine” of the world:  
objects move, combine, evolve — cheaply and quickly.

**Linking:**
- Each object includes `world_id` and optionally `canon_hash` to bind it to a canon epoch.
- Important milestones produce an **Outcome Hash** which is committed to Ethereum and/or anchored to Bitcoin.

---

## 3. The Hash & Linking System (How everything stays coherent)

### 3.1 Content Hash Standard
Use a single standard across the stack (simple + universal):
- `content_hash = sha256(bytes)`
- encode as hex string, lowercase
- all JSON normalized before hashing (canonical JSON)

**Rule:**  
Every asset, scenario, object snapshot, or credential should be representable as a content hash.

### 3.2 World ID
A stable identifier for the world:
- `world_id = "greenbanaanas:blockamotoverse"` (example)
- included everywhere (BTC/ETH/SOL/ADA/SUI)

### 3.3 Cross-chain Link Model
We don’t attempt “direct interoperability” at first. We do **proof linking**:
- Ethereum event points to `content_hash`
- Sui milestone points to the same `content_hash`
- Bitcoin canon snapshot includes a list of milestone hashes
- Solana metadata includes `world_id + canon_hash`
- Cardano datum includes `world_id + origin_hash`

---

## 4. System Architecture (Services & Modules)

### 4.1 Repo Modules (suggested)
