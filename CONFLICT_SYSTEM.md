# CONFLICT SYSTEM
## Burner Phone vs Common Phone - The War for Reality

---

## 🎯 OVERVIEW

Two phones. Two factions. One reality.

Every week, Burner Phone users (Blobs) and Common Phone users (Arbs) receive OPPOSING scenarios. Their completions are votes. The winning side shapes reality.

---

## 🔄 THE WEEKLY CYCLE

```
MONDAY    → New conflict announced in Gazette
MONDAY-SUNDAY → Both sides complete scenarios
SUNDAY 23:59 → Void Hub counts votes
MONDAY 00:00 → Winner determined
MONDAY    → Reality Engine applies changes
MONDAY    → Gazette reports outcome
```

---

## 📊 DATABASE SCHEMA

```sql
-- Weekly conflicts
CREATE TABLE conflicts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',

    -- Burner side
    burner_scenario_title VARCHAR(255),
    burner_scenario_desc TEXT,
    burner_objective VARCHAR(255),
    burner_reward TEXT,

    -- Common side
    common_scenario_title VARCHAR(255),
    common_scenario_desc TEXT,
    common_objective VARCHAR(255),
    common_reward TEXT,

    -- Results
    burner_completions INTEGER DEFAULT 0,
    common_completions INTEGER DEFAULT 0,
    winner VARCHAR(20),

    -- Consequences
    tension_change INTEGER,
    gazette_headline TEXT,
    gazette_article TEXT,
    reality_changes JSONB,

    created_at TIMESTAMP DEFAULT NOW()
);

-- Track individual completions
CREATE TABLE conflict_completions (
    id SERIAL PRIMARY KEY,
    conflict_id INTEGER REFERENCES conflicts(id),
    user_id INTEGER,
    phone_number VARCHAR(50),
    phone_type VARCHAR(20),
    completed_at TIMESTAMP DEFAULT NOW()
);

-- Global tension meter
CREATE TABLE world_state (
    id SERIAL PRIMARY KEY,
    tension_level INTEGER DEFAULT 50,
    blob_territory_count INTEGER DEFAULT 3,
    arb_territory_count INTEGER DEFAULT 3,
    last_updated TIMESTAMP DEFAULT NOW()
);

-- Territory control
CREATE TABLE territories (
    id SERIAL PRIMARY KEY,
    zone_name VARCHAR(100),
    zone_number INTEGER,
    controlled_by VARCHAR(20),
    contested BOOLEAN DEFAULT false,
    last_changed TIMESTAMP
);
```

---

## ⚖️ TENSION METER

```
BLOB DOMINANCE ◄━━━━━━━━━━━━━━━━━► ARB UPRISING
     0%              50%              100%

0-25%   = Blob Golden Age (easy mode for Burners)
25-50%  = Blob Advantage (slight edge)
50%     = Perfect Balance (neutral)
50-75%  = Arb Rising (Arbs gaining ground)
75-100% = Arb Revolution (chaos mode)
```

Tension affects:
- Scenario difficulty
- $ECH rewards
- Event spawning
- Gazette tone
- Economy prices

---

## 🏆 VOTING MECHANICS

```python
def calculate_winner(conflict):
    burner_votes = conflict.burner_completions * BURNER_WEIGHT  # 1.5x
    common_votes = conflict.common_completions * COMMON_WEIGHT  # 1.0x

    if burner_votes > common_votes:
        return 'blob', burner_votes / (burner_votes + common_votes)
    else:
        return 'arb', common_votes / (burner_votes + common_votes)

BURNER_WEIGHT = 1.5  # Information advantage = voting power
COMMON_WEIGHT = 1.0
```

---

## 🎭 SCENARIO FLOW

### Burner Phone User:
```
1. Opens Burner Phone app
2. Sees: "CONFLICT ACTIVE: The Data Heist"
3. Mission: "Steal the trading algorithms"
4. Completes scenario
5. Vote counted for Blobs
6. Reward: Inside info for The Park
```

### Common Phone User:
```
1. Opens Common Phone app
2. Sees: "CONFLICT ACTIVE: The Data Heist"
3. Mission: "Protect the server room"
4. Completes scenario
5. Vote counted for Arbs
6. Reward: $ECH bonus
```

---

## 🌍 REALITY ENGINE INTEGRATION

When conflict ends:

