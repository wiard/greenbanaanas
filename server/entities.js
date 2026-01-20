/**
 * entities.js — Rich world simulation
 * 
 * Entities are "tokens" in the transformer sense:
 * - Track elements (curves, straights, hills)
 * - Weather (rain, snow, fog, clear)
 * - Infrastructure (chargers, gas, hydrogen)
 * - Culture (festivals, museums, meetups)
 * - Time of day (affects visibility, strategy)
 */

function getTimeOfDay(tick) {
  const cycle = 400; // Full day/night cycle every 400 ticks
  const phase = (tick % cycle) / cycle;
  
  if (phase < 0.25) return { id: "morning", label: "Morning", tags: ["visibility-good", "traffic-low"] };
  if (phase < 0.5) return { id: "noon", label: "Noon", tags: ["visibility-best", "traffic-high", "thermal"] };
  if (phase < 0.75) return { id: "evening", label: "Evening", tags: ["visibility-good", "traffic-medium"] };
  return { id: "night", label: "Night", tags: ["visibility-poor", "range", "ai"] };
}

function getWeather(tick) {
  const weatherCycle = 200;
  const phase = Math.floor(tick / weatherCycle) % 4;
  
  switch(phase) {
    case 0: return { id: "clear", label: "Clear", tags: ["topspeed", "visibility-best"] };
    case 1: return { id: "rain", label: "Rain", tags: ["regen", "handling", "visibility-medium"] };
    case 2: return { id: "fog", label: "Fog", tags: ["visibility-poor", "ai", "caution"] };
    case 3: return { id: "snow", label: "Snow", tags: ["handling", "range", "classic"] };
    default: return { id: "clear", label: "Clear", tags: ["topspeed"] };
  }
}

export function getEntities(tick, cars) {
  const timeOfDay = getTimeOfDay(tick);
  const weather = getWeather(tick);
  
  return [
    // TRACK ELEMENTS
    {
      id: "curves",
      label: "Curves",
      tags: ["handling", "braking", "skill", "regen"]
    },
    {
      id: "straight",
      label: "Straight",
      tags: ["topspeed", "accel", "drag", "thermal"]
    },
    {
      id: "hill_up",
      label: "Hill (uphill)",
      tags: ["drain", "range", "thermal", "accel"]
    },
    {
      id: "hill_down",
      label: "Hill (downhill)",
      tags: ["regen", "braking", "range"]
    },
    {
      id: "chicane",
      label: "Chicane",
      tags: ["handling", "skill", "braking"]
    },
    
    // ENERGY INFRASTRUCTURE
    {
      id: "charger_fast",
      label: "Fast Charger",
      tags: ["range", "regen", "infra", "innovation"]
    },
    {
      id: "charger_slow",
      label: "Slow Charger",
      tags: ["range", "low_cost", "infra"]
    },
    {
      id: "gas_station",
      label: "Gas Station",
      tags: ["range", "classic", "infra"]
    },
    {
      id: "hydrogen_hub",
      label: "Hydrogen Hub",
      tags: ["range", "innovation", "prototype", "infra"]
    },
    {
      id: "solar_road",
      label: "Solar Road",
      tags: ["regen", "innovation", "infra", "thermal"]
    },
    
    // CULTURAL LANDMARKS
    {
      id: "classic_festival",
      label: "Classic Festival",
      tags: ["classic", "legend", "manual", "culture"]
    },
    {
      id: "car_museum",
      label: "Car Museum",
      tags: ["classic", "legend", "culture", "heritage"]
    },
    {
      id: "race_track",
      label: "Race Track",
      tags: ["topspeed", "accel", "skill", "culture"]
    },
    {
      id: "tech_expo",
      label: "Tech Expo",
      tags: ["innovation", "ai", "prototype", "culture"]
    },
    {
      id: "ev_meetup",
      label: "EV Meetup",
      tags: ["innovation", "regen", "culture"]
    },
    
    // DYNAMIC CONDITIONS
    {
      id: "time_" + timeOfDay.id,
      label: timeOfDay.label,
      tags: timeOfDay.tags
    },
    {
      id: "weather_" + weather.id,
      label: weather.label,
      tags: weather.tags
    },
    
    // SPECIAL ZONES
    {
      id: "urban",
      label: "Urban Zone",
      tags: ["handling", "regen", "traffic", "ai"]
    },
    {
      id: "highway",
      label: "Highway",
      tags: ["topspeed", "range", "drain"]
    },
    {
      id: "mountain",
      label: "Mountain Pass",
      tags: ["handling", "thermal", "drain", "skill"]
    },
    {
      id: "coast",
      label: "Coastal Road",
      tags: ["handling", "culture", "legend"]
    }
  ];
}
