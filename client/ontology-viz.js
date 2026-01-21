/**
 * ontology-viz.js - Visualize ontological reasoning as a network graph
 */

export function drawOntologyGraph(canvas, gameState) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Check if we have valid game state
  if (!gameState || !gameState.rawHeads) {
    ctx.fillStyle = '#999';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Waiting for ontology data...', width/2, height/2);
    return;
  }
  
  // Define concept nodes with dynamic activity
  const nodes = {
    // Physical entities
    vehicle: { 
      x: 80, 
      y: 150, 
      active: gameState.cars?.carA ? true : false,
      category: 'entity'
    },
    charger: { 
      x: 180, 
      y: 80, 
      active: gameState.attention?.[0]?.target?.includes('charger') || false,
      category: 'entity'
    },
    track: { 
      x: 180, 
      y: 220, 
      active: true,
      category: 'entity'
    },
    
    // Attention heads (cognitive layer)
    performance: { 
      x: 320, 
      y: 40, 
      active: (gameState.rawHeads?.performance || 0) > 0.3,
      intensity: gameState.rawHeads?.performance || 0,
      category: 'attention'
    },
    efficiency: { 
      x: 320, 
      y: 100, 
      active: (gameState.rawHeads?.efficiency || 0) > 0.3,
      intensity: gameState.rawHeads?.efficiency || 0,
      category: 'attention'
    },
    innovation: { 
      x: 320, 
      y: 160, 
      active: (gameState.rawHeads?.innovation || 0) > 0.3,
      intensity: gameState.rawHeads?.innovation || 0,
      category: 'attention'
    },
    heritage: { 
      x: 320, 
      y: 220, 
      active: (gameState.rawHeads?.heritage || 0) > 0.3,
      intensity: gameState.rawHeads?.heritage || 0,
      category: 'attention'
    },
    
    // Driver persona (personality layer)
    persona: {
      x: 200,
      y: 150,
      active: !!gameState.driver,
      category: 'personality'
    }
  };
  
  // Define relationships between concepts
  const edges = [
    { from: 'vehicle', to: 'charger', label: 'needs', type: 'physical' },
    { from: 'vehicle', to: 'track', label: 'on', type: 'physical' },
    { from: 'persona', to: 'vehicle', label: 'controls', type: 'cognitive' },
    { from: 'efficiency', to: 'charger', label: 'prioritizes', type: 'attention' },
    { from: 'performance', to: 'track', label: 'optimizes', type: 'attention' },
    { from: 'persona', to: 'efficiency', label: 'biases', type: 'influence' },
    { from: 'persona', to: 'performance', label: 'biases', type: 'influence' },
  ];
  
  // Draw edges with different styles based on type
  edges.forEach(edge => {
    const from = nodes[edge.from];
    const to = nodes[edge.to];
    
    if (!from || !to) return;
    
    // Edge style based on activity
    const isActive = from.active && to.active;
    
    ctx.strokeStyle = isActive ? '#4CAF50' : '#ccc';
    ctx.lineWidth = isActive ? 3 : 1;
    ctx.setLineDash(edge.type === 'influence' ? [5, 5] : []);
    
    // Draw line
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    
    ctx.setLineDash([]); // Reset dash
    
    // Edge label
    if (isActive) {
      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;
      ctx.fillStyle = '#666';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(edge.label, midX, midY - 3);
    }
  });
  
  // Draw nodes
  Object.entries(nodes).forEach(([name, node]) => {
    // Node size based on intensity (for attention nodes)
    const baseRadius = 18;
    const radius = node.intensity 
      ? baseRadius + (node.intensity * 10) 
      : baseRadius;
    
    // Node color based on category and activity
    let fillColor, strokeColor;
    if (node.category === 'attention') {
      fillColor = node.active ? `rgba(76, 175, 80, ${node.intensity})` : '#f0f0f0';
      strokeColor = node.active ? '#2E7D32' : '#ccc';
    } else if (node.category === 'personality') {
      fillColor = node.active ? '#FF9800' : '#f0f0f0';
      strokeColor = node.active ? '#F57C00' : '#ccc';
    } else {
      fillColor = node.active ? '#2196F3' : '#f0f0f0';
      strokeColor = node.active ? '#1565C0' : '#ccc';
    }
    
    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Pulse effect for highly active nodes
    if (node.active && node.intensity && node.intensity > 0.5) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(76, 175, 80, ${node.intensity * 0.3})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    
    // Node label
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, node.x, node.y - radius - 5);
    
    // Show intensity value for attention nodes
    if (node.category === 'attention' && node.intensity) {
      ctx.fillStyle = '#666';
      ctx.font = '9px sans-serif';
      ctx.fillText(node.intensity.toFixed(2), node.x, node.y + radius + 12);
    }
  });
  
  // Legend
  const legendY = height - 30;
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'left';
  
  // Entity
  ctx.fillStyle = '#2196F3';
  ctx.fillRect(10, legendY, 15, 10);
  ctx.fillStyle = '#000';
  ctx.fillText('Entity', 30, legendY + 9);
  
  // Attention
  ctx.fillStyle = '#4CAF50';
  ctx.fillRect(90, legendY, 15, 10);
  ctx.fillStyle = '#000';
  ctx.fillText('Attention', 110, legendY + 9);
  
  // Persona
  ctx.fillStyle = '#FF9800';
  ctx.fillRect(180, legendY, 15, 10);
  ctx.fillStyle = '#000';
  ctx.fillText('Persona', 200, legendY + 9);
}

export function getConceptCount() {
  // Count of defined concepts in our ontology
  return 8; // vehicle, charger, track, 4 attention heads, persona
}