```python
def apply_conflict_result(conflict, winner, margin):
    # Update tension
    if winner == 'blob':
        tension_change = -10 * margin
    else:
        tension_change = +10 * margin

    update_world_state(tension_change)

    # Territory changes (if applicable)
    if conflict.territory_stake:
        update_territory(conflict.territory_stake, winner)

    # Economy effects
    apply_economy_changes(winner, margin)

    # Generate Gazette article
    generate_conflict_report(conflict, winner, margin)

    # Spawn follow-up events
    spawn_consequence_events(conflict, winner)
```

---

## 📰 GAZETTE INTEGRATION

Auto-generated articles based on outcome:

### If Blobs Win:
```
HEADLINE: "The Blobs Strike Again: Data Heist Succeeds"

The shadows moved first. By the time Common Phone users
received their alerts, the algorithms were already gone.

Burner Phone completion rate: 73%
Common Phone completion rate: 41%

CONSEQUENCE: The Park now shows insider predictions 2 hours early.
TENSION: Decreased to 42% (Blob Advantage)

"They knew before we even started." - Anonymous Arb
```

### If Arbs Win:
```
HEADLINE: "The Line Holds: Arbs Defend the Servers"

Against all odds, the Common Phone army held their ground.
The Blobs, for once, were too slow.

Burner Phone completion rate: 38%
Common Phone completion rate: 67%

CONSEQUENCE: $ECH rewards doubled for Common Phone users this week.
TENSION: Increased to 58% (Arb Rising)

"We waited in line. And we won." - Common Phone #555-WAIT-7721
```

---

## 🗺️ TERRITORY SYSTEM

```
┌─────────────────────────────────────────┐
│         GREENBANAANAS MAP               │
│                                         │
│   [THE PARK]   [THE BANK]   [THE MINT]  │
│    🟢 Blob     ⚔️ Contested   🟠 Arb    │
│                                         │
│   [GAZETTE]    [VOID HUB]   [WORLD]     │
│    Neutral     Neutral       ⚔️ War     │
└─────────────────────────────────────────┘

Territory bonuses:
- Blob controlled: Burner users get 20% discount
- Arb controlled: Common users get 20% bonus $ECH
- Contested: Double rewards for both (high risk)
```

---

## 📅 EXAMPLE CONFLICTS

### Week 1: "The Data Heist"
| Burner | Common |
|--------|--------|
| Steal trading algorithms | Protect server room |
| Stakes: The Park intel | Stakes: $ECH bonus |
| Territory: The Bank | Territory: The Bank |

### Week 2: "The Gazette Takeover"
| Burner | Common |
|--------|--------|
| Plant fake news | Expose the truth |
| Stakes: Control narrative | Stakes: Transparency |
| Territory: The Gazette | Territory: The Gazette |

### Week 3: "The Mint Heist"
| Burner | Common |
|--------|--------|
| Steal rare Blob | Protect the vault |
| Stakes: Exclusive NFT | Stakes: Mint discounts |
| Territory: The Mint | Territory: The Mint |

---

## 🔌 API ENDPOINTS

```
GET  /api/conflict/active           → Current week's conflict
GET  /api/conflict/:id              → Conflict details
POST /api/conflict/complete         → Log completion
GET  /api/conflict/results/:id      → Results after end
GET  /api/world/tension             → Current tension level
GET  /api/world/territories         → Territory map
GET  /api/world/state               → Full world state
```

---

## 🚀 IMPLEMENTATION PHASES

### Phase 1: Core (Week 1)
- [ ] Database tables
- [ ] Conflict CRUD API
- [ ] Completion tracking
- [ ] Basic voting

### Phase 2: Tension (Week 2)
- [ ] Tension meter
- [ ] World state tracking
- [ ] Effects system

### Phase 3: Gazette (Week 3)
- [ ] Auto-generate articles
- [ ] Winner announcements
- [ ] Weekly recap

### Phase 4: Territory (Week 4)
- [ ] Territory system
- [ ] Map visualization
- [ ] Control bonuses

### Phase 5: Polish (Week 5)
- [ ] Phone app integration
- [ ] Real-time updates
- [ ] Leaderboards

---

## 🎮 CRON JOBS

```bash
# Check for conflict end every hour
0 * * * * /usr/bin/node /home/greenbanaanas/greenbanaanas/scripts/check-conflict-end.js

# Generate weekly conflict every Monday 00:00
0 0 * * 1 /usr/bin/node /home/greenbanaanas/greenbanaanas/scripts/generate-weekly-conflict.js

# Update tension effects every 6 hours
0 */6 * * * /usr/bin/node /home/greenbanaanas/greenbanaanas/scripts/apply-tension-effects.js
```

---

*This document defines the war between Blobs and Arbs.*
*May the best faction shape reality.*
