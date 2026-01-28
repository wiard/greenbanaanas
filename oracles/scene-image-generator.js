const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const MOOD_CONFIG = {
  CONFRONTATION: { bg: '#1a0505', accent: '#ff4444', icon: '⚔️' },
  SEDUCTION: { bg: '#1a0510', accent: '#ff69b4', icon: '💋' },
  BETRAYAL: { bg: '#0a0a1a', accent: '#8b0000', icon: '🗡️' },
  REDEMPTION: { bg: '#051a0a', accent: '#90EE90', icon: '🕊️' },
  CELEBRATION: { bg: '#1a1505', accent: '#FFD700', icon: '🎉' },
  FAREWELL: { bg: '#05101a', accent: '#4682B4', icon: '👋' },
  CONSPIRACY: { bg: '#0f051a', accent: '#4B0082', icon: '🤫' },
  REVELATION: { bg: '#1a0f05', accent: '#FFA500', icon: '💡' }
};

function generateSceneImage(scene) {
  const width = 800;
  const height = 450;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  const config = MOOD_CONFIG[scene.mood] || MOOD_CONFIG.CONFRONTATION;
  
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, config.bg);
  gradient.addColorStop(1, '#0a0a0a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Accent line top
  ctx.fillStyle = config.accent;
  ctx.fillRect(0, 0, width, 4);
  
  // Mood badge
  ctx.fillStyle = config.accent + '33';
  ctx.fillRect(30, 30, 120, 40);
  ctx.fillStyle = config.accent;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(scene.mood, 50, 57);
  
  // Location
  ctx.fillStyle = '#666';
  ctx.font = '18px sans-serif';
  ctx.fillText(`📍 ${scene.location || 'Unknown'}`, 30, 110);
  
  // Title
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  
  // Word wrap title
  const words = scene.title.split(' ');
  let line = '';
  let y = 170;
  const maxWidth = width - 60;
  
  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), 30, y);
      line = word + ' ';
      y += 45;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), 30, y);
  
  // Participants
  if (scene.participants && scene.participants.length > 0) {
    ctx.fillStyle = '#888';
    ctx.font = '16px sans-serif';
    const participantText = scene.participants.slice(0, 3).join(' · ');
    ctx.fillText(participantText, 30, y + 60);
  }
  
  // Tension bar
  const tension = scene.tension || 0.5;
  const barY = height - 60;
  ctx.fillStyle = '#222';
  ctx.fillRect(30, barY, width - 60, 8);
  
  const tensionGradient = ctx.createLinearGradient(30, 0, 30 + (width - 60) * tension, 0);
  tensionGradient.addColorStop(0, '#4CAF50');
  tensionGradient.addColorStop(0.5, '#FF9800');
  tensionGradient.addColorStop(1, '#f44336');
  ctx.fillStyle = tensionGradient;
  ctx.fillRect(30, barY, (width - 60) * tension, 8);
  
  ctx.fillStyle = '#666';
  ctx.font = '14px sans-serif';
  ctx.fillText(`🔥 TENSION ${Math.round(tension * 100)}%`, 30, barY + 30);
  
  // Accent line bottom
  ctx.fillStyle = config.accent;
  ctx.fillRect(0, height - 4, width, 4);
  
  // Greenbanaanas watermark
  ctx.fillStyle = '#333';
  ctx.font = '12px sans-serif';
  ctx.fillText('GREENBANAANAS GAZETTE', width - 180, height - 15);
  
  return canvas.toBuffer('image/jpeg', { quality: 0.9 });
}

async function generateAndSaveSceneImage(scene, outputDir = '/home/greenbanaanas/greenbanaanas/uploads/scenes') {
  // Ensure directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const buffer = generateSceneImage(scene);
  const filename = `scene-${scene.id}-${Date.now()}.jpg`;
  const filepath = path.join(outputDir, filename);
  
  fs.writeFileSync(filepath, buffer);
  
  return `/uploads/scenes/${filename}`;
}

module.exports = { generateSceneImage, generateAndSaveSceneImage };

// Test standalone
if (require.main === module) {
  const testScene = {
    id: 999,
    title: 'The Last Dance in Barcelona',
    mood: 'SEDUCTION',
    location: 'Barcelona',
    tension: 0.85,
    participants: ['Sophia Loren', 'Diego Maradona']
  };
  
  const url = generateAndSaveSceneImage(testScene, '/tmp');
  console.log('Generated:', url);
}
