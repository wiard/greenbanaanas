/**
 * concept-meter.js - Display activity levels of ontological concepts
 */

export function calculateConceptActivity(gameState) {
  if (!gameState || !gameState.rawHeads) {
    return [];
  }
  
  const concepts = [];
  
  // Concept 1: Energy Management
  const energyActivity = gameState.rawHeads.efficiency || 0;
  concepts.push({
    name: 'Energy Management',
    description: 'Optimizing resource usage',
    activity: energyActivity,
    color: '#4CAF50',
    icon: '⚡'
  });
  
  // Concept 2: Speed Optimization
  const speedActivity = gameState.rawHeads.performance || 0;
  concepts.push({
    name: 'Speed Optimization',
    description: 'Maximizing velocity and acceleration',
    activity: speedActivity,
    color: '#F44336',
    icon: '🚀'
  });
  
  // Concept 3: Innovation Seeking
  const innovationActivity = gameState.rawHeads.innovation || 0;
  concepts.push({
    name: 'Innovation Seeking',
    description: 'Exploring novel strategies',
    activity: innovationActivity,
    color: '#2196F3',
    icon: '💡'
  });
  
  // Concept 4: Heritage Appreciation
  const heritageActivity = gameState.rawHeads.heritage || 0;
  concepts.push({
    name: 'Heritage Appreciation',
    description: 'Valuing traditional approaches',
    activity: heritageActivity,
    color: '#795548',
    icon: '🏛️'
  });
  
  // Concept 5: Pattern Learning
  const walletSize = gameState.wallet?.length || 0;
  const learningActivity = Math.min(walletSize / 20, 1.0); // Max at 20 tokens
  concepts.push({
    name: 'Pattern Learning',
    description: `${walletSize} patterns recognized`,
    activity: learningActivity,
    color: '#9C27B0',
    icon: '🧠'
  });
  
  // Concept 6: Strategic Focus
  const entropy = parseFloat(gameState.entropy) || 0;
  const focusActivity = 1 - entropy; // Low entropy = high focus
  concepts.push({
    name: 'Strategic Focus',
    description: entropy < 0.5 ? 'Highly focused' : 'Exploratory',
    activity: focusActivity,
    color: '#FF9800',
    icon: '🎯'
  });
  
  // Sort by activity (most active first)
  concepts.sort((a, b) => b.activity - a.activity);
  
  return concepts;
}

export function renderConceptActivity(gameState) {
  const concepts = calculateConceptActivity(gameState);
  
  if (concepts.length === 0) {
    return `
      <div style="padding: 16px; text-align: center; color: #999;">
        Initializing concept detection...
      </div>
    `;
  }
  
  return `
    <div style="margin-top: 12px;">
      <h4 style="margin: 8px 0;">📊 Concept Activity Levels</h4>
      <div style="font-size: 10px; color: #999; margin-bottom: 12px;">
        Real-time measurement of ontological concept activation
      </div>
      
      ${concepts.map(c => {
        const activityPercent = (c.activity * 100).toFixed(0);
        const isHighActivity = c.activity > 0.6;
        
        return `
          <div style="margin: 10px 0; padding: 8px; background: ${isHighActivity ? c.color + '10' : 'transparent'}; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 16px;">${c.icon}</span>
                <span style="font-size: 12px; font-weight: ${isHighActivity ? 'bold' : 'normal'};">
                  ${c.name}
                </span>
              </div>
              <span style="
                font-size: 11px;
                font-weight: bold;
                color: ${c.color};
                background: ${c.color}20;
                padding: 2px 8px;
                border-radius: 12px;
              ">
                ${activityPercent}%
              </span>
            </div>
            
            <!-- Activity bar -->
            <div style="
              width: 100%;
              height: 10px;
              background: #eee;
              border-radius: 5px;
              overflow: hidden;
              position: relative;
            ">
              <div style="
                width: ${activityPercent}%;
                height: 100%;
                background: linear-gradient(90deg, ${c.color} 0%, ${c.color}aa 100%);
                transition: width 0.5s ease;
                position: relative;
              ">
                ${isHighActivity ? `
                  <div style="
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 20px;
                    height: 100%;
                    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 100%);
                    animation: shimmer 1.5s infinite;
                  "></div>
                ` : ''}
              </div>
            </div>
            
            <!-- Description -->
            <div style="font-size: 10px; color: #666; margin-top: 4px;">
              ${c.description}
            </div>
          </div>
        `;
      }).join('')}
      
      <style>
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      </style>
    </div>
  `;
}
