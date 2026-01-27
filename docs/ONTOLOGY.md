# 🧬 Greenbanaanas Ontology

> The soul of the metaverse: what exists, how it behaves, and the stories that emerge.

---

## 🎭 Blob Categories

Blobs are not empty NFTs. They carry cultural weight, history, and personality.

| Category | Code | Description |
|----------|------|-------------|
| 🏙️ **Cities** | `CITY` | Places with character - not capitals, but cultural nodes |
| 🚗 **Vehicles** | `VEHICLE` | Iconic machines across automotive history |
| 🏆 **Athletes** | `ATHLETE` | Sports legends from all disciplines and eras |
| 🎬 **Stars** | `STAR` | Film actors and actresses who shaped cinema |

### Eras
```
GOLDEN    → 1950-1969
CLASSIC   → 1970-1989
MODERN    → 1990-2009
CURRENT   → 2010-present
```

### Traits (JSONB)
Each Blob carries traits that influence behavior:
```json
{
  "temperament": "passionate|calculated|wild|stoic",
  "ambition": 0.0-1.0,
  "loyalty": 0.0-1.0,
  "charisma": 0.0-1.0,
  "rivalry_prone": true|false,
  "romantic": true|false
}
```

---

## 🎬 Scenes: Where Stories Happen

When Blobs meet, **Scenes** emerge. A Scene is a filmische moment with tension, mood, and outcome.

### Scene Moods
```
CONFRONTATION  → Two forces clash
SEDUCTION      → Attraction pulls Blobs together
BETRAYAL       → Trust breaks
REDEMPTION     → Past wrongs addressed
CELEBRATION    → Victory or reunion
FAREWELL       → Parting ways
CONSPIRACY     → Secret alliances form
REVELATION     → Truth emerges
```

### Scene Roles
```
PROTAGONIST    → The one we follow
ANTAGONIST     → The opposing force
CATALYST       → Triggers the scene
WITNESS        → Observes and reacts
MEDIATOR       → Tries to resolve
WILDCARD       → Unpredictable element
```

### Example Scene
```
Title: "Rain Over Barcelona"
Location: Barcelona (CITY)
Mood: CONFRONTATION
Tension: 0.8

Participants:
  - Maradona (ATHLETE) as PROTAGONIST
  - Enzo Ferrari (via his car) (VEHICLE) as CATALYST
  - Sophia Loren (STAR) as WITNESS

Narrative: "Under the Gothic arches, two legends of different 
worlds find themselves at the same table. The Ferrari 250 GTO 
parked outside becomes the stakes of an impossible wager..."
```

---

## 🔗 Blob Relations

Relationships form through Scenes and persist across time:

| Type | Description |
|------|-------------|
| `RIVALRY` | Competitive tension |
| `ROMANCE` | Attraction or love |
| `MENTORSHIP` | Teacher/student dynamic |
| `BETRAYAL` | Broken trust |
| `ALLIANCE` | Working together |
| `OBSESSION` | One-sided fixation |
| `RESPECT` | Mutual admiration |

Relations have **intensity** (0.0-1.0) and remember their **origin_scene**.

---

## ⬛🔷🔺 Blockchain Anchors

Each Blob category maps to a blockchain philosophy:

| Blob | Chain | Philosophy |
|------|-------|------------|
| CITY | Bitcoin ⬛ | Immutable territory, scarcity of great places |
| VEHICLE | Solana 🔺 | Speed, performance, technical excellence |
| ATHLETE | Ethereum 🔷 | Human capital, contracts, legacy |
| STAR | Ethereum 🔷 | Cultural contracts, fame economics |

---

## 🎲 Scene Generation

The Reality Engine can auto-generate Scenes when:

1. **Proximity** - Blobs in same location
2. **Tension** - High rivalry or attraction between Blobs
3. **Event** - Oracle triggers (market crash, sports event, award show)
4. **Anniversary** - Historical date relevant to Blob

### Filmische Rules
- Every Scene needs **conflict** or **desire**
- Maximum 5 participants per Scene
- Scenes resolve within 24 hours or escalate
- Outcomes affect Blob traits and relations

---

## 🌐 Unify Portal

**unify.greenbanaanas.com** is the director's view:
- See all active Scenes
- Watch relationships form and break
- Witness the emergent narratives
- The metaverse as cinema

---

*"Every Blob has a story. Every Scene writes history."* 🍌
