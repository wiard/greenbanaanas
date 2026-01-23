const carTemplates = {
  yellowThunder: {
    name: "Yellow Thunder",
    type: "car",
    baseModel: "1932 Ford Coupe",
    superpower: "Teleportation Burst",
    attributes: {
      speed: 95,
      handling: 88,
      acceleration: 92,
      durability: 85,
      powerLevel: 90
    },
    visual: {
      primaryColor: "#FFD700",
      secondaryColor: "#FF8C00",
      style: "classic_hotrod",
      specialEffects: "lightning_trail",
      engine: "supercharged_v8"
    }
  },
  redLightning: {
    name: "Red Lightning",
    type: "car",
    baseModel: "1932 Ford Roadster",
    superpower: "Hyper Speed",
    attributes: {
      speed: 99,
      handling: 85,
      acceleration: 98,
      durability: 80,
      powerLevel: 95
    },
    visual: {
      primaryColor: "#FF0000",
      secondaryColor: "#FF4500",
      style: "flame_paint",
      specialEffects: "fire_trail",
      engine: "twin_turbo"
    }
  },
  blackShadow: {
    name: "Black Shadow",
    type: "car",
    baseModel: "1932 Ford Tudor",
    superpower: "Stealth Mode",
    attributes: {
      speed: 90,
      handling: 95,
      acceleration: 88,
      durability: 92,
      powerLevel: 88
    },
    visual: {
      primaryColor: "#0a0a0f",
      secondaryColor: "#1a1a2e",
      style: "matte_black",
      specialEffects: "smoke_trail",
      engine: "silent_electric"
    }
  },
  chromeBullet: {
    name: "Chrome Bullet",
    type: "car",
    baseModel: "1932 Ford Sedan",
    superpower: "Time Warp",
    attributes: {
      speed: 93,
      handling: 90,
      acceleration: 95,
      durability: 88,
      powerLevel: 92
    },
    visual: {
      primaryColor: "#C0C0C0",
      secondaryColor: "#E8E8E8",
      style: "chrome_mirror",
      specialEffects: "time_distortion",
      engine: "quantum_core"
    }
  },
  goldenPhoenix: {
    name: "Golden Phoenix",
    type: "car",
    baseModel: "1932 Ford Pickup",
    superpower: "Resurrection",
    attributes: {
      speed: 88,
      handling: 92,
      acceleration: 90,
      durability: 98,
      powerLevel: 94
    },
    visual: {
      primaryColor: "#DAA520",
      secondaryColor: "#FF6347",
      style: "metallic_gold",
      specialEffects: "phoenix_flames",
      engine: "eternal_combustion"
    }
  }
};

const characterTemplates = {
  voidSpider: {
    name: "Void Spider",
    type: "character",
    inspiration: "Spider-Man",
    superpower: "Web Slinging",
    attributes: {
      skill: 92,
      reaction_time: 98,
      strategy: 85,
      courage: 90,
      powerLevel: 88
    },
    visual: {
      suit: "black_void_web",
      mask: "spider_eyes",
      specialEffects: "web_trails",
      signature: "wall_crawling"
    }
  },
  quantumMan: {
    name: "Quantum Man",
    type: "character",
    inspiration: "Superman",
    superpower: "Super Strength",
    attributes: {
      skill: 95,
      reaction_time: 94,
      strategy: 88,
      courage: 98,
      powerLevel: 96
    },
    visual: {
      suit: "quantum_armor",
      mask: "energy_visor",
      specialEffects: "energy_aura",
      signature: "flight"
    }
  },
  chaosJester: {
    name: "Chaos Jester",
    type: "character",
    inspiration: "Joker",
    superpower: "Chaos Control",
    attributes: {
      skill: 88,
      reaction_time: 85,
      strategy: 98,
      courage: 92,
      powerLevel: 90
    },
    visual: {
      suit: "purple_chaos",
      mask: "jester_grin",
      specialEffects: "reality_glitch",
      signature: "unpredictability"
    }
  },
  steelRider: {
    name: "Steel Rider",
    type: "character",
    inspiration: "Iron Man",
    superpower: "Tech Mastery",
    attributes: {
      skill: 94,
      reaction_time: 92,
      strategy: 96,
      courage: 88,
      powerLevel: 93
    },
    visual: {
      suit: "nano_tech_armor",
      mask: "hud_visor",
      specialEffects: "holographic_ui",
      signature: "gadget_master"
    }
  },
  shadowRunner: {
    name: "Shadow Runner",
    type: "character",
    inspiration: "Batman",
    superpower: "Shadow Manipulation",
    attributes: {
      skill: 96,
      reaction_time: 95,
      strategy: 98,
      courage: 94,
      powerLevel: 91
    },
    visual: {
      suit: "tactical_black",
      mask: "bat_cowl",
      specialEffects: "shadow_merge",
      signature: "stealth_tactics"
    }
  }
};

module.exports = { carTemplates, characterTemplates };
