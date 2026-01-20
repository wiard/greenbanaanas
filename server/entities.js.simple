// server/entities.js
// Entities zijn "tokens" in de wereld (track/weather/infra/culture)

export function getEntities(tick, cars) {
  // Simpele dynamiek: regen toggelt langzaam aan/uit
  const rainOn = (Math.floor(tick / 80) % 2) === 1;

  return [
    {
      id: "charger",
      label: "charger",
      tags: ["range", "regen", "low_cost", "infra"]
    },
    {
      id: "rain",
      label: rainOn ? "rain (ON)" : "rain (OFF)",
      tags: rainOn ? ["rain", "regen", "handling"] : ["dry", "topspeed"]
    },
    {
      id: "curves",
      label: "curves",
      tags: ["handling", "braking", "skill"]
    },
    {
      id: "straight",
      label: "straight",
      tags: ["topspeed", "accel", "drag"]
    },
    {
      id: "hill",
      label: "hill",
      tags: ["drain", "range", "thermal"]
    },
    {
      id: "classic_festival",
      label: "classic_festival",
      tags: ["classic", "legend", "manual", "culture"]
    }
  ];
}
