// server/world/fields.js
// Detect zones where pressure becomes unstable (scenario-fields)

export function detectFields(worldState, threshold = 0.65) {
  const fields = [];

  for (const [zoneId, zone] of Object.entries(worldState.zones)) {
    const hotAxes = Object.entries(zone.stress)
      .filter(([, v]) => v >= threshold)
      .map(([k]) => k);

    if (hotAxes.length >= 2) {
      fields.push({ zoneId, axes: hotAxes.slice(0, 2) }); // max 2 axes
    }
  }

  return fields;
}
