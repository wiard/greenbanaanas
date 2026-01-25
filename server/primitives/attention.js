// primitives/attention.js
// Universal attention mechanism for any agent-entity system

function softmax(arr) {
  const m = Math.max(...arr);
  const exps = arr.map(x => Math.exp(x - m));
  const s = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / s);
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

// Universal perspectives (heads in transformer sense)
// These work for ANY domain
const PERSPECTIVE_ATTRIBUTES = {
  performance: ["speed", "acceleration", "maneuverability", "resistance"],
  efficiency:  ["resource_efficiency", "regeneration", "low_cost", "intensity", "resource_drain"],
  innovation:  ["ai_active", "experimental", "infrastructure", "intensity"],
  heritage:    ["traditional", "manual", "legendary", "cultural"]
};

function attributeOverlap(attributesA, attributesB) {
  if (!attributesA?.length || !attributesB?.length) return 0;
  const setA = new Set(attributesA);
  let count = 0;
  for (const attr of attributesB) {
    if (setA.has(attr)) count += 1;
  }
  return count;
}

function computePerspectiveEntityScore(perspectiveKey, perspectiveWeight, agentAttributes, entityAttributes) {
  const perspectivePrefs = PERSPECTIVE_ATTRIBUTES[perspectiveKey] || [];

  // 1) Context relevance: entity ↔ agent
  const contextOverlap = attributeOverlap(agentAttributes, entityAttributes);
  const contextScore = contextOverlap / Math.max(1, agentAttributes.length);

  // 2) Perspective bias: entity ↔ perspective
  const perspectiveOverlap = attributeOverlap(perspectivePrefs, entityAttributes);
  const perspectiveScore = perspectiveOverlap / Math.max(1, perspectivePrefs.length);

  // Combine scores
  const rawScore = (contextScore * 0.55 + perspectiveScore * 0.65);

  // Weight by perspective strength
  return clamp01(rawScore) * (0.35 + 0.65 * clamp01(perspectiveWeight));
}

/**
 * Universal attention computation
 * Works for any agent-entity system with attribute-based matching
 * 
 * @param agents - Object with primary agent data
 * @param perspectives - Weights for each perspective head
 * @param entities - Array of environmental entities
 */
export function computeAttentionMatrix(agents, perspectives, entities) {
  // Get primary agent's attributes
  const primaryAgentAttributes = agents?.primary?.attributes || [];

  const perspectiveKeys = ["performance", "efficiency", "innovation", "heritage"];
  const entityIds = entities.map(e => e.id);

  // Compute attention matrix: [perspective][entity] = weight
  const matrix = [];

  for (const perspKey of perspectiveKeys) {
    const perspWeight = Number(perspectives?.[perspKey] ?? 0.25);
    const rawScores = entities.map(e => 
      computePerspectiveEntityScore(perspKey, perspWeight, primaryAgentAttributes, e.attributes)
    );
    const probabilities = softmax(rawScores);
    matrix.push(probabilities);
  }

  // Global attention: weighted mixture of all perspectives
  const perspectiveWeights = perspectiveKeys.map(key => Number(perspectives?.[key] ?? 0.25));
  const totalWeight = perspectiveWeights.reduce((a, b) => a + b, 0) || 1;
  const normalizedWeights = perspectiveWeights.map(w => w / totalWeight);

  const globalAttention = entityIds.map((id, entityIdx) => {
    let weight = 0;
    for (let perspIdx = 0; perspIdx < perspectiveKeys.length; perspIdx++) {
      weight += normalizedWeights[perspIdx] * matrix[perspIdx][entityIdx];
    }
    return { target: id, weight };
  }).sort((a, b) => b.weight - a.weight);

  return {
    perspectiveKeys,
    entityIds,
    matrix,
    globalAttention
  };
}
