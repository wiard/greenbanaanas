// server/world/triggers.js
// Things that can discharge an unstable field (burner phones + more)

export function maybeTrigger(fields, worldState) {
  if (!fields.length) return null;

  // global chance to trigger something
  if (Math.random() > 0.20) return null;

  const field = fields[Math.floor(Math.random() * fields.length)];

  // Different trigger sources (you can expand later)
  const sources = ['burner_phone', 'human_behavior', 'infrastructure_glitch', 'over_optimization', 'chance'];
  const source = sources[Math.floor(Math.random() * sources.length)];

  return {
    type: 'local_disruption',
    source,
    zoneId: field.zoneId,
    axes: field.axes,
  };
}
