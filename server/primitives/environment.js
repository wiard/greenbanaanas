/**
 * environment.js — Universal Environmental Primitives
 * 
 * Generic entities that work for ANY world theme:
 * - Temporal cycles (day/night)
 * - Conditions (weather patterns)
 * - Infrastructure (resource nodes)
 * - Cultural nodes (gathering places)
 * - Terrain features (spatial challenges)
 * 
 * These are "tokens" in the transformer sense - context for attention.
 */

export function getTemporalPhase(tick, cycleLength = 400) {
  const phase = (tick % cycleLength) / cycleLength;
  
  if (phase < 0.25) return { 
    id: "phase_1", 
    label: "Early Phase", 
    attributes: ["visibility_high", "activity_low"] 
  };
  if (phase < 0.5) return { 
    id: "phase_2", 
    label: "Peak Phase", 
    attributes: ["visibility_max", "activity_high", "intensity"] 
  };
  if (phase < 0.75) return { 
    id: "phase_3", 
    label: "Late Phase", 
    attributes: ["visibility_high", "activity_medium"] 
  };
  return { 
    id: "phase_4", 
    label: "Rest Phase", 
    attributes: ["visibility_low", "resource_efficiency", "ai_active"] 
  };
}

export function getEnvironmentalCondition(tick, cycleLength = 200) {
  const phase = Math.floor(tick / cycleLength) % 4;
  
  switch(phase) {
    case 0: return { 
      id: "condition_clear", 
      label: "Clear", 
      attributes: ["speed", "visibility_max"] 
    };
    case 1: return { 
      id: "condition_adverse_1", 
      label: "Adverse Type 1", 
      attributes: ["regeneration", "maneuverability", "visibility_medium"] 
    };
    case 2: return { 
      id: "condition_obscured", 
      label: "Obscured", 
      attributes: ["visibility_low", "ai_active", "caution"] 
    };
    case 3: return { 
      id: "condition_adverse_2", 
      label: "Adverse Type 2", 
      attributes: ["maneuverability", "resource_efficiency", "traditional"] 
    };
    default: return { 
      id: "condition_clear", 
      label: "Clear", 
      attributes: ["speed"] 
    };
  }
}

/**
 * Get all environmental entities for a given tick
 * These are universal primitives that any theme can interpret
 */
export function getEnvironmentalEntities(tick, agents = null) {
  const temporalPhase = getTemporalPhase(tick);
  const condition = getEnvironmentalCondition(tick);
  
  return [
    // TERRAIN FEATURES
    {
      id: "terrain_curved",
      label: "Curved Terrain",
      type: "spatial_challenge",
      attributes: ["maneuverability", "deceleration", "skill", "regeneration"]
    },
    {
      id: "terrain_linear",
      label: "Linear Terrain",
      type: "spatial_challenge",
      attributes: ["speed", "acceleration", "resistance", "intensity"]
    },
    {
      id: "terrain_ascending",
      label: "Ascending Terrain",
      type: "spatial_challenge",
      attributes: ["resource_drain", "resource_efficiency", "intensity", "acceleration"]
    },
    {
      id: "terrain_descending",
      label: "Descending Terrain",
      type: "spatial_challenge",
      attributes: ["regeneration", "deceleration", "resource_efficiency"]
    },
    {
      id: "terrain_complex",
      label: "Complex Terrain",
      type: "spatial_challenge",
      attributes: ["maneuverability", "skill", "deceleration"]
    },
    
    // RESOURCE INFRASTRUCTURE
    {
      id: "resource_node_fast",
      label: "Fast Resource Node",
      type: "infrastructure",
      attributes: ["resource_efficiency", "regeneration", "infrastructure", "innovation"]
    },
    {
      id: "resource_node_slow",
      label: "Slow Resource Node",
      type: "infrastructure",
      attributes: ["resource_efficiency", "low_cost", "infrastructure"]
    },
    {
      id: "resource_node_traditional",
      label: "Traditional Resource Node",
      type: "infrastructure",
      attributes: ["resource_efficiency", "traditional", "infrastructure"]
    },
    {
      id: "resource_node_experimental",
      label: "Experimental Resource Node",
      type: "infrastructure",
      attributes: ["resource_efficiency", "innovation", "experimental", "infrastructure"]
    },
    {
      id: "resource_generator",
      label: "Resource Generator",
      type: "infrastructure",
      attributes: ["regeneration", "innovation", "infrastructure", "intensity"]
    },
    
    // CULTURAL NODES
    {
      id: "cultural_heritage",
      label: "Heritage Site",
      type: "cultural_node",
      attributes: ["traditional", "legendary", "manual", "cultural"]
    },
    {
      id: "cultural_archive",
      label: "Archive",
      type: "cultural_node",
      attributes: ["traditional", "legendary", "cultural", "heritage"]
    },
    {
      id: "cultural_competition",
      label: "Competition Venue",
      type: "cultural_node",
      attributes: ["speed", "acceleration", "skill", "cultural"]
    },
    {
      id: "cultural_innovation",
      label: "Innovation Hub",
      type: "cultural_node",
      attributes: ["innovation", "ai_active", "experimental", "cultural"]
    },
    {
      id: "cultural_community",
      label: "Community Hub",
      type: "cultural_node",
      attributes: ["innovation", "regeneration", "cultural"]
    },
    
    // DYNAMIC CONDITIONS (temporal and environmental)
    {
      id: "temporal_" + temporalPhase.id,
      label: temporalPhase.label,
      type: "temporal",
      attributes: temporalPhase.attributes
    },
    {
      id: "environment_" + condition.id,
      label: condition.label,
      type: "environmental",
      attributes: condition.attributes
    },
    
    // SPATIAL ZONES
    {
      id: "zone_dense",
      label: "Dense Zone",
      type: "spatial_zone",
      attributes: ["maneuverability", "regeneration", "activity_high", "ai_active"]
    },
    {
      id: "zone_open",
      label: "Open Zone",
      type: "spatial_zone",
      attributes: ["speed", "resource_efficiency", "resource_drain"]
    },
    {
      id: "zone_elevated",
      label: "Elevated Zone",
      type: "spatial_zone",
      attributes: ["maneuverability", "intensity", "resource_drain", "skill"]
    },
    {
      id: "zone_coastal",
      label: "Coastal Zone",
      type: "spatial_zone",
      attributes: ["maneuverability", "cultural", "legendary"]
    }
  ];
}
