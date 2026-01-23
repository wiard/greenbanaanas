# 🌍 World Engine

**Living, breathing metaverse with dynamic stress, events, and player-driven outcomes**

The World Engine transforms Greenbanaanas from a static metaverse into a living world where pressure builds, zones become unstable, and players must respond to emergent challenges.

## 🎯 Core Concept

Instead of scripted scenarios, the world has **organic pressure** that builds up across multiple axes:

- **Scarcity** - Resource depletion, competition
- **Time** - Urgency, deadlines, rushing
- **Information** - Uncertainty, incomplete data, fog of war
- **Risk** - Danger levels, volatility
- **Trust** - Social cohesion, coordination difficulty
- **Moral** - Ethical pressure, tough choices

When multiple axes reach critical levels in a zone, **instability forms** and events can trigger.

## 🏗️ Architecture
```
Genesis (Climate)
   ↓ Slow pressure buildup
Zones (4 portals)
   ↓ Stress accumulates
Fields (Unstable zones)
   ↓ Multiple axes critical
Triggers (Burner phones, etc)
   ↓ Discharge happens
Events (What players experience)
   ↓ Impact on gameplay
Recovery (Player coordination)
```

## 📊 The Four Zones

### 1. Automotoverse
**What it is:** Racing metaverse with AI-powered NFT drivers
**Stress effects:**
- High `risk` → More crashes, aggressive AI
- High `time` → Shorter race windows, rushed decisions
- High `trust` → Team coordination harder

### 2. VOID HUB
**What it is:** Central scenario distribution hub
**Stress effects:**
- High `information` → Incomplete scenario details
- High `moral` → Ethically challenging scenarios
- High `scarcity` → Limited quest slots

### 3. Burner Phone
**What it is:** Anonymous entry point, scenario triggers
**Stress effects:**
- Calls become **triggers** for unstable zones
- High stress = more disruptive scenarios
- Phone numbers become "hot" when zones critical

### 4. Quest Terminal
**What it is:** Challenge/mission system
**Stress effects:**
- High stress spawns emergency quests
- Difficulty spikes during events
- Better rewards for event response

## ⚡ Events

Events are **rule changes** that temporarily affect a zone:
```javascript
{
  scope: 'local',           // affects one zone
  zoneId: 'automotoverse',
  axes: ['risk', 'time'],   // which pressures caused it
  impact: 0.10,             // 10% disruption
  durationTicks: 20,        // how long (ticks)
  warningTicks: 6,          // advance notice
  recovery: {
    type: 'coordination',
    cost: 'time+effort'
  }
}
```

### Example: "Infrastructure Glitch" in Automotoverse
- **Trigger:** High `risk` + `information` stress + burner phone call
- **Effect:** Race track sections become "fog zones" with reduced visibility
- **Recovery:** Players must coordinate to map safe routes
- **Impact:** Reduced by coalition size (solo = full impact, team = 50% impact)

## 🎮 Gameplay Integration

### NFT Attention Matrices React
```javascript
// NFT "sees" world stress and adapts behavior
if (worldState.zones.automotoverse.stress.risk > 0.7) {
  nft.attentionMatrix.racing_aggression *= 0.8;  // become more cautious
  nft.attentionMatrix.risk_tolerance *= 0.7;     // reduce risky moves
}
```

### Burner Phones Trigger Instability
```javascript
// Instead of random scenarios:
1. Burner phone call happens
2. System checks zone stress levels
3. If zone unstable → call becomes trigger
4. Event spawns with context from stress axes
5. All portals in zone affected
```

### Quests Respond to Events
```javascript
// Emergency quests appear during active events:
{
  type: 'event_response',
  urgency: 'HIGH',
  reward: baseReward * eventImpact * 2,
  expires: event.durationTicks
}
```

## 🔧 Technical Stack

**Location:** `/server/world/`

