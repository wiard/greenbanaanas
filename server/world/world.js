// server/world/world.js
import { PRINCIPLE } from './principle.js';
import { genesisStep } from './genesis.js';
import { detectFields } from './fields.js';
import { maybeTrigger } from './triggers.js';
import { spawnEvent } from './events.js';

function nowSec() { return Math.floor(Date.now() / 1000); }

export function makeWorldState() {
  // Start simple: 3 zones; adjust later to match your world/rooms
  return {
    tick: 0,
    lastEventTick: -999999,
    // budget window
    budgetWindowStartSec: nowSec(),
    budgetUsed: 0,

    zones: {
      A: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
      B: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
      C: { stress: { scarcity: 0.1, time: 0.1, information: 0.1, risk: 0.1, trust: 0.1, moral: 0.1 } },
    },

    activeEvents: [],
  };
}

function resetBudgetIfNeeded(worldState) {
  const t = nowSec();
  if (t - worldState.budgetWindowStartSec >= PRINCIPLE.WINDOW_SECONDS) {
    worldState.budgetWindowStartSec = t;
    worldState.budgetUsed = 0;
  }
}

function canSpend(worldState, cost) {
  resetBudgetIfNeeded(worldState);
  if (worldState.budgetUsed + cost > PRINCIPLE.STRESS_BUDGET_PER_WINDOW) return false;
  worldState.budgetUsed += cost;
  return true;
}

export function worldTick(worldState) {
  worldState.tick += 1;

  // 1) Climate update
  genesisStep(worldState);

  // 2) Detect unstable fields
  const fields = detectFields(worldState);

  // 3) Cooldown to keep it livable
  if (worldState.tick - worldState.lastEventTick < PRINCIPLE.EVENT_COOLDOWN_TICKS) {
    return null;
  }

  // 4) Maybe trigger
  const trigger = maybeTrigger(fields, worldState);
  if (!trigger) return null;

  // 5) Budget check (simple: each event costs 25)
  if (!canSpend(worldState, 25)) return null;

  // 6) Spawn event
  const event = spawnEvent(trigger, worldState);
  if (!event) return null;

  worldState.activeEvents.push(event);
  worldState.lastEventTick = worldState.tick;
  return event;
}
