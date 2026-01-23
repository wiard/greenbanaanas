// server/world/genesis.js
// Slow-moving background pressure (climate)

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function genesisStep(worldState) {
  // worldState.zones: { [zoneId]: { stress: {...} } }
  for (const zone of Object.values(worldState.zones)) {
    const s = zone.stress;

    // slow drift upward (tunable)
    s.scarcity     = clamp01(s.scarcity     + Math.random() * 0.010);
    s.time         = clamp01(s.time         + Math.random() * 0.010);
    s.information  = clamp01(s.information  + Math.random() * 0.010);
    s.risk         = clamp01(s.risk         + Math.random() * 0.010);
    s.trust        = clamp01(s.trust        + Math.random() * 0.010);
    s.moral        = clamp01(s.moral        + Math.random() * 0.005);
  }
}
