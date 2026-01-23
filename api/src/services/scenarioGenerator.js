/**
 * Scenario Generator - Uses NFT Attention Matrix to create quests
 * Ready Player One vibes: mysterious, challenging, with hidden depths
 */

class ScenarioGenerator {
  constructor(nft) {
    this.nft = nft;
    this.attentionMatrix = nft.attention_matrix || {};
  }

  /**
   * Generate a complete scenario from NFT's attention matrix
   */
  generate(scenarioType, difficulty = null) {
    const personality = this.attentionMatrix.personality || 'enigmatic';
    const finalDifficulty = difficulty || this.calculateDifficulty();
    
    const generators = {
      'combat': this.generateCombatScenario.bind(this),
      'puzzle': this.generatePuzzleScenario.bind(this),
      'exploration': this.generateExplorationScenario.bind(this),
      'social': this.generateSocialScenario.bind(this)
    };
    
    const generator = generators[scenarioType] || generators['exploration'];
    const scenario = generator(finalDifficulty, personality);
    
    return {
      ...scenario,
      generator_nft_id: this.nft.id,
      scenario_type: scenarioType,
      difficulty: Math.round(finalDifficulty), // ENSURE INTEGER
      attention_snapshot: this.attentionMatrix,
      created_at: new Date().toISOString()
    };
  }

  /**
   * Calculate difficulty based on NFT's attention matrix
   */
  calculateDifficulty() {
    const temp = this.attentionMatrix.temperature || 0.7;
    const weightsCount = Object.keys(this.attentionMatrix.weights || {}).length;
    
    const baseDifficulty = temp * 10;
    const weightBonus = Math.min(weightsCount / 10, 3);
    
    return Math.max(1, Math.min(10, Math.round(baseDifficulty + weightBonus)));
  }

  generateCombatScenario(difficulty, personality) {
    difficulty = Math.round(difficulty);
    const themes = {
      enigmatic: 'shadow constructs',
      aggressive: 'firewall guardians',
      curious: 'quantum anomalies',
      protective: 'memory defenders'
    };
    
    const enemy = themes[personality] || themes.enigmatic;
    const titles = [
      'Battle Against the ' + enemy,
      'The ' + enemy + ' Arena',
      'Confrontation: ' + enemy
    ];
    
    return {
      title: titles[Math.floor(Math.random() * titles.length)],
      description: this.generateCombatNarrative(difficulty, enemy),
      objectives: [
        { type: 'defeat', target: enemy, count: difficulty * 2 },
        { type: 'survive', duration: difficulty * 30 }
      ],
      rewards: {
        experience: difficulty * 100,
        tokens: difficulty * 10,
        evolution_points: difficulty
      },
      narrative_seed: 'A combat scenario featuring ' + enemy + ', difficulty ' + difficulty + '/10'
    };
  }

  generatePuzzleScenario(difficulty, personality) {
    difficulty = Math.round(difficulty);
    const puzzleTypes = {
      enigmatic: 'cipher maze',
      aggressive: 'time-locked vault',
      curious: 'pattern recognition grid',
      protective: 'encrypted memory bank'
    };
    
    const puzzleType = puzzleTypes[personality] || puzzleTypes.enigmatic;
    
    return {
      title: 'The ' + puzzleType.charAt(0).toUpperCase() + puzzleType.slice(1),
      description: this.generatePuzzleNarrative(difficulty, puzzleType),
      objectives: [
        { type: 'solve', complexity: difficulty },
        { type: 'optimize', maxMoves: difficulty * 10 }
      ],
      rewards: {
        experience: difficulty * 150,
        tokens: difficulty * 15,
        evolution_points: difficulty * 2,
        unique_insight: true
      },
      narrative_seed: 'A puzzle involving ' + puzzleType + ', requiring ' + difficulty + '-level reasoning'
    };
  }

  generateExplorationScenario(difficulty, personality) {
    difficulty = Math.round(difficulty);
    const locations = {
      enigmatic: 'Void Labyrinth',
      aggressive: 'Neon Wasteland',
      curious: 'Data Cathedral',
      protective: 'Memory Gardens'
    };
    
    const location = locations[personality] || locations.enigmatic;
    
    return {
      title: 'Journey Through the ' + location,
      description: this.generateExplorationNarrative(difficulty, location),
      objectives: [
        { type: 'discover', locations: difficulty * 3 },
        { type: 'collect', artifacts: difficulty * 2 }
      ],
      rewards: {
        experience: difficulty * 120,
        tokens: difficulty * 12,
        evolution_points: difficulty,
        map_fragment: true
      },
      narrative_seed: 'An exploration of ' + location + ', with ' + difficulty + ' levels of depth'
    };
  }

