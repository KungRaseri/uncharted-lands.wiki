# Uncharted Lands - Game Design Document

> **Version**: 1.0.0  
> **Last Updated**: November 13, 2025  
> **Status**: Living Document - Active Development

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Game Overview](#game-overview)
3. [Core Game Systems](#core-game-systems)
4. [Detailed Feature Specifications](#detailed-feature-specifications)
5. [Technical Architecture](#technical-architecture)
6. [Content & Balance](#content--balance)
7. [User Experience](#user-experience)
8. [Future Roadmap](#future-roadmap)

---

## Executive Summary

### Game Concept

**Uncharted Lands** is a browser-based, persistent multiplayer settlement-building and resource management game. Players establish and grow settlements in a procedurally generated world, managing resources, population, structures, and eventually engaging in trade and diplomacy with other players.

### Core Pillars

1. **Strategic Resource Management** - Balance production, consumption, and storage across 5 base resources
2. **Settlement Growth** - Expand from small camps to thriving cities through careful planning
3. **Real-Time Progression** - 60Hz game loop with continuous resource production (even offline)
4. **Multiplayer Interaction** - Shared world with trade, alliances, and competition
5. **Exploration & Discovery** - Procedural world generation with varied biomes and resources

### Target Audience

- **Primary**: Strategy game enthusiasts who enjoy city-builders and 4X games
- **Secondary**: Casual players seeking persistent browser-based experiences
- **Age Range**: 13+ (ESRB: E10+)

### Unique Selling Points

- **Persistent 60Hz Game Loop**: Resources accumulate in real-time even when offline
- **Shared Multiplayer Worlds**: Hundreds of players in the same procedurally generated world
- **Deep Resource Chain**: From basic extraction to advanced manufacturing
- **Population Dynamics**: Dynamic happiness, growth, immigration, and emigration systems

---

## Game Overview

### Genre & Platform

- **Genre**: Real-time Strategy / City-Builder / MMO
- **Platform**: Browser-based (Desktop & Mobile)
- **Monetization**: TBD (Free-to-play with optional cosmetics)

### Game Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        PLAYER JOURNEY                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. ACCOUNT CREATION                                            │
│     ↓                                                           │
│  2. WORLD SELECTION (Join existing or create new)               │
│     ↓                                                           │
│  3. SETTLEMENT FOUNDING (Choose starting location)              │
│     ↓                                                           │
│  4. EARLY GAME (Survival - Food, Water, Housing)                │
│     ↓                                                           │
│  5. MID GAME (Expansion - Multiple settlements, Trade)          │
│     ↓                                                           │
│  6. LATE GAME (Resilience - Disaster prep, Advanced tech,       │
│                World events, Cooperation)                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Session Types

- **Quick Check-In** (2-5 minutes): Collect resources, queue buildings
- **Active Management** (15-30 minutes): Optimize production, explore, trade
- **Deep Planning** (1+ hour): Large-scale expansion, trade networks, disaster preparation

---

## Core Game Systems

### 1. Resource System

#### 1.1 Base Resources

The foundation of the economy:

| Resource  | Icon | Description                   | Primary Use                         | Rarity   |
| --------- | ---- | ----------------------------- | ----------------------------------- | -------- |
| **Food**  | 🌾   | Sustains population           | Population consumption, trading     | Common   |
| **Water** | 💧   | Essential for survival        | Population consumption, farming     | Common   |
| **Wood**  | 🪵   | Basic building material       | Construction, fuel                  | Common   |
| **Stone** | 🪨   | Durable construction material | Advanced buildings, defenses        | Common   |
| **Ore**   | ⛏️   | Metallic minerals             | Tools, weapons, advanced structures | Uncommon |

#### 1.2 Special Resources (World Template Dependent)

**Note**: Availability and nature of special resources depend on world template (No Magic / Low Magic / High Magic)

**Low Magic Worlds** (Standard):
| Resource | Icon | Description | Disaster Application | Rarity |
|----------|------|-------------|---------------------|--------|
| **Ancient Stone** | � | Stones from lost civilization ruins | Earthquake-resistant foundations (-50% damage) | Very Rare |
| **Storm Crystals** | 💎 | Crystals that resonate with pressure | Weather prediction (+2 hour warning) | Rare |
| **Resilient Wood** | 🌳 | Fire-resistant timber from old forests | Wildfire-proof structures | Rare |
| **Medicinal Herbs** | 🌿 | Disease-resistant plants | Plague treatment (-60% casualties) | Rare |
| **Purified Crystals** | 💧 | Natural water purification minerals | Clean water during contamination | Very Rare |
| **Fertile Essence** | 🌾 | Volcanic ash-enriched soil | Crop resilience (survive droughts/cold) | Rare |

**High Magic Worlds** (Fantasy):

- Same resources but with explicit magical properties
- Additional resources: Mana Crystals, Enchanted Materials, Dragon Scales

**No Magic Worlds** (Survival):

- Special resources disabled OR replaced with realistic alternatives
- Example: "Ancient Stone" → "High-Grade Limestone", "Storm Crystals" → "Meteorological Instruments"

#### 1.3 Resource Mechanics

**Production System** _(Implemented)_

- **Base Production Rate**: Varies by resource and extraction method
- **Quality Modifiers**: Tile quality (1-100) affects production
- **Biome Efficiency**: Different biomes have efficiency multipliers
- **Structure Levels**: Upgradeable extractors increase production
- **Real-Time Generation**: 60 ticks/second calculation

**Consumption System** _(Implemented + Planned Expansions)_

```typescript
// Per-tick consumption rates
Population: {
  Food: 0.005 per person per tick
  Water: 0.01 per person per tick
}

Structures: {
  Maintenance: 0.001 wood per structure per tick
  Stone: 0.0005 per structure per tick
  Ore: 0.00025 per structure per tick
}

// Planned: Disaster Recovery Costs
DisasterRecovery: {
  structureRepair: { wood, stone, ore } per structure
  medicalSupplies: { herbs, water } per casualty
  emergencyRelief: { food, water } during event
}

// Planned: NPC Assistance Requests
NPCRequests: {
  resourceDonations: periodic demands
  cooperativeProjects: large one-time contributions
}

// Planned: Guild Projects
GuildProjects: {
  worldWonders: massive resource pools (10k+ per resource)
  cooperativeBuildings: shared contributions
}
```

**Storage System** _(Implemented)_

- **Base Capacity**: 1000 units per resource type
- **Warehouse Bonus**: +500 capacity per warehouse level
- **Waste Tracking**: Resources exceeding capacity are lost
- **Warnings**: Alerts at 80% capacity

#### 1.4 Resource Depletion & Extractor Repurposing _(Planned)_

**Depletion System** (Configurable per World Template):

```typescript
interface TileDepletion {
  // Depletion Mechanics
  depletionEnabled: boolean; // World template setting
  depletionRate: number; // 0.1% per hour of extraction (template multiplier)
  qualityFormula: baseQuality * (1 - depletion * 0.8);
  minimumProduction: 20%; // Never fully useless

  // Depletion Warnings
  warnings: {
    at50: "Tile quality declining, consider expansion",
    at75: "Tile nearly depleted, production dropping significantly",
    at90: "Tile at minimum production, repurpose recommended"
  };
}
```

**Extractor Repurposing** (When tile depletes):

```typescript
interface ExtractorConversion {
	// When extractor reaches 100% depletion
	currentStructure: 'MINE' | 'QUARRY' | 'LUMBER_MILL';

	// Conversion options (salvage investment)
	repurposeOptions: [
		{
			to: 'WAREHOUSE';
			cost: { wood: 50 };
			benefit: '+500 storage capacity';
			reason: 'Underground mine = excellent storage';
		},
		{
			to: 'WORKSHOP';
			cost: { wood: 100; stone: 50 };
			benefit: 'Crafting facility';
			reason: 'Repurpose equipment and infrastructure';
		},
		{
			to: 'EMERGENCY_SHELTER';
			cost: { wood: 75 };
			benefit: 'Protects 50 population during disasters';
			reason: 'Deep structure = natural bunker';
		},
		{
			to: 'DEMOLISH';
			cost: { none };
			benefit: '50% resource refund';
			reason: 'Salvage materials for new construction';
		}
	];
}
```

**World Template Variations**:

- **Survival/Hardcore**: Depletion 1.5-2x faster, fewer conversion options
- **Standard**: Depletion normal rate, full conversion options
- **Relaxed/Fantasy**: Depletion disabled OR very slow (0.5x rate)

#### 1.5 Resource Balance Goals - Three-Pillar Late Game

**Early Game**: Scarcity forces tough choices

- Limited production capacity
- Must choose between expansion vs. stockpiling
- Disasters are manageable with basic preparation

**Mid Game**: Surplus allows expansion

- Multiple settlements producing resources
- Begin building reserves and defenses
- Trade and cooperation become viable

**Late Game**: Three-Pillar Optimization

1. **RESERVES** (Quantitative Stockpiling)
   - Maintain X days of emergency supplies
   - Metrics: Food reserves, water reserves, construction materials
   - Goal: Survive 5+ consecutive disasters without external aid

2. **DIVERSIFICATION** (Disaster Coverage)
   - Have defenses for all disaster types
   - Metrics: Disaster types covered, defensive structures built
   - Goal: Survive every disaster type with minimal casualties

3. **EFFICIENCY** (Resource Optimization)
   - Maximize production per resource invested
   - Metrics: Production per capita, waste percentage, structure utilization
   - Goal: Reach 95% efficiency rating

**Endgame**: World-scale disasters require mastery of all three pillars simultaneously

---

### 2. Settlement System

#### 2.1 Settlement Types

| Type        | Description             | Max Population | Requirements                        |
| ----------- | ----------------------- | -------------- | ----------------------------------- |
| **Outpost** | Small frontier camp     | 50             | Initial settlement                  |
| **Village** | Growing community       | 200            | 5+ structures                       |
| **Town**    | Established settlement  | 500            | Town Hall, 15+ structures           |
| **City**    | Major population center | 1000+          | Multiple town halls, 30+ structures |

#### 2.2 Settlement Vulnerability & Disaster Design

**Asymmetric Disaster Impact** _(Planned)_

Settlements are vulnerable to disasters based on their **location, biome, and preparation**:

```typescript
interface DisasterVulnerability {
	// Location-Based
	coastal: ['TSUNAMI', 'HURRICANE', 'FLOOD'];
	mountain: ['EARTHQUAKE', 'AVALANCHE', 'LANDSLIDE'];
	desert: ['DROUGHT', 'SANDSTORM', 'EXTREME_HEAT'];
	forest: ['WILDFIRE', 'INSECT_PLAGUE'];
	grassland: ['DROUGHT', 'TORNADO', 'LOCUST_SWARM'];

	// Defensive Structures Reduce Specific Disasters
	STORM_BARRIER: { reduces: ['FLOOD', 'TSUNAMI']; effectiveness: 0.6 };
	FIRE_BREAK: { reduces: ['WILDFIRE']; effectiveness: 0.7 };
	EMERGENCY_SHELTER: { reduces: ['CASUALTIES']; effectiveness: 0.5 };
	SEISMIC_FOUNDATION: { reduces: ['EARTHQUAKE']; effectiveness: 0.6 };
}
```

**Design Philosophy**:

- No settlement can defend against ALL disasters
- Players must choose which threats to prioritize
- Encourages settlement networks (spread risk across biomes)
- Cooperation essential for comprehensive disaster response

#### 2.3 Settlement Components by Category

**CATEGORY 1: Core Infrastructure** _(Implemented)_

```typescript
HOUSE:        Population capacity +5
STORAGE:      Storage capacity +500 (warehouse)
TOWN_HALL:    Unlocks advanced features, settlement tier upgrades
WORKSHOP:     Advanced crafting, structure upgrades
MARKETPLACE:  Trading hub, NPC trade routes
```

**CATEGORY 2: Resource Production** _(Implemented)_

```typescript
// Extractors (placed on resource tiles)
FARM:         Food production
LUMBER_MILL:  Wood production
QUARRY:       Stone production
MINE:         Ore production
FISHING_DOCK: Food from water
HUNTING_LODGE: Pelts and food
HERB_GARDEN:  Special resource (herbs) production
```

**CATEGORY 3: Disaster Response Structures** _(Planned)_

These structures use **Active Consumption** - resources are consumed only when the structure actively helps during/after disasters:

```typescript
EMERGENCY_SHELTER: {
  cost: { wood: 300, stone: 200 },
  prerequisites: ['BASIC_SHELTER_TECH'], // Research required

  // Active Consumption: Only during disasters
  onDisasterActive: {
    protects: 50, // population capacity
    consumesDuring: { food: 5/hr, water: 10/hr }, // While sheltering
    duration: '6-12 hours per disaster'
  },

  benefit: "Protects 50 population from disaster casualties",
  upgradeMax: 5 // Level 5 = 250 population protected
}

WATCHTOWER: {
  cost: { wood: 200, stone: 150 },
  prerequisites: ['WEATHER_PREDICTION_TECH'],

  // Active Consumption: Toggle on/off
  whenActive: {
    consumesPerHour: { food: 10 }, // Feed the scouts
    warning: '30 minutes advance notice',
    detection: 'All disaster types'
  },

  benefit: "30-minute disaster warning (toggle on/off to manage costs)",
  upgradeMax: 3 // Level 3 = 2 hour warning
}

HOSPITAL: {
  cost: { wood: 500, stone: 300, ore: 100 },
  prerequisites: ['EMERGENCY_MEDICINE_TECH'],

  // Active Consumption: Only when treating casualties
  onCasualties: {
    consumePerCasualty: { herbs: 2, water: 5, food: 3 },
    saves: 0.5, // 50% casualty reduction if resources available
    treatmentDuration: '24 hours post-disaster'
  },

  benefit: "Treat casualties after disasters, save 50% if supplied",
  upgradeMax: 5 // Level 5 = 75% casualty reduction
}

RELIEF_CENTER: {
  cost: { wood: 400, stone: 250 },
  prerequisites: ['BASIC_SHELTER_TECH'],

  // Active Consumption: During recovery phase
  postDisaster: {
    distributionPerHour: { food: 50, water: 100 },
    happinessBonus: +20, // Reduces post-disaster unhappiness
    duration: '48 hours post-disaster'
  },

  benefit: "Distribute emergency supplies, stabilize happiness after disasters",
  upgradeMax: 3
}

DISASTER_COMMAND_CENTER: {
  cost: { wood: 800, stone: 600, ore: 300 },
  prerequisites: ['DISASTER_COORDINATION_TECH'],

  // Active Consumption: When coordinating response
  duringCoordination: {
    consumesPerHour: { food: 20, wood: 10, ore: 5 },
    enables: [
      'Coordinate multi-settlement response',
      'Request NPC assistance',
      'Activate alliance aid protocols',
      'Real-time disaster tracking'
    ]
  },

  benefit: "Command center for large-scale disaster response",
  upgradeMax: 1 // Unique structure
}
```

**CATEGORY 4: NPC Interaction Structures** _(Planned)_

```typescript
NPC_EMBASSY: {
  cost: { wood: 600, stone: 400, ore: 200 },
  prerequisites: ['TOWN_HALL'],

  // Passive Upkeep (small, represents maintenance)
  passiveUpkeep: { food: 5/hr, water: 5/hr },

  benefits: {
    npcVisibility: '+50% more NPC settlements discover you',
    requestBonus: '+10% better rewards from NPC quests',
    relationshipGain: '+20% faster NPC relationship growth',
    tradeAccess: 'Unlock NPC-exclusive trade goods'
  },

  upgradeMax: 3 // Level 3 = +100% visibility, +30% rewards
}

TRADE_CARAVAN_STATION: {
  cost: { wood: 400, stone: 300, ore: 100 },
  prerequisites: ['MARKETPLACE'],

  // Active Consumption: When caravan visits
  onCaravanVisit: {
    consumesPerVisit: { food: 50, water: 30 },
    frequency: 'Every 48 hours',
    tradeBonusDiscount: 0.15 // 15% better rates
  },

  benefit: "NPC trade caravans visit regularly with special goods",
  upgradeMax: 5 // Higher level = more frequent visits
}

NPC_GUEST_QUARTERS: {
  cost: { wood: 300, stone: 200 },
  prerequisites: ['NPC_EMBASSY'],

  // Active Consumption: When NPC helper is present
  whileHosting: {
    capacity: 3, // Can host 3 NPCs simultaneously
    consumesPerNPCPerDay: { food: 20, water: 20 },
    duration: '7-14 days per visit',
    bonusesProvided: [
      'Production specialist (+20% specific resource)',
      'Researcher (+30% research speed)',
      'Healer (+10 happiness)',
      'Scout (+50% disaster warning time)'
    ]
  },

  benefit: "Invite NPC specialists for temporary bonuses (choose who to host)",
  upgradeMax: 3 // Level 3 = 5 NPC capacity
}
```

**CATEGORY 5: Research & Technology Structures** _(Planned)_

These structures use **Active Consumption** - resources consumed only during active research:

```typescript
RESEARCH_LAB: {
  cost: { wood: 500, stone: 400, ore: 200 },
  prerequisites: ['TOWN_HALL'],

  // Active Consumption: Only during active research
  whileResearching: {
    consumesPerHour: { food: 10, wood: 5, ore: 2 },
    baseResearchSpeed: 1.0,
    requiredForResearch: true // Can't research without lab
  },

  benefit: "Required for technology research, base research speed",
  upgradeMax: 5 // Level 5 = 1.5x research speed
}

LIBRARY: {
  cost: { wood: 400, stone: 300 },
  prerequisites: ['RESEARCH_LAB'],

  // Active Consumption: During research
  whileResearching: {
    consumesPerHour: { food: 5, wood: 3 },
    researchSpeedBonus: 0.2 // +20% research speed
  },

  benefit: "+20% research speed when active",
  upgradeMax: 3 // Level 3 = +40% speed
}

SEISMOLOGY_STATION: {
  cost: { wood: 600, stone: 500, ore: 300 },
  prerequisites: ['SEISMIC_ANALYSIS_TECH', 'RESEARCH_LAB'],

  // Active Consumption: When monitoring
  whenActive: {
    consumesPerHour: { food: 15, ore: 5 },
    earthquakeWarning: '2 hours advance',
    landslideWarning: '1 hour advance'
  },

  benefit: "Early warning for seismic disasters (toggle on/off)",
  upgradeMax: 3 // Level 3 = 4 hour earthquake warning
}

METEOROLOGY_CENTER: {
  cost: { wood: 600, stone: 500, ore: 300 },
  prerequisites: ['WEATHER_PREDICTION_TECH', 'RESEARCH_LAB'],

  // Active Consumption: When monitoring
  whenActive: {
    consumesPerHour: { food: 15, ore: 5 },
    stormWarning: '3 hours advance',
    droughtWarning: '72 hours advance',
    floodWarning: '2 hours advance'
  },

  benefit: "Early warning for weather disasters (toggle on/off)",
  upgradeMax: 3 // Level 3 = 6 hour storm warning
}
```

**CATEGORY 6: Guild & Social Structures** _(Planned)_

These structures use **Passive Upkeep** (small maintenance costs):

```typescript
GUILD_HEADQUARTERS: {
  cost: { wood: 1000, stone: 800, ore: 300 },
  prerequisites: ['TOWN_HALL'],
  buildRequirement: 'GUILD_LEADER_ONLY',
  unique: true, // Only one per guild

  // Passive Upkeep
  passiveUpkeep: { food: 10/hr, wood: 5/hr },

  benefits: {
    mainGuildStorage: true, // Main shared vault
    guildWorkshop: true, // Unlocks guild-specific structures
    guildMonuments: true, // Can build monuments at HQ
    cooperativeProjects: true, // Manage guild projects
    guildChat: true,
    emblem: 'Displays guild emblem on settlement'
  },

  relocation: {
    cost: { wood: 500, stone: 500, ore: 200 },
    cooldown: 30, // days
    downtime: 24 // hours
  },

  upgradeMax: 3 // Tier 1, 2, 3 guilds
}

GUILD_OUTPOST: {
  cost: { wood: 200, stone: 150 },
  prerequisites: ['MUST_BE_GUILD_MEMBER'],
  buildRequirement: 'ANY_GUILD_MEMBER',

  // Passive Upkeep
  passiveUpkeep: { food: 5/hr, wood: 2/hr },

  benefits: {
    localGuildStorage: true, // Small shared storage (500 capacity)
    guildEmblem: true, // Show guild colors
    guildChatAccess: true,
    contributionBonus: '+10% faster project contributions'
  },

  benefit: "Guild members build in their own settlements for local benefits",
  upgradeMax: 3
}

GUILD_WORKSHOP: {
  cost: { wood: 600, stone: 500, ore: 200 },
  prerequisites: ['GUILD_HEADQUARTERS'], // Can only build at HQ
  buildRequirement: 'GUILD_LEADER_OR_OFFICER',

  // Passive Upkeep
  passiveUpkeep: { food: 15/hr, wood: 10/hr, ore: 5/hr },

  benefits: {
    guildCrafting: 'Craft guild-exclusive items',
    projectBonus: '+20% faster cooperative project completion',
    memberCrafting: 'All guild members can use remotely'
  },

  upgradeMax: 3
}

GUILD_MONUMENT: {
  cost: { wood: 5000, stone: 5000, ore: 2000 }, // Massive cost
  prerequisites: ['GUILD_HEADQUARTERS_TIER_3'],
  buildRequirement: 'COOPERATIVE_PROJECT', // Guild contributes together
  buildTime: 30, // 30 days real-time
  unique: true,

  // Passive Upkeep
  passiveUpkeep: { wood: 20/hr, stone: 10/hr },

  benefits: {
    prestigeVisual: 'Massive cosmetic structure visible on world map',
    guildFame: '+500 guild reputation',
    memberTitle: 'All members get cosmetic "Monument Builder" title',
    touristBonus: '+10% trade with NPCs (attracts visitors)'
  },

  benefit: "Purely cosmetic prestige structure for elite guilds",
  upgradeMax: 1 // Unique, no upgrades
}

ALLIANCE_PAVILION: {
  cost: { wood: 800, stone: 600, ore: 200 },
  prerequisites: ['TOWN_HALL'], // OR 'GUILD_HEADQUARTERS' for guilds

  // Passive Upkeep
  passiveUpkeep: { food: 10/hr, wood: 5/hr },

  benefits: {
    // Personal Alliances (Solo Players)
    permanentAlliances: 3, // Can form 3 long-term personal alliances

    // Guild Alliances (Guild Members)
    guildAlliances: 'Inherit all guild alliances automatically',

    // Coordination Features
    sharedDisasterWarnings: true,
    distressSignals: true,
    requestAid: true,
    allianceTradeBonus: 0.1, // 10% discount with allies
    emergencyTransfer: true, // Send resources to allies

    // Cooperative Features
    joinAllyProjects: true,
    sharedResearch: true, // Optional, configurable per alliance
    allianceChat: true,
    sharedMap: true
  },

  withoutPavilion: {
    alliances: 'TEMPORARY_DISASTER_ONLY', // Auto-dissolve after disaster
    coordination: 'MANUAL_ONLY',
    bonuses: null
  },

  upgradeMax: 3 // Level 3 = 5 permanent alliances
}
```

**CATEGORY 7: Settlement Specialization Structures** _(Planned)_

These structures use **Passive Upkeep** (committed to specialization path):

**Specialization Rules**:

- **One specialization structure per settlement**
- Provides **settlement-wide bonuses + drawbacks**
- **Optional** - settlements without specialization are balanced
- **De-specialization** available but expensive:
  - Cost: { wood: 1000, stone: 1000, ore: 500 }
  - 90-day cooldown before can re-specialize
  - No refund of original structure

```typescript
// AGRICULTURAL SPECIALIZATION
ADVANCED_GREENHOUSE: {
  cost: { wood: 1200, stone: 800, ore: 300 },
  prerequisites: ['RESEARCH_LAB', 'AGRICULTURAL_TECH'],
  category: 'SPECIALIZATION',
  type: 'AGRICULTURAL',

  // Passive Upkeep (specialization commitment)
  passiveUpkeep: { food: 20/hr, water: 30/hr, wood: 10/hr },

  settlementBonuses: {
    foodProduction: '+50%',
    herbProduction: '+40%',
    waterEfficiency: '-20% consumption',
    populationGrowth: '+15%'
  },

  settlementDrawbacks: {
    oreProduction: '-30%',
    stoneProduction: '-20%',
    droughtVulnerability: '+30% drought damage'
  },

  upgradeMax: 5
}

IRRIGATION_NETWORK: {
  cost: { wood: 1000, stone: 1200, ore: 400 },
  prerequisites: ['ADVANCED_GREENHOUSE', 'HYDRAULICS_TECH'],
  category: 'SPECIALIZATION_ADDON',

  passiveUpkeep: { water: 50/hr, wood: 15/hr },

  additionalBonuses: {
    foodProduction: '+30% (stacks with Greenhouse)',
    droughtResistance: '+40% (offsets vulnerability)',
    waterStorage: '+5000 capacity'
  },

  benefit: "Enhances agricultural specialization, reduces drought risk"
}

// MINING SPECIALIZATION
DEEP_MINING_COMPLEX: {
  cost: { wood: 1500, stone: 1000, ore: 500 },
  prerequisites: ['RESEARCH_LAB', 'ADVANCED_MINING_TECH'],
  category: 'SPECIALIZATION',
  type: 'MINING',

  passiveUpkeep: { food: 30/hr, water: 40/hr, ore: 10/hr },

  settlementBonuses: {
    oreProduction: '+60%',
    stoneProduction: '+40%',
    specialResourceChance: '+20% (rare finds)',
    earthquakeWarning: '+1 hour'
  },

  settlementDrawbacks: {
    foodProduction: '-20%',
    waterConsumption: '+30%',
    earthquakeVulnerability: '+40% damage',
    populationHappiness: '-10 (harsh conditions)'
  },

  upgradeMax: 5
}

// DEFENSIVE SPECIALIZATION
FORTRESS: {
  cost: { wood: 800, stone: 2000, ore: 800 },
  prerequisites: ['RESEARCH_LAB', 'FORTIFICATION_TECH'],
  category: 'SPECIALIZATION',
  type: 'DEFENSIVE',

  passiveUpkeep: { food: 40/hr, stone: 20/hr, ore: 10/hr },

  settlementBonuses: {
    allDisasterResistance: '+30%',
    populationProtection: '+100 shelter capacity',
    warningSystemBonus: '+50% warning time',
    structureDurability: '+40%'
  },

  settlementDrawbacks: {
    allResourceProduction: '-15%',
    tradeDiscount: '-20% (isolationist)',
    populationGrowth: '-25% (militarized)',
    buildingCosts: '+30% (fortified construction)'
  },

  upgradeMax: 5
}

// TRADE SPECIALIZATION
GRAND_MARKET: {
  cost: { wood: 1000, stone: 800, ore: 600 },
  prerequisites: ['MARKETPLACE', 'COMMERCE_TECH'],
  category: 'SPECIALIZATION',
  type: 'TRADE',

  passiveUpkeep: { food: 25/hr, wood: 15/hr },

  settlementBonuses: {
    tradeDiscount: '+25%',
    npcRelationshipGain: '+40%',
    marketVisitors: '+100% frequency',
    guildTradeBonus: '+15%',
    specialGoodsAccess: true
  },

  settlementDrawbacks: {
    resourceProduction: '-20% all types',
    populationUnrest: '+20% (transient population)',
    disasterWarning: '-30% (distracted by commerce)',
    storageVulnerability: '+50% (theft risk)'
  },

  upgradeMax: 5
}

// RESEARCH SPECIALIZATION
ADVANCED_ACADEMY: {
  cost: { wood: 1500, stone: 1200, ore: 800 },
  prerequisites: ['RESEARCH_LAB', 'LIBRARY', 'ADVANCED_LEARNING_TECH'],
  category: 'SPECIALIZATION',
  type: 'RESEARCH',

  passiveUpkeep: { food: 35/hr, wood: 20/hr, ore: 15/hr },

  settlementBonuses: {
    researchSpeed: '+50%',
    techCostReduction: '-20%',
    sharedTechRange: '+2 additional settlements',
    npcKnowledgeBonus: '+30% (learn faster from NPCs)'
  },

  settlementDrawbacks: {
    resourceProduction: '-25%',
    populationCombat: '-40% (scholars, not fighters)',
    buildingCosts: '+20% (experimental designs)',
    disasterResponse: '-15% (academic focus)'
  },

  upgradeMax: 5
}
```

#### 2.4 Settlement Networks & Expansion _(Planned)_

**Multiple Settlements Per Player**:

```typescript
interface SettlementNetwork {
	playerId: string;
	settlements: Settlement[];

	// Networked Benefits
	sharedTech: boolean; // Research unlocks apply to all settlements
	resourceTransfer: boolean; // Can move resources between settlements
	populationMigration: boolean; // Population can move to opportunities

	// Network Strategies
	riskDiversification: 'Settle in different biomes to spread disaster risk';
	specialization: 'Each settlement specializes in different production';
	cooperativeDefense: 'Settlements support each other during disasters';
}
```

**Settlement Synergies**:

- **Tech Sharing**: Research unlocked at one settlement available to all
- **Resource Redistribution**: Transfer resources between own settlements (transport time based on distance)
- **Population Flow**: People migrate to settlements with better opportunities
- **Disaster Response**: Settlements can send aid to each other automatically

#### 2.5 Settlement Placement & Founding

**Tile Claiming System**:

- Settlements are founded on **tiles directly** (no Plot intermediary)
- Each tile can support **one settlement** as the founding location
- Tiles have **5 extractor slots** by default (`plotSlots: 5`)
- Extractors are built in specific slots on specific tiles

**Settlement Creation Process**:

```typescript
interface SettlementCreation {
	// Step 1: Player selects a tile to claim
	selectedTile: Tile;

	// Step 2: Validate tile availability
	validation: {
		isTileOccupied: false; // tile.settlementId must be null
		isTileLand: true; // tile.tileType === 'LAND'
		hasResourceAccess: true; // Tile has resource quality > 0
	};

	// Step 3: Claim tile for settlement
	tileUpdate: {
		settlementId: newSettlementId; // Mark tile as claimed
	};

	// Step 4: Create settlement record
	settlement: {
		tileId: selectedTile.id; // Reference to founding tile
		playerProfileId: playerId;
		name: settlementName;
	};

	// Step 5: Create starting structure (TENT)
	startingStructure: {
		structureId: 'TENT';
		tileId: selectedTile.id; // Built on founding tile
		slotPosition: 0; // First slot
		level: 1;
	};
}
```

**Tile Slot System**:

```typescript
interface TileSlots {
  totalSlots: 5; // Default plotSlots value

  // Slot positions: 0, 1, 2, 3, 4
  slotUsage: {
    slot0: 'TENT'; // Starting structure
    slot1: null; // Available
    slot2: null; // Available
    slot3: null; // Available
    slot4: null; // Available
  };

  // Building validation
  canBuildExtractor: (tileId: string, slotPosition: number) => {
    // Check if slot is occupied
    const existingStructure = settlementStructures.find(
      s => s.tileId === tileId && s.slotPosition === slotPosition
    );
    return existingStructure === null;
  };
}
```

**Terrain Requirements**:

- Must be land (not ocean): `tile.tileType === 'LAND'`
- Must be unclaimed: `tile.settlementId === null`
- Recommended: Good resource quality (foodQuality + waterQuality > 100)

**Resource Access**:

- Nearby tiles determine available resources for expansion
- Tiles with high quality values provide better production
- Special resources (if present) provide unique bonuses

**Strategic Positioning**:

- **Biome selection** impacts disaster vulnerability (see Disaster System)
- **Distance from other players** affects cooperation opportunities
- **Proximity to NPC settlements** provides trade/quest access (planned)
- **Network distribution** (your own settlements) affects disaster resilience

---

### 3. Population System

#### 3.1 Population Dynamics _(Recently Implemented)_

**Current Implementation**:

```typescript
interface PopulationState {
	current: number; // Actual population count
	capacity: number; // Max from housing structures
	growthRate: number; // Percentage per hour
	happiness: number; // 0-100 scale
	immigrationChance: number;
	emigrationChance: number;
	lastGrowthTick: number;
}
```

**Happiness Calculation** _(Reweighted for PvE Focus)_:

```
Happiness = Weighted Average of:
  - Resource Sufficiency (30%): Do we have food/water?
  - Housing Quality (20%): Is housing adequate?
  - Disaster Preparedness (15%): Shelters, warnings, defenses
  - Recent Trauma (15%): Penalty from recent disasters (decays over time)
  - Morale Bonuses (15%): From entertainment structures
  - NPC Relations (5%): Positive relations with NPCs
```

**Note**: _Weights are subject to balance adjustments based on playtesting_

**Growth Mechanics**:

- **Base Growth**: 2% per hour at 100 happiness
- **Scaled by Happiness**: Linear scaling from -2% (unhappy) to +4% (very happy)
- **Capacity Limiting**: Growth slows as current → capacity
- **Immigration**: Chance increases above 75 happiness
  - Adds 2-5 settlers per event
  - Checked every 10 minutes (game time)
- **Emigration**: Chance increases below 35 happiness
  - Removes 1-3 settlers per event
  - Checked every 10 minutes (game time)

#### 3.2 Population Needs

**Basic Needs** (per person per hour):

```
Food:   18 units
Water:  36 units
```

**Housing Requirements**:

```
Minimum Space: 1 housing unit per 5 people
Comfort Bonus:  1 housing unit per 3 people (+10 happiness)
Luxury Bonus:   1 housing unit per 2 people (+20 happiness)
```

#### 3.3 Population Assignment & Labor _(Planned)_

**Structure Staffing System**:

```typescript
interface PopulationAssignment {
	// Population as "Currency" for Structures
	availablePopulation: number; // Unassigned population
	assignedPopulation: number; // Working in structures

	// Structure Requirements
	structureStaffing: {
		FARM: { required: 2; bonus: '+10% production per worker' };
		MINE: { required: 3; bonus: '+8% production per worker' };
		RESEARCH_LAB: { required: 5; bonus: 'Required for research' };
		HOSPITAL: { required: 3; bonus: 'Required for treatment' };
		WATCHTOWER: { required: 2; bonus: 'Required for warnings' };
		WORKSHOP: { required: 2; bonus: '+5% upgrade speed' };
	};

	// Assignment Mechanics
	onStructureBuild: 'AUTO_ASSIGN_IF_AVAILABLE'; // Population moves to structure
	onStructureDemolish: 'RETURN_TO_AVAILABLE'; // Workers freed
	insufficientPopulation: 'STRUCTURE_INACTIVE'; // Need more people
}
```

**Example**:

```
Settlement has 50 population:
- 10 assigned to 5 Farms (2 per farm)
- 9 assigned to 3 Mines (3 per mine)
- 5 assigned to Research Lab
- 3 assigned to Hospital
- 2 assigned to Watchtower
- 21 available (unemployed, can build more structures)

If player builds another Farm:
- Requires 2 population
- If available population >= 2: Auto-assign and activate
- If available population < 2: Structure built but INACTIVE until staffed
```

**Design Benefits**:

- Creates natural population growth incentive
- Limits how fast players can expand (need population)
- Gives meaning to population beyond consumption
- Simple abstraction (no complex job management UI)

**Future Expansion** _(Not Implemented Initially)_:

- Skilled population system (experience gains over time)
- Manual worker reassignment
- Population specialization (farmers, miners, scholars)
- Training time when assigning to new roles

#### 3.4 Disaster Impact on Population _(Planned)_

**Immediate Disaster Effects**:

```typescript
interface DisasterImpact {
	// Casualties
	casualties: {
		baseRate: number; // % of population affected (varies by disaster)
		shelterReduction: number; // % saved by Emergency Shelters
		hospitalReduction: number; // % saved by Hospitals (post-disaster)
		finalCasualties: number; // Actual population lost
	};

	// Psychological Impact
	trauma: {
		happinessPenalty: number; // Immediate happiness drop (-10 to -50)
		recoveryTime: number; // Hours to recover (with Relief Center)
		withoutRelief: number; // Hours to recover naturally (slower)
	};

	// Emigration Spike
	postDisasterEmigration: {
		chance: number; // Chance per check (0.1 to 0.6)
		affected: 'UNHAPPY_POPULATION'; // Only unhappy people leave
		duration: 48; // hours of elevated emigration
	};
}
```

**Disaster Severity Scale** _(Subject to Balance)_:

```
Minor Disaster:
  - Casualties: 0-5% of population
  - Happiness: -10
  - Emigration Spike: +10% chance

Moderate Disaster:
  - Casualties: 5-15% of population
  - Happiness: -20
  - Emigration Spike: +25% chance

Major Disaster:
  - Casualties: 15-30% of population
  - Happiness: -30
  - Emigration Spike: +40% chance

Catastrophic Disaster:
  - Casualties: 30-60% of population
  - Happiness: -50
  - Emigration Spike: +60% chance
```

**Note**: _All values subject to playtesting and balance adjustments_

**Sheltering & Protection Mechanics**:

```typescript
interface EvacuationSystem {
	// Shelter Capacity Calculation
	shelterCapacity: {
		fromEmergencyShelters: 50; // per shelter structure
		fromHousing: 'AUTOMATIC'; // All houses provide shelter
		fromSpecialStructures: 'VARIES'; // Fortress, bunkers, etc.
	};

	// Protection Logic
	protection: {
		sheltered: 'IMMUNE_TO_CASUALTIES'; // 100% protected
		unsheltered: 'FULL_CASUALTY_RISK'; // Subject to disaster severity
		hospital: 'TREATS_INJURED_AFTER'; // Saves % of casualties post-disaster
	};

	// Example Scenario
	scenario: {
		totalPopulation: 500;
		shelterCapacity: 300; // 3x Emergency Shelters + housing
		earthquake: {
			baseCasualties: 0.2; // 20% casualty rate
			shelteredPopulation: 300; // 0 casualties
			unshelteredPopulation: 200; // 40 potential casualties (20% of 200)
			hospitalTreats: 20; // Hospital saves 50% of 40
			finalCasualties: 20; // 4% of total population
			populationAfter: 480;
		};
	};
}
```

**Structure Staffing During Disasters**:

- **Emergency Shelters**: Consume resources while sheltering (food, water)
- **Hospitals**: Staff treats casualties, consumes herbs/water/food
- **Watchtower**: Staff provides advance warning (if active)
- **Disaster Command Center**: Coordinates response (requires staff)

#### 3.5 Population Recovery & Resilience _(Planned)_

**Post-Disaster Recovery Timeline**:

```typescript
interface RecoveryPhases {
	// Phase 1: Immediate (0-24 hours)
	immediate: {
		casualties: 'COUNT_AND_REMOVE';
		hospitalTreatment: 'SAVE_PERCENTAGE_IF_RESOURCES';
		happinessDrop: 'APPLY_TRAUMA_PENALTY';
		emigrationSpike: 'BEGIN_ELEVATED_CHANCE';
		reliefDistribution: 'IF_RELIEF_CENTER_AVAILABLE';
		structureStaffing: 'CASUALTIES_FREE_UP_POSITIONS';
	};

	// Phase 2: Early Recovery (1-7 days)
	earlyRecovery: {
		happinessRecovery: '+5 per day (with Relief Center, slower without)';
		emigrationSpike: 'CONTINUES_IF_HAPPINESS_<35';
		rebuilding: 'PLAYER_REPAIRS_STRUCTURES';
		allyAid: 'RECEIVE_RESOURCES_FROM_ALLIES';
		restaffing: 'REASSIGN_POPULATION_TO_STRUCTURES';
	};

	// Phase 3: Long-term Recovery (7-30 days)
	longTermRecovery: {
		happinessRecovery: '+2 per day';
		immigrationReturns: 'IF_HAPPINESS_>60';
		npcAid: 'NPC_SETTLEMENTS_OFFER_HELP';
		normalOperations: 'RESUME_NORMAL_GROWTH_RATES';
	};

	// Phase 4: Full Recovery (30+ days)
	fullRecovery: {
		traumaRemoved: true;
		growthRateNormal: true;
		reputationBonus: 'RESILIENCE_REPUTATION_GAINED';
	};
}
```

**Note**: _Recovery timelines subject to balance adjustments_

**Settlement Resilience System** _(Planned)_:

```typescript
interface SettlementResilience {
	// Resilience Score (0-100)
	score: number;

	// Factors Increasing Resilience
	positiveFactors: {
		disastersSurvived: '+5 per disaster survived';
		fullShelterCapacity: '+10 (100% population can be sheltered)';
		hospitalAvailable: '+10';
		reliefCenterAvailable: '+5';
		disasterCommandCenter: '+15';
		npcAllies: '+5 per Trusted NPC';
		guildSupport: '+10 if in guild';
		personalAlliances: '+5 per active ally';
	};

	// Resilience Benefits
	benefits: {
		fasterRecovery: 'Happiness recovers faster';
		lowerEmigration: 'Reduced emigration chance';
		casualtyReduction: 'Slight casualty reduction';
		fasterRebuild: 'Structure repairs complete faster';
		reputationBonus: 'Higher resilience = better reputation';
	};

	// Player Feedback
	resilienceRatings: [
		'0-20: Vulnerable - Disasters will devastate your settlement',
		'21-40: Unprepared - Significant impact expected',
		'41-60: Prepared - Can survive moderate disasters',
		'61-80: Resilient - Strong disaster response capabilities',
		'81-100: Fortress - Minimal impact from most disasters'
	];
}
```

**Design Note**: _Resilience system provides long-term progression goal and player feedback on disaster preparedness. Specific bonuses and thresholds subject to balance testing._

#### 3.6 Population Contributions _(Planned)_

**Temporary Population Assignments**:

```typescript
interface TemporaryAssignments {
	// NPC Assistance Quests
	npcHelpers: {
		available: number; // Population willing to help NPCs
		currentlyHelping: number; // On NPC quest
		duration: '24-48 hours';
		returnBonus: 'NPC relationship + resources';
		requiresStructure: 'NPC_GUEST_QUARTERS';
	};

	// Guild Projects
	guildContributors: {
		contributing: number; // Working on guild cooperative projects
		effect: '+10% project completion speed per contributor';
		duration: 'Until project complete';
		requiresStructure: 'GUILD_OUTPOST or GUILD_HEADQUARTERS';
	};

	// Disaster Response Teams (Future)
	disasterTeams: {
		rescueTeams: 'Search for survivors post-disaster';
		rebuilders: 'Repair damaged structures faster';
		medics: 'Assist hospitals with casualties';
	};
}
```

**Mechanics**:

- **Temporary assignments reduce available population** (can't build new structures)
- **Assignments are voluntary** (happiness affects willingness)
- **Returns with rewards** (resources, reputation, experience)
- **Can be recalled early** (with penalties)

#### 3.7 Happiness Factor Details _(For Implementation)_

**Resource Sufficiency (30%)**:

```
Food/Water Reserves:
  7+ days:     +10 happiness
  3-7 days:    +5 happiness
  1-3 days:    0 happiness
  <1 day:      -15 happiness
  Empty:       -30 happiness
```

**Housing Quality (20%)**:

```
Housing Ratio (units per person):
  1:2 (Luxury):    +20 happiness
  1:3 (Comfort):   +10 happiness
  1:5 (Adequate):  +5 happiness
  1:7+ (Crowded):  -5 happiness
  Homeless:        -20 happiness
```

**Disaster Preparedness (15%)**:

```
Shelter Capacity:
  100% coverage:    +15 happiness
  50-99% coverage:  +10 happiness
  10-49% coverage:  +5 happiness
  <10% coverage:    0 happiness

Warning Systems:     +5 (if active Watchtower/Meteorology)
Hospital Available:  +5
```

**Recent Trauma (15%)**:

```
Time Since Last Disaster:
  30+ days:    0 (no penalty)
  7-30 days:   -5 happiness
  2-7 days:    -15 happiness
  <2 days:     -30 happiness
  Multiple (2+ in 7 days): -50 happiness
```

**Morale Bonuses (15%)**:

```
Entertainment Structures (Future):
  Tavern:      +5 happiness
  Temple:      +5 happiness
  Park:        +3 happiness
  Festival:    +10 happiness (temporary event)
```

**NPC Relations (5%)**:

```
NPC Relationships:
  3+ Trusted NPCs:  +5 happiness
  1-2 Allied NPCs:  +3 happiness
  Any Friendly:     +1 happiness
  Any Hostile:      -5 happiness
```

**Note**: _All happiness values subject to balance adjustments during playtesting_

---

### 4. Building & Construction System

#### 4.1 Structure Categories

**EXTRACTOR** - Resource production

- Placed on **specific tiles** in **specific slots** (0 to 4)
- Each tile has **5 slots** (`plotSlots: 5`) for extractors
- Production scales with tile quality (0-100)
- Upgradeable (Level 1-5)
- Cannot be moved once built
- Examples: Farm, Lumber Mill, Quarry, Mine, Fishing Dock

**Structure Placement Data**:

```typescript
interface ExtractorPlacement {
  structureId: string; // References Structure.id (e.g., 'FARM')
  settlementId: string; // Which settlement owns it
  tileId: string; // Which tile it's built on
  slotPosition: number; // Which slot (0-4)
  level: number; // Current level (1-5)
}

// Example: Farm on tile ABC123, slot 2
{
  structureId: 'FARM',
  settlementId: 'settlement_xyz',
  tileId: 'tile_ABC123',
  slotPosition: 2,
  level: 1
}
```

**Slot Validation**:

```typescript
// Check if slot is available
function canBuildOnSlot(tileId: string, slotPosition: number): boolean {
	// Check position is valid (0-4)
	if (slotPosition < 0 || slotPosition >= 5) return false;

	// Check slot is not occupied
	const existingStructure = settlementStructures.find(
		(s) => s.tileId === tileId && s.slotPosition === slotPosition
	);

	return existingStructure === null;
}

// Get available slots on a tile
function getAvailableSlots(tileId: string): number[] {
	const usedSlots = settlementStructures
		.filter((s) => s.tileId === tileId)
		.map((s) => s.slotPosition);

	const allSlots = [0, 1, 2, 3, 4];
	return allSlots.filter((slot) => !usedSlots.includes(slot));
}
```

**BUILDING** - Settlement infrastructure

- Placed in settlement area (not tied to specific tiles)
- `tileId` is `null` for buildings
- `slotPosition` is `null` for buildings
- Provides modifiers/bonuses to settlement
- Upgradeable (Level 1-10)
- Can be demolished for 50% refund
- Examples: House, Town Hall, Workshop, Marketplace

#### 4.2 Construction Time System _(Planned)_

**Time-Based Construction**:

```typescript
interface ConstructionTiming {
	// Tier 1: Basic Structures (Instant - 5 minutes)
	tier1: {
		TENT: 0; // Instant
		FARM: 180; // 3 minutes
		LUMBER_MILL: 180;
		QUARRY: 180;
		MINE: 240; // 4 minutes
		STORAGE: 300; // 5 minutes
	};

	// Tier 2: Intermediate Structures (5-30 minutes)
	tier2: {
		HOUSE: 600; // 10 minutes
		WORKSHOP: 900; // 15 minutes
		MARKETPLACE: 1800; // 30 minutes
		NPC_EMBASSY: 1200; // 20 minutes
	};

	// Tier 3: Advanced Structures (30min - 4 hours)
	tier3: {
		TOWN_HALL: 3600; // 1 hour
		RESEARCH_LAB: 5400; // 1.5 hours
		HOSPITAL: 7200; // 2 hours
		LIBRARY: 3600; // 1 hour
		RELIEF_CENTER: 4800; // 1.3 hours
		DISASTER_COMMAND_CENTER: 14400; // 4 hours
	};

	// Tier 4: Disaster Defense (2-8 hours)
	tier4: {
		EMERGENCY_SHELTER: 7200; // 2 hours
		WATCHTOWER: 10800; // 3 hours
		SEISMOLOGY_STATION: 21600; // 6 hours
		METEOROLOGY_CENTER: 21600; // 6 hours
		TRADE_CARAVAN_STATION: 7200; // 2 hours
	};

	// Tier 5: Guild & Specialization (12 hours - 30 days)
	tier5: {
		GUILD_HEADQUARTERS: 86400; // 24 hours
		GUILD_OUTPOST: 7200; // 2 hours
		GUILD_WORKSHOP: 43200; // 12 hours
		GUILD_MONUMENT: 2592000; // 30 days (cooperative project)
		ALLIANCE_PAVILION: 28800; // 8 hours

		// Specialization Structures (12-24 hours)
		ADVANCED_GREENHOUSE: 43200; // 12 hours
		DEEP_MINING_COMPLEX: 57600; // 16 hours
		FORTRESS: 86400; // 24 hours
		GRAND_MARKET: 43200; // 12 hours
		ADVANCED_ACADEMY: 57600; // 16 hours
	};

	// Speed Modifiers
	modifiers: {
		WORKSHOP_BONUS: 0.1; // +10% faster construction
		GUILD_WORKSHOP: 0.2; // +20% faster for guild projects
		EMERGENCY_MODE: 2.0; // 2x faster for disaster structures during crisis
	};
}
```

**Construction Queue System**:

```typescript
interface ConstructionQueue {
	maxSimultaneous: 3; // Can build 3 structures at once
	queueSize: 10; // Can queue up to 10 structures

	queueManagement: {
		reorder: true; // Can reorder queue
		cancel: true; // Can cancel with 50% refund if not started
		pause: false; // Cannot pause once started
		rush: false; // Cannot pay to speed up (no pay-to-win)
	};

	multipleSettlements: {
		independentQueues: true; // Each settlement has own queue
		sharedWorkers: false; // Workers don't move between settlements
	};
}
```

**Note**: _Construction times subject to balance adjustments during playtesting_

#### 4.3 Construction Process

```
1. SELECT STRUCTURE
   ↓
2. VALIDATE REQUIREMENTS
   - Area available?
   - Resources available?
   - Population available? (for staffing)
   - Prerequisites met? (buildings, tech)
   ↓
3. DEDUCT RESOURCES
   ↓
4. ASSIGN POPULATION (if required)
   ↓
5. ADD TO CONSTRUCTION QUEUE
   ↓
6. WAIT FOR COMPLETION (time-based)
   ↓
7. APPLY MODIFIERS
   ↓
8. BROADCAST UPDATE (Socket.IO)
```

#### 4.4 Prerequisites System _(Planned)_

```typescript
interface StructurePrerequisites {
	// Basic Structures (No Prerequisites)
	noRequirements: ['TENT', 'FARM', 'LUMBER_MILL', 'QUARRY', 'MINE', 'STORAGE', 'HOUSE'];

	// Intermediate Structures (Building Prerequisites)
	buildingRequired: {
		WORKSHOP: { requires: ['TOWN_HALL'] };
		MARKETPLACE: { requires: ['TOWN_HALL'] };
		LIBRARY: { requires: ['RESEARCH_LAB'] };
		GUILD_WORKSHOP: { requires: ['GUILD_HEADQUARTERS'] };
		GUILD_MONUMENT: { requires: ['GUILD_HEADQUARTERS_TIER_3'] };
		IRRIGATION_NETWORK: { requires: ['ADVANCED_GREENHOUSE'] };
	};

	// Advanced Structures (Tech Prerequisites)
	techRequired: {
		EMERGENCY_SHELTER: { tech: 'BASIC_SHELTER_TECH' };
		HOSPITAL: { tech: 'EMERGENCY_MEDICINE_TECH' };
		RELIEF_CENTER: { tech: 'BASIC_SHELTER_TECH' };
		WATCHTOWER: { tech: 'WEATHER_PREDICTION_TECH' };
		SEISMOLOGY_STATION: { tech: ['SEISMIC_ANALYSIS_TECH', 'RESEARCH_LAB'] };
		METEOROLOGY_CENTER: { tech: ['WEATHER_PREDICTION_TECH', 'RESEARCH_LAB'] };
		DISASTER_COMMAND_CENTER: { tech: 'DISASTER_COORDINATION_TECH' };
		NPC_GUEST_QUARTERS: { tech: 'NPC_EMBASSY' };
	};

	// Specialization Structures (Multi-Requirement)
	complexRequirements: {
		ADVANCED_GREENHOUSE: {
			building: 'RESEARCH_LAB';
			tech: 'AGRICULTURAL_TECH';
			population: 50; // Minimum population
		};
		DEEP_MINING_COMPLEX: {
			building: 'RESEARCH_LAB';
			tech: 'ADVANCED_MINING_TECH';
			population: 50;
		};
		FORTRESS: {
			building: 'RESEARCH_LAB';
			tech: 'FORTIFICATION_TECH';
			population: 100;
		};
		GRAND_MARKET: {
			building: 'MARKETPLACE';
			tech: 'COMMERCE_TECH';
			population: 75;
		};
		ADVANCED_ACADEMY: {
			building: ['RESEARCH_LAB', 'LIBRARY'];
			tech: 'ADVANCED_LEARNING_TECH';
			population: 100;
		};
	};
}
```

**Validation Logic**:

```typescript
function validateConstruction(structure: StructureType, settlement: Settlement): ValidationResult {
	// 1. Check resources available
	if (!hasResources(settlement, structure.cost)) {
		return { valid: false, reason: 'Insufficient resources' };
	}

	// 2. Check population available (if required)
	if (structure.populationRequired > settlement.availablePopulation) {
		return {
			valid: false,
			reason: `Requires ${structure.populationRequired} available population`
		};
	}

	// 3. Check prerequisite buildings
	if (structure.prerequisiteBuildings) {
		if (!hasBuildings(settlement, structure.prerequisiteBuildings)) {
			return {
				valid: false,
				reason: `Requires ${structure.prerequisiteBuildings.join(', ')}`
			};
		}
	}

	// 4. Check prerequisite tech
	if (structure.prerequisiteTech) {
		if (!hasTech(settlement.player, structure.prerequisiteTech)) {
			return {
				valid: false,
				reason: `Requires ${structure.prerequisiteTech} technology`
			};
		}
	}

	// 5. Check specialization limits
	if (structure.category === 'SPECIALIZATION') {
		if (settlement.hasSpecialization) {
			return {
				valid: false,
				reason: 'Settlement already specialized (de-specialize first)'
			};
		}
	}

	// 6. Check unique limits
	if (structure.unique && hasStructure(settlement, structure.type)) {
		return {
			valid: false,
			reason: 'Only one per settlement allowed'
		};
	}

	// 7. Check construction queue space
	if (settlement.constructionQueue.length >= 10) {
		return {
			valid: false,
			reason: 'Construction queue full (max 10)'
		};
	}

	return { valid: true };
}
```

#### 4.5 Structure Damage & Repair System _(Planned)_

**Hybrid Damage Model** (Threshold-Based with Variance):

```typescript
interface StructureDamageSystem {
	// Base damage calculation
	damageFormula: 'SEVERITY - PREPAREDNESS ± 20% variance';

	// Structure Health
	maxHealth: 100;
	currentHealth: number; // 0-100

	// Damage Calculation
	onDisaster: {
		step1: 'Calculate base damage (disaster severity)';
		step2: 'Subtract settlement preparedness';
		step3: 'Apply ±20% random variance';
		step4: 'Apply structure-specific resistances';
		step5: 'Clamp to 0-100 range';
	};

	// Example: Major Earthquake (Severity 60)
	examples: {
		unpreparedSettlement: {
			baseDamage: 60;
			preparedness: 0;
			netDamage: 60;
			variance: '48-72%'; // 60 ± 20%
			guarantee: 'ALWAYS_DAMAGED';
		};

		preparedSettlement: {
			baseDamage: 60;
			preparedness: 30; // Shelters, warnings
			netDamage: 30;
			variance: '24-36%'; // 30 ± 20%
			guarantee: 'ALWAYS_DAMAGED';
		};

		fortifiedSettlement: {
			baseDamage: 60;
			preparedness: 50; // Fortress specialization
			netDamage: 10;
			variance: '0-18%'; // 10 ± 20%, can avoid damage!
			guarantee: 'MINOR_DISASTERS_AVOIDABLE';
		};
	};

	// Structure-Specific Resistances
	resistances: {
		SEISMIC_FOUNDATION: { earthquake: -0.6 }; // 60% less earthquake damage
		FIRE_RESISTANT_WOOD: { fire: -0.7 }; // From special resource
		FORTRESS: { all: -0.3 }; // 30% less all damage
		ADVANCED_GREENHOUSE: { drought: -0.4 }; // 40% less drought damage
		DEEP_MINING_COMPLEX: { earthquake: -0.2 }; // But +40% vulnerability!
	};
}
```

**Performance Impact by Health**:

```typescript
interface HealthEffects {
	pristine: {
		range: '95-100%';
		effectiveness: 1.0; // 100% performance
		label: 'Pristine';
	};
	excellent: {
		range: '80-94%';
		effectiveness: 0.95; // 95% performance
		label: 'Excellent Condition';
	};
	good: {
		range: '60-79%';
		effectiveness: 0.85; // 85% performance
		label: 'Good Condition';
	};
	damaged: {
		range: '40-59%';
		effectiveness: 0.6; // 60% performance
		label: 'Damaged';
	};
	poor: {
		range: '20-39%';
		effectiveness: 0.25; // 25% performance
		label: 'Poor Condition';
	};
	critical: {
		range: '1-19%';
		effectiveness: 0.1; // 10% performance
		label: 'Critical';
	};
	destroyed: {
		range: '0%';
		effectiveness: 0.0; // Non-functional
		label: 'Destroyed';
	};
}
```

**Repair System** (Disaster-Dependent Costs):

```typescript
interface RepairSystem {
	// Cost depends on damage source
	disasterCostMultipliers: {
		// Easy to repair (localized damage)
		fire: 0.15; // 15% of original cost per 10% health
		storm: 0.2; // 20% (water damage, roof repairs)

		// Moderate to repair (structural damage)
		earthquake: 0.25; // 25% (foundation cracks)
		flood: 0.3; // 30% (water + mud + structural)
		drought: 0.2; // 20% (infrastructure stress)

		// Hard to repair (extensive damage)
		tornado: 0.35; // 35% (scattered debris)
		tsunami: 0.4; // 40% (water + debris + structural)
		catastrophic: 0.5; // 50% (may be cheaper to rebuild)
	};

	// Automatic Repair (Slow)
	passiveRepair: {
		rate: 1; // 1% health per hour
		requires: 'WORKSHOP';
		cost: 'FREE';
	};

	// Manual Repair (Immediate)
	activeRepair: {
		time: 'INSTANT';
		costFormula: 'original_cost × disaster_multiplier × (health_restored / 10)';
		requires: 'WORKSHOP';
	};

	// Emergency Repair Discount (Post-Disaster)
	emergencyRepair: {
		available: '48 hours after disaster';
		discount: 0.5; // 50% cheaper
		priority: 'CRITICAL_STRUCTURES_FIRST';
		allyAssistance: 'ALLIES_CAN_SEND_RESOURCES';
	};

	// Example: Hospital Damaged by Different Disasters
	examples: {
		hospital: { wood: 500; stone: 300; ore: 100 };

		// Fire damage (30% health lost)
		fireDamage: {
			healthLost: 30;
			costMultiplier: 0.15;
			repairCost: {
				wood: 225; // 500 × 0.15 × 3
				stone: 135;
				ore: 45;
			};
			percentOfOriginal: '45%';
		};

		// Earthquake damage (30% health lost)
		earthquakeDamage: {
			healthLost: 30;
			costMultiplier: 0.25;
			repairCost: {
				wood: 375; // 500 × 0.25 × 3
				stone: 225;
				ore: 75;
			};
			percentOfOriginal: '75%';
		};

		// Catastrophic damage (50% health lost)
		catastrophicDamage: {
			healthLost: 50;
			costMultiplier: 0.5;
			repairCost: {
				wood: 1250; // 500 × 0.50 × 5
				stone: 750;
				ore: 250;
			};
			percentOfOriginal: '250%';
			recommendation: 'Consider demolishing and rebuilding instead';
		};
	};
}
```

**Structure Health Display** (Hybrid Visual + Details):

```typescript
interface HealthDisplay {
	// Default Glance View (Visual Only)
	glanceView: {
		colorIndicator: {
			green: '80-100% health';
			yellow: '40-79% health';
			red: '1-39% health';
			gray: '0% health (destroyed)';
		};
		icon: 'Structural integrity icon with color';
		animation: {
			pristine: 'No effects';
			damaged: 'Cracks visible, slight smoke';
			critical: 'Heavy cracks, smoke, debris';
			destroyed: 'Rubble only';
		};
	};

	// Detailed Hover/Click View
	detailView: {
		exactHealth: '73%';
		healthLabel: 'Good Condition';
		functionalityPenalty: '-15% effectiveness';
		repairCost: { wood: 150; stone: 90; ore: 30 };
		damageSource: 'Earthquake (2 days ago)';
		repairTime: 'Instant (with Workshop)';
		recommendation: 'Repair soon to restore full functionality';
	};

	// Priority Alerts
	alerts: {
		critical: '⚠️ Structure critically damaged! Repair immediately.';
		warning: '⚡ Structure damaged. Functionality reduced.';
		destroyed: '💀 Structure destroyed. Rebuild or clear debris.';
	};
}
```

**Note**: _All damage values, costs, and thresholds subject to balance testing_

#### 4.6 Emergency Construction _(Planned)_

**Fast-Track Building During Disasters**:

```typescript
interface EmergencyConstruction {
	// When Available
	trigger: 'DISASTER_WARNING_ISSUED';
	duration: '24 hours before + 72 hours after disaster';

	// Eligible Structures (Disaster Response Only)
	allowedStructures: {
		EMERGENCY_SHELTER: {
			speedMultiplier: 2.0; // 2x faster (1 hour instead of 2)
			costMultiplier: 2.5; // 2.5x resource cost
		};
		HOSPITAL: {
			speedMultiplier: 2.0;
			costMultiplier: 2.5;
		};
		RELIEF_CENTER: {
			speedMultiplier: 2.0;
			costMultiplier: 2.0; // Slightly cheaper
		};
		HOUSING: {
			speedMultiplier: 1.5; // 1.5x faster (post-disaster homelessness)
			costMultiplier: 1.5;
		};
	};

	// Restrictions
	restrictions: {
		cannotRush: [
			'SPECIALIZATION',
			'GUILD_STRUCTURES',
			'RESEARCH',
			'WATCHTOWER' // Can't rush warnings
		];
		queuePriority: 'EMERGENCY_STRUCTURES_JUMP_QUEUE';
		populationRequired: 'NORMAL'; // Still need workers
		workshopBonus: 'STACKS'; // Workshop bonus still applies
	};

	// Use Case Example
	scenario: {
		situation: 'Earthquake warning issued, player has no shelters';
		action: 'Player builds Emergency Shelter (emergency mode)';
		normalCost: { wood: 300; stone: 200 };
		emergencyCost: { wood: 750; stone: 500 }; // 2.5x cost
		normalTime: 7200; // 2 hours
		emergencyTime: 3600; // 1 hour
		benefit: 'Shelter ready before earthquake hits, saves 50 population';
		tradeoff: 'Expensive but critical for survival';
	};
}
```

#### 4.7 Structure Costs & Requirements

**Tier 1 (Early Game - 0-10 minutes)**:

```typescript
TENT:     { wood: 10, stone: 0, ore: 0, time: 0, population: 0 }
FARM:     { wood: 20, stone: 10, ore: 0, time: 180, population: 2 }
WAREHOUSE: { wood: 40, stone: 20, ore: 0, time: 300, population: 0 }
```

**Tier 2 (Mid Game - 10-30 minutes)**:

```typescript
HOUSE:       { wood: 50, stone: 20, ore: 0, time: 600, population: 0 }
WORKSHOP:    { wood: 60, stone: 60, ore: 30, time: 900, population: 2 }
MARKETPLACE: { wood: 120, stone: 80, ore: 0, time: 1800, population: 0 }
```

**Tier 3 (Late Game - 1-4 hours)**:

```typescript
TOWN_HALL:  { wood: 200, stone: 150, ore: 50, time: 3600, population: 0 }
RESEARCH_LAB: { wood: 500, stone: 400, ore: 200, time: 5400, population: 5 }
HOSPITAL: { wood: 500, stone: 300, ore: 100, time: 7200, population: 3 }
```

**Tier 4 (Disaster Defense - 2-8 hours)**:

```typescript
EMERGENCY_SHELTER: { wood: 300, stone: 200, ore: 0, time: 7200, population: 0 }
WATCHTOWER: { wood: 200, stone: 150, ore: 0, time: 10800, population: 2 }
SEISMOLOGY_STATION: { wood: 600, stone: 500, ore: 300, time: 21600, population: 3 }
```

**Note**: _All costs and times subject to balance adjustments_

#### 4.8 Upgrade System _(Partially Implemented)_

**Mechanics**:

- Each level increases effectiveness by 20-30%
- Cost scales exponentially (Level N cost = Base × 1.5^N)
- Max level depends on structure type (5 for extractors, 10 for buildings)
- Upgrade time = 50% of original construction time
- Upgrades can be queued like construction

**Example**: House Upgrade Progression

```typescript
House: {
  level1: { cost: { wood: 50, stone: 20 }, capacity: 5, time: 600 },
  level2: { cost: { wood: 75, stone: 30 }, capacity: 7, time: 300 },
  level3: { cost: { wood: 113, stone: 45 }, capacity: 9, time: 450 },
  level4: { cost: { wood: 169, stone: 68 }, capacity: 12, time: 675 }
}
```

---

### 5. World System

#### 5.1 World Template System _(Planned)_

**World Configuration Templates** allow players to choose different rule sets and difficulty levels:

```typescript
interface WorldTemplate {
	id: string;
	name: string;
	description: string;

	// Core Settings
	magicLevel: 'NONE' | 'LOW' | 'HIGH';
	difficulty: 'CASUAL' | 'NORMAL' | 'HARDCORE';

	// Resource Settings
	resourceAbundance: 'SCARCE' | 'NORMAL' | 'ABUNDANT';
	depletionEnabled: boolean;
	depletionRate: number; // Multiplier (0.5x to 2.0x)

	// Disaster Settings
	disasterFrequency: 'RARE' | 'NORMAL' | 'FREQUENT';
	disasterSeverity: 'MILD' | 'NORMAL' | 'CATASTROPHIC';

	// Special Features
	specialResourcesEnabled: boolean;
	npcSettlementsEnabled: boolean;

	// Gameplay Modifiers
	productionMultiplier: number; // 0.5x to 2.0x
	consumptionMultiplier: number;
	populationGrowthRate: number;
}
```

**Predefined Templates**:

**1. SURVIVAL MODE** (Hardcore Realism)

- No magic, scarce resources, frequent catastrophic disasters
- Depletion 1.5x faster, production 0.7x, consumption 1.3x
- For: Hardcore strategy fans, simulation enthusiasts

**2. STANDARD MODE** (Balanced Experience) - **Recommended**

- Low magic, normal resources, balanced disasters
- Standard rates (1.0x multipliers)
- For: Most players, first playthrough

**3. RELAXED MODE** (Casual Building)

- Low magic, abundant resources, rare mild disasters
- Infinite resources (no depletion), production 1.5x, consumption 0.7x
- For: Casual players, builders, social/cooperative focus

**4. FANTASY MODE** (High Magic)

- High magic, mystical resources, magical disasters
- Slower depletion (0.5x), faster regeneration (2.0x), production 1.2x
- Unique features: Enchantments, magical disasters, mystical NPCs
- For: Fantasy fans, creative gameplay

**5. APOCALYPSE MODE** (Extreme Challenge)

- Low magic, extreme scarcity, constant mega-disasters
- Depletion 2.0x, production 0.5x, consumption 1.5x
- World-scale disasters requiring all players to cooperate
- Solo play disabled (guilds/alliances required)
- For: Elite players, guilds seeking ultimate challenge

**Custom Template Builder**: Players can choose base template and customize individual settings

#### 5.2 World Generation _(Implemented)_

**Procedural Generation**:

- **Seed-based**: Reproducible worlds from seed value
- **Grid System**: Hexagonal or square tile grid
- **Biome Distribution**: Multiple climate zones
- **Resource Placement**: Quality and type vary by biome

**World Sizes**:

```
Small:   100x100 tiles   (10,000 tiles)
Medium:  250x250 tiles   (62,500 tiles)
Large:   500x500 tiles   (250,000 tiles)
Massive: 1000x1000 tiles (1,000,000 tiles)
```

#### 5.3 Biomes & Terrain

| Biome         | Climate   | Resources         | Building Bonus         | Disaster Risk | Notes                                       |
| ------------- | --------- | ----------------- | ---------------------- | ------------- | ------------------------------------------- |
| **Grassland** | Temperate | Food++, Water+    | None                   | Balanced      | Standard difficulty, good starter biome     |
| **Forest**    | Temperate | Wood+++, Food+    | Wood cost -20%         | Balanced      | Fire risk offset by abundant wood           |
| **Desert**    | Arid      | Stone++, Ore+     | Heat resistance needed | High Risk     | Extreme: Water scarcity, harsh disasters    |
| **Mountain**  | Cold      | Stone+++, Ore+++  | Defense +20%           | High Risk     | Extreme: Seismic activity, high ore rewards |
| **Tundra**    | Arctic    | Pelts++, Ore+     | Heating required       | Balanced      | Cold disasters, manageable with prep        |
| **Swamp**     | Humid     | Herbs+++, Water++ | Disease risk           | Balanced      | Disease risk offset by herb abundance       |
| **Coastal**   | Temperate | Fish+++, Trade    | Naval structures       | High Risk     | Extreme: Tsunami/hurricane, trade benefits  |
| **Ocean**     | N/A       | Fish+++, Trade    | Naval structures only  | Low Risk      | No land disasters, but limited building     |

**Biome Balance Philosophy**:

- **Balanced Biomes** (Grassland, Forest, Tundra, Swamp): Equal total disaster risk, different types
- **High Risk/High Reward** (Desert, Mountain, Coastal): More dangerous but better resources/bonuses
- **Safe Haven** (Ocean): Fewest disasters but limited settlement options

#### 5.4 Disaster System ✅ **_(Implemented - 85-90% Complete)_**

> **Implementation Status**: Backend 100% complete (1,900+ lines, 119/119 tests passing), Frontend 70-80% complete (600+ lines, 4 components + store). Production-ready with UI polish remaining (2-3 days). See [AUDIT-GDD-Implementation-Status.md Section 2.1 Item #3](./AUDIT-GDD-Implementation-Status.md) for detailed breakdown.

**Disaster Categories**:

```typescript
interface DisasterSystem {
	// Disaster Types
	categories: {
		NATURAL: ['EARTHQUAKE', 'FLOOD', 'DROUGHT', 'WILDFIRE', 'TSUNAMI'];
		WEATHER: ['HURRICANE', 'TORNADO', 'BLIZZARD', 'HEATWAVE'];
		BIOLOGICAL: ['PLAGUE', 'LOCUST_SWARM', 'BLIGHT'];
		GEOLOGICAL: ['VOLCANIC_ERUPTION', 'LANDSLIDE', 'SINKHOLE'];
		CATASTROPHIC: ['MEGAQUAKE', 'SUPERSTORM', 'APOCALYPSE_EVENT']; // Late game
	};

	// Disaster Frequency (World Template Dependent)
	frequency: {
		RARE: '1 disaster per 7-14 days per region';
		NORMAL: '1 disaster per 3-7 days per region';
		FREQUENT: '1 disaster per 1-3 days per region';
	};

	// Severity Scale (0-100)
	severity: {
		MILD: '0-25: Minor inconvenience, minimal casualties';
		MODERATE: '26-50: Significant damage, moderate casualties';
		MAJOR: '51-75: Heavy damage, major casualties';
		CATASTROPHIC: '76-100: Devastating damage, massive casualties';
	};

	// Trigger System
	triggers: {
		RANDOM: 'Probabilistic based on world template';
		BIOME_BASED: 'Certain biomes trigger specific disasters';
		CASCADING: 'One disaster can trigger another (future expansion)';
		SEASONAL: 'Some disasters more likely in certain seasons (future)';
		PLAYER_TRIGGERED: 'Extreme resource depletion triggers droughts (future)';
	};
}
```

**Note**: _Disaster frequencies subject to balance adjustments during playtesting_

**Biome-Specific Disaster Vulnerabilities**:

```typescript
interface BiomeDisasterMap {
	// BALANCED BIOMES (Equal total risk, different types)
	GRASSLAND: {
		highRisk: ['DROUGHT', 'TORNADO', 'LOCUST_SWARM'];
		moderateRisk: ['FLOOD', 'WILDFIRE', 'HEATWAVE'];
		lowRisk: ['EARTHQUAKE', 'TSUNAMI'];
		totalRiskScore: 60;
		notes: 'Well-rounded biome, moderate vulnerability to most disasters';
	};

	FOREST: {
		highRisk: ['WILDFIRE', 'INSECT_PLAGUE', 'BLIGHT'];
		moderateRisk: ['FLOOD', 'TORNADO', 'DROUGHT'];
		lowRisk: ['EARTHQUAKE', 'TSUNAMI', 'HEATWAVE'];
		totalRiskScore: 60;
		notes: 'Fire catastrophic but wood abundance helps recovery';
	};

	TUNDRA: {
		highRisk: ['BLIZZARD', 'EXTREME_COLD', 'AVALANCHE'];
		moderateRisk: ['EARTHQUAKE', 'PLAGUE'];
		lowRisk: ['WILDFIRE', 'DROUGHT', 'HEATWAVE'];
		totalRiskScore: 60;
		notes: 'Cold-related disasters, population survival critical';
	};

	SWAMP: {
		highRisk: ['FLOOD', 'PLAGUE', 'INSECT_SWARM'];
		moderateRisk: ['WILDFIRE', 'BLIGHT', 'SINKHOLE'];
		lowRisk: ['DROUGHT', 'EARTHQUAKE', 'TORNADO'];
		totalRiskScore: 60;
		notes: 'Disease outbreaks dangerous, herb resources help treatment';
	};

	// HIGH RISK / HIGH REWARD BIOMES
	DESERT: {
		highRisk: ['DROUGHT', 'SANDSTORM', 'EXTREME_HEAT', 'LOCUST_SWARM'];
		moderateRisk: ['SINKHOLE', 'WILDFIRE'];
		lowRisk: ['FLOOD', 'TSUNAMI', 'BLIZZARD'];
		totalRiskScore: 85;
		notes: 'EXTREME: Harsh disasters, water scarcity lethal. Reward: Stone/Ore abundant';
	};

	MOUNTAIN: {
		highRisk: ['EARTHQUAKE', 'AVALANCHE', 'LANDSLIDE', 'VOLCANIC_ERUPTION'];
		moderateRisk: ['BLIZZARD', 'WILDFIRE'];
		lowRisk: ['FLOOD', 'TORNADO', 'DROUGHT'];
		totalRiskScore: 85;
		notes: 'EXTREME: Frequent seismic activity, structural damage. Reward: Ore+++, Defense bonus';
	};

	COASTAL: {
		highRisk: ['TSUNAMI', 'HURRICANE', 'FLOOD', 'STORM_SURGE'];
		moderateRisk: ['EARTHQUAKE', 'TORNADO', 'WILDFIRE'];
		lowRisk: ['DROUGHT', 'BLIZZARD'];
		totalRiskScore: 85;
		notes: 'EXTREME: Water-based catastrophes. Reward: Fish+++, trade routes, naval access';
	};

	// LOW RISK BIOME
	OCEAN: {
		highRisk: []; // No land disasters
		moderateRisk: ['HURRICANE', 'STORM']; // Affects naval structures only
		lowRisk: ['TSUNAMI']; // Minimal impact on floating structures
		totalRiskScore: 20;
		notes: 'SAFE: Fewest disasters. Limitation: Can only build naval structures';
	};
}
```

**Disaster Mechanics**:

```typescript
interface DisasterMechanics {
	// Phase 1: Warning (if detection available)
	warning: {
		baseDuration: '2-4 hours'; // Natural warning time (animals fleeing, etc.)
		advanceNotice: {
			noWatchtower: 0; // No warning
			watchtowerT1: 3600; // 1 hour
			watchtowerT3: 7200; // 2 hours
			meteorologyCenterT1: 7200; // 2 hours for weather
			meteorologyCenterT3: 14400; // 4 hours for weather
			seismologyStationT1: 3600; // 1 hour for seismic
			seismologyStationT3: 7200; // 2 hours for seismic
		};

		playerActions: [
			'Activate Emergency Shelters (evacuate population)',
			'Rush emergency construction (2x speed, 2.5x cost)',
			'Request ally assistance (send distress signal)',
			'Redistribute resources to critical settlements',
			'Toggle defensive structures (prepare for impact)'
		];
	};

	// Phase 2: Impact (disaster strikes)
	impact: {
		duration: '5 minutes to 2 hours'; // Varies by disaster type
		effects: {
			structureDamage: 'SEVERITY - PREPAREDNESS ± 20%';
			populationCasualties: 'Based on shelter capacity';
			resourceLoss: 'Damaged storage destroys resources';
			productionHalt: 'Damaged structures stop producing';
		};

		cascadingEffects: '(Future Expansion)';
		examples: {
			earthquake_tsunami: 'Coastal earthquake triggers tsunami';
			wildfire_spread: 'Fire spreads to adjacent forest tiles';
			drought_famine: 'Extended drought affects multiple harvests';
			plague_spread: 'Disease spreads via trade routes';
		};
	};

	// Phase 3: Aftermath (recovery)
	aftermath: {
		duration: '24 hours to 30 days';
		immediateEffects: {
			casualtyCount: 'Permanent population loss';
			structureDamage: 'Need repairs';
			happinessDrop: 'Trauma penalty (-10 to -50 happiness)';
			emigrationSpike: 'Elevated emigration chance for 48 hours';
		};

		recoveryPhase: {
			emergencyRepairs: '48 hours discount window (50% cheaper)';
			allyAid: 'Allies can send resources via Alliance Pavilion';
			npcAssistance: 'NPCs offer help quests (relationship gain)';
			reliefDistribution: 'If Relief Center active (+20 happiness)';
			populationRecovery: 'Happiness recovers over 7-30 days';
		};

		longTermEffects: {
			resilienceGain: '+5 resilience per disaster survived';
			reputationBonus: 'Community reputation increases';
			settlementMemory: 'Stored in disaster history';
			achievementProgress: 'Counts toward disaster survival achievements';
		};
	};
}
```

**World-Scale Disasters** _(Late Game)_:

```typescript
interface WorldScaleDisasters {
	// Design Philosophy
	approach: {
		earlyMidGame: 'OPTIONAL_REGIONAL'; // Volunteers only, regional impact
		lateGame: 'MANDATORY_WORLD'; // All players must respond or world suffers
		participation: 'REWARDED_NOT_REQUIRED'; // Until late game
	};

	// Optional Regional Events (Early/Mid Game)
	regionalDisasters: {
		REGIONAL_EARTHQUAKE: {
			severity: 70;
			affectedArea: 'SINGLE_REGION'; // ~15% of world
			duration: '2 hours';
			participation: 'VOLUNTARY';
			requirements: {
				minimumParticipants: 3; // Can fail if too few help
				coordinatedDefense: 'Shared disaster warnings';
				resourceContribution: 'Pool resources for repairs';
			};
			rewards: {
				participants: '+200 reputation, special resources';
				nonParticipants: 'No penalty, no reward';
				failure: 'Region suffers extra damage, no world penalty';
			};
		};

		REGIONAL_SUPERSTORM: {
			severity: 75;
			affectedArea: 'WEATHER_ZONE'; // ~20% of world
			duration: '4 hours';
			participation: 'VOLUNTARY';
			requirements: {
				weatherNetwork: '3+ Meteorology Centers coordinating';
				evacuationRoutes: 'Multi-settlement evacuation';
				emergencySupplies: 'Shared resource pools';
			};
			rewards: {
				participants: '+250 reputation, advanced weather tech';
				nonParticipants: 'No penalty, no reward';
				failure: 'Affected region devastated, other regions unaffected';
			};
		};
	};

	// Mandatory World Events (Late Game Only)
	worldCatastrophes: {
		trigger: 'LATE_GAME_MILESTONE'; // After 100+ hours world time
		frequency: 'VERY_RARE'; // Once per 30-60 days

		WORLD_MEGAQUAKE: {
			severity: 95;
			affectedArea: 'ENTIRE_WORLD'; // All settlements impacted
			duration: '8 hours real-time';
			participation: 'MANDATORY';
			requirements: {
				simultaneousDefense: 'ALL settlements must prepare';
				globalResourcePool: 'World-wide resource contribution';
				npcAlliances: 'ALL NPC settlements must assist';
				cooperativeProjects: 'Joint defensive structures';
			};
			successRewards: {
				worldSurvival: 'World continues, minimal damage';
				permanentBonus: '+15% earthquake resistance world-wide';
				specialResources: 'Rare materials for all participants';
				achievementUnlock: '"World Savior" title';
			};
			failurePenalty: {
				worldWideDebuff: '-30% all production for 60 days';
				permanentScars: 'Devastated regions marked on map';
				npcDistrust: 'All NPC relationships drop to Neutral';
				massEmigration: 'World-wide population exodus';
			};
		};

		APOCALYPSE_STORM: {
			severity: 98;
			affectedArea: 'ENTIRE_WORLD';
			duration: '12 hours real-time';
			participation: 'MANDATORY';
			requirements: {
				meteorologyNetwork: 'ALL Meteorology Centers active';
				globalShelterCapacity: 'Shelter for 80% world population';
				resourceReserves: 'World-wide 7-day emergency supplies';
				allianceCoordination: 'ALL guilds/alliances cooperating';
			};
			successRewards: {
				worldSurvival: 'World continues, moderate damage';
				permanentBonus: '+20% storm resistance world-wide';
				legendaryStatus: 'All participants get "Storm Survivor" title';
				uniqueStructures: 'Unlock "Monument to Resilience"';
			};
			failurePenalty: {
				worldDestruction: 'World becomes unplayable (extreme mode only)';
				majorDebuff: '-50% all production for 90 days';
				npcCollapse: 'Half of all NPC settlements destroyed';
				playerExodus: '50% of world population emigrates permanently';
			};
		};
	};

	// Notification System
	warnings: {
		firstWarning: '7 days before: "World-scale disaster detected"';
		secondWarning: '3 days before: "All settlements must prepare"';
		thirdWarning: '24 hours before: "Final preparations underway"';
		countdownTimer: 'Real-time countdown displayed to all players';
	};
}
```

**Disaster History & Achievements**:

```typescript
interface DisasterHistory {
	// Settlement-Level Tracking
	settlementMemory: {
		disastersSurvived: number;
		disasterTypes: Map<DisasterType, number>; // Count per type
		lastDisaster: {
			type: DisasterType;
			severity: number;
			timestamp: Date;
			casualties: number;
			structuresDamaged: number;
		};
		totalCasualties: number;
		resilienceScore: number; // +5 per disaster survived
	};

	// World-Level Tracking
	worldDisasterLog: {
		totalDisasters: number;
		disastersByRegion: Map<Region, number>;
		catastrophicEvents: number;
		worldScaleDisasters: number;
		playerParticipation: Map<PlayerId, number>; // Response count
	};

	// Achievement System (Cosmetic Rewards)
	achievements: {
		// Survival Achievements
		FIRST_DISASTER: 'Survive your first disaster';
		VETERAN_SURVIVOR: 'Survive 10 disasters';
		DISASTER_MASTER: 'Survive 25 disasters';
		APOCALYPSE_SURVIVOR: 'Survive 50 disasters';
		LEGENDARY_RESILIENCE: 'Survive 100 disasters';

		// Type-Specific
		EARTHQUAKE_EXPERT: 'Survive 10 earthquakes';
		STORM_CHASER: 'Survive 10 hurricanes/tornadoes';
		DROUGHT_SURVIVOR: 'Survive 10 droughts';
		PLAGUE_DOCTOR: 'Survive 5 plagues';

		// Zero Casualties
		PERFECT_DEFENSE: 'Survive disaster with 0 casualties';
		FLAWLESS_PROTECTION: 'Survive 5 disasters with 0 casualties';
		GUARDIAN_SETTLEMENT: 'Survive 10 disasters with 0 casualties';

		// World Events
		REGIONAL_HERO: 'Participate in 5 regional disasters';
		WORLD_SAVIOR: 'Participate in world-scale disaster';
		APOCALYPSE_PREVENTER: 'Prevent world destruction';

		// Cooperation
		DISASTER_ALLY: 'Help 10 allied settlements during disasters';
		RESCUE_TEAM: 'Send emergency aid 25 times';
		GLOBAL_COORDINATOR: 'Coordinate response in world-scale event';
	};

	// Cosmetic Rewards Only (No Mechanical Bonuses)
	cosmeticRewards: {
		titles: 'Display above player name';
		badges: 'Show on profile';
		settlementFlags: 'Special banners for settlement';
		structures: 'Cosmetic variants (Reinforced Hospital, etc.)';
		monuments: 'Build memorial structures';
	};
}
```

#### 5.5 Tile Properties

```typescript
interface Tile {
	id: string;
	regionId: string;
	biomeId: string;
	xCoord: number;
	yCoord: number;
	tileType: 'OCEAN' | 'LAND';

	// Resource quality (0-100 scale)
	foodQuality: number; // 0-100
	woodQuality: number; // 0-100
	stoneQuality: number; // 0-100
	oreQuality: number; // 0-100

	// Biome properties
	elevation: number; // Elevation value
	precipitation: number; // Precipitation value
	temperature: number; // Temperature value

	// Settlement ownership
	settlementId?: string; // Which settlement owns this tile
	plotSlots: number; // Number of extractor slots (default: 5)

	// Special features
	specialResource?: SpecialResource;

	// Disaster impact modifier
	baseProductionModifier: number; // Default 1.0, reduced by disasters (e.g., 0.4 for drought)
}
```

---

### 6. Real-Time Game Loop

#### 6.1 System Architecture _(Implemented + December 2025 Specification)_

**60Hz Tick System**:

The game runs on a **60 ticks-per-second (60Hz)** base loop, processing game events at different intervals optimized for performance and player experience.

```typescript
// Base Configuration
TICK_RATE: 60 ticks/second (configurable via env)
TICK_INTERVAL: 16.67ms per tick

// Calculated Intervals
1 second = 60 ticks
1 minute = 3,600 ticks
15 minutes = 54,000 ticks
30 minutes = 108,000 ticks
45 minutes = 162,000 ticks
1 hour = 216,000 ticks
```

**Processing Schedule (Real-World Time Aligned)**:

All timed events align to **real-world UTC time** (not server start time) to ensure consistency across server restarts and multiple instances.

```
EVERY TICK (16.67ms @ 60Hz):
├─ Tick counter increment
└─ (Every 6 ticks): Disaster damage processing (10Hz)

EVERY SECOND (60 ticks):
├─ Socket.IO real-time emissions:
│   ├─ Current resources (actual DB values)
│   ├─ Production rates (per hour)
│   ├─ Consumption rates (per hour)
│   ├─ Net rates (production - consumption)
│   ├─ Projected resources (1 minute ahead)
│   └─ Construction queue status & progress %
└─ Construction completion checks

EVERY 15 MINUTES (:00, :15, :30, :45):
└─ Disaster checks & spawning
    ├─ Regional disaster probability rolls
    ├─ Scheduled world disaster checks
    └─ Allows 4 disaster events per hour per world

EVERY 30 MINUTES (at :30 mark):
└─ Population updates (every hour at :30 only)
    ├─ Growth calculations
    ├─ Immigration checks
    ├─ Emigration checks
    └─ Happiness updates

EVERY 45 MINUTES (at :45 mark):
└─ Passive repairs (every hour at :45 only)
    ├─ 1% health restoration per hour
    ├─ Requires Workshop structure
    └─ Only affects 21-99% health structures

EVERY HOUR (at :00 mark):
└─ Resource production (every hour at :00 only)
    ├─ Calculate production (all settlements)
    ├─ Apply consumption (all settlements)
    ├─ Update storage (clamp to capacity)
    ├─ Track waste (overflow)
    └─ Check resource warnings
```

**Time Alignment Logic**:

```typescript
// Real-world time alignment (not tick-based)
const currentTime = Date.now();
const secondsSinceEpoch = Math.floor(currentTime / 1000);

// Check if current second aligns to interval
const isResourceTime = secondsSinceEpoch % 3600 === 0; // Every hour at :00
const isPopulationTime = secondsSinceEpoch % 3600 === 1800; // Every hour at :30
const isRepairTime = secondsSinceEpoch % 3600 === 2700; // Every hour at :45
const isDisasterCheckTime = secondsSinceEpoch % 900 === 0; // Every 15 minutes

// Prevents multiple triggers within same second
// (60 ticks share same secondsSinceEpoch value)
if (isResourceTime && !hasTriggeredThisSecond('resource')) {
  processResourceProduction();
  markTriggered('resource', currentTime);
}
```

**Performance Optimization**:

- **Staggered Processing**: Major systems run at different offsets (:00/:15/:30/:45) to distribute CPU load
- **Batch Processing**: All settlements in a world processed together
- **Dirty Flag System**: Only recalculate changed values
- **Database Write Batching**: Accumulate changes, write periodically
- **Event Throttling**: Limit Socket.IO emit frequency to prevent flooding
- **10Hz Disaster Processing**: Reduces CPU usage for continuous events (damage over time)

**Priority Order** (if systems collide):

1. **Disaster Damage** (10Hz) - Player safety, structure integrity
2. **Resource Production** (hourly) - Core game mechanic
3. **Population Updates** (hourly) - Affects consumption rates
4. **Passive Repairs** (hourly) - Least time-critical
5. **Disaster Checks** (every 15 min) - Detection can tolerate slight delay

#### 6.2 Event System _(Implemented + Planned Expansions)_

**Socket.IO Events**:

```typescript
// Server → Client (Implemented)
'connected'; // Initial connection
'authenticated'; // Auth success
'world-joined'; // Joined world room
'game-state'; // Full state snapshot
'state-update'; // Incremental update
'resource-tick'; // Resource changes
'structure-built'; // Building complete
'population-growth'; // Population changed
'population-warning'; // Population issue
'settler-arrived'; // Immigration event
'settler-left'; // Emigration event
'error'; // Error notification

// Server → Client (Planned - Disasters)
'disaster-warning'; // Disaster detected, advance notice
'disaster-imminent'; // Disaster about to strike (30 min warning)
'disaster-impact-start'; // Disaster began
'disaster-damage-update'; // Structure damage progression (every 10 min)
'disaster-impact-end'; // Disaster finished
'structure-damaged'; // Individual structure took damage
'structure-destroyed'; // Structure reached 0% health
'casualties-report'; // Population casualties from disaster
'disaster-aftermath'; // Recovery phase started
'emergency-aid-received'; // Ally sent resources during disaster
'world-disaster-alert'; // World-scale disaster announced

// Server → Client (Planned - Construction)
'construction-started'; // Structure added to queue
'construction-progress'; // Construction milestone (25%, 50%, 75%)
'construction-complete'; // Structure finished building
'queue-updated'; // Construction queue changed

// Client → Server (Implemented)
'authenticate'; // Login
'join-world'; // Enter world
'leave-world'; // Exit world
'request-game-state'; // Request full state
'build-structure'; // Build action
'upgrade-structure'; // Upgrade action
'collect-resources'; // Manual collection

// Client → Server (Planned - Disasters)
'activate-shelter'; // Evacuate population to shelter
'send-emergency-aid'; // Send resources to ally during disaster
'request-emergency-aid'; // Ask allies for help
'rush-construction'; // Emergency construction during disaster
'toggle-warning-system'; // Activate/deactivate watchtower/meteorology

// Client → Server (Planned - Construction)
'cancel-construction'; // Cancel queued structure
'reorder-queue'; // Change construction priority
```

#### 6.3 Construction Queue Processing _(Planned)_

**Time-Based Building System**:

```typescript
interface ConstructionQueue {
	settlementId: string;
	queue: ConstructionItem[];
	activeConstructions: ConstructionItem[]; // Max 3 simultaneous
}

interface ConstructionItem {
	id: string;
	structureType: StructureType;
	startedAt: timestamp;
	completesAt: timestamp; // startedAt + construction time
	resourcesCost: Resources; // Already deducted
	status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETE' | 'CANCELLED';
}
```

**Processing Logic** (Every Tick - 60Hz):

```typescript
function processConstructionQueues(world: World, currentTime: number) {
	for (const settlement of world.settlements) {
		const queue = settlement.constructionQueue;

		// 1. Check active constructions for completion
		for (const construction of queue.activeConstructions) {
			if (currentTime >= construction.completesAt) {
				// Construction complete!
				completeConstruction(settlement, construction);

				// Emit event
				io.to(`world:${world.id}`).emit('construction-complete', {
					settlementId: settlement.id,
					structure: construction.structureType,
					constructionTime: construction.completesAt - construction.startedAt
				});

				// Remove from active
				queue.activeConstructions = queue.activeConstructions.filter(
					(c) => c.id !== construction.id
				);
			}
		}

		// 2. Start next queued construction if slots available
		while (queue.activeConstructions.length < 3 && queue.queue.length > 0) {
			const next = queue.queue.shift();
			next.status = 'IN_PROGRESS';
			next.startedAt = currentTime;
			queue.activeConstructions.push(next);

			// Emit event
			io.to(`world:${world.id}`).emit('construction-started', {
				settlementId: settlement.id,
				structure: next.structureType,
				completesAt: next.completesAt,
				queuePosition: 'ACTIVE'
			});
		}

		// 3. Emit progress updates (every 10 minutes)
		if (currentTime % 36000 === 0) {
			// Every 10 minutes
			emitConstructionProgress(settlement, queue, currentTime);
		}
	}
}
```

**Emergency Construction** (During Disasters):

```typescript
function handleEmergencyConstruction(
	settlement: Settlement,
	structureType: StructureType,
	currentTime: number
): ConstructionItem {
	// Validate disaster window (24hr before + 72hr after)
	if (!isInDisasterWindow(settlement, currentTime)) {
		throw new Error('Emergency construction only available during disasters');
	}

	// 2x speed, 2-2.5x resource cost
	const baseCost = getStructureCost(structureType);
	const emergencyCost = multiplyResources(baseCost, 2.5);
	const baseTime = getConstructionTime(structureType);
	const emergencyTime = baseTime / 2;

	// Deduct resources
	if (!hasResources(settlement, emergencyCost)) {
		throw new Error('Insufficient resources for emergency construction');
	}
	deductResources(settlement, emergencyCost);

	// Create construction item (jumps queue, becomes active)
	const construction: ConstructionItem = {
		id: createId(),
		structureType,
		startedAt: currentTime,
		completesAt: currentTime + emergencyTime,
		resourcesCost: emergencyCost,
		status: 'IN_PROGRESS'
	};

	// Add to active (even if at 3/3, emergency overrides)
	settlement.constructionQueue.activeConstructions.push(construction);

	return construction;
}
```

#### 6.4 Disaster Event Processing _(Planned)_

**Disaster Scheduling System** (Hybrid Approach):

```typescript
interface DisasterScheduler {
	// Random Regional Disasters (Probability-Based)
	regionalDisasters: {
		checkInterval: 3600000; // Check every hour (real-time)
		probabilityCalculation: (
			worldTemplate: WorldTemplate,
			region: Region,
			biome: BiomeType
		) => number;

		// Example probabilities per hour
		exampleRates: {
			RARE_MODE: 0.005; // 0.5% chance per hour per region
			NORMAL_MODE: 0.015; // 1.5% chance per hour per region
			FREQUENT_MODE: 0.04; // 4% chance per hour per region
		};
	};

	// Scheduled World-Scale Disasters (Pre-Planned)
	worldScaleDisasters: {
		scheduling: 'PRE_SCHEDULED'; // Scheduled at world creation
		milestones: {
			firstWorldDisaster: 'After 100 hours world time';
			subsequentDisasters: 'Every 30-60 days (randomized)';
			lateGameFrequency: 'Every 15-30 days';
		};

		// Disasters scheduled in database at world creation
		scheduledEvents: DisasterEvent[];
	};
}

interface DisasterEvent {
	id: string;
	worldId: string;
	type: DisasterType;
	severity: number; // 0-100
	affectedRegion?: Region; // For regional disasters
	affectedBiomes?: BiomeType[]; // For biome-specific

	// Timing
	scheduledAt: timestamp; // When disaster will start
	warningTime: number; // Seconds of advance warning
	impactDuration: number; // Seconds of impact phase

	// State
	status: 'SCHEDULED' | 'WARNING' | 'IMPACT' | 'AFTERMATH' | 'RESOLVED';
	warningIssuedAt?: timestamp;
	impactStartedAt?: timestamp;
	impactEndedAt?: timestamp;
}
```

**Disaster Processing Pipeline** (10Hz - Every 6 Ticks):

```typescript
function processDisasters(world: World, currentTime: number, tickCount: number) {
	// Only process disasters every 6 ticks (10Hz instead of 60Hz)
	if (tickCount % 6 !== 0) return;

	// 1. Check for disaster triggers (every 15 minutes at :00, :15, :30, :45)
	// Allows up to 4 disasters per hour across the world
	const secondsSinceEpoch = Math.floor(currentTime / 1000);
	if (secondsSinceEpoch % 900 === 0) { // Every 15 minutes (900 seconds)
		checkRegionalDisasterTriggers(world, currentTime);
	}

	// 2. Check scheduled world disasters
	checkScheduledDisasters(world, currentTime);

	// 3. Process active disaster warnings
	processDisasterWarnings(world, currentTime);

	// 4. Process active disaster impacts
	processDisasterImpacts(world, currentTime);

	// 5. Process disaster aftermath
	processDisasterAftermath(world, currentTime);
}
```

**Phase 1: Warning Generation**:

```typescript
function processDisasterWarnings(world: World, currentTime: number) {
	const activeWarnings = world.disasters.filter((d) => d.status === 'WARNING');

	for (const disaster of activeWarnings) {
		const timeUntilImpact = disaster.scheduledAt - currentTime;

		// Update warning broadcasts (every 10 minutes during warning)
		if (currentTime % 600000 === 0) {
			io.to(`world:${world.id}`).emit('disaster-warning', {
				disasterId: disaster.id,
				type: disaster.type,
				severity: disaster.severity,
				affectedRegion: disaster.affectedRegion,
				timeRemaining: timeUntilImpact,
				recommendedActions: getRecommendedActions(disaster)
			});
		}

		// Imminent warning (30 minutes before impact)
		if (timeUntilImpact <= 1800000 && !disaster.imminentWarningIssued) {
			io.to(`world:${world.id}`).emit('disaster-imminent', {
				disasterId: disaster.id,
				type: disaster.type,
				severity: disaster.severity,
				impactIn: timeUntilImpact
			});
			disaster.imminentWarningIssued = true;
		}

		// Transition to impact phase
		if (currentTime >= disaster.scheduledAt) {
			disaster.status = 'IMPACT';
			disaster.impactStartedAt = currentTime;

			io.to(`world:${world.id}`).emit('disaster-impact-start', {
				disasterId: disaster.id,
				type: disaster.type,
				severity: disaster.severity,
				duration: disaster.impactDuration
			});
		}
	}
}
```

**Phase 2: Impact Processing (Gradual Damage)**:

```typescript
function processDisasterImpacts(world: World, currentTime: number) {
	const activeImpacts = world.disasters.filter((d) => d.status === 'IMPACT');

	for (const disaster of activeImpacts) {
		const elapsedTime = currentTime - disaster.impactStartedAt;
		const progress = elapsedTime / disaster.impactDuration;

		// Apply damage every 10 minutes (36,000 ticks at 60Hz)
		// This is ~600,000ms at 10Hz processing
		if (elapsedTime % 600000 === 0) {
			applyDisasterDamage(world, disaster, progress);
		}

		// Check if impact phase complete
		if (elapsedTime >= disaster.impactDuration) {
			disaster.status = 'AFTERMATH';
			disaster.impactEndedAt = currentTime;

			// Final damage calculation
			const finalReport = calculateFinalDamage(world, disaster);

			io.to(`world:${world.id}`).emit('disaster-impact-end', {
				disasterId: disaster.id,
				type: disaster.type,
				casualties: finalReport.casualties,
				structuresDamaged: finalReport.structuresDamaged,
				structuresDestroyed: finalReport.structuresDestroyed,
				resourcesLost: finalReport.resourcesLost
			});

			// Start aftermath phase
			startAftermathPhase(world, disaster);
		}
	}
}

function applyDisasterDamage(world: World, disaster: DisasterEvent, progress: number) {
	const affectedSettlements = getAffectedSettlements(world, disaster);

	for (const settlement of affectedSettlements) {
		// Calculate preparedness
		const preparedness = calculatePreparedness(settlement, disaster.type);

		// Calculate base damage: Severity - Preparedness ± 20%
		const baseDamage = disaster.severity - preparedness;
		const variance = (Math.random() - 0.5) * 0.4; // ±20%
		const totalDamage = Math.max(0, Math.min(100, baseDamage * (1 + variance)));

		// Apply damage proportionally to progress
		const damageThisTick = totalDamage * (1 / (disaster.impactDuration / 600000));

		// Damage structures
		for (const structure of settlement.structures) {
			// Check structure-specific resistance
			const resistance = getStructureResistance(structure, disaster.type);
			const structureDamage = damageThisTick * (1 - resistance);

			structure.health = Math.max(0, structure.health - structureDamage);

			// Emit damage update
			if (structure.health > 0 && structure.health < 100) {
				io.to(`world:${world.id}`).emit('structure-damaged', {
					settlementId: settlement.id,
					structureId: structure.id,
					health: structure.health,
					disasterType: disaster.type
				});
			} else if (structure.health === 0) {
				io.to(`world:${world.id}`).emit('structure-destroyed', {
					settlementId: settlement.id,
					structureId: structure.id,
					disasterType: disaster.type
				});
			}
		}

		// Calculate casualties (only if no shelter space)
		const casualties = calculateCasualties(settlement, disaster, progress);
		if (casualties > 0) {
			settlement.population -= casualties;

			io.to(`world:${world.id}`).emit('casualties-report', {
				settlementId: settlement.id,
				casualties,
				remainingPopulation: settlement.population,
				disasterType: disaster.type
			});
		}
	}

	// Broadcast damage update (every 10 minutes)
	io.to(`world:${world.id}`).emit('disaster-damage-update', {
		disasterId: disaster.id,
		progress: Math.floor(progress * 100),
		timestamp: Date.now()
	});
}
```

**Phase 3: Aftermath Processing**:

```typescript
function processDisasterAftermath(world: World, currentTime: number) {
	const aftermathDisasters = world.disasters.filter((d) => d.status === 'AFTERMATH');

	for (const disaster of aftermathDisasters) {
		const elapsedTime = currentTime - disaster.impactEndedAt;
		const affectedSettlements = getAffectedSettlements(world, disaster);

		// Emergency repair discount window (48 hours)
		const inDiscountWindow = elapsedTime <= 172800000; // 48 hours

		for (const settlement of affectedSettlements) {
			// Process happiness recovery (every hour)
			if (elapsedTime % 3600000 === 0) {
				processHappinessRecovery(settlement, disaster);
			}

			// Process emigration spike (every 10 minutes for 48 hours)
			if (elapsedTime <= 172800000 && elapsedTime % 600000 === 0) {
				processEmigrationSpike(settlement, disaster);
			}

			// Offer NPC assistance (after 24 hours)
			if (elapsedTime === 86400000 && !disaster.npcAssistanceOffered) {
				offerNPCAssistance(world, settlement, disaster);
				disaster.npcAssistanceOffered = true;
			}
		}

		// Resolve disaster (after 30 days)
		if (elapsedTime >= 2592000000) {
			// 30 days
			disaster.status = 'RESOLVED';

			// Grant resilience bonus
			for (const settlement of affectedSettlements) {
				settlement.resilience += 5;

				io.to(`world:${world.id}`).emit('disaster-resolved', {
					settlementId: settlement.id,
					disasterType: disaster.type,
					resilienceGain: 5,
					newResilience: settlement.resilience
				});
			}

			// Update disaster history for achievements
			updateDisasterHistory(world, disaster);
		}
	}
}
```

**Mid-Disaster Player Actions**:

```typescript
// Players CAN react during disasters
interface MidDisasterActions {
	// Action 1: Activate Emergency Shelter
	activateShelter: {
		when: 'DURING_WARNING_OR_IMPACT';
		effect: 'Evacuate population, consume food/water';
		cost: { food: 5; water: 10 }; // Per hour sheltered
		benefit: 'Protected population immune to casualties';
	};

	// Action 2: Send Emergency Aid to Ally
	sendEmergencyAid: {
		when: 'DURING_IMPACT_OR_AFTERMATH';
		effect: 'Transfer resources to ally settlement';
		requires: 'ALLIANCE_PAVILION';
		benefit: 'Help ally repair, boost relationship +20';
	};

	// Action 3: Request Emergency Aid
	requestEmergencyAid: {
		when: 'DURING_IMPACT_OR_AFTERMATH';
		effect: 'Send distress signal to allies/guild';
		requires: 'ALLIANCE_PAVILION or GUILD_OUTPOST';
		benefit: 'Allies notified, can send resources';
	};

	// Action 4: Rush Emergency Construction
	rushConstruction: {
		when: 'DURING_WARNING (24hr before)';
		effect: 'Build shelter/hospital at 2x speed, 2.5x cost';
		benefit: 'Last-minute preparation';
	};

	// Action 5: Redistribute Resources
	redistributeResources: {
		when: 'DURING_WARNING';
		effect: 'Move resources to safer settlements';
		requires: 'MULTIPLE_SETTLEMENTS';
		benefit: 'Protect resources from damage/loss';
	};
}
```

#### 6.5 Game Loop Integration _(December 2025 Specification - Ready for Implementation)_

> **📋 Complete Specification**: See [Game-Loop-Specification.md](./Game-Loop-Specification.md) for detailed implementation guide, testing strategies, and migration plan.

**Quick Reference Card**:

```
┌─────────────────────────────────────────────────────────────────┐
│              UNCHARTED LANDS - GAME LOOP SCHEDULE               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  BASE: 60Hz (60 ticks/second, 16.67ms per tick)                │
│  TIME: Real-world UTC alignment (not server-start)              │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  EVERY TICK (16.67ms)                                           │
│  └─ Tick counter increment                                      │
│  └─ (Every 6 ticks): Disaster damage processing (10Hz)          │
│                                                                 │
│  EVERY SECOND (60 ticks)                                        │
│  ├─ Socket.IO real-time projections                            │
│  │  ├─ Current resources + production/consumption rates        │
│  │  └─ Construction queue progress %                           │
│  └─ Construction completion checks                              │
│                                                                 │
│  EVERY 15 MINUTES (:00, :15, :30, :45)                          │
│  └─ Disaster checks & spawning                                  │
│     ├─ Regional disaster probability rolls                      │
│     └─ Allows 2-4 disasters per hour per world                  │
│                                                                 │
│  EVERY HOUR (staggered)                                         │
│  ├─ :00 → Resource Production (HEAVY)                           │
│  │         Calculate production, apply consumption,             │
│  │         update storage, emit events                          │
│  │                                                              │
│  ├─ :30 → Population Updates (MEDIUM)                           │
│  │         Growth, immigration, emigration,                     │
│  │         happiness calculations                               │
│  │                                                              │
│  └─ :45 → Passive Repairs (LIGHT)                               │
│            1% health restoration for structures 21-99%          │
│            (requires Workshop)                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Processing Priority** (when systems collide):
1. Disaster damage (player safety)
2. Resource production (core mechanic)
3. Population updates (affects consumption)
4. Passive repairs (least critical)
5. Disaster checks (detection can tolerate delay)

**Complete Tick Flow**:

```typescript
interface GameLoopState {
	tickRate: 60; // Hz
	tickInterval: 16.67; // ms
	currentTick: number;
	worldTime: number; // Milliseconds since world creation
}

function gameLoop(world: World) {
	let tickCount = 0;

	setInterval(() => {
		tickCount++;
		const currentTime = Date.now();

		try {
			// ===== EVERY TICK (60Hz) =====

			// 1. Construction Queue Processing
			processConstructionQueues(world, currentTime);

			// 2. Resource Production
			const productionUpdates = calculateResourceProduction(world);

			// 3. Resource Consumption
			const consumptionUpdates = calculateResourceConsumption(world);

			// 4. Storage Updates
			const storageUpdates = updateStorage(world, productionUpdates, consumptionUpdates);

			// 5. Emit Resource Updates (throttled)
			if (tickCount % 60 === 0) {
				// Every second
				emitResourceUpdates(world, storageUpdates);
			}

			// ===== EVERY 6 TICKS (10Hz) =====

			if (tickCount % 6 === 0) {
				// 6. Disaster Processing
				processDisasters(world, currentTime, tickCount);
			}

			// ===== EVERY 3,600 TICKS (1 MINUTE) =====

			if (tickCount % 3600 === 0) {
				// 7. Check Storage Warnings
				checkStorageWarnings(world);
			}

			// ===== EVERY 36,000 TICKS (10 MINUTES) =====

			if (tickCount % 36000 === 0) {
				// 8. Population Processing
				processPopulation(world);

				// 9. Database Persistence (batch writes)
				persistWorldState(world);
			}

			// ===== EVERY 216,000 TICKS (1 HOUR) =====

			if (tickCount % 216000 === 0) {
				// 10. Disaster Trigger Checks
				checkRegionalDisasterTriggers(world, currentTime);

				// 11. NPC Relationship Updates
				processNPCRelationships(world);
			}
		} catch (error) {
			logger.error('Game loop error', {
				worldId: world.id,
				tickCount,
				error: error.message,
				stack: error.stack
			});

			// Don't crash the loop, just log and continue
			emitErrorToWorld(world, error);
		}
	}, 16.67); // 60 times per second
}
```

**Processing Order Rationale**:

1. **Construction first**: Completed buildings may affect other systems
2. **Resources**: Core game loop, most frequent updates
3. **Storage**: Depends on production/consumption
4. **Disasters (10Hz)**: Less frequent, more computationally expensive
5. **Population (10 min)**: Slow-changing, doesn't need high frequency
6. **Database (10 min)**: Batch writes for performance

**Performance Optimization**:

```typescript
interface PerformanceOptimizations {
  // Dirty Flag System
  dirtyFlags: {
    resources: Set<string>; // Settlement IDs that changed
    structures: Set<string>; // Structure IDs that changed
    population: Set<string>; // Settlement IDs with population changes
    disasters: Set<string>; // Active disaster IDs
  };

  // Only recalculate what changed
  optimizedCalculation: (settlement: Settlement) => {
    if (!dirtyFlags.resources.has(settlement.id)) {
      return cachedResourceState; // Use cache
    }
    // Recalculate only if dirty
  };

  // Event Throttling
  eventThrottling: {
    resourceUpdates: '1 second (every 60 ticks)',
    populationUpdates: '10 minutes (every 36,000 ticks)',
    disasterUpdates: '10 minutes during impact',
    constructionProgress: '25%, 50%, 75%, 100% milestones'
  };

  // Database Write Batching
  batchWrites: {
    frequency: '10 minutes',
    maxBatchSize: 100, // settlements
    fallbackToImmediate: 'On critical changes (disaster casualties)'
  };
}
```

**Error Handling**:

```typescript
interface ErrorRecovery {
	// Non-Critical Errors (Log and Continue)
	nonCritical: [
		'Individual settlement calculation failure',
		'Socket.IO emit failure',
		'Non-essential database write failure'
	];

	// Critical Errors (Stop World, Alert Admins)
	critical: [
		'Database connection lost',
		'World state corruption detected',
		'Infinite loop detected'
	];

	recovery: {
		settlementFailure: 'Skip settlement, log error, continue with others';
		databaseFailure: 'Cache updates, retry in background';
		disasterFailure: 'Cancel disaster, log error, compensate players';
	};
}
```

**Note**: _All processing frequencies and optimization strategies subject to performance testing and adjustment based on server load and player count._

---

### 7. Multiplayer Features

#### 7.1 World Instances _(Implemented)_

**Room-Based System**:

- Each world is a Socket.IO room
- Players in same world see each other's actions
- Broadcasting limited to world members
- Prevents cross-world information leakage

#### 7.2 Reputation System _(Planned)_

**Player Reputation Tracking**:

```typescript
interface PlayerReputation {
	playerId: string;
	worldId: string;

	// Core Reputation Stats (0-100 each)
	helpfulness: number; // Resource gifts, disaster aid
	reliability: number; // Kept trade promises
	leadership: number; // Led cooperative projects
	innovation: number; // Tech discoveries, optimizations

	// Additional Reputation Stats
	generosity: number; // Resources gifted vs. received ratio
	responsiveness: number; // Quick response to aid requests
	sustainability: number; // Efficient resource use, low waste
	exploration: number; // Discovered regions, biomes, landmarks
	mentorship: number; // Helped new players succeed
	resilience: number; // Survived disasters independently
	cooperation: number; // Participated in alliances, projects
	stewardship: number; // Maintained infrastructure
	consistency: number; // Active participation over time
	versatility: number; // Contributed across categories

	// Overall Score
	overall: number; // Weighted average of all stats

	// Tracked Activities
	resourcesGifted: number;
	disastersHelped: number;
	projectsCompleted: number;
	playersRescued: number;
	npcQuestsCompleted: number;
}
```

**Reputation Benefits**:

- Priority in guild leadership roles
- Better visibility in trade markets
- Cosmetic rewards (titles, badges)
- Voting power in world decisions
- Access to reputation-gated features

#### 7.3 Guild System _(Planned)_

**Permanent Player-Formed Guilds**:

```typescript
interface Guild {
	id: string;
	name: string;
	worldId: string;

	// Social Structure
	leaderId: string;
	officerIds: string[];
	memberIds: string[];
	maxMembers: number; // Default 50, upgradeable

	// Features
	sharedStorage: Resources; // Voluntary contributions
	storagePolicy: GuildStoragePolicy; // Configurable by leaders
	guildHall?: Structure; // Physical building
	projects: CooperativeProject[]; // Long-term goals

	// Reputation
	guildReputation: number; // Based on member contributions

	createdAt: timestamp;
}

interface GuildStoragePolicy {
	// Guild leaders choose storage access type
	accessType: 'CONTRIBUTION_BASED' | 'OFFICER_APPROVAL' | 'TIME_GATED' | 'OPEN';

	// Contribution-Based: Members can withdraw based on contributions
	contributionRatio?: number; // Default 1.5 (withdraw 150% of contribution)
	minimumContribution?: number; // Must contribute X before any withdrawal

	// Officer Approval: Withdrawals require officer permission
	autoApproveUnder?: number; // Auto-approve withdrawals under X units
	requiredApprovals?: number; // How many officers must approve

	// Time-Gated: New members must wait
	newMemberWaitDays?: number; // Default 7 days

	// Open: Trust-based access (optional limits)
	dailyWithdrawLimit?: number; // Optional limit even for open access
}
```

**Guild Features by Tier**:

**Tier 1 (Basic Guild)**:

- Shared chat channel
- Guild-only trade market
- Shared resource storage (configurable policy)
- Joint research projects
- Guild cosmetics (banner, colors, title prefix)

**Tier 2 (Established Guild)**:

- Guild Hall structure (physical location)
- Cooperative building projects
- Emergency resource pool
- Enhanced cosmetic options

**Tier 3 (Elite Guild)**:

- Guild monuments (cosmetic prestige structures)
- World influence (propose server-wide initiatives)
- Exclusive cosmetic rewards
- Prestige leaderboard recognition

**Guild Benefits**: Purely social and cosmetic - no gameplay advantages

- Shared coordination and planning
- Cosmetic rewards (lost when leaving guild)
- Social prestige and recognition
- Cooperative project participation

**Guild Progression**: Upgrades earned through collective contributions, completed projects, and guild reputation

**Guild Membership System**:

```typescript
interface GuildMemberHistory {
	// Public Summary (always visible to other guilds)
	summary: {
		totalGuildsJoined: number;
		averageStayDuration: number; // in days
		contributionRating: 'High' | 'Medium' | 'Low';
		projectCompletionRate: number; // percentage
	};

	// Recent Activity (last 90 days, visible to guilds)
	recentHistory: {
		guildsJoinedLast90Days: number;
		averageStayLast90Days: number;
		recentContribution: 'High' | 'Medium' | 'Low';
	};

	// Detailed History (optional, player controls visibility)
	detailedHistory: {
		visibility: 'PRIVATE' | 'PUBLIC'; // Player choice
		guilds: Array<{
			name: string;
			duration: number; // days
			contribution: 'High' | 'Medium' | 'Low';
			leftVoluntarily: boolean;
			kickReason?: string; // Only if kicked
		}>;
	};
}

interface GuildMembershipRules {
	// Cosmetics
	cosmetics: {
		activeOnly: true; // Lost when leaving guild
		exceptionDisbanded: true; // Keep if guild disbands
	};

	// Reputation Changes
	reputationChanges: {
		// No penalty for leaving or being kicked
		voluntaryLeave: 0;
		kicked: 0;

		// Only penalize exploitation
		exploitedStorage: -15; // Withdrew without contributing
	};

	// Rejoining
	rejoinCooldown: {
		sameGuild: 7; // days before can rejoin same guild
		anyGuild: 0; // can join different guild immediately
	};
}
```

#### 7.4 Alliance System _(Planned)_

**Temporary Disaster-Response Alliances**:

```typescript
interface DisasterAlliance {
  id: string;
  disasterId: string;

  // Multi-guild + solo players
  participatingGuilds: string[];
  soloPlayers: string[];

  // Region-based formation
  affectedRegion: Region;
  emergencyLevel: 1-10;

  // Shared Resources (temporary)
  pooledResources: Resources;

  // Status
  status: 'FORMING' | 'ACTIVE' | 'RESOLVED';
  formationTime: timestamp;
  expiresAt: timestamp; // Dissolves after disaster
}
```

**How Alliances Work**:

1. Disaster detected in region
2. All players in region auto-invited to alliance
3. Players accept/decline (impacts reputation)
4. Alliance pools resources temporarily
5. After disaster, resources distributed or returned
6. Reputation adjusts based on participation

**Benefits**:

- Guilds can cooperate across guild boundaries
- Solo players participate without guild commitment
- Flexible cooperation based on immediate need

#### 7.5 NPC Settlement System _(Planned)_

**Cooperative NPC Settlements**:

```typescript
interface NPCSettlement {
	id: string;
	name: string;
	worldId: string;
	location: { x: number; y: number };

	// NPC Characteristics
	settlementType: 'FARMING_VILLAGE' | 'MINING_TOWN' | 'TRADING_POST' | 'RESEARCH_OUTPOST';
	population: number;
	resources: Resources;

	// Relationship System
	relationshipLevels: Map<string, number>; // playerId → relationship (0-100)

	// NPC Needs
	currentNeeds: ResourceRequest[];
	completedRequests: number;

	// Unique Traits
	specialization: string;
	uniqueTech?: Technology; // Shareable at high relationship
}
```

**NPC Request Types**:

1. **Resource Donations**
   - NPCs request specific resources
   - Reward: Relationship boost + future resource gifts

2. **Population Assistance** (Temporary)
   - NPCs need workers for projects (24-48 hours)
   - Your population helps, returns with bonus resources
   - Reward: Relationship +15, enhanced resources

3. **Disaster Relief**
   - Help NPCs recover from disasters
   - Reward: Permanent trade routes, relationship +20

4. **Cooperative Projects**
   - Multi-player contributions to build infrastructure
   - Reward: Unlocks fast travel, new trade access

5. **Knowledge Exchange**
   - Demonstrate your expertise
   - Reward: NPC teaches unique technology

**NPC Relationship Benefits**:

```
Tier 1 (Friendly, 26-50):
  - 10% trade discount
  - Occasional resource gifts

Tier 2 (Allied, 51-75):
  - 20% trade discount
  - Disaster assistance (resources)
  - Tech sharing (1 unique technology)
  - Monthly resource packages

Tier 3 (Trusted, 76-100):
  - 30% trade discount
  - Disaster assistance (resources + workers)
  - All unique technologies
  - Exclusive structures
  - Large monthly resource packages
```

**Solo Player Support**: High NPC relationships provide "virtual alliance" benefits for independent players

#### 7.6 Trade System _(Planned)_

**Cooperative Trading**:

```typescript
interface TradeOffer {
	id: string;
	fromPlayerId: string;
	toPlayerId: string;
	offering: Resources;
	requesting: Resources;
	status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
	createdAt: timestamp;
	expiresAt: timestamp;
	escrow: boolean; // Resources locked during negotiation
}
```

**Trade Features**:

- Escrow system (prevents scamming)
- Fair trade suggestions (prevent exploitation)
- Gift system (send resources without expectation)
- Emergency requests (ask for disaster aid)
- Guild markets (better rates for guild members)
- NPC trading posts (relationship-based access)

**No Hostile Trade Mechanics**:

- No trade blockades
- No price manipulation
- No resource denial as strategy

#### 7.7 Competitive Features _(Planned)_

**Leaderboards** (World-Specific & Server-Wide):

- Most resources produced (all-time)
- Largest settlement (population + structures)
- Most helpful player (reputation score)
- Disaster survivor streak
- Most valuable trader
- Fastest settlement growth
- Most efficient production
- Top NPC helper (quests completed)

**Achievements** (Account-Wide, Cosmetic):

- "First Settler" - Founded first settlement
- "Master Builder" - Built 100 structures
- "Savior" - Helped 10 players during disasters
- "Merchant Prince" - Completed 1000 trades
- "Survivor" - Survived 20 major disasters
- "Trailblazer" - Explored 100 unique biomes
- "Philanthropist" - Gifted 10,000 resources
- "NPC Ambassador" - Reached Trusted status with 5 NPCs
- "Guild Founder" - Founded a Tier 3 guild
- "Disaster Hero" - Led 50 successful disaster responses

**Rewards**: Cosmetic unlocks (titles, badges, settlement themes), no gameplay advantages

---

## Detailed Feature Specifications

### Feature 1: Resource Production

**Status**: ✅ Implemented (Updated December 2025 - Production Rebalance)

**Description**: Automatic resource generation based on tile quality, biome efficiency, structure levels, and health. Rebalanced to provide meaningful progression and better game balance (1 farm feeds ~10 people instead of 100).

**Core Formula**:

```
Production = (Quality/100) × BiomeEfficiency × 0.2 × TierMultiplier × HealthEffectiveness × TickCount
```

**Components**:

1. **Tile Quality** (0-100 scale):
   - Calculated during world generation from biome modifiers
   - Formula: `(biomeModifier × 25) ± 10` with floor at 20
   - Starter biomes: 40-85 quality (Average/Good)
   - Normalized to 0-1 range for calculations (`quality/100`)
   - See: `server/src/utils/resource-quality.ts`

2. **Biome Efficiency** (multiplier per resource):
   - GRASSLAND: 1.0× all resources (balanced)
   - FOREST: 0.8× food, 2.0× wood (wood-rich)
   - DESERT: 0.5× food, 0.7× wood, 1.3× stone (harsh)
   - See: `server/src/config/biome-config.ts`

3. **Base Rate**: 0.2 (20% passive production)
   - All extractors produce at 20% efficiency baseline
   - Tier multipliers scale this upward

4. **Tier Multipliers** (level-based scaling):
   - **Tier 1** (Levels 1-5): `0.5 + (level-1) × 0.05`
     - L1: 0.5×, L2: 0.55×, L3: 0.6×, L4: 0.65×, L5: 0.7×
   - **Tier 2** (Levels 6-10): `1.0 + (level-6) × 0.08`
     - L6: 1.0×, L7: 1.08×, L8: 1.16×, L9: 1.24×, L10: 1.32×
   - **Tier 3** (Levels 11+): `1.6 + (level-11) × 0.10`
     - L11: 1.6×, L12: 1.7×, L13: 1.8×, L14: 1.9×, etc.
   - **Infinite Progression**: No max level cap, gated by exponential cost curve (1.5^level)
   - See: `server/src/game/resource-calculator.ts` (getExtractorTierMultiplier)

5. **Health Effectiveness** (structure damage):
   - 95-100% health → 1.0× (Pristine)
   - 80-94% health → 0.95× (Excellent)
   - 60-79% health → 0.85× (Good)
   - 40-59% health → 0.7× (Damaged)
   - 20-39% health → 0.5× (Poor)
   - 1-19% health → 0.1× (Critical)
   - 0% health → 0.0× (Destroyed)
   - See: `server/src/utils/structure-effectiveness.ts`

**Implementation Files**:
- `server/src/game/resource-calculator.ts` - Main production calculation
- `server/src/utils/resource-quality.ts` - Tile quality generation
- `server/src/utils/structure-effectiveness.ts` - Health-based effectiveness
- `server/src/config/biome-config.ts` - Biome efficiencies

**Example Calculations**:

```typescript
// Level 1 FARM on 100% quality GRASSLAND tile, 100% health
Production = (100/100) × 1.0 × 0.2 × 0.5 × 1.0 × 60 = 6 food/second

// Level 3 FARM (with level bonuses), same conditions
Production = (100/100) × 1.0 × 0.2 × 0.6 × 1.0 × 60 = 7.2 food/second (+20%)

// Level 10 LUMBER_MILL in FOREST (2.0× wood), 85% quality, 80% health
Production = (85/100) × 2.0 × 0.2 × 1.32 × 0.95 × 60 = 25.5 wood/second
```

**Balance Rationale**:
- 1 farm feeds ~10 people (180 food/hr production vs 18 food/hr consumption)
- Each upgrade provides 5-10% production increase (meaningful progression)
- Tile quality matters significantly (40 vs 85 quality = 2x difference)
- Health damage severely impacts production (encourages repair)
- Infinite upgrades possible but exponentially expensive

**UI/UX**:
- Real-time counter on settlement dashboard
- Production rate tooltip showing breakdown
- Visual indicators for quality ("Average", "Good", "Excellent")
- Upgrade preview shows new production rate

---

### Feature 2: Population Growth

**Status**: ✅ Implemented (November 2025)

**Description**: Dynamic population system with happiness-based growth, immigration, and emigration.

**Implementation**:

```typescript
// File: server/src/game/population-calculator.ts

export function calculatePopulationState(
	currentPopulation: number,
	capacity: number,
	morale: number,
	resources: Resources,
	structures: Structure[]
): PopulationState {
	const happiness = calculateHappiness(morale, resources, structures);
	const growthRate = calculateGrowthRate(happiness, currentPopulation, capacity);
	const immigrationChance = calculateImmigrationChance(happiness);
	const emigrationChance = calculateEmigrationChance(happiness);

	return {
		current: currentPopulation,
		capacity,
		growthRate,
		happiness,
		immigrationChance,
		emigrationChance,
		lastGrowthTick: Date.now()
	};
}
```

**Database Schema**:

```sql
CREATE TABLE SettlementPopulation (
  id TEXT PRIMARY KEY,
  settlementId TEXT REFERENCES Settlement(id),
  currentPopulation INTEGER DEFAULT 10,
  happiness INTEGER DEFAULT 50,
  lastGrowthTick TIMESTAMP,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

**Game Loop Integration**:

- Checked every 36,000 ticks (10 minutes real-time)
- Emits events: `population-growth`, `settler-arrived`, `settler-left`, `population-warning`

**UI Components**:

- `PopulationPanel.svelte`: Shows current/capacity, happiness meter, growth rate, recent events
- Real-time updates via Socket.IO

---

### Feature 3: Structure Building

**Status**: ✅ Implemented

**Description**: Player can construct buildings and extractors to expand settlements.

**Flow**:

```
1. Player selects structure from build menu
2. Client validates requirements (UI-only)
3. Form submission to server
4. Server validates ownership, resources, space
5. Resources deducted from storage
6. Structure created in database
7. Modifiers applied to settlement
8. Socket.IO broadcast to all players in world
9. Client updates UI
```

**API Endpoint**:

```typescript
// File: server/src/api/routes/structures.ts

POST /api/structures/create
Body: {
  settlementId: string;
  buildingType: string;
  name?: string;
  description?: string;
}

Response: {
  id: string;
  name: string;
  level: number;
  category: 'BUILDING' | 'EXTRACTOR';
  buildingType: string;
}
```

**Validation**:

- ✅ Settlement exists
- ✅ Player owns settlement
- ✅ Resources available
- ✅ Area/energy requirements met
- ❌ Prerequisites (future)
- ❌ Construction time (future)

---

### Feature 4: Storage Management

**Status**: ✅ Implemented

**Description**: Resource storage with capacity limits, waste tracking, and warnings.

**Implementation**:

```typescript
// File: server/src/game/storage-calculator.ts

export function calculateStorageCapacity(structures: Structure[]): number {
	const BASE_CAPACITY = 1000;
	const warehouseBonus = structures
		.filter((s) => s.name.includes('Warehouse'))
		.reduce((sum, s) => sum + 500 * s.level, 0);

	return BASE_CAPACITY + warehouseBonus;
}

export function clampToCapacity(
	resources: Resources,
	capacity: number
): { clamped: Resources; waste: Resources } {
	// Prevent resources from exceeding capacity
	// Track waste for analytics
}
```

**Warnings**:

- **80% Full**: Yellow alert, suggests building warehouse
- **100% Full**: Red alert, resources being wasted
- **Resource Low** (<10%): Alert for specific resource

**UI**:

- Capacity bars on settlement dashboard
- Waste notification toast
- Warning icons on resource counters

---

### Feature 5: World Generation

**Status**: ✅ Implemented

**Description**: Procedural world creation with biomes, resources, and terrain features.

**Process**:

```
1. Generate base elevation map (Perlin noise)
2. Apply precipitation patterns
3. Calculate temperature from latitude + elevation
4. Assign biomes based on temp + precipitation
5. Place primary resources by biome
6. Scatter special resources (rare)
7. Create tile records in database
```

**Performance**:

- Generation time: ~2-5 seconds for Medium world
- Database inserts: Batched in transactions
- Progress tracking: Status enum ('PENDING', 'GENERATING', 'READY', 'FAILED')

**API Endpoints**:

```typescript
POST /api/worlds/create
GET  /api/worlds/:id
GET  /api/worlds/:id/status
```

---

## Technical Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                       │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  SvelteKit Application (Vercel)                                           │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐  │  │
│  │  │  Admin UI           │  │  Game UI            │  │  Real-time State │  │  │
│  │  │  - REST API calls   │  │  - Socket.IO Client │  │  - Svelte Runes  │  │  │
│  │  │  - CRUD operations  │  │  - Game rendering   │  │  - $state        │  │  │
│  │  │  - Form actions     │  │  - Disaster alerts  │  │  - $derived      │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  └──────────────────┘  │  │
│  │  - SSR + Client-side Routing                                              │  │
│  │  - Skeleton UI + Tailwind CSS                                             │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
                 ↕ HTTP (REST)                    ↕ WebSocket (Socket.IO)
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              SERVER LAYER                                       │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  Node.js Server (Railway/Render)                                          │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐  │  │
│  │  │  Express REST API   │  │  Socket.IO Server   │  │  Game Loop (60Hz)│  │  │
│  │  │  - Admin endpoints  │  │  - Room management  │  │  ┌────────────┐  │  │  │
│  │  │  - CRUD operations  │  │  - Real-time events │  │  │ Resources  │  │  │  │
│  │  │  - Session auth     │  │  - Broadcasting     │  │  │ (60Hz)     │  │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  │  ├────────────┤  │  │  │
│  │                                                     │  │ Disasters  │  │  │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  │  │ (10Hz)     │  │  │  │
│  │  │  Disaster Manager   │  │  Construction Queue │  │  ├────────────┤  │  │  │
│  │  │  - Event scheduling │  │  - Time-based build │  │  │ Population │  │  │  │
│  │  │  - Warning system   │  │  - Queue management │  │  │ (10 min)   │  │  │  │
│  │  │  - Damage calc      │  │  - Progress updates │  │  └────────────┘  │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  └──────────────────┘  │  │
│  │  - TypeScript, Drizzle ORM, Custom Logger                                 │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
                            ↕ Database Queries (Drizzle ORM)
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE LAYER                                        │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL 17.5 (Railway/Render)                                         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────┐   │  │
│  │  │  Core Tables    │  │  Game State     │  │  Disaster & Events      │   │  │
│  │  │  - Account      │  │  - Settlement   │  │  - DisasterEvent        │   │  │
│  │  │  - Profile      │  │  - Structure    │  │  - ConstructionQueue    │   │  │
│  │  │  - World        │  │  - Population   │  │  - DisasterHistory      │   │  │
│  │  │  - Server       │  │  - Storage      │  │  - PlayerReputation     │   │  │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────────────┘   │  │
│  │  - Migrations, Indexes, Constraints                                       │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend**:

- **Framework**: SvelteKit 2.x
- **Language**: TypeScript
- **UI Library**: Skeleton UI v4.2.2 (migrating)
- **Styling**: Tailwind CSS v4
- **Real-time**: Socket.IO Client
- **State Management**: Svelte 5 Runes ($state, $derived)
- **Testing**: Vitest, Playwright
- **Deployment**: Vercel

**Backend**:

- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 17.5
- **ORM**: Drizzle ORM
- **Real-time**: Socket.IO Server
- **Authentication**: Session-based (httpOnly cookies)
- **Logging**: Custom logger with Sentry integration
- **Testing**: Vitest
- **Deployment**: Railway/Render

**Infrastructure**:

- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry (errors), custom analytics
- **Database Hosting**: Railway/Render PostgreSQL

### Database Schema Overview

**Core Tables** _(Implemented)_:

```sql
-- Authentication & Accounts
Account (id, email, passwordHash, userAuthToken, role)
Profile (id, username, picture, accountId)

-- Game World
Server (id, name, hostname, port, status)
World (id, name, serverId, seed, size, status, templateType)
Tile (id, worldId, x, y, tileType, biome, resources, quality, specialResource)

-- Player Progress
ProfileServerData (profileId, serverId, joinedAt)
Settlement (id, playerProfileId, worldId, tileId, name, resilience)
SettlementStorage (id, settlementId, food, water, wood, stone, ore, capacity)
SettlementPopulation (id, settlementId, currentPopulation, happiness, lastGrowthTick)

-- Structures & Buildings
SettlementStructure (id, settlementId, tileId, slotPosition, category, type, level, health, staffed)
StructureRequirements (id, area, solar, wind, food, water, wood, stone, ore)
StructureModifier (id, structureId, name, description, value)
```

**Disaster & Events Tables** _(Planned)_:

```sql
-- Disaster System
DisasterEvent (
  id TEXT PRIMARY KEY,
  worldId TEXT REFERENCES World(id),
  type TEXT, -- 'EARTHQUAKE', 'FLOOD', 'DROUGHT', etc.
  severity INTEGER, -- 0-100
  affectedRegion TEXT, -- For regional disasters
  affectedBiomes TEXT[], -- JSON array
  status TEXT, -- 'SCHEDULED', 'WARNING', 'IMPACT', 'AFTERMATH', 'RESOLVED'
  scheduledAt TIMESTAMP,
  warningIssuedAt TIMESTAMP,
  impactStartedAt TIMESTAMP,
  impactEndedAt TIMESTAMP,
  warningTime INTEGER, -- seconds
  impactDuration INTEGER, -- seconds
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

DisasterHistory (
  id TEXT PRIMARY KEY,
  settlementId TEXT REFERENCES Settlement(id),
  disasterId TEXT REFERENCES DisasterEvent(id),
  casualties INTEGER,
  structuresDamaged INTEGER,
  structuresDestroyed INTEGER,
  resourcesLost JSONB, -- { food: 100, water: 50, ... }
  resilienceGained INTEGER,
  timestamp TIMESTAMP
);

-- Construction System
ConstructionQueue (
  id TEXT PRIMARY KEY,
  settlementId TEXT REFERENCES Settlement(id),
  structureType TEXT,
  startedAt TIMESTAMP,
  completesAt TIMESTAMP,
  resourcesCost JSONB, -- { wood: 100, stone: 50, ... }
  status TEXT, -- 'QUEUED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'
  position INTEGER, -- Queue position (0-2 = active, 3+ = queued)
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

**Multiplayer Tables** _(Planned)_:

```sql
-- Trading System
TradeOffer (
  id TEXT PRIMARY KEY,
  fromPlayerId TEXT REFERENCES Profile(id),
  toPlayerId TEXT REFERENCES Profile(id),
  offering JSONB, -- { food: 100, wood: 50, ... }
  requesting JSONB,
  status TEXT, -- 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'
  createdAt TIMESTAMP,
  expiresAt TIMESTAMP
);

-- Reputation System
PlayerReputation (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  worldId TEXT REFERENCES World(id),
  helpfulness INTEGER, -- 0-100
  reliability INTEGER,
  leadership INTEGER,
  innovation INTEGER,
  generosity INTEGER,
  responsiveness INTEGER,
  sustainability INTEGER,
  exploration INTEGER,
  mentorship INTEGER,
  resilience INTEGER,
  cooperation INTEGER,
  stewardship INTEGER,
  consistency INTEGER,
  versatility INTEGER,
  overall INTEGER, -- Weighted average
  resourcesGifted INTEGER,
  disastersHelped INTEGER,
  projectsCompleted INTEGER,
  playersRescued INTEGER,
  npcQuestsCompleted INTEGER,
  updatedAt TIMESTAMP
);

-- Guild System
Guild (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE,
  worldId TEXT REFERENCES World(id),
  leaderId TEXT REFERENCES Profile(id),
  maxMembers INTEGER DEFAULT 50,
  storagePolicy TEXT, -- 'CONTRIBUTION_BASED', 'OFFICER_APPROVAL', etc.
  guildReputation INTEGER,
  createdAt TIMESTAMP
);

GuildMember (
  id TEXT PRIMARY KEY,
  guildId TEXT REFERENCES Guild(id),
  playerId TEXT REFERENCES Profile(id),
  role TEXT, -- 'LEADER', 'OFFICER', 'MEMBER'
  joinedAt TIMESTAMP
);

-- Alliance System
Alliance (
  id TEXT PRIMARY KEY,
  name TEXT,
  type TEXT, -- 'PERSONAL', 'GUILD', 'DISASTER_RESPONSE'
  createdAt TIMESTAMP,
  expiresAt TIMESTAMP -- NULL for permanent
);

AllianceMember (
  id TEXT PRIMARY KEY,
  allianceId TEXT REFERENCES Alliance(id),
  playerId TEXT REFERENCES Profile(id),
  guildId TEXT REFERENCES Guild(id), -- NULL if personal
  joinedAt TIMESTAMP
);

-- NPC Settlement System
NPCSettlement (
  id TEXT PRIMARY KEY,
  name TEXT,
  worldId TEXT REFERENCES World(id),
  tileId TEXT REFERENCES Tile(id),
  settlementType TEXT, -- 'FARMING_VILLAGE', 'MINING_TOWN', etc.
  population INTEGER,
  resources JSONB,
  specialization TEXT,
  uniqueTech TEXT, -- Technology ID they can teach
  createdAt TIMESTAMP
);

NPCRelationship (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  npcSettlementId TEXT REFERENCES NPCSettlement(id),
  relationshipLevel INTEGER, -- 0-100
  completedQuests INTEGER,
  lastInteraction TIMESTAMP
);

-- Research/Technology System
Technology (
  id TEXT PRIMARY KEY,
  name TEXT,
  description TEXT,
  cost JSONB, -- { wood: 500, ore: 200, ... }
  prerequisites TEXT[], -- Array of technology IDs
  unlocks TEXT[], -- Array of structure types or features
  researchTime INTEGER, -- seconds
  createdAt TIMESTAMP
);

ResearchProgress (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  technologyId TEXT REFERENCES Technology(id),
  progress INTEGER, -- 0-100 percentage
  startedAt TIMESTAMP,
  completedAt TIMESTAMP
);
```

**Performance Indexes** _(Critical)_:

```sql
-- Existing Indexes
CREATE INDEX idx_settlement_player ON Settlement(playerProfileId);
CREATE INDEX idx_settlement_world ON Settlement(worldId);
CREATE INDEX idx_tile_world ON Tile(worldId);
CREATE INDEX idx_tile_position ON Tile(worldId, x, y);
CREATE INDEX idx_structure_settlement ON SettlementStructure(settlementId);

-- Disaster System Indexes
CREATE INDEX idx_disaster_world ON DisasterEvent(worldId);
CREATE INDEX idx_disaster_status ON DisasterEvent(status);
CREATE INDEX idx_disaster_scheduled ON DisasterEvent(scheduledAt) WHERE status = 'SCHEDULED';
CREATE INDEX idx_disaster_active ON DisasterEvent(worldId, status) WHERE status IN ('WARNING', 'IMPACT', 'AFTERMATH');
CREATE INDEX idx_disaster_history_settlement ON DisasterHistory(settlementId);

-- Construction System Indexes
CREATE INDEX idx_construction_settlement ON ConstructionQueue(settlementId);
CREATE INDEX idx_construction_status ON ConstructionQueue(status);
CREATE INDEX idx_construction_active ON ConstructionQueue(settlementId, status) WHERE status = 'IN_PROGRESS';

-- Multiplayer Indexes
CREATE INDEX idx_trade_from ON TradeOffer(fromPlayerId);
CREATE INDEX idx_trade_to ON TradeOffer(toPlayerId);
CREATE INDEX idx_trade_status ON TradeOffer(status);
CREATE INDEX idx_reputation_player_world ON PlayerReputation(playerId, worldId);
CREATE INDEX idx_guild_world ON Guild(worldId);
CREATE INDEX idx_guild_member_player ON GuildMember(playerId);
CREATE INDEX idx_npc_relationship_player ON NPCRelationship(playerId);
CREATE INDEX idx_research_player ON ResearchProgress(playerId);
```

### API Structure

**REST API** (`/api/*`):

```
/auth
  POST /register    - Create account
  POST /login       - Authenticate
  POST /logout      - End session

/players
  GET  /:id         - Get player info
  PUT  /:id         - Update player
  DELETE /:id       - Delete player (admin)

/worlds
  GET  /            - List worlds
  POST /            - Create world (admin)
  GET  /:id         - Get world details
  POST /:id/generate - Start world generation

/settlements
  GET  /            - List player's settlements
  POST /            - Create settlement
  GET  /:id         - Get settlement details
  PUT  /:id         - Update settlement

/structures
  GET  /:id         - Get structure details
  POST /create      - Build structure
  POST /:id/upgrade - Upgrade structure
  DELETE /:id       - Demolish structure
  POST /:id/repair  - Repair damaged structure (planned)

/tiles
  GET  /:id         - Get tile details
  GET  /world/:worldId/available - List unclaimed tiles in world

/disasters (planned)
  GET  /world/:worldId/active    - Get active disasters
  GET  /world/:worldId/history   - Get disaster history
  POST /settlement/:id/prepare   - Activate disaster preparations

/construction (planned)
  GET  /settlement/:id/queue     - Get construction queue
  POST /settlement/:id/build     - Add to construction queue
  POST /queue/:id/cancel         - Cancel queued construction
  POST /queue/:id/reorder        - Change queue priority

/guilds (planned)
  GET  /world/:worldId           - List guilds in world
  POST /                         - Create guild
  GET  /:id                      - Get guild details
  POST /:id/join                 - Join guild
  POST /:id/leave                - Leave guild
  POST /:id/invite               - Invite player
  POST /:id/kick                 - Kick member (officer+)

/alliances (planned)
  GET  /player/:playerId         - Get player's alliances
  POST /                         - Create alliance
  POST /:id/join                 - Join alliance
  POST /:id/leave                - Leave alliance

/npc (planned)
  GET  /world/:worldId           - List NPC settlements
  GET  /:id                      - Get NPC details
  GET  /:id/quests               - Available quests
  POST /:id/quest/:questId/start - Start quest
  POST /:id/quest/:questId/complete - Complete quest

/trade (planned)
  GET  /player/:playerId/offers  - Get trade offers
  POST /                         - Create trade offer
  POST /:id/accept               - Accept offer
  POST /:id/reject               - Reject offer
  POST /:id/cancel               - Cancel own offer

/research (planned)
  GET  /player/:playerId/available - Available technologies
  GET  /player/:playerId/progress  - Research in progress
  POST /start                      - Start researching
  POST /:id/complete               - Complete research
```

**Socket.IO Events** (see [Section 6.2 Event System](#62-event-system-implemented--planned-expansions))

### Communication Patterns

#### Admin Operations (client → server REST API):

```typescript
// User management
GET/PUT/DELETE /api/players/:id

// World/server management
/api/worlds, /api/servers

// Uses SvelteKit form actions + server-side fetch
// Session cookie authentication
```

#### Game Operations (client ↔ server Socket.IO):

```typescript
// Real-time resource updates
'resource-tick' (server → client, every second)

// Player actions
'collect-resources', 'build-structure' (client → server)

// World state synchronization
'game-state', 'state-update' (server → client)

// Room-based broadcasting (players in same world)
```

### Data Flow Examples

#### Example 1: Building a Structure

```
1. Client UI: User clicks "Build Farm" button
2. SvelteKit Action: Form submission triggers buildStructure action
3. REST API Call: Server-side fetch to POST /api/structures/create
4. Server Validation: Express endpoint validates resources, updates DB
5. Database Update: New SettlementStructure + ConstructionQueue record
6. Socket.IO Broadcast: Server emits 'construction-started' to world
7. Client Update: Socket listener updates local state, re-renders UI
```

#### Example 2: Disaster Warning → Impact → Recovery

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: WARNING (2-4 hours before impact)                 │
├─────────────────────────────────────────────────────────────┤
│ 1. Disaster Scheduler: 15-minute probability check OR      │
│    scheduled event reaches warning threshold                │
│                                                             │
│ 2. Server: DisasterEvent.status = 'WARNING'                │
│    INSERT INTO DisasterEvent (...)                         │
│                                                             │
│ 3. Socket.IO Broadcast: 'disaster-warning' → all players   │
│    in affected region                                       │
│    - disaster type, severity, time remaining               │
│    - recommended actions                                    │
│                                                             │
│ 4. Client UI: Display warning banner, countdown timer      │
│    Enable emergency actions:                               │
│    - Activate shelters                                      │
│    - Rush construction                                      │
│    - Request ally aid                                       │
│                                                             │
│ 5. Player Actions (optional):                              │
│    Socket.IO 'activate-shelter' → Server                   │
│    Server: Update settlement state, start resource consume │
│    Socket.IO 'shelter-activated' → Client (confirmation)   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: IMPACT (5 min - 2 hours)                          │
├─────────────────────────────────────────────────────────────┤
│ 1. Timer Reaches Zero:                                     │
│    DisasterEvent.status = 'IMPACT'                         │
│    DisasterEvent.impactStartedAt = NOW()                   │
│                                                             │
│ 2. Socket.IO Broadcast: 'disaster-impact-start' → world    │
│                                                             │
│ 3. Client UI: Show impact animation, disable some actions  │
│    Still allow: send aid, redistribute resources           │
│                                                             │
│ 4. Game Loop (10Hz, every 10 minutes):                     │
│    For each affected settlement:                           │
│      a. Calculate preparedness (shelters, warnings, etc.)  │
│      b. Apply damage formula:                              │
│         damage = (Severity - Preparedness) ± 20%           │
│      c. Update structure health progressively              │
│      d. Calculate casualties (unsheltered population)      │
│      e. UPDATE SettlementStructure SET health = ...        │
│      f. UPDATE Settlement SET population = ...             │
│      g. Socket.IO 'structure-damaged' → affected players   │
│      h. Socket.IO 'casualties-report' → affected players   │
│                                                             │
│ 5. Every 10 Minutes During Impact:                         │
│    Socket.IO 'disaster-damage-update' → world              │
│    - progress percentage                                    │
│    - cumulative damage stats                               │
│                                                             │
│ 6. Impact Phase Ends:                                      │
│    DisasterEvent.status = 'AFTERMATH'                      │
│    DisasterEvent.impactEndedAt = NOW()                     │
│    INSERT INTO DisasterHistory (...)                       │
│    Socket.IO 'disaster-impact-end' → world                 │
│    - final casualty count                                   │
│    - structures damaged/destroyed                           │
│    - resources lost                                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: AFTERMATH (24 hours - 30 days)                    │
├─────────────────────────────────────────────────────────────┤
│ 1. Immediate (First 48 Hours):                             │
│    - Emergency repair discount active (50% cheaper)        │
│    - Elevated emigration chance (every 10 min checks)      │
│    - Happiness penalty applied (-10 to -50)                │
│    - Socket.IO 'disaster-aftermath' → affected players     │
│                                                             │
│ 2. Every Hour During Aftermath:                            │
│    - Process happiness recovery (+5/day with Relief Center)│
│    - UPDATE SettlementPopulation SET happiness = ...       │
│    - Socket.IO 'population-growth' → affected players      │
│                                                             │
│ 3. After 24 Hours:                                         │
│    - NPC settlements offer assistance quests               │
│    - Socket.IO 'npc-offer-assistance' → affected players   │
│                                                             │
│ 4. After 30 Days:                                          │
│    - DisasterEvent.status = 'RESOLVED'                     │
│    - Grant resilience bonus (+5)                           │
│    - UPDATE Settlement SET resilience = resilience + 5     │
│    - Check achievements (disaster survival milestones)     │
│    - Socket.IO 'disaster-resolved' → affected players      │
└─────────────────────────────────────────────────────────────┘
```

#### Example 3: Emergency Aid Between Allies

```
1. Disaster Impact Active: Settlement A being damaged
2. Settlement B (ally): Player clicks "Send Emergency Aid"
3. Client → Socket.IO: 'send-emergency-aid' event
   { fromSettlementId, toSettlementId, resources }
4. Server Validation:
   - Check alliance exists (Alliance Pavilion required)
   - Check resources available in Settlement B
   - Deduct resources from Settlement B storage
5. Server → Database:
   UPDATE SettlementStorage (Settlement B) - deduct
   UPDATE SettlementStorage (Settlement A) + add
6. Socket.IO Broadcast:
   'emergency-aid-sent' → Settlement B
   'emergency-aid-received' → Settlement A
7. Reputation Update:
   UPDATE PlayerReputation (Settlement B owner)
   SET helpfulness += 10
8. Client UI Updates:
   Settlement A: Show "Aid received from [Player B]" notification
   Settlement B: Show "Aid sent successfully" confirmation
```

### Architecture Decisions & Rationale

#### Decision 1: 60Hz Resources, 10Hz Disasters

**Choice**: Different processing frequencies for different systems

**Rationale**:

- Resources change constantly (every tick) and need smooth updates
- Disasters are slower events (minutes/hours) with less frequent calculations
- Processing disasters at 60Hz would waste CPU on unchanged state
- 10Hz (every 6 ticks) provides responsive updates without performance cost

**Trade-offs**:

- Slightly more complex game loop logic
- Need to track tick counts for different intervals
- **Benefit**: Can handle 100+ settlements with active disasters without lag

#### Decision 2: Hybrid Disaster Scheduling

**Choice**: Random probability checks + pre-scheduled world events

**Rationale**:

- **Regional disasters (random)**: Creates unpredictability, emergent gameplay
- **World-scale disasters (scheduled)**: Allows for dramatic build-up, coordination
- Probability checks every 15 minutes allow multiple disasters per hour while preventing spam
- Pre-scheduling enables long warning periods (7 days for Megaquake)

**Trade-offs**:

- Two systems to maintain and balance
- **Benefit**: Regional disasters feel organic, world events feel epic

#### Decision 3: Gradual Damage (Every 10 Minutes)

**Choice**: Apply damage progressively during impact, not instantly

**Rationale**:

- Creates tension and drama (players watch buildings deteriorate)
- Allows mid-disaster reactions (send aid, redistribute resources)
- More realistic (disasters don't instantly destroy everything)
- Reduces perception of "nothing I can do" helplessness

**Trade-offs**:

- More UI updates needed
- State management complexity (partial damage)
- **Benefit**: Engaging gameplay, opportunities for heroic rescues

#### Decision 4: Cooperative PvE Focus

**Choice**: No warfare, no PvP combat, pure cooperative disaster survival

**Rationale**:

- Differentiate from other strategy games (most have PvP)
- Encourage positive community interactions
- Reduce toxicity and griefing
- Disasters provide challenge without player conflict
- Guilds/alliances are cooperative, not competitive

**Trade-offs**:

- Lose some competitive players
- Need strong PvE content to maintain engagement
- **Benefit**: Welcoming community, unique gameplay loop, accessible to casual players

#### Decision 5: Server Authority

**Choice**: All game logic on server, client is "dumb display"

**Rationale**:

- Prevent cheating (client can't manipulate resources)
- Single source of truth (server state is always correct)
- Easier to maintain consistency across players
- WebSocket broadcasting ensures synchronized state

**Trade-offs**:

- Network latency can affect perceived responsiveness
- Server load higher than client-side prediction
- **Benefit**: Cheat-proof, perfectly synchronized multiplayer

#### Decision 6: Time-Based Construction

**Choice**: Buildings take real-world time to complete (minutes to days)

**Rationale**:

- Creates strategic planning (prepare for disasters in advance)
- Pacing mechanism (can't spam structures)
- Persistent progression (check back to see completion)
- Emergency construction (2x speed) adds meaningful choice

**Trade-offs**:

- New players may feel slow progression
- Requires queue management UI
- **Benefit**: Strategic depth, encourages return visits

#### Decision 7: Active vs Passive Upkeep

**Choice**: Hybrid model - Active for disaster/research, Passive for guild/specialization

**Rationale**:

- **Active (disaster structures)**: Players control costs by toggling on/off
- **Passive (guild/specialization)**: Committed choice, can't cheese by disabling
- Disaster structures optional (toggle when needed)
- Specialization structures permanent (commitment matters)

**Trade-offs**:

- More complex resource consumption logic
- **Benefit**: Flexibility for disaster prep, commitment for long-term choices

---

## Content & Balance

### Resource Balance Table

| Resource | Base Rate | Common Uses         | Storage Priority | Abundance        |
| -------- | --------- | ------------------- | ---------------- | ---------------- |
| Food     | 2.0/tick  | Population, Trading | High             | High (grassland) |
| Water    | 1.5/tick  | Population, Farming | High             | Medium           |
| Wood     | 1.0/tick  | Construction, Fuel  | Medium           | High (forest)    |
| Stone    | 0.8/tick  | Buildings, Walls    | Medium           | Medium           |
| Ore      | 0.5/tick  | Tools, Weapons      | Low              | Low (mountains)  |

---

### Disaster Balance

#### Disaster Frequency Rates

**By World Template** (Regional Disasters):
| Template | Check Frequency | Probability per Hour | Expected Disasters per Region |
|----------|-----------------|---------------------|-------------------------------|
| **Rare Mode** | Every hour | 0.5% (0.005) | 1 every 7-14 days |
| **Normal Mode** | Every hour | 1.5% (0.015) | 1 every 3-7 days |
| **Frequent Mode** | Every hour | 4.0% (0.04) | 1 every 1-3 days |

**Note**: Probabilities are per region, not per world. Larger worlds with more regions will see more total disasters, but any individual settlement's region maintains the same frequency.

**World-Scale Disasters** (Pre-Scheduled):

- **First World Event**: 100 hours after world creation
- **Subsequent Events**: Every 30-60 days (randomized)
- **Late Game Frequency**: Every 15-30 days (after 500+ hours world time)

#### Disaster Severity Scale

| Severity         | Range  | Casualties (Unsheltered) | Structure Damage   | Happiness Impact | Description                                 |
| ---------------- | ------ | ------------------------ | ------------------ | ---------------- | ------------------------------------------- |
| **Minor**        | 0-25   | 0-5% population          | 5-15% health loss  | -10 happiness    | Small inconvenience, minimal lasting impact |
| **Moderate**     | 26-50  | 5-15% population         | 15-35% health loss | -20 happiness    | Significant damage, requires repair effort  |
| **Major**        | 51-75  | 15-30% population        | 35-60% health loss | -30 happiness    | Heavy damage, substantial casualties        |
| **Catastrophic** | 76-100 | 30-60% population        | 60-90% health loss | -50 happiness    | Devastating impact, long recovery period    |

**Severity Formula** (for random disasters):

```
Base Severity = 20 + (rand(0, 60)) // Random 20-80 range

World Template Modifier:
- Mild:          Base × 0.7  (14-56 severity)
- Normal:        Base × 1.0  (20-80 severity)
- Catastrophic:  Base × 1.3  (26-104, capped at 100)

Biome Vulnerability Modifier:
- Resistant biome:  Severity × 0.8
- Neutral biome:    Severity × 1.0
- Vulnerable biome: Severity × 1.2

Final Severity = min(100, Base × Template × Biome)
```

#### Structure Damage Calculation

**Base Damage Formula**:

```
Net Damage = (Disaster Severity - Settlement Preparedness) ± 20% variance

Where Preparedness = sum of:
- Shelter capacity coverage:     +0 to +30 (10% coverage = +3)
- Warning systems active:        +5 to +15 (basic to advanced)
- Disaster-specific defenses:    +10 to +30 (relevant structures)
- Fortress specialization:       +30 (if specialized)
- Resilience score:              +0 to +20 (5 resilience = +1)

Variance = ±20% random (prevents perfect prediction)

Example:
Severity 60 earthquake, Preparedness 30
Net = (60 - 30) ± 20% = 30 ± 6 = 24-36% damage
```

**Structure Health Impact**:

```
Health Loss = Net Damage × (1 - Structure Resistance)

Structure-Specific Resistances:
- SEISMIC_FOUNDATION:    -60% earthquake damage
- FIRE_RESISTANT_WOOD:   -70% fire damage
- FORTRESS:              -30% all damage
- STORM_BARRIER:         -60% flood/tsunami damage
- ADVANCED_GREENHOUSE:   -40% drought damage
- DEEP_MINING_COMPLEX:   +40% earthquake vulnerability (negative resistance)
```

**Casualty Calculation**:

```
Base Casualties = (Unsheltered Population) × (Severity / 100) × Disaster Multiplier

Disaster Type Multipliers:
- Earthquake:      1.0 (standard)
- Flood:           0.8 (warning time helps)
- Wildfire:        0.9 (visible approach)
- Plague:          1.2 (spreads over time)
- Tsunami:         1.5 (devastating to coastal)
- Drought:         0.6 (slow-acting, allows response)

Casualties Saved by Hospital:
Final Casualties = Base × (1 - Hospital Save Rate)

Hospital Save Rates:
- No hospital:              0% saved
- Hospital (no supplies):   0% saved
- Hospital Level 1:         50% saved (if herbs/water/food available)
- Hospital Level 3:         65% saved
- Hospital Level 5:         75% saved
```

#### Repair Cost Multipliers

**By Disaster Type** (Cost per 10% health restored):
| Disaster Type | Cost Multiplier | Reasoning |
|---------------|-----------------|-----------|
| **Fire** | 0.15 (15%) | Localized damage, easy to repair |
| **Storm** | 0.20 (20%) | Water damage, roof repairs |
| **Drought** | 0.20 (20%) | Infrastructure stress, cracking |
| **Earthquake** | 0.25 (25%) | Foundation cracks, structural |
| **Flood** | 0.30 (30%) | Water + mud + structural damage |
| **Tornado** | 0.35 (35%) | Scattered debris, widespread damage |
| **Tsunami** | 0.40 (40%) | Water + debris + foundation damage |
| **Catastrophic** | 0.50 (50%) | Extreme damage, may be cheaper to rebuild |

**Repair Cost Formula**:

```
Repair Cost = Original Structure Cost × Disaster Multiplier × (Health to Restore / 10)

Example:
Hospital: { wood: 500, stone: 300, ore: 100 }
Earthquake damage: 30% health lost
Cost = { wood: 500, stone: 300, ore: 100 } × 0.25 × 3
     = { wood: 375, stone: 225, ore: 75 }
     = 75% of original cost to repair 30% damage
```

**Emergency Repair Discount**:

```
Available: 48 hours after disaster impact ends
Discount: 50% off repair costs
Rationale: Encourage rapid recovery, simulate emergency response efficiency

Example (same hospital):
Normal repair: { wood: 375, stone: 225, ore: 75 }
Emergency: { wood: 188, stone: 113, ore: 38 }
```

**Passive Repair** (Automatic, if Workshop exists):

```
Rate: 1% health per hour
Cost: FREE
Limitation: Only works on structures above 20% health
Rationale: Slow recovery without player intervention
```

---

### Construction Time Balance

#### Complete Construction Time Table

**Tier 1: Basic Structures** (0-5 minutes)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| TENT | 0 | Instant | { wood: 10 } | 0 |
| FARM | 180 | 3 minutes | { wood: 20, stone: 10 } | 2 |
| LUMBER_MILL | 180 | 3 minutes | { wood: 20, stone: 10 } | 2 |
| QUARRY | 180 | 3 minutes | { wood: 20, stone: 10 } | 3 |
| MINE | 240 | 4 minutes | { wood: 30, stone: 20 } | 3 |
| STORAGE | 300 | 5 minutes | { wood: 40, stone: 20 } | 0 |

**Tier 2: Intermediate Structures** (5-30 minutes)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| HOUSE | 600 | 10 minutes | { wood: 50, stone: 20 } | 0 |
| WORKSHOP | 900 | 15 minutes | { wood: 60, stone: 60, ore: 30 } | 2 |
| MARKETPLACE | 1800 | 30 minutes | { wood: 120, stone: 80 } | 0 |
| NPC_EMBASSY | 1200 | 20 minutes | { wood: 600, stone: 400, ore: 200 } | 0 |
| TRADE_CARAVAN_STATION | 1200 | 20 minutes | { wood: 400, stone: 300, ore: 100 } | 0 |

**Tier 3: Advanced Structures** (30min - 4 hours)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| TOWN_HALL | 3600 | 1 hour | { wood: 200, stone: 150, ore: 50 } | 0 |
| RESEARCH_LAB | 5400 | 1.5 hours | { wood: 500, stone: 400, ore: 200 } | 5 |
| HOSPITAL | 7200 | 2 hours | { wood: 500, stone: 300, ore: 100 } | 3 |
| LIBRARY | 3600 | 1 hour | { wood: 400, stone: 300 } | 0 |
| RELIEF_CENTER | 4800 | 1.3 hours | { wood: 400, stone: 250 } | 0 |
| DISASTER_COMMAND_CENTER | 14400 | 4 hours | { wood: 800, stone: 600, ore: 300 } | 0 |

**Tier 4: Disaster Defense** (2-8 hours)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| EMERGENCY_SHELTER | 7200 | 2 hours | { wood: 300, stone: 200 } | 0 |
| WATCHTOWER | 10800 | 3 hours | { wood: 200, stone: 150 } | 2 |
| SEISMOLOGY_STATION | 21600 | 6 hours | { wood: 600, stone: 500, ore: 300 } | 3 |
| METEOROLOGY_CENTER | 21600 | 6 hours | { wood: 600, stone: 500, ore: 300 } | 3 |
| NPC_GUEST_QUARTERS | 7200 | 2 hours | { wood: 300, stone: 200 } | 0 |

**Tier 5: Guild & Specialization** (12 hours - 30 days)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| GUILD_HEADQUARTERS | 86400 | 24 hours | { wood: 1000, stone: 800, ore: 300 } | 0 |
| GUILD_OUTPOST | 7200 | 2 hours | { wood: 200, stone: 150 } | 0 |
| GUILD_WORKSHOP | 43200 | 12 hours | { wood: 600, stone: 500, ore: 200 } | 0 |
| GUILD_MONUMENT | 2592000 | 30 days | { wood: 5000, stone: 5000, ore: 2000 } | 0 |
| ALLIANCE_PAVILION | 28800 | 8 hours | { wood: 800, stone: 600, ore: 200 } | 0 |
| ADVANCED_GREENHOUSE | 43200 | 12 hours | { wood: 1200, stone: 800, ore: 300 } | 0 |
| DEEP_MINING_COMPLEX | 57600 | 16 hours | { wood: 1500, stone: 1000, ore: 500 } | 0 |
| FORTRESS | 86400 | 24 hours | { wood: 800, stone: 2000, ore: 800 } | 0 |
| GRAND_MARKET | 43200 | 12 hours | { wood: 1000, stone: 800, ore: 600 } | 0 |
| ADVANCED_ACADEMY | 57600 | 16 hours | { wood: 1500, stone: 1200, ore: 800 } | 0 |

#### Construction Speed Modifiers

**Workshop Bonus**:

```
Speed Increase: +10% faster construction (0.9x time)
Applies to: All structures
Stacks: Yes (multiple workshops stack, max +30% at 3+ workshops)

Example:
House normally 600 seconds (10 min)
With 1 Workshop: 540 seconds (9 min)
With 3 Workshops: 420 seconds (7 min)
```

**Guild Workshop Bonus** (For guild projects only):

```
Speed Increase: +20% faster construction (0.8x time)
Applies to: Guild-specific structures (Guild Workshop, Monument, etc.)
Stacks with: Regular workshop bonus

Example:
Guild Monument normally 2,592,000 seconds (30 days)
With Guild Workshop: 2,073,600 seconds (24 days)
```

**Emergency Construction** (During disaster warning/aftermath):

```
Available: 24 hours before disaster + 72 hours after
Speed: 2x faster (0.5x time)
Cost: 2.5x resource cost
Applies to: Disaster response structures only
  - Emergency Shelter
  - Hospital
  - Relief Center
  - Housing (post-disaster only)

Example:
Emergency Shelter normally 7200 seconds (2 hours), cost { wood: 300, stone: 200 }
Emergency mode: 3600 seconds (1 hour), cost { wood: 750, stone: 500 }
```

#### Construction Queue Rules

```
Max Simultaneous: 3 structures building at once
Max Queue Size: 10 structures waiting
Queue Management:
  - Can reorder queue anytime (drag and drop)
  - Can cancel queued items (100% refund if not started)
  - Cannot cancel in-progress (50% refund if cancelled)
  - Emergency constructions jump queue (become active immediately)

Per-Settlement Queues:
  - Each settlement has independent queue
  - Cannot share workers between settlements
  - Population must be available at build start
```

#### Upgrade Time & Costs

**Upgrade Time Formula**:

```
Upgrade Time = Base Construction Time × 0.5

Example:
House base time: 600 seconds (10 min)
Upgrade time: 300 seconds (5 min) per level
```

**Upgrade Cost Formula**:

```
Level N Cost = Base Cost × (1.5 ^ (N - 1))

Example: House
Level 1: { wood: 50, stone: 20 }           (base cost)
Level 2: { wood: 75, stone: 30 }           (1.5x)
Level 3: { wood: 113, stone: 45 }          (2.25x)
Level 4: { wood: 169, stone: 68 }          (3.38x)
Level 5: { wood: 254, stone: 102 }         (5.06x)
```

---

### Resource Consumption Balance

#### Population Consumption (Per Capita Per Tick)

**Base Rates** (60 ticks/second):

```
Food:  0.005 units per person per tick  = 18 units/hour
Water: 0.010 units per person per tick  = 36 units/hour

Daily Consumption (24 hours):
Food:  432 units per person per day
Water: 864 units per person per day

Settlement of 100 population:
Food:  43,200 units/day  = 1800 units/hour
Water: 86,400 units/day  = 3600 units/hour
```

**Important Design Note**: 
- **Food and Water** are survival resources consumed continuously by population
- **Wood, Stone, and Ore** are stockpiled building materials - NOT consumed over time
- Building materials are only spent when constructing or upgrading structures
- This creates two distinct resource economies:
  - **Survival Economy**: Food/Water for population maintenance
  - **Construction Economy**: Wood/Stone/Ore for infrastructure development

#### Structure Maintenance (REMOVED)

**Previous Design** (No longer implemented):
~~Wood, stone, and ore maintenance costs have been removed~~

**Current Design**:
- Structures do NOT consume resources as passive upkeep
- Building materials are permanent investments (no maintenance decay)
- Only construction/upgrade actions consume wood/stone/ore
- This simplifies resource management and makes building decisions more strategic

#### Guild & Social Structure Upkeep (Future Feature)

**Design Note**: Guild structures will follow the same consumption model:
- Food/Water consumption for NPC staff or visiting members
- Wood/Stone/Ore only spent on construction/upgrades
- No passive material decay or maintenance costs

**Proposed Consumption** (Food/Water only):
| Structure | Food/Hour | Water/Hour | Notes |
|-----------|-----------|------------|-------|
| **Guild HQ** | 10 | 20 | Main guild base with NPC staff |
| **Guild Outpost** | 5 | 10 | Smaller facilities |
| **Guild Workshop** | 15 | 30 | Active crafting operations |
| **Alliance Pavilion** | 10 | 20 | Coordination hub |

**Construction Costs**: Wood/Stone/Ore spent once during building, no ongoing material costs
| **NPC Embassy** | 5 | 5 | - | - | - | Diplomatic relations |

**Design Note**: Guild structures have meaningful but manageable upkeep. A guild with HQ + 5 outposts + workshop costs ~75 food, ~42 wood, ~5 ore per hour total across all members.

#### Specialization Structure Upkeep (Passive)

**Per Hour Consumption**:
| Specialization | Food | Water | Wood | Stone | Ore | Benefit | Drawback |
|----------------|------|-------|------|-------|-----|---------|----------|
| **Agricultural** (Greenhouse) | 20 | 30 | 10 | - | - | +50% food/herb production | -30% ore, -20% stone |
| **Mining** (Deep Mining) | 30 | 40 | - | - | 10 | +60% ore, +40% stone | -20% food, +30% water consume |
| **Defensive** (Fortress) | 40 | - | - | 20 | 10 | +30% disaster resistance | -15% all production |
| **Trade** (Grand Market) | 25 | - | 15 | - | - | +25% trade discount | -20% resource production |
| **Research** (Academy) | 35 | - | 20 | - | 15 | +50% research speed | -25% resource production |

**Specialization Philosophy**: High commitment (can't easily switch), significant bonuses, notable drawbacks, meaningful upkeep costs

#### Active Consumption (Disaster Response Structures)

**During Activation** (Per Hour):
| Structure | When Active | Food | Water | Wood | Ore | Effect |
|-----------|-------------|------|-------|------|-----|--------|
| **Emergency Shelter** | Sheltering population | 5 | 10 | - | - | Per hour, protects 50 people |
| **Watchtower** | Monitoring enabled | 10 | - | - | - | Advance warning when toggled on |
| **Meteorology Center** | Weather monitoring | 15 | - | - | 5 | Weather disaster warnings |
| **Seismology Station** | Seismic monitoring | 15 | - | - | 5 | Earthquake warnings |
| **Disaster Command** | Coordinating response | 20 | - | 10 | 5 | Command center during disasters |

**Hospital Treatment** (Per Casualty):

```
Resources consumed per person treated:
Herbs: 2 units
Water: 5 units
Food:  3 units

Treatment Duration: 24 hours post-disaster

Example:
50 casualties, Hospital Level 3 (saves 65%)
Treated: 33 people (65% of 50)
Total cost: { herbs: 66, water: 165, food: 99 }
If resources insufficient: Hospital effectiveness reduced proportionally
```

**Relief Center Distribution** (Post-Disaster):

```
Active: 48 hours after disaster impact ends
Distribution per hour:
Food:  50 units
Water: 100 units

Effect: +20 happiness (stabilizes post-disaster morale)
Total 48hr cost: { food: 2400, water: 4800 }
```

**NPC Guest Quarters Hosting** (Per NPC Per Day):

```
Food:  20 units
Water: 20 units
Duration: 7-14 days per NPC visit
Capacity: 3 NPCs simultaneously (base)

Cost for 3 NPCs over 10 days:
Food:  600 units
Water: 600 units

Benefit: Production/research bonuses, relationship gains
```

#### Research Structure Consumption (Active)

**During Active Research** (Per Hour):
| Structure | Food | Wood | Ore | Effect |
|-----------|------|------|-----|--------|
| **Research Lab** | 10 | 5 | 2 | Required for research, base speed |
| **Library** | 5 | 3 | - | +20% research speed when active |
| **Advanced Academy** | 35 | 20 | 15 | +50% research speed (specialization) |

**Total Research Costs**:

```
Example: Researching "Advanced Shelter Tech" (10 hour research)
With Research Lab + Library:
Food:  150 units (10 + 5 per hour × 10 hours)
Wood:  80 units (5 + 3 per hour × 10 hours)
Ore:   20 units (2 per hour × 10 hours)

Player Choice: Can pause research to save resources
```

#### Emergency & Disaster Costs

**Rush Construction** (Emergency Mode):

```
Resource Cost: 2.5x normal construction cost
Speed: 2x faster (0.5x time)
Available: 24hr before + 72hr after disaster

Example: Emergency Shelter
Normal: { wood: 300, stone: 200 } in 2 hours
Emergency: { wood: 750, stone: 500 } in 1 hour
```

**Structure Repair** (See Disaster Balance section for formulas):

```
Cost varies by:
- Disaster type (15%-50% of original cost per 10% health)
- Health to restore
- Emergency discount window (50% off first 48 hours)
```

**Resource Redistribution** (Between Own Settlements):

```
Cost: 10% of transferred amount (transport loss)
Time: Based on distance (1 hour per 100 tiles)

Example:
Transfer 1000 food from Settlement A to Settlement B (200 tiles apart)
Cost: 100 food lost in transit (10%)
Time: 2 hours
Arrives: 900 food
```

**Emergency Aid to Allies**:

```
Cost: Resources sent (no additional cost)
Benefit: +10 reputation, +20 relationship with recipient
Requirement: Alliance Pavilion at sender

Example:
Send 500 food, 1000 water to ally during disaster
Cost: Exactly { food: 500, water: 1000 } from your storage
Benefit: Ally receives full amount, your reputation increases
```

### Population Balance

**Growth Curve**:

```
Population 0-50:   Fast growth (4% per hour at 100 happiness)
Population 50-200: Medium growth (2% per hour)
Population 200+:   Slow growth (1% per hour)
```

**Immigration Rates**:

```
Happiness > 90: 30% chance per 10min check
Happiness > 80: 20% chance
Happiness > 75: 10% chance
Happiness < 75: 0% chance
```

**Emigration Rates**:

```
Happiness < 20: 30% chance per 10min check
Happiness < 30: 20% chance
Happiness < 35: 10% chance
Happiness > 35: 0% chance
```

---

### Structure Health & Repair System

#### Health Thresholds & Performance Effects

**Structure Health States**:

```typescript
interface HealthEffects {
	pristine: {
		range: '95-100%';
		effectiveness: 1.0; // 100% performance
		label: 'Pristine';
		visual: 'No damage indicators';
	};
	excellent: {
		range: '80-94%';
		effectiveness: 0.95; // 95% performance
		label: 'Excellent Condition';
		visual: 'Minor wear visible';
	};
	good: {
		range: '60-79%';
		effectiveness: 0.85; // 85% performance
		label: 'Good Condition';
		visual: 'Some damage, functional';
	};
	damaged: {
		range: '40-59%';
		effectiveness: 0.6; // 60% performance
		label: 'Damaged';
		visual: 'Visible cracks, smoke';
	};
	poor: {
		range: '20-39%';
		effectiveness: 0.25; // 25% performance
		label: 'Poor Condition';
		visual: 'Heavy damage, unstable';
	};
	critical: {
		range: '1-19%';
		effectiveness: 0.1; // 10% performance
		label: 'Critical';
		visual: 'Near collapse, debris';
	};
	destroyed: {
		range: '0%';
		effectiveness: 0.0; // Non-functional
		label: 'Destroyed';
		visual: 'Rubble only';
	};
}
```

**Performance Impact Examples**:

```
Farm at 100% health: Produces 100 food/hour
Farm at 85% health:  Produces 85 food/hour  (excellent condition)
Farm at 60% health:  Produces 51 food/hour  (good condition)
Farm at 40% health:  Produces 24 food/hour  (damaged)
Farm at 20% health:  Produces 5 food/hour   (poor condition)
Farm at 10% health:  Produces 1 food/hour   (critical)
Farm at 0% health:   Produces 0 food/hour   (destroyed)

Hospital at 50% health: Saves only 30% of casualties (instead of 50%)
Shelter at 30% health:  Capacity reduced to 15 people (instead of 50)
Watchtower at 40% health: Warning time reduced to 24 min (instead of 1 hour)
```

**Repair Priority Recommendations**:

```
1. Critical structures (0-19% health): Repair immediately or demolish
2. Poor condition (20-39% health): Repair soon to avoid further degradation
3. Damaged (40-59% health): Plan repair when resources available
4. Good/Excellent (60-94% health): Can wait, passive repair sufficient
5. Pristine (95-100% health): No action needed
```

#### Structure Damage Display

**Visual Indicators**:

```
Health Range | Color | Icon | Animation
-------------|-------|------|------------
95-100%      | Green | ✓    | None
80-94%       | Green | ⚠    | None
60-79%       | Yellow| ⚠    | None
40-59%       | Orange| ⚠    | Slight smoke
20-39%       | Red   | ⚠    | Smoke, cracks
1-19%        | Red   | ⚠⚠   | Heavy smoke, debris
0%           | Gray  | ✗    | Rubble pile
```

**Tooltip Information** (On Hover):

```
┌───────────────────────────────────────┐
│ Farm #1                               │
├───────────────────────────────────────┤
│ Health: 73% (Good Condition)          │
│ Effectiveness: 85% (-15% production)  │
│                                       │
│ Damage Source: Earthquake (2 days ago)│
│                                       │
│ Repair Cost:                          │
│   Wood: 150                           │
│   Stone: 90                           │
│                                       │
│ Repair Time: Instant (with Workshop)  │
│                                       │
│ [Repair Now] [Passive Repair: 27hrs] │
└───────────────────────────────────────┘
```

---

### World Template Modifiers

#### Template Types & Settings

**1. SURVIVAL MODE** (Hardcore Realism):

```
Magic Level: NONE
Difficulty: HARDCORE

Resource Settings:
- Abundance: SCARCE
- Depletion Enabled: Yes
- Depletion Rate: 1.5x faster
- Production Multiplier: 0.7x
- Consumption Multiplier: 1.3x

Disaster Settings:
- Frequency: FREQUENT (4% per hour)
- Severity Multiplier: 1.2x
- Warning Time: -25% (harder to prepare)

Special Features:
- Special Resources: Disabled
- NPC Settlements: Limited (fewer available)

Population:
- Growth Rate: 0.8x slower
- Emigration: 1.5x more likely
- Happiness: -10 base penalty

Target Audience: Hardcore strategy fans, simulation enthusiasts
```

**2. STANDARD MODE** (Balanced Experience) - **DEFAULT**:

```
Magic Level: LOW
Difficulty: NORMAL

Resource Settings:
- Abundance: NORMAL
- Depletion Enabled: Yes
- Depletion Rate: 1.0x (0.1% per hour extraction)
- Production Multiplier: 1.0x
- Consumption Multiplier: 1.0x

Disaster Settings:
- Frequency: NORMAL (1.5% per hour)
- Severity Multiplier: 1.0x
- Warning Time: Standard (2-4 hours base)

Special Features:
- Special Resources: Enabled
- NPC Settlements: Normal density

Population:
- Growth Rate: 1.0x
- Emigration: Standard rates
- Happiness: No modifiers

Target Audience: Most players, recommended for first playthrough
```

**3. RELAXED MODE** (Casual Building):

```
Magic Level: LOW
Difficulty: CASUAL

Resource Settings:
- Abundance: ABUNDANT
- Depletion Enabled: No (infinite resources)
- Depletion Rate: N/A
- Production Multiplier: 1.5x
- Consumption Multiplier: 0.7x

Disaster Settings:
- Frequency: RARE (0.5% per hour)
- Severity Multiplier: 0.7x (milder disasters)
- Warning Time: +50% (more time to prepare)

Special Features:
- Special Resources: Enabled
- NPC Settlements: High density

Population:
- Growth Rate: 1.3x faster
- Emigration: 0.5x less likely
- Happiness: +10 base bonus

Target Audience: Casual players, builders, social/cooperative focus
```

**4. FANTASY MODE** (High Magic):

```
Magic Level: HIGH
Difficulty: NORMAL

Resource Settings:
- Abundance: NORMAL
- Depletion Enabled: Yes (with regeneration)
- Depletion Rate: 0.5x slower
- Regeneration Rate: 2.0x (resources slowly regenerate)
- Production Multiplier: 1.2x
- Consumption Multiplier: 0.9x

Disaster Settings:
- Frequency: NORMAL (1.5% per hour)
- Severity Multiplier: 1.0x
- Warning Time: Standard
- Types: Includes magical disasters (mana storms, etc.)

Special Features:
- Special Resources: Enhanced (magical variants)
- NPC Settlements: Includes mystical settlements
- Unique Mechanics: Enchantments, magical structures

Population:
- Growth Rate: 1.1x
- Emigration: Standard rates
- Happiness: Magical bonuses available

Target Audience: Fantasy fans, creative gameplay
```

**5. APOCALYPSE MODE** (Extreme Challenge):

```
Magic Level: LOW
Difficulty: EXTREME

Resource Settings:
- Abundance: EXTREME_SCARCITY
- Depletion Enabled: Yes
- Depletion Rate: 2.0x faster
- Production Multiplier: 0.5x
- Consumption Multiplier: 1.5x

Disaster Settings:
- Frequency: CONSTANT (8% per hour + guaranteed weekly disasters)
- Severity Multiplier: 1.5x
- Warning Time: -50% (very short warnings)
- World-Scale Disasters: More frequent (every 7-14 days)

Special Features:
- Special Resources: Very rare
- NPC Settlements: Desperate, need constant aid
- Solo Play: Disabled (guilds/alliances required)

Population:
- Growth Rate: 0.5x slower
- Emigration: 2.0x more likely
- Happiness: -20 base penalty
- Morale: Constant stress

Requirements:
- Minimum 10 players per world
- Mandatory guild membership
- Requires Discord/voice coordination

Target Audience: Elite players, guilds seeking ultimate challenge
```

#### Custom Template Builder

**Player-Configurable Settings**:

```
Base Template: Choose from 5 presets
Then customize:

Resources:
- Abundance: Slider (0.5x to 2.0x)
- Depletion: On/Off + Rate slider
- Production: Slider (0.5x to 1.5x)
- Consumption: Slider (0.7x to 1.5x)

Disasters:
- Frequency: Slider (0.2% to 8% per hour)
- Severity: Slider (0.5x to 2.0x)
- Warning Time: Slider (-50% to +100%)

Features:
- Special Resources: On/Off
- NPC Density: Low/Normal/High
- Magic Level: None/Low/High

Population:
- Growth Rate: Slider (0.5x to 1.5x)
- Happiness Modifier: Slider (-20 to +20)

Restrictions:
- Some combinations locked (e.g., can't have extreme disasters + infinite resources)
- Achievements disabled on custom templates
```

---

### Late Game Balance Goals

#### Three-Pillar Optimization Framework

The late game requires mastery of three distinct but interconnected systems:

**Pillar 1: RESERVES** (Quantitative Stockpiling)

```
Goal: Maintain sufficient resource reserves to survive extended disasters

Metrics:
- Food Reserves: X days of population consumption
- Water Reserves: X days of population consumption
- Construction Materials: Enough to rebuild Y critical structures
- Medical Supplies: Herbs/water/food for Z casualties

Progression:
Early Game (0-50 hours):  1-2 days reserves (survival buffer)
Mid Game (50-200 hours):  3-5 days reserves (comfortable safety)
Late Game (200-500 hours): 7-10 days reserves (disaster preparation)
End Game (500+ hours):     14+ days reserves (apocalypse ready)

Calculation:
Reserve Days = Total Storage / Daily Consumption Rate

Example Settlement (100 population):
Daily consumption: 1800 food/hour × 24 = 43,200 food/day
Storage capacity: 300,000 food (with warehouses)
Reserve days: 300,000 / 43,200 = 6.9 days ✓ Late game ready

Challenges:
- Storage capacity limits (need many warehouses)
- Waste if production exceeds consumption
- Opportunity cost (resources not invested in growth)
```

**Pillar 2: DIVERSIFICATION** (Disaster Coverage)

```
Goal: Have defenses for all disaster types in your biome

Metrics:
- Disaster Types Covered: % of possible disasters you can survive
- Defensive Structure Count: # of disaster-specific defenses built
- Shelter Capacity: % of population that can be protected
- Warning Coverage: % of disasters you receive advance warning for

Progression:
Early Game:   1-2 disaster types covered (basic shelters only)
Mid Game:     3-4 disaster types covered (shelters + some warnings)
Late Game:    5-6 disaster types covered (comprehensive defense)
End Game:     All disaster types covered (fortress-level preparation)

Example Settlement in Coastal Biome:
Vulnerable to: Tsunami, Hurricane, Flood, Earthquake (4 types)

Coverage Checklist:
☑ Emergency Shelters (3) - Protects 150 population
☑ Watchtower (1) - 1 hour advance warning (all types)
☑ Storm Barrier - 60% reduction to tsunami/hurricane/flood damage
☑ Seismic Foundation - 60% reduction to earthquake damage
☑ Hospital (Level 3) - Saves 65% of casualties
☑ Relief Center - Post-disaster recovery
☑ Meteorology Center - 3 hour advance warning (weather disasters)
☑ Seismology Station - 2 hour advance warning (seismic disasters)

Result: 100% disaster type coverage ✓ End game ready

Challenges:
- High construction costs (expensive defensive structures)
- Long build times (6+ hours for advanced defenses)
- Cannot cover ALL disasters in ALL biomes (must prioritize)
```

**Pillar 3: EFFICIENCY** (Resource Optimization)

```
Goal: Maximize output per resource invested, minimize waste

Metrics:
- Production per Capita: Resources produced per population
- Waste Percentage: % of production lost to capacity limits
- Structure Utilization: % of structures at optimal performance
- Consumption Efficiency: Population sustained per resource unit

Progression:
Early Game:   50-60% efficiency (learning, experimenting)
Mid Game:     65-75% efficiency (optimized basic production)
Late Game:    80-90% efficiency (advanced optimization)
End Game:     95%+ efficiency (perfect balance achieved)

Calculation:
Efficiency Score = (Actual Production / Theoretical Max) × (1 - Waste%)

Example Settlement:
Theoretical max food production: 1000 food/hour (all farms optimal)
Actual production: 920 food/hour (8% structure damage)
Waste: 2% (occasionally hit storage cap)
Efficiency = (920 / 1000) × (1 - 0.02) = 0.92 × 0.98 = 90.16% ✓ Late game

Optimization Strategies:
- Upgrade structures to max level (reduce per-unit cost)
- Specialize settlements (focus on specific resources)
- Maintain structure health above 80% (minimal performance loss)
- Balance production with consumption (minimize waste)
- Use multiple settlements to distribute production
- Implement just-in-time resource transfers

Challenges:
- Requires careful planning and monitoring
- Disasters disrupt optimization (damage structures)
- Trade-offs between efficiency and resilience
```

#### End-Game Progression Milestones

**Milestone 1: Regional Dominance** (200+ hours)

```
Requirements:
- 3+ settlements in different biomes
- Total population: 500+
- Average 5-day reserves across all settlements
- 75%+ disaster coverage in home biome
- 80%+ efficiency rating

Unlocks:
- Eligible for guild leadership
- Can host world-scale disaster coordination
- Access to tier 3 guild structures
```

**Milestone 2: Disaster Master** (500+ hours)

```
Requirements:
- Survived 25+ disasters with <10% casualties each
- 10-day reserves maintained for 30 consecutive days
- 90%+ disaster coverage (all types in your biomes)
- 85%+ efficiency rating
- Assisted 10+ allies during disasters

Unlocks:
- "Disaster Master" cosmetic title
- Access to advanced defensive structures
- Reduced disaster impact (-10% severity permanently)
- Can mentor new players (official status)
```

**Milestone 3: Three-Pillar Mastery** (1000+ hours)

```
Requirements:
- 14+ day reserves across all settlements
- 100% disaster coverage (all possible threats defended)
- 95%+ efficiency rating maintained for 60 days
- Participated in 5+ world-scale disaster responses
- Led 3+ successful cooperative projects

Unlocks:
- "Resilience Legend" cosmetic title
- Monument construction ability (prestige structures)
- Permanent +20% disaster warning time
- Access to end-game cooperative content
```

#### End-Game Cooperative Challenges

**World Wonder Projects** (Requires guild coordination):

```
Project: Construct massive cooperative structures
Requirements:
- Guild with 25+ members
- Combined resource contribution: 50,000+ per resource type
- 60-day construction period (real-time)
- All members must maintain 90%+ efficiency during construction

Examples:
- Great Observatory: +50% disaster warning time for entire world
- Fortress of Ages: -20% disaster severity for region
- Academy of Knowledge: +30% research speed for all guild members
- Monument of Resilience: Cosmetic prestige, world-famous landmark

Rewards: Permanent world-wide benefits, legendary cosmetic titles
```

**Apocalypse Survival Events** (World-scale mandatory):

```
Trigger: After 1000+ hours world time
Frequency: Once every 60-90 days
Duration: 12-24 hours real-time

Event: Catastrophic world-wide disaster
Requirements:
- ALL players must contribute to defense
- World-wide resource pool: 100,000+ per resource
- Simultaneous coordination across time zones
- 80%+ of active players must participate

Success: World survives, all participants get legendary rewards
Failure: Permanent world-wide debuff (-30% production for 60 days)

Design Goal: Ultimate test of server-wide cooperation
```

#### Balance Philosophy Summary

```
Early Game (0-50 hours):
Focus: Learning mechanics, survival, experimentation
Challenge: Resource scarcity, learning disaster mechanics
Goal: Establish stable first settlement

Mid Game (50-200 hours):
Focus: Expansion, optimization, cooperation
Challenge: Managing multiple settlements, disaster diversity
Goal: Build reserves, diversify defenses

Late Game (200-500 hours):
Focus: Mastery, efficiency, mentorship
Challenge: Balancing three pillars simultaneously
Goal: Achieve 95%+ efficiency while maintaining resilience

End Game (500+ hours):
Focus: Cooperative challenges, world-scale events
Challenge: Perfect optimization under extreme pressure
Goal: Server-wide coordination, legendary achievements

Design Principle:
"Players should never feel they've 'beaten' the game, but always
have meaningful progression toward greater resilience and efficiency.
Cooperation becomes increasingly valuable, culminating in mandatory
world-scale events that require the entire server to succeed."
```

---

## User Experience

### Onboarding Flow

**New Player Tutorial** (Future Implementation):

```
1. Welcome screen with game overview
2. Account creation
3. World selection explanation
4. First settlement placement (guided)
5. Build first structure (guided)
6. Understand resource production
7. Check population needs
8. Set first trade (when implemented)
```

### UI/UX Principles

1. **Information Hierarchy**: Most critical info at top
2. **Real-time Feedback**: Visual indicators for all actions
3. **Progressive Disclosure**: Hide complexity until needed
4. **Responsive Design**: Works on desktop and mobile
5. **Accessibility**: WCAG 2.1 AA compliance

### Screen Layouts

**Settlement Dashboard**:

```
┌─────────────────────────────────────────────────────┐
│ Settlement Name              [⚙️ Settings]          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  📊 Resources                 👥 Population         │
│  ├─ Food: 1,234 / 5,000      ├─ Current: 150       │
│  ├─ Water: 890 / 5,000       ├─ Capacity: 200      │
│  ├─ Wood: 2,100 / 5,000      ├─ Happiness: 75% 😊  │
│  ├─ Stone: 450 / 5,000       └─ Growth: +2.1%/hr   │
│  └─ Ore: 89 / 5,000                                │
│                                                     │
│  🏗️ Structures (12)          ⚡ Production          │
│  ├─ Houses: 5                ├─ Food: +50/min      │
│  ├─ Farms: 3                 ├─ Water: +30/min     │
│  └─ Warehouses: 2            └─ Wood: +20/min      │
│                                                     │
│  [➕ Build Structure]  [🗺️ View Map]  [💱 Trade]    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

### Disaster UI/UX Flows

#### Disaster Warning Display

**Warning Banner** (Appears at top of screen):

```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ EARTHQUAKE WARNING - SEVERITY: MAJOR (60)                │
│ Impact in: 1h 23m 45s                                       │
│ Affected Region: Coastal Plains                             │
│                                                              │
│ [View Details] [Prepare Defenses] [Request Aid] [Dismiss]   │
└─────────────────────────────────────────────────────────────┘
```

**Warning Details Modal**:

```
┌─────────────────────────────────────────────────────────────┐
│ Earthquake Warning                                     [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Severity: 60 (Major)                                       │
│  Type: Earthquake                                           │
│  Time Until Impact: 1h 23m 45s                              │
│  Affected Settlements: Settlement A, Settlement B           │
│                                                             │
│  ⚠️ Preparedness Assessment:                                │
│  ├─ Shelter Capacity: 45% (68/150 population)              │
│  ├─ Warning Systems: ✓ Watchtower Active                   │
│  ├─ Defenses: ✓ Seismic Foundation (60% reduction)         │
│  └─ Estimated Damage: 15-25% (with current prep)           │
│                                                             │
│  💡 Recommended Actions:                                    │
│  ☐ Activate Emergency Shelters (Cost: 5 food, 10 water/hr) │
│  ☐ Build Additional Shelter (Emergency: 1hr, 750W 500S)    │
│  ☐ Request Aid from Allies (2 available)                   │
│  ☐ Redistribute Resources to safe settlements               │
│                                                             │
│  [Activate All Shelters] [Emergency Build] [Request Aid]    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Countdown Timer Widget** (Persistent, minimizable):

```
┌─────────────────────────────┐
│ ⚠️ EARTHQUAKE IN 1:23:45    │
│ Severity: 60 (Major)        │
│ [Details] [Minimize]        │
└─────────────────────────────┘
```

#### Disaster Impact UI

**Impact Phase Banner**:

```
┌─────────────────────────────────────────────────────────────┐
│ 🔴 EARTHQUAKE IN PROGRESS - DO NOT PANIC                    │
│ Duration: 15 minutes remaining                               │
│ Current Damage: 18 structures affected                       │
│ Casualties: 12 (Hospital treating)                           │
│                                                              │
│ [View Real-Time Updates] [Send Emergency Aid to Allies]      │
└─────────────────────────────────────────────────────────────┘
```

**Real-Time Damage Feed** (Scrolling log):

```
┌─────────────────────────────────────────────────────────────┐
│ Disaster Impact Feed                                   [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 14:23:15 - Farm #2 damaged (73% → 54% health)              │
│ 14:23:10 - Hospital treating 8 casualties...               │
│ 14:23:05 - Emergency Shelter #1 full (50/50 protected)     │
│ 14:23:00 - Watchtower damaged (85% → 62% health)           │
│ 14:22:55 - Warehouse #3 damaged (90% → 71% health)         │
│ 14:22:50 - Relief Center distributing supplies...          │
│ 14:22:45 - Ally "PlayerB" sent 500 food, 1000 water        │
│                                                             │
│ [Pause Auto-Scroll] [Export Log]                           │
└─────────────────────────────────────────────────────────────┘
```

**Structure Damage Visualization** (On settlement map):

```
Farm #1:     🟢 ████████████████████ 100% (Pristine)
Farm #2:     🟡 ████████████░░░░░░░░ 54% (Damaged)
Hospital:    🟢 ████████████████░░░░ 82% (Excellent)
Shelter #1:  🟠 ████████░░░░░░░░░░░░ 41% (Damaged)
Watchtower:  🟡 ████████████░░░░░░░░ 62% (Good)
Warehouse:   🟢 ██████████████░░░░░░ 71% (Good)

Legend: 🟢 Good | 🟡 Damaged | 🟠 Poor | 🔴 Critical | ⚫ Destroyed
```

#### Post-Disaster Recovery UI

**Aftermath Summary Modal**:

```
┌─────────────────────────────────────────────────────────────┐
│ Earthquake Aftermath Report                            [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Impact Duration: 15 minutes                                │
│  Severity: 60 (Major)                                       │
│                                                             │
│  📊 Damage Summary:                                         │
│  ├─ Population: 150 → 138 (12 casualties)                  │
│  │   └─ Hospital saved 8 casualties (65% save rate)        │
│  ├─ Structures Damaged: 18                                  │
│  │   ├─ Critical (0-19%): 0                                │
│  │   ├─ Poor (20-39%): 2                                   │
│  │   └─ Damaged (40-59%): 5                                │
│  └─ Resources Lost: 230 food, 150 water (damaged storage)  │
│                                                             │
│  💰 Repair Costs (Emergency Discount: 48hr):               │
│  Normal: 3,450 wood, 2,100 stone, 750 ore                  │
│  Emergency: 1,725 wood, 1,050 stone, 375 ore (50% off!)    │
│                                                             │
│  🎁 Aid Received:                                           │
│  ├─ Ally "PlayerB": 500 food, 1000 water                   │
│  └─ NPC "Farming Village": 250 food                        │
│                                                             │
│  📈 Resilience Gained: +5 (Total: 35)                      │
│  🏆 Achievement Progress: "Disaster Survivor" 8/25          │
│                                                             │
│  [Repair All (Emergency)] [Request More Aid] [Close]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Repair Priority Interface**:

```
┌─────────────────────────────────────────────────────────────┐
│ Structure Repair Manager                               [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Sort by: [Priority ▼] | Filter: [All ▼] | Emergency: 47h   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🔴 CRITICAL - Repair Immediately                    │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ (No structures in critical state)                   │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🟠 POOR - Repair Soon                               │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ ☐ Farm #2 (32% health) - 60% production loss        │   │
│ │   Cost: 150W, 90S | Emergency: 75W, 45S             │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ☐ Emergency Shelter #1 (28% health) - Capacity: 14  │   │
│ │   Cost: 225W, 150S | Emergency: 113W, 75S           │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🟡 DAMAGED - Plan Repairs                           │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ ☐ Watchtower (62% health) - Warning: 37min          │   │
│ │   Cost: 190W, 143S | Emergency: 95W, 72S            │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ☐ Warehouse #3 (71% health) - 85% effectiveness     │   │
│ │   Cost: 116W, 58S | Emergency: 58W, 29S             │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ... (3 more damaged structures)                     │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ☑ Auto-select critical and poor structures                 │
│ Selected: 2 structures                                      │
│ Total Cost: 375W, 240S (Emergency: 188W, 120S)             │
│                                                             │
│ [Repair Selected] [Emergency Repair All] [Cancel]           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Construction Queue UI

**Construction Queue Panel** (In settlement view):

```
┌─────────────────────────────────────────────────────────────┐
│ 🏗️ Construction Queue                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Active (3/3):                                               │
│ ├─ [▓▓▓▓▓▓▓▓░░░░░░░░] Hospital (65% - 42m remaining)        │
│ ├─ [▓▓▓▓▓▓▓▓▓▓▓▓░░░░] Farm #4 (78% - 8m remaining)          │
│ └─ [▓▓░░░░░░░░░░░░░░] Watchtower (12% - 2h 38m remaining)   │
│                                                             │
│ Queued (3/10):                                              │
│ 1. ☰ Emergency Shelter (2 hours, 300W 200S) [Reorder][✕]   │
│ 2. ☰ House #6 (10 minutes, 50W 20S) [Reorder][✕]           │
│ 3. ☰ Library (1 hour, 400W 300S) [Reorder][✕]              │
│                                                             │
│ [➕ Add to Queue] [Build Now (Emergency)]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Emergency Construction Modal** (During disaster warning):

```
┌─────────────────────────────────────────────────────────────┐
│ Emergency Construction Available                       [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ⚠️ Disaster in 1h 23m - Build critical structures faster!  │
│                                                             │
│ Emergency Shelter:                                          │
│ Normal: 2 hours, Cost: 300 wood, 200 stone                  │
│ Emergency: 1 hour, Cost: 750 wood, 500 stone (2.5x)        │
│                                                             │
│ Benefits:                                                   │
│ ✓ 2x faster construction (jumps queue)                     │
│ ✓ Completes before disaster impact                         │
│ ✓ Protects 50 additional population                        │
│                                                             │
│ Cost Analysis:                                              │
│ Extra cost: 450 wood, 300 stone                             │
│ Value: Potentially saves 50 lives                           │
│                                                             │
│ Available Resources:                                        │
│ Wood: 2,100 / 5,000 ✓                                       │
│ Stone: 450 / 5,000 ✓                                        │
│                                                             │
│ [Emergency Build] [Normal Build] [Cancel]                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Cooperative Gameplay UI

#### Alliance & Aid System

**Alliance Panel**:

```
┌─────────────────────────────────────────────────────────────┐
│ 🤝 Alliances & Cooperation                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Active Alliances (3):                                       │
│ ├─ PlayerB (Allied) - Last active: 2h ago                  │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ ├─ PlayerC (Trusted) - Currently Online                    │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ └─ GuildName (Guild Alliance) - 15 members online          │
│    └─ [Guild Chat] [View Members] [Leave Guild]            │
│                                                             │
│ Recent Activity:                                            │
│ ├─ PlayerB sent you 500 food, 1000 water (2h ago)          │
│ ├─ You sent PlayerC 200 wood (5h ago)                      │
│ └─ GuildName completed "Fortress of Ages" project          │
│                                                             │
│ Alliance Pavilion Bonus:                                    │
│ ✓ 10% trade discount with allies                           │
│ ✓ Shared disaster warnings                                 │
│ ✓ Emergency resource transfers                             │
│                                                             │
│ [Form New Alliance] [View Requests (2)]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Send Aid Modal**:

```
┌─────────────────────────────────────────────────────────────┐
│ Send Emergency Aid to PlayerB                          [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ PlayerB's Status:                                           │
│ 🔴 Under disaster: Earthquake (Impact phase)                │
│ Population: 120 (-18 casualties)                            │
│ Structures damaged: 22                                      │
│                                                             │
│ PlayerB's Needs (requested):                                │
│ 🌾 Food: 500 (for Relief Center)                           │
│ 💧 Water: 1000 (for Hospital + Relief)                     │
│ 🌿 Herbs: 20 (for Hospital treatment)                      │
│                                                             │
│ Your Available Resources:                                   │
│ 🌾 Food: 2,340 / 5,000                                     │
│ 💧 Water: 1,890 / 5,000                                    │
│ 🌿 Herbs: 45 / 100                                         │
│                                                             │
│ Send Amount:                                                │
│ Food:  [500 ▔▔▔▔▔▔▔▔▔▔] Max: 500                          │
│ Water: [1000 ▔▔▔▔▔▔▔▔▔▔] Max: 1000                         │
│ Herbs: [20 ▔▔▔▔▔▔▔▔▔▔] Max: 20                             │
│                                                             │
│ Impact:                                                     │
│ ✓ PlayerB receives resources immediately (no transport)    │
│ ✓ Your reputation +10                                       │
│ ✓ PlayerB relationship +20                                 │
│ ✓ Achievement progress: "Disaster Ally" +1                 │
│                                                             │
│ [Send Aid] [Send All Requested] [Cancel]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Request Aid Interface**:

```
┌─────────────────────────────────────────────────────────────┐
│ Request Emergency Aid                                  [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Your Situation:                                             │
│ 🔴 Earthquake aftermath - 18 casualties, 22 structures     │
│    damaged                                                  │
│                                                             │
│ Request Resources From:                                     │
│ ☑ All Active Allies (3)                                    │
│ ☐ Guild Members (15 online)                                │
│ ☐ Friendly NPC Settlements (2)                             │
│                                                             │
│ Requested Resources:                                        │
│ Food:  [500 ▔▔▔▔▔▔▔▔▔▔]                                    │
│ Water: [1000 ▔▔▔▔▔▔▔▔▔▔]                                   │
│ Herbs: [20 ▔▔▔▔▔▔▔▔▔▔]                                     │
│                                                             │
│ Message (optional):                                         │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Earthquake just hit, need resources for hospital      │ │
│ │ and relief center. Any help appreciated!              │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                             │
│ Note: Allies can see your situation and choose to help.    │
│ No penalties if they cannot assist.                        │
│                                                             │
│ [Send Request] [Cancel]                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Guild Interface

**Guild Overview Panel**:

```
┌─────────────────────────────────────────────────────────────┐
│ 🏰 [GUILD_EMBLEM] The Resilient                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Guild Info:                                                 │
│ ├─ Leader: PlayerA                                          │
│ ├─ Officers: PlayerB, PlayerC, PlayerD (3)                 │
│ ├─ Members: 42 / 50                                         │
│ ├─ Online: 15 members                                       │
│ └─ Reputation: 2,850 (Tier 3 - Elite)                      │
│                                                             │
│ Guild Structures:                                           │
│ ├─ Headquarters: Coastal Plains (Settlement A)             │
│ ├─ Outposts: 12 (distributed across world)                 │
│ ├─ Workshop: Active (bonus +20% project speed)             │
│ └─ Monument: In progress (24 days, 65% complete)           │
│                                                             │
│ Shared Storage (Contribution-Based Access):                 │
│ ├─ Food: 25,400 / 50,000                                   │
│ ├─ Water: 18,200 / 50,000                                  │
│ ├─ Wood: 32,100 / 50,000                                   │
│ ├─ Stone: 28,900 / 50,000                                  │
│ └─ Ore: 12,300 / 50,000                                    │
│                                                             │
│ Your Contribution: 3,450 resources (Withdraw limit: 5,175) │
│                                                             │
│ Active Projects (2):                                        │
│ ├─ Guild Monument [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65% (24 days left)  │
│ └─ Cooperative Research: Advanced Shelter Tech 80%         │
│                                                             │
│ [Guild Chat] [Contribute] [Withdraw] [View Projects]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Cooperative Project Interface**:

```
┌─────────────────────────────────────────────────────────────┐
│ Guild Project: Monument of Resilience                  [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Project Type: Cosmetic Prestige Structure                   │
│ Location: Guild Headquarters (Settlement A)                 │
│ Duration: 60 days real-time                                 │
│ Started: 36 days ago                                        │
│                                                             │
│ Progress: [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65% (24 days remaining)      │
│                                                             │
│ Resource Requirements:                                      │
│ Food:  32,500 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65%            │
│ Water: 28,900 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░] 58%            │
│ Wood:  35,600 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░] 71%            │
│ Stone: 40,200 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░] 80%            │
│ Ore:   18,750 / 50,000 [▓▓▓▓▓▓▓▓░░░░░░░░░░] 38%            │
│                                                             │
│ Top Contributors:                                           │
│ 1. PlayerA: 4,820 resources                                 │
│ 2. PlayerB: 4,150 resources                                 │
│ 3. PlayerC: 3,890 resources                                 │
│ ... You: 3,450 resources (Rank: 5/42)                      │
│                                                             │
│ Your Contribution:                                          │
│ Food:  [0 ▔▔▔▔▔▔▔▔▔▔] Available: 2,340                     │
│ Water: [0 ▔▔▔▔▔▔▔▔▔▔] Available: 1,890                     │
│ Wood:  [0 ▔▔▔▔▔▔▔▔▔▔] Available: 2,100                     │
│ Stone: [0 ▔▔▔▔▔▔▔▔▔▔] Available: 450                       │
│ Ore:   [0 ▔▔▔▔▔▔▔▔▔▔] Available: 89                        │
│                                                             │
│ Completion Rewards (All Guild Members):                     │
│ 🏆 Legendary cosmetic title: "Monument Builder"            │
│ 🎨 Prestige structure visible on world map                  │
│ ✨ +500 guild reputation                                    │
│                                                             │
│ [Contribute] [Contribute All Available] [Cancel]            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Notification System

**Notification Types & Priorities**:

**🔴 Critical (Modal popup, blocks gameplay)**:

- Disaster warning (first notification)
- Disaster impact started
- Settlement under attack (future warfare)
- Critical structure destroyed
- Population below 10

**🟠 High Priority (Banner + sound)**:

- Disaster aftermath report
- Emergency aid request from ally
- Construction complete (important buildings)
- Research complete
- Guild project milestone

**🟡 Medium Priority (Banner, dismissible)**:

- Resource storage at 80%
- Structure health below 40%
- Population happiness below 35%
- Immigration/emigration events
- NPC quest available

**🟢 Low Priority (Toast notification)**:

- Construction progress (25%, 50%, 75%)
- Resource milestones
- Achievement progress
- Guild member online/offline
- Chat messages

**Notification Center** (Persistent icon):

```
┌─────────────────────────────────────────────────────────────┐
│ 🔔 Notifications (8)                                   [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 🔴 2m ago - Earthquake aftermath: 12 casualties             │
│ 🟠 15m ago - Hospital construction complete                 │
│ 🟡 1h ago - Farm #2 health critical (18%)                   │
│ 🟡 2h ago - PlayerB sent emergency aid                      │
│ 🟢 3h ago - Population reached 150                          │
│ 🟢 4h ago - Guild monument 65% complete                     │
│ 🟢 5h ago - NPC quest: "Harvest Festival"                   │
│ 🟢 6h ago - Achievement: "Disaster Survivor" 8/25           │
│                                                             │
│ [Mark All Read] [Clear All] [Settings]                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

│ │
│ 📊 Resources 👥 Population │
│ ├─ Food: 1,234 / 5,000 ├─ Current: 150 │
│ ├─ Water: 890 / 5,000 ├─ Capacity: 200 │
│ ├─ Wood: 2,100 / 5,000 ├─ Happiness: 75% 😊 │
│ ├─ Stone: 450 / 5,000 └─ Growth: +2.1%/hr │
│ └─ Ore: 89 / 5,000 │
│ │
│ 🏗️ Structures (12) ⚡ Production │
│ ├─ Houses: 5 ├─ Food: +50/min │
│ ├─ Farms: 3 ├─ Water: +30/min │
│ └─ Warehouses: 2 └─ Wood: +20/min │
│ │
│ [➕ Build Structure] [🗺️ View Map] [💱 Trade] │
│ │
└─────────────────────────────────────────────────────┘

```

### Mobile & Responsive Design

**Compact Dashboard (Mobile View)**:

```

┌─────────────────────────┐
│ [☰] UNCHARTED LANDS [🔔]│
├─────────────────────────┤
│ 📦 Resources ▼ │
│ Food: 1,234 / 5,000 │
│ Water: 890 / 5,000 │
│ [View All ▼] │
├─────────────────────────┤
│ 👥 Population ▼ │
│ Current: 150 / 200 │
│ Happiness: 75% 😊 │
├─────────────────────────┤
│ 🏗️ Structures (12) ▼ │
│ Houses: 5 │
│ Farms: 3 │
│ [View All ▼] │
├─────────────────────────┤
│ ⚠️ EARTHQUAKE WARNING │
│ Impact in: 1h 23m │
│ [Details] [Prepare] │
└─────────────────────────┘

````

**Touch Interactions**:
- **Tap**: Select structure, open details
- **Long Press**: Quick actions menu (repair, upgrade, demolish)
- **Swipe Left**: Delete notification, cancel queued construction
- **Swipe Right**: Mark notification as read, accept aid request
- **Pinch-to-Zoom**: World map navigation
- **Drag**: Reorder construction queue, move structures (if allowed)

**Responsive Breakpoints**:
```javascript
{
  mobile: "320px - 767px",      // Single column, collapsible sections
  tablet: "768px - 1023px",     // Two columns, reduced spacing
  desktop: "1024px - 1919px",   // Full layout, standard spacing
  ultrawide: "1920px+"          // Extended layout, side panels
}
````

### Accessibility Features

**WCAG 2.1 AA Compliance**:

**Keyboard Navigation**:

- `Tab` / `Shift+Tab`: Navigate between interactive elements
- `Enter` / `Space`: Activate buttons, toggle checkboxes
- `Escape`: Close modals, cancel actions
- `Arrow Keys`: Navigate lists, adjust sliders
- `Home` / `End`: Jump to first/last item in lists
- `Ctrl+Home`: Return to main dashboard

**Screen Reader Support**:

```html
<!-- Disaster Warning Example -->
<div role="alert" aria-live="assertive" aria-atomic="true">
	<h2>Earthquake Warning</h2>
	<p>Severity: Major (60 out of 100)</p>
	<p>Impact in: 1 hour, 23 minutes, 45 seconds</p>
	<p>Affected region: Coastal Plains</p>
	<p>Preparedness: 65 out of 100. Good preparedness level.</p>
</div>

<!-- Structure Health Example -->
<div role="status" aria-live="polite">
	<h3>Farm Number 2</h3>
	<progress value="54" max="100" aria-label="Structure health"></progress>
	<p>Health: 54 percent. Damaged. Production reduced by 60 percent.</p>
</div>
```

**Visual Accessibility**:

- **Color Contrast**: 4.5:1 for normal text, 3:1 for large text
- **Color Blind Modes**:
  - Deuteranopia (red-green)
  - Protanopia (red-green)
  - Tritanopia (blue-yellow)
  - Monochromacy (grayscale)
- **Adjustable Font Sizes**: 100%, 125%, 150%, 175%, 200%
- **Focus Indicators**: 3px solid high-contrast outline on focused elements
- **Alternative Text Labels**: Toggle to show text labels alongside icons

**Reduced Motion**:

```css
@media (prefers-reduced-motion: reduce) {
	* {
		animation: none !important;
		transition: opacity 0.2s ease !important;
	}

	/* Disable disaster shake effects */
	.earthquake-effect {
		animation: none;
	}
}
```

**Customizable UI**:

- **High Contrast Mode**: Black/white/yellow color schemes
- **Dyslexia-Friendly Font**: OpenDyslexic font option
- **Simplified UI**: Reduce visual complexity, hide decorative elements
- **Notification Sound Volume**: 0% (mute) to 100%
- **Screen Reader Verbosity**: Brief (essential only) vs. Detailed (full descriptions)

### Information Architecture

**Navigation Hierarchy**:

```
Main Dashboard (Primary)
├─ Settlement View
│  ├─ Resources Panel
│  ├─ Population Panel
│  ├─ Structures Panel
│  ├─ Production Panel
│  └─ Construction Queue Panel
│
World Map (Secondary)
├─ Settlement Locations
├─ Resource Tiles
├─ Disaster Overlays
├─ Ally Settlements
└─ NPC Settlements
│
Cooperative (Secondary)
├─ Alliances
├─ Guild
├─ Trade
└─ Aid Requests
│
Progression (Tertiary)
├─ Research Tree
├─ Achievements
├─ Reputation & Stats
└─ Leaderboards
│
System (Utility)
├─ Settings
├─ Notifications
├─ Help & Tutorial
└─ Account Management
```

**Context-Sensitive Help**:

- **Hover Tooltips**: Brief description + keyboard shortcut
- **[?] Icon**: Opens detailed help modal with examples

Example Tooltips:

- "**Emergency Shelter**: Protects 50 population during disasters. Costs 5 food, 10 water per hour when active. Press 'S' to toggle shelter activation."
- "**Construction Queue**: Build up to 3 structures simultaneously. Queue up to 10 structures in advance. Drag to reorder queue."

**Global Search** (`Ctrl+K`):

- **Structures**: "Find Hospital" → Shows all hospitals + build option
- **Resources**: "Food production" → Shows all farms + production stats
- **Players**: "@PlayerB" → Opens player profile + aid interface
- **Help**: "How to repair structures" → Opens relevant help article
- **Commands**: "/build farm" → Opens build menu at Farm

### Performance & Loading States

**Loading Indicators**:

```
┌─────────────────────────────────┐
│     🌍 LOADING WORLD...         │
│                                 │
│  ████████░░░░░░░░░░░░ 50%      │
│                                 │
│  Generating terrain...          │
│  250,000 / 500,000 tiles        │
│                                 │
│  [Cancel]  [Run in Background]  │
└─────────────────────────────────┘
```

```
┌─────────────────────────────────┐
│   SYNCING GAME STATE...         │
│                                 │
│  ✓ Settlements                  │
│  ✓ Resources                    │
│  ⏳ Structures                   │
│  ⏳ Population                   │
│  ⏳ Active disasters             │
│                                 │
│  Almost ready...                │
└─────────────────────────────────┘
```

**Progressive Enhancement**:

1. **0-2 seconds**: Show dashboard skeleton (empty panels with loading spinners)
2. **2-3 seconds**: Display resources & population (from cached data if available)
3. **3-4 seconds**: Render structure list with basic stats
4. **4-5 seconds**: Connect to Socket.IO, enable live updates
5. **5+ seconds**: Load disaster overlays, guild data, secondary features

**Offline Support**:

```
┌─────────────────────────────────────┐
│  ⚠️ CONNECTION LOST                 │
│                                     │
│  You're offline. Changes will sync  │
│  when reconnected.                  │
│                                     │
│  Limited features available:        │
│  ✓ View settlements (cached)        │
│  ✓ Plan construction queue          │
│  ✓ Review disaster history          │
│  ✗ Build structures (requires sync) │
│  ✗ Send aid to allies               │
│                                     │
│  [Retry Connection]                 │
└─────────────────────────────────────┘
```

### Error Handling & User Feedback

**Error Display**:

**Validation Error**:

```
┌───────────────────────────────┐
│  ❌ Cannot Build Hospital     │
│                               │
│  Insufficient resources:      │
│  • Wood: 120 / 500 ❌         │
│  • Stone: 200 / 200 ✓         │
│  • Ore: 0 / 50 ❌             │
│                               │
│  Missing: 380 Wood, 50 Ore    │
│                               │
│  [Cancel]  [Trade for Wood]   │
└───────────────────────────────┘
```

**Network Error (Recoverable)**:

```
┌───────────────────────────────────┐
│  ⚠️ Action Failed                 │
│                                   │
│  Could not send aid to PlayerB    │
│  due to network issue.            │
│                                   │
│  Resources not deducted.          │
│                                   │
│  [Retry]  [Cancel]                │
└───────────────────────────────────┘
```

**Server Error (Critical)**:

```
┌──────────────────────────────────────┐
│  🔴 SERVER ERROR                     │
│                                      │
│  The game server encountered an      │
│  unexpected error.                   │
│                                      │
│  Your progress is saved.             │
│  Please refresh the page.            │
│                                      │
│  Error ID: ERR-2025-11-13-1234       │
│                                      │
│  [Refresh Page]  [Contact Support]   │
└──────────────────────────────────────┘
```

**Success Feedback**:

```
Toast notification (bottom-right, auto-dismiss):
┌─────────────────────────────────┐
│ ✓ Hospital construction started!│
│   (2 hours)                     │
└─────────────────────────────────┘
```

### User Onboarding & Tutorials

**Interactive Tutorial**:

**Step 1: Welcome**

```
┌──────────────────────────────────────────┐
│        Welcome to Uncharted Lands!       │
│                                          │
│  A cooperative settlement-building game  │
│  focused on disaster survival and        │
│  collaboration.                          │
│                                          │
│  You'll learn:                           │
│  ✓ Resource management                   │
│  ✓ Building structures                   │
│  ✓ Population happiness                  │
│  ✓ Disaster preparation                  │
│  ✓ Helping allies                        │
│                                          │
│  [Start Tutorial]  [Skip]  [Learn More]  │
└──────────────────────────────────────────┘
```

**Step 2: Settlement Placement**

```
┌──────────────────────────────────────┐
│      Choose Your Starting Location   │
│                                      │
│  Click a highlighted tile to found   │
│  your first settlement.              │
│                                      │
│  💡 Tip: Look for tiles with high    │
│     Food and Water.                  │
│                                      │
│  [Show Resource Overlay]             │
└──────────────────────────────────────┘

[Map with good starter tiles highlighted in green]
```

**Step 3: First Structure**

```
┌──────────────────────────────────┐
│      Build Your First Farm       │
│                                  │
│  Farms produce food to sustain   │
│  your population.                │
│                                  │
│  Resources needed:               │
│  • 20 Wood ✓                     │
│  • 10 Stone ✓                    │
│                                  │
│  [Build Farm] ← Click here       │
└──────────────────────────────────┘
```

**Contextual Tips** (non-intrusive):

```
┌─────────────────────────────────────────┐
│ 💡 Tip of the Hour:                     │
│                                         │
│ "Build Emergency Shelters before        │
│  disasters strike! They protect your    │
│  population from casualties."           │
│                                         │
│ [Dismiss]  [More Tips]  [Never Show]    │
└─────────────────────────────────────────┘
```

---

## Future Roadmap

### Phase 1: Foundation (✅ Complete)

- ✅ Authentication system
- ✅ World generation
- ✅ Resource production
- ✅ Structure building
- ✅ Storage management
- ✅ Real-time game loop (60Hz)
- ✅ Socket.IO multiplayer
- ✅ Population system

### Phase 2: Expansion (🚧 In Progress)

- 🚧 Structure upgrades (backend complete, UI needs polish)
- 🚧 Multiple settlements per player (works, needs better UI)
- 📋 Research/Technology tree
- 📋 Advanced resource chains (special resources)
- 📋 Player-to-player trading
- 📋 Random events (non-disaster: festivals, discoveries, NPC visitors)

### Phase 3: Core Disaster Systems ✅ **85-90% COMPLETE** (Discovered Nov 28, 2025)

> **Status**: Backend 100% complete (1,900+ lines, 119/119 tests passing), Frontend 70-80% complete (600+ lines). Production-ready with UI polish remaining (2-3 days). See [AUDIT-GDD-Implementation-Status.md](./AUDIT-GDD-Implementation-Status.md) for full breakdown.

- ✅ **Disaster event system** (droughts, floods, earthquakes, plagues, storms) - **100% BACKEND COMPLETE**
  - ✅ Regional disaster scheduling (random probability-based) - `disaster-scheduler.ts` (~300 lines)
  - ✅ World-scale disaster scheduling (pre-planned catastrophic events) - 7 world templates, 4 frequency modes
  - ✅ Warning system integration (Watchtower, Meteorology, Seismology) - Full 5-phase state machine
  - ✅ Gradual damage application (10-minute intervals during impact) - `disaster-processor.ts` (~600 lines)
  - ✅ Casualty calculation (shelter capacity, hospital treatment) - `disaster-damage-calculator.ts` (~700 lines)
  - ✅ Aftermath recovery phases (emergency repairs, happiness recovery) - `disaster-impact-calculator.ts` (~300 lines)
  - ✅ Database tables (DisasterEvent line 692, DisasterHistory line 738)
  - ✅ Socket.IO events (11 events implemented, 8/11 with frontend listeners)
  - ✅ Game loop integration (10Hz processing, hourly probability checks)
  - ✅ Unit tests (119/119 passing - 100%)
  - 🚧 **Frontend**: 4 Svelte components + 275-line store (70-80% complete)
  - ⚠️ **Remaining**: 2-3 event listeners, aftermath modal polish, resilience UI, history panel (2-3 days)
- 📋 **Construction time system** (instant to 30-day builds) - **PLANNED**
  - Time-based construction queue (3 simultaneous, 10 queue max)
  - Emergency construction (2x speed, 2.5x cost during disasters)
  - Progress tracking and milestone notifications
- 📋 **Structure damage & repair** (health 0-100%, disaster-specific costs) - **PARTIAL (damage calc done, repair UI pending)**
  - ✅ Gradual health degradation during disasters (implemented in disaster-damage-calculator.ts)
  - ✅ Performance penalties based on health (pristine to destroyed) (health modifier in production system)
  - 📋 Repair system with emergency discount (50% off for 48 hours) - Designed, not implemented
  - 📋 Passive repair (1% per hour with Workshop) - Designed, not implemented
- 📋 **Disaster defense structures** - **DESIGNED (not built yet)**
  - Emergency Shelters (population protection)
  - Warning systems (advance notice)
  - Disaster-specific defenses (Storm Barrier, Seismic Foundation, Fire Break)
  - Disaster Command Center (coordination hub)
  - Relief Center (post-disaster recovery)

### Phase 4: Cooperative Multiplayer (📋 Planned)

- 📋 **Guild system** (permanent player organizations)
  - Guild Headquarters and Outposts
  - Shared storage with contribution-based access policies
  - Cooperative projects (monuments, 60-day builds, 50k+ resources)
  - Guild reputation and tiering (Tier 1-3)
- 📋 **Alliance system** (temporary disaster response + permanent personal)
  - Personal alliances (3-5 permanent with Alliance Pavilion)
  - Disaster response alliances (temporary regional cooperation)
  - Emergency aid system (send/request resources during disasters)
  - Shared disaster warnings and coordination
- 📋 **NPC settlement system** (cooperative NPCs with quests)
  - NPC relationship tracking (0-100: Neutral → Friendly → Allied → Trusted)
  - Resource donation requests and rewards
  - Temporary population assistance (workers for projects)
  - Disaster relief cooperation
  - Knowledge exchange (unique technologies)
- 📋 **Reputation system** (contribution tracking)
  - Multi-factor reputation (helpfulness, reliability, leadership, etc.)
  - Track disaster assistance, resource gifts, project contributions
  - Cosmetic rewards (titles, badges, settlement themes)

### Phase 5: Late Game Content (📋 Planned)

- 📋 **Special resources & extraction** (6 low-magic resources)
  - Ancient Stone, Storm Crystals, Resilient Wood, Medicinal Herbs, etc.
  - Disaster-specific applications (earthquake resistance, plague treatment)
  - Resource depletion and extractor repurposing
- 📋 **World-scale disasters** (require multi-player cooperation)
  - Megaquake, Superstorm, Apocalypse events
  - 8-12 hour real-time events requiring server-wide response
  - Success/failure consequences (permanent bonuses or debuffs)
  - 7-day advance warnings with countdown timers
- 📋 **Wonder buildings** (cooperative mega-projects)
  - Guild Monuments (60-day builds, cosmetic prestige)
  - World Wonders (Great Observatory, Fortress of Ages, Academy of Knowledge)
  - Permanent world-wide benefits (+50% disaster warning, -20% severity)
- 📋 **Advanced technologies** (disaster resistance, efficiency)
  - Tech tree with research times (instant to 10+ hours)
  - Prerequisites and unlock chains
  - Disaster-specific technologies (seismic analysis, weather prediction)
  - Efficiency technologies (95%+ optimization)
- 📋 **End-game progression** (Three-Pillar Framework)
  - Reserves: 14+ day emergency supplies
  - Diversification: 100% disaster type coverage
  - Efficiency: 95%+ resource optimization
- 📋 **Leaderboards** (world-specific & server-wide)
  - Most resources produced, largest settlement, most helpful player
  - Disaster survivor streak, top NPC helper, fastest growth
  - Regional dominance (200+ hours), Disaster Master (500+ hours)
- 📋 **Achievement system** (cosmetic rewards only)
  - 25+ achievements across categories (survival, cooperation, efficiency)
  - Cosmetic unlocks: titles, badges, settlement themes, monument variants
  - No gameplay advantages (purely prestige)

### Phase 6: Polish & Launch Preparation (📋 Planned)

- 📋 **Mobile optimization** (responsive design complete in Phase 3)
  - Touch interactions (tap, long press, swipe, pinch, drag)
  - Compact layouts for 320px+ screens
  - Performance optimization for mobile devices
- 📋 **Accessibility compliance** (WCAG 2.1 AA)
  - Keyboard navigation for all interfaces
  - Screen reader support with semantic HTML
  - Color blind modes (4 variations)
  - Reduced motion options
  - Customizable UI (font sizes, contrast, verbosity)
- 📋 **Tutorial system** (interactive onboarding)
  - 3-step guided tutorial (welcome, settlement placement, first structure)
  - Contextual tips and help system
  - Global search (Ctrl+K) for quick access
- 📋 **Performance improvements**
  - Dirty flag system (only recalculate changed settlements)
  - Database write batching (reduce I/O operations)
  - Event throttling (prevent Socket.IO spam)
  - Progressive enhancement (5-stage loading)
- 📋 **Analytics integration**
  - Player engagement metrics (DAU, session time, return rate)
  - Feature adoption tracking (% using new features)
  - Balance metrics (resource distribution, growth curves)
  - Technical metrics (tick rate consistency, API latency)
- 📋 **Admin tools**
  - World management dashboard
  - Player moderation tools
  - Disaster event triggering (for testing)
  - Balance adjustment interface
- 📋 **Monetization** (cosmetics only, no pay-to-win)
  - Premium settlement themes
  - Unique structure skins
  - Cosmetic titles and badges
  - Guild emblems and colors

---

## Appendices

### A. Balance Formulas

**Production Formula** (Updated December 2025):

```
Production = (Quality/100) × BiomeEfficiency × 0.2 × TierMultiplier × HealthEffectiveness × TickCount

Where:
- Quality: 0-100 (from tile generation)
- BiomeEfficiency: Resource-specific multiplier (0.5× to 2.0×)
- 0.2: Base production rate (20% passive)
- TierMultiplier: See server/src/game/resource-calculator.ts
  - Tier 1 (L1-5): 0.5 + (level-1) × 0.05
  - Tier 2 (L6-10): 1.0 + (level-6) × 0.08
  - Tier 3 (L11+): 1.6 + (level-11) × 0.10
- HealthEffectiveness: 0.0-1.0 (damage penalty)
- TickCount: 60 ticks/second

Example: L1 FARM, 100 quality, 100% health = 6 food/second
```

**Happiness Formula**:

```
Happiness = 0.35×ResourceSufficiency + 0.25×HousingQuality + 0.20×Morale + 0.15×Defense + 0.05×Other
```

**Growth Formula**:

```
GrowthRate = BaseGrowth × (Happiness/100) × (1 - Current/Capacity)
```

### B. Configuration Files

**Game Config Location**: `server/src/config/game-config.ts`

**Client Config Location**: `client/src/lib/config.ts`

### C. Contributing

See individual README files:

- `server/README.md` - Server architecture
- `client/README.md` - Client setup
- `PRE_COMMIT_HOOKS.md` - Development workflow

### D. Version History

- **v1.0.0** (Nov 13, 2025): Initial GDD creation
- **v0.9.0** (Nov 13, 2025): Population system implemented
- **v0.8.0** (Oct 2025): Game loop and real-time systems
- **v0.7.0** (Sep 2025): Structure building
- **v0.6.0** (Aug 2025): World generation

---

**Document Maintained By**: Development Team  
**Review Frequency**: Monthly or after major feature additions  
**Next Review**: December 2025
