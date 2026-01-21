/**
 * inference-display.js - Display logical inference chains
 */

export function generateInferences(gameState) {
  const inferences = [];
  
  if (!gameState || !gameState.rawHeads) {
    return inferences;
  }
  
  // Inference 1: Energy management
  const energy = gameState.cars?.carA?.energy || 1.0;
  if (gameState.rawHeads.efficiency > 0.4 && energy < 0.5) {
    inferences.push({
      id: 'energy_management',
      premise: `Efficiency focus HIGH (${gameState.rawHeads.efficiency.toFixed(2)}) AND Energy LOW (${energy.toFixed(2)})`,
      rule: '→ Prioritize charging stations',
      conclusion: 'Attention shifts to chargers',
      confidence: 0.92,
      category: 'tactical'
    });
  }
  
  // Inference 2: Driver persona bias
  if (gameState.driverMeta?.id) {
    const driver = gameState.driverMeta;
    const maxBias = Object.entries(driver.bias || {})
      .reduce((max, [key, val]) => Math.abs(val) > Math.abs(max[1]) ? [key, val] : max, ['', 0]);
    
    inferences.push({
      id: 'persona_bias',
      premise: `Driver persona = ${driver.name}`,
      rule: `→ Apply ${maxBias[0]} bias (${maxBias[1] > 0 ? '+' : ''}${maxBias[1].toFixed(2)})`,
      conclusion: `Effective ${maxBias[0]}: ${(gameState.effectiveHeads?.[maxBias[0]] || 0).toFixed(2)}`,
      confidence: 1.0,
      category: 'personality'
    });
  }
  
  // Inference 3: Pattern recognition
  const walletSize = gameState.wallet?.length || 0;
  if (walletSize > 5) {
    inferences.push({
      id: 'pattern_learning',
      premise: `${walletSize} patterns recognized`,
      rule: '→ Memory depth increases learning efficiency',
      conclusion: 'Pattern recognition skill: ADVANCED',
      confidence: 0.85,
      category: 'learning'
    });
  }
  
  // Inference 4: Strategic focus
  const entropy = parseFloat(gameState.entropy) || 0;
  if (entropy < 0.5) {
    inferences.push({
      id: 'focused_strategy',
      premise: `Attention entropy LOW (${entropy.toFixed(2)})`,
      rule: '→ Highly focused strategy detected',
      conclusion: 'NFT has clear strategic priorities',
      confidence: 0.88,
      category: 'strategic'
    });
  } else if (entropy > 0.8) {
    inferences.push({
      id: 'exploratory_behavior',
      premise: `Attention entropy HIGH (${entropy.toFixed(2)})`,
      rule: '→ Exploratory behavior detected',
      conclusion: 'NFT is experimenting with strategies',
      confidence: 0.75,
      category: 'strategic'
    });
  }
  
  // Inference 5: Top attention target
  if (gameState.attention && gameState.attention.length > 0) {
    const topTarget = gameState.attention[0];
    inferences.push({
      id: 'attention_focus',
      premise: `Top attention: ${topTarget.target} (${topTarget.weight.toFixed(3)})`,
      rule: '→ Primary cognitive focus identified',
      conclusion: `NFT is prioritizing: ${topTarget.target}`,
      confidence: topTarget.weight,
      category: 'cognitive'
    });
  }
  
  return inferences;
}

export function renderInferenceChain(gameState) {
  const inferences = generateInferences(gameState);
  
  if (inferences.length === 0) {
    return `
      <div style="padding: 16px; text-align: center; color: #999;">
        No active inferences yet. Play the game to see reasoning emerge!
      </div>
    `;
  }
  
  // Category colors
  const categoryColors = {
    tactical: '#2196F3',
    personality: '#FF9800',
    learning: '#9C27B0',
    strategic: '#F44336',
    cognitive: '#4CAF50'
  };
  
  return `
    <div style="margin-top: 12px;">
      <h4 style="margin: 8px 0; display: flex; align-items: center; gap: 8px;">
        <span>⚡</span>
        <span>Active Inferences</span>
        <span style="
          background: #4CAF50;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: normal;
        ">${inferences.length}</span>
      </h4>
      
      ${inferences.map((inf, i) => {
        const color = categoryColors[inf.category] || '#666';
        const confidencePercent = (inf.confidence * 100).toFixed(0);
        
        return `
          <div style="
            padding: 10px;
            margin: 8px 0;
            background: linear-gradient(90deg, ${color}15 0%, ${color}00 100%);
            border-left: 3px solid ${color};
            border-radius: 6px;
            font-size: 11px;
            position: relative;
          ">
            <!-- Category badge -->
            <div style="
              position: absolute;
              top: 8px;
              right: 8px;
              background: ${color};
              color: white;
              padding: 2px 6px;
              border-radius: 4px;
              font-size: 9px;
              text-transform: uppercase;
            ">
              ${inf.category}
            </div>
            
            <!-- Premise -->
            <div style="color: #666; margin-bottom: 6px; padding-right: 80px;">
              <strong>📋 Premise:</strong><br/>
              ${inf.premise}
            </div>
            
            <!-- Rule -->
            <div style="color: ${color}; margin-bottom: 6px; font-weight: 500;">
              ${inf.rule}
            </div>
            
            <!-- Conclusion -->
            <div style="color: #000; font-weight: bold; margin-bottom: 6px;">
              💡 ${inf.conclusion}
            </div>
            
            <!-- Confidence bar -->
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
              <span style="font-size: 10px; color: #999;">Confidence:</span>
              <div style="
                flex: 1;
                height: 6px;
                background: #eee;
                border-radius: 3px;
                overflow: hidden;
              ">
                <div style="
                  width: ${confidencePercent}%;
                  height: 100%;
                  background: ${color};
                  transition: width 0.3s ease;
                "></div>
              </div>
              <span style="font-size: 10px; font-weight: bold; color: ${color};">
                ${confidencePercent}%
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
