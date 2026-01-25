/**
 * Automotoverse Theme
 * 
 * Maps universal primitives to racing/automotive vocabulary
 * This allows the same primitive engine to power different themed experiences
 */

export const AUTOMOTOVERSE_THEME = {
  // Agent vocabulary
  agent: {
    singular: "Vehicle",
    plural: "Fleet",
    type: "Car"
  },
  
  // Attribute mapping: primitive → theme-specific
  attributes: {
    // Performance
    "speed": "topspeed",
    "acceleration": "accel",
    "maneuverability": "handling",
    "resistance": "drag",
    
    // Efficiency
    "resource_efficiency": "range",
    "regeneration": "regen",
    "resource_drain": "drain",
    "intensity": "thermal",
    
    // Innovation
    "ai_active": "ai",
    "experimental": "prototype",
    "infrastructure": "infra",
    
    // Heritage
    "traditional": "classic",
    "manual": "manual",
    "legendary": "legend",
    "cultural": "culture",
    
    // Other
    "visibility_high": "visibility-good",
    "visibility_max": "visibility-best",
    "visibility_low": "visibility-poor",
    "visibility_medium": "visibility-medium",
    "activity_low": "traffic-low",
    "activity_high": "traffic-high",
    "activity_medium": "traffic-medium",
    "deceleration": "braking",
    "skill": "skill",
    "low_cost": "low_cost",
    "caution": "caution"
  },
  
  // Entity type mapping: primitive → theme-specific
  entityTypes: {
    // Terrain
    "terrain_curved": "Curves",
    "terrain_linear": "Straight",
    "terrain_ascending": "Hill (uphill)",
    "terrain_descending": "Hill (downhill)",
    "terrain_complex": "Chicane",
    
    // Infrastructure
    "resource_node_fast": "Fast Charger",
    "resource_node_slow": "Slow Charger",
    "resource_node_traditional": "Gas Station",
    "resource_node_experimental": "Hydrogen Hub",
    "resource_generator": "Solar Road",
    
    // Cultural
    "cultural_heritage": "Classic Festival",
    "cultural_archive": "Car Museum",
    "cultural_competition": "Race Track",
    "cultural_innovation": "Tech Expo",
    "cultural_community": "EV Meetup",
    
    // Zones
    "zone_dense": "Urban Zone",
    "zone_open": "Highway",
    "zone_elevated": "Mountain Pass",
    "zone_coastal": "Coastal Road",
    
    // Temporal
    "phase_1": "Morning",
    "phase_2": "Noon",
    "phase_3": "Evening",
    "phase_4": "Night",
    
    // Environmental
    "condition_clear": "Clear",
    "condition_adverse_1": "Rain",
    "condition_obscured": "Fog",
    "condition_adverse_2": "Snow"
  },
  
  // Perspective labels
  perspectives: {
    "performance": "Performance",
    "efficiency": "Efficiency", 
    "innovation": "Innovation",
    "heritage": "Heritage"
  },
  
  // UI labels
  ui: {
    compete: "Race",
    resource: "Fuel/Charge",
    position: "Track Position",
    velocity: "Speed"
  }
};

/**
 * Apply theme to primitive entity
 */
export function applyTheme(primitiveEntity) {
  return {
    id: primitiveEntity.id,
    label: AUTOMOTOVERSE_THEME.entityTypes[primitiveEntity.id] || primitiveEntity.label,
    type: primitiveEntity.type,
    tags: primitiveEntity.attributes.map(attr => 
      AUTOMOTOVERSE_THEME.attributes[attr] || attr
    )
  };
}

/**
 * Apply theme to all entities
 */
export function applyThemeToEntities(primitiveEntities) {
  return primitiveEntities.map(applyTheme);
}

/**
 * Apply theme to agent attributes
 */
export function applyThemeToAgent(primitiveAgent) {
  return {
    ...primitiveAgent,
    tags: primitiveAgent.attributes.map(attr =>
      AUTOMOTOVERSE_THEME.attributes[attr] || attr
    )
  };
}
