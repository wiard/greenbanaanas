// server/attention.js

function softmax(arr) {
  const m = Math.max(...arr);
  const exps = arr.map(x => Math.exp(x - m));
  const s = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / s);
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

// Head → voorkeurstags (mag later rijker)
const HEAD_TAGS = {
  performance: ["topspeed", "accel", "handling", "drag"],
  efficiency:  ["range", "regen", "low_cost", "thermal", "drain"],
  innovation:  ["ai", "prototype", "infra", "thermal"],
  heritage:    ["classic", "manual", "legend", "culture"]
};

function overlapCount(aTags, bTags) {
  if (!aTags?.length || !bTags?.length) return 0;
  const setA = new Set(aTags);
  let c = 0;
  for (const t of bTags) if (setA.has(t)) c += 1;
  return c;
}

function headEntityRaw(headKey, headWeight, carATags, entityTags) {
  const pref = HEAD_TAGS[headKey] || [];

  // 1) "Self-attention": entity ↔ carA context
  const carOverlap = overlapCount(carATags, entityTags);       // 0..n
  const carScore = carOverlap / Math.max(1, carATags.length);  // 0..1-ish

  // 2) Head bias: entity ↔ head preferences
  const headOverlap = overlapCount(pref, entityTags);
  const headScore = headOverlap / Math.max(1, pref.length);

  // Combineer (zacht):
  // - carScore zegt: relevant voor huidige auto/context
  // - headScore zegt: relevant voor dit perspectief
  const raw = (carScore * 0.55 + headScore * 0.65);

  // headWeight is gameplay: hoeveel “energie” geef jij deze head?
  return clamp01(raw) * (0.35 + 0.65 * clamp01(headWeight));
}

/**
 * computeAttentionMatrix(cars, heads, entities)
 * Return:
 *  - matrix: per head softmax over entities
 *  - global: mix van heads -> entity weights
 */
export function computeAttentionMatrix(cars, heads, entities) {
  const carATags = cars?.carA?.tags || [];

  const headKeys = ["performance", "efficiency", "innovation", "heritage"];
  const entityIds = entities.map(e => e.id);

  // matrix[headIndex][entityIndex] = weight
  const matrix = [];

  for (const hk of headKeys) {
    const hw = Number(heads?.[hk] ?? 0.25);
    const raws = entities.map(e => headEntityRaw(hk, hw, carATags, e.tags));
    const probs = softmax(raws);
    matrix.push(probs);
  }

  // global mix: som(headWeightNormalized * matrixRow)
  const headWeights = headKeys.map(hk => Number(heads?.[hk] ?? 0.25));
  const sumW = headWeights.reduce((a,b)=>a+b, 0) || 1;
  const normW = headWeights.map(w => w / sumW);

  const global = entityIds.map((id, j) => {
    let w = 0;
    for (let i = 0; i < headKeys.length; i++) w += normW[i] * matrix[i][j];
    return { target: id, weight: w };
  }).sort((a,b)=>b.weight-a.weight);

  return {
    headKeys,
    entityIds,
    matrix,
    global
  };
}