**Files:**
- `principle.js` - Immutable world laws (max impact, cooldowns, etc)
- `genesis.js` - Background climate pressure
- `fields.js` - Detect unstable zones
- `triggers.js` - What can discharge a field
- `events.js` - Event generation and validation
- `world.js` - Main tick loop

**Integration:** `api/src/services/worldEngine.js`

**Tick Rate:** Every 10 seconds

**Monitoring:** https://worldengine.greenbanaanas.com

## 📈 Principles (Never Change)

These are the **immutable laws** that keep the world livable:
```javascript
MAX_AXES_PER_EVENT: 2              // Events can't disrupt everything
GLOBAL_EVENTS_ALLOWED: false       // Only local zone disruptions
MAX_IMPACT: 0.15                   // Max 15% disruption
EVENT_COOLDOWN_TICKS: 30           // Breathing room between events
STRESS_BUDGET_PER_WINDOW: 100      // Can't overload players
MIN_WARNING_TICKS: 5               // Always telegraph before impact
```

**Why these matter:**
- Players can always strategize (2 axes max)
- You can escape to another zone (no global events)
- Never overwhelming (15% max disruption)
- Recovery time guaranteed (cooldowns)
- Sustainable pace (budget system)

## 🤝 Coalitions Reduce Impact

**The key insight:** You can't prevent events, but cooperation reduces their impact.
```
Solo player: 100% impact
2-player team: 75% impact
3-player team: 60% impact
4+ player team: 50% impact
```

This encourages:
- Social gameplay
- Guild formation
- Strategic alliances
- Information sharing

## 🎯 Design Goals

✅ **Emergent, not scripted** - No predetermined scenarios
✅ **Fair chaos** - Unpredictable but bounded
✅ **Player agency** - Can respond, coordinate, adapt
✅ **Never overwhelming** - Stress budget prevents overload
✅ **Rewards cooperation** - Coalitions reduce impact
✅ **Sustainable** - Long-term playable, not burnout-inducing

## 🚀 Future Extensions

**Planned:**
- Cross-zone effects (stress spillover)
- Player-initiated stabilization mechanics
- Reputation system (trusted coordinators get leadership roles)
- Historical event archive (world memory)
- Seasonal meta-events (rare, high-impact, multi-zone)

**Not Planned:**
- Global apocalypses (violates local-only principle)
- Permanent destruction (everything recovers)
- Pay-to-reduce-stress (would break fairness)

## 📊 Monitoring

**Dashboard:** https://worldengine.greenbanaanas.com

**Live data:**
- Zone stress levels across all 6 axes
- Active events timeline
- Tick counter
- Stress budget usage
- Field detection

**API Endpoint:** `GET /api/world/state`

## 🎓 Architectural Inspiration

This system is inspired by:
- **SimCity** - Zone pressure and emergent problems
- **Dwarf Fortress** - Complex systems creating stories
- **Eve Online** - Player-driven chaos within rules
- **Pandemic (board game)** - Escalating pressure + cooperation
- **Real-world resilience engineering** - Bounded failures, graceful degradation

## 🔥 Why This Works

Most "AI-driven" or "dynamic" games fail because they:
1. **Over-promise** - "infinite possibilities" = scripted chaos
2. **Under-bound** - No limits = frustrating randomness
3. **Ignore recovery** - Pressure without relief = burnout

The World Engine succeeds by:
1. **Under-promising** - Simple stress → field → event pipeline
2. **Over-delivering** - Feels chaotic but players can master it
3. **Guaranteeing recovery** - Cooldowns, budgets, telegraphing

## 📝 Summary

The World Engine makes Greenbanaanas feel **alive** without being **unfair**.

Players experience:
- Organic pressure building
- Meaningful coordination opportunities
- Emergent stories from responding to events
- Mastery through understanding patterns

Not:
- Random unfair deaths
- Scripted "choose your own adventure" paths
- Pay-to-win stress relief
- Overwhelming cascading failures

**It's chaos you can learn to surf, not drown in.**

---

Built with 🍌 by the Greenbanaanas team