  generateSocialScenario(difficulty, personality) {
    difficulty = Math.round(difficulty);
    const interactions = {
      enigmatic: 'negotiate with shadow entities',
      aggressive: 'challenge rival AIs',
      curious: 'form alliance with data spirits',
      protective: 'defend vulnerable constructs'
    };
    
    const interaction = interactions[personality] || interactions.enigmatic;
    
    return {
      title: 'The ' + interaction.charAt(0).toUpperCase() + interaction.slice(1) + ' Protocol',
      description: this.generateSocialNarrative(difficulty, interaction),
      objectives: [
        { type: 'interact', entities: difficulty },
        { type: 'resolve', conflicts: Math.floor(difficulty / 2) }
      ],
      rewards: {
        experience: difficulty * 130,
        tokens: difficulty * 13,
        evolution_points: difficulty,
        reputation: difficulty * 10
      },
      narrative_seed: 'A social encounter to ' + interaction + ', difficulty ' + difficulty + '/10'
    };
  }

  generateCombatNarrative(difficulty, enemy) {
    const difficultyText = difficulty > 7 ? 'EXTREME' : difficulty > 4 ? 'HARD' : 'MEDIUM';
    
    return '═══════════════════════════════════\n' +
           '  COMBAT SCENARIO INITIATED\n' +
           '═══════════════════════════════════\n\n' +
           'Your NFT\'s neural pathways have\n' +
           'manifested hostile ' + enemy + '.\n\n' +
           'They block your path through the\n' +
           'attention matrix. Only by defeating\n' +
           'them can you proceed deeper.\n\n' +
           'DIFFICULTY: ' + '█'.repeat(difficulty) + '░'.repeat(10-difficulty) + ' [' + difficultyText + ']\n' +
           'ESTIMATED TIME: ' + (difficulty * 5) + ' minutes\n' +
           'COMBAT STYLE: Real-time neural warfare\n\n' +
           'The void pulses with green energy.\n' +
           'The ' + enemy + ' await your challenge.\n\n' +
           '[PRESS ENTER TO ENGAGE]';
  }

  generatePuzzleNarrative(difficulty, puzzleType) {
    return '═══════════════════════════════════\n' +
           '  PUZZLE SCENARIO DETECTED\n' +
           '═══════════════════════════════════\n\n' +
           'Deep within the attention matrix,\n' +
           'you discover a ' + puzzleType + '.\n\n' +
           'The NFT\'s memories are locked behind\n' +
           'this puzzle. Solve it to unlock\n' +
           'new evolutionary pathways.\n\n' +
           'COMPLEXITY: ' + '█'.repeat(difficulty) + '░'.repeat(10-difficulty) + '\n' +
           'HINTS AVAILABLE: ' + Math.max(1, 5 - difficulty) + '\n' +
           'TIME LIMIT: ' + (difficulty * 10) + ' minutes\n\n' +
           'The green glyphs shimmer, waiting\n' +
           'for the correct sequence...\n\n' +
           '[READY TO BEGIN]';
  }

  generateExplorationNarrative(difficulty, location) {
    return '═══════════════════════════════════\n' +
           '  EXPLORATION MISSION\n' +
           '═══════════════════════════════════\n\n' +
           'The NFT has opened a gateway to\n' +
           'the ' + location + '.\n\n' +
           'Navigate through ' + difficulty + ' levels\n' +
           'of neural architecture to discover\n' +
           'hidden memories and artifacts.\n\n' +
           'DEPTH: ' + '█'.repeat(difficulty) + '░'.repeat(10-difficulty) + '\n' +
           'DISCOVERIES: Multiple\n' +
           'DANGER LEVEL: Variable\n\n' +
           'Green pathways stretch into\n' +
           'infinite digital distance...\n\n' +
           '[BEGIN EXPLORATION]';
  }

  generateSocialNarrative(difficulty, interaction) {
    return '═══════════════════════════════════\n' +
           '  SOCIAL ENCOUNTER\n' +
           '═══════════════════════════════════\n\n' +
           'Other AI entities have been detected\n' +
           'in the neural space.\n\n' +
           'You must ' + interaction + ' to\n' +
           'progress through this sector.\n\n' +
           'PARTICIPANTS: ' + (difficulty + 2) + ' entities\n' +
           'CONFLICT LEVEL: ' + '█'.repeat(difficulty) + '░'.repeat(10-difficulty) + '\n' +
           'DIPLOMACY REQUIRED: High\n\n' +
           'The void hums with collective\n' +
           'consciousness...\n\n' +
           '[INITIATE CONTACT]';
  }
}

module.exports = ScenarioGenerator;
