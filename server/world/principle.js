// server/world/principle.js
// The immutable laws of the world (never change, never broadcast)

export const PRINCIPLE = {
  MAX_AXES_PER_EVENT: 2,
  GLOBAL_EVENTS_ALLOWED: false,

  // Livability
  STRESS_BUDGET_PER_WINDOW: 100, // per windowSeconds below
  WINDOW_SECONDS: 600,           // 10 minutes
  EVENT_COOLDOWN_TICKS: 30,
  MAX_IMPACT: 0.15,              // max 15% disruption
  MIN_WARNING_TICKS: 5,          // telegraphing before impact

  // World truths
  NO_PERFECT_INFORMATION: true,
  NO_PERMANENT_STABILITY: true,
  COALITIONS_REDUCE_IMPACT_NOT_CHANCE: true,
};

// Small helper to keep event-shapes consistent & safe
export function validateEvent(event, worldState) {
  if (!event) return false;

  const axes = Array.isArray(event.axes) ? event.axes : [];
  if (axes.length === 0) return false;
  if (axes.length > PRINCIPLE.MAX_AXES_PER_EVENT) return false;

  if (!PRINCIPLE.GLOBAL_EVENTS_ALLOWED && event.scope === 'global') return false;

  if (typeof event.impact !== 'number' || event.impact < 0 || event.impact > PRINCIPLE.MAX_IMPACT) return false;

  if (typeof event.durationTicks !== 'number' || event.durationTicks <= 0) return false;
  if (typeof event.warningTicks !== 'number' || event.warningTicks < PRINCIPLE.MIN_WARNING_TICKS) return false;

  // Recovery must exist (even if simple)
  if (!event.recovery || typeof event.recovery !== 'object') return false;

  // Optional: ensure zone exists for local events
  if (event.scope === 'local') {
    if (!event.zoneId) return false;
    if (!worldState?.zones?.[event.zoneId]) return false;
  }

  return true;
}
