// server/world/events.js
import { PRINCIPLE, validateEvent } from './principle.js';

export function spawnEvent(trigger, worldState) {
  if (!trigger) return null;

  // A simple rule-change style event
  const event = {
    id: `ev_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
    scope: 'local',
    zoneId: trigger.zoneId,

    // Max 2 axes by construction
    axes: trigger.axes,

    // Keep impact safely bounded
    impact: 0.10,

    // Telegraph + duration
    warningTicks: Math.max(PRINCIPLE.MIN_WARNING_TICKS, 6),
    durationTicks: 20,

    // Why it happened (for logs/UI)
    source: trigger.source,

    // Always provide recovery path
    recovery: {
      type: 'coordination',
      cost: 'time+effort',
      note: 'Coalitions can reduce impact by responding quickly.',
    },

    createdAt: Date.now(),
  };

  return validateEvent(event, worldState) ? event : null;
}
