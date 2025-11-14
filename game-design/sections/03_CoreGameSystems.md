# 3. Core Game Systems

> **Navigation**: [<- Previous: Game Overview](02_GameOverview.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Detailed Features ->](04_DetailedFeatureSpecifications.md)  
> **Part of**: [Complete Game Design Document](../GAME_DESIGN_DOCUMENT.md)  
> **Last Updated**: November 13, 2025

---

## 1. Resource System

#### 1.1 Base Resources
The foundation of the economy:

| Resource | Icon | Description | Primary Use | Rarity |
|----------|------|-------------|-------------|--------|
| **Food** | 🌾 | Sustains population | Population consumption, trading | Common |
| **Water** | 💧 | Essential for survival | Population consumption, farming | Common |
| **Wood** | 🪵 | Basic building material | Construction, fuel | Common |
| **Stone** | 🪨 | Durable construction material | Advanced buildings, defenses | Common |
| **Ore** | ⛏️ | Metallic minerals | Tools, weapons, advanced structures | Uncommon |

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

**Production System** *(Implemented)*
- **Base Production Rate**: Varies by resource and extraction method
- **Quality Modifiers**: Tile quality (1-100) affects production
- **Biome Efficiency**: Different biomes have efficiency multipliers
- **Structure Levels**: Upgradeable extractors increase production
- **Real-Time Generation**: 60 ticks/second calculation

**Consumption System** *(Implemented + Planned Expansions)*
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

**Storage System** *(Implemented)*
- **Base Capacity**: 1000 units per resource type
- **Warehouse Bonus**: +500 capacity per warehouse level
- **Waste Tracking**: Resources exceeding capacity are lost
- **Warnings**: Alerts at 80% capacity

#### 1.4 Resource Depletion & Extractor Repurposing *(Planned)*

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
      to: 'WAREHOUSE', 
      cost: { wood: 50 }, 
      benefit: '+500 storage capacity',
      reason: 'Underground mine = excellent storage'
    },
    { 
      to: 'WORKSHOP', 
      cost: { wood: 100, stone: 50 }, 
      benefit: 'Crafting facility',
      reason: 'Repurpose equipment and infrastructure'
    },
    { 
      to: 'EMERGENCY_SHELTER', 
      cost: { wood: 75 }, 
      benefit: 'Protects 50 population during disasters',
      reason: 'Deep structure = natural bunker'
    },
    {
      to: 'DEMOLISH',
      cost: { none },
      benefit: '50% resource refund',
      reason: 'Salvage materials for new construction'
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

| Type | Description | Max Population | Requirements |
|------|-------------|----------------|--------------|
| **Outpost** | Small frontier camp | 50 | Initial settlement |
| **Village** | Growing community | 200 | 5+ structures |
| **Town** | Established settlement | 500 | Town Hall, 15+ structures |
| **City** | Major population center | 1000+ | Multiple town halls, 30+ structures |

#### 2.2 Settlement Vulnerability & Disaster Design

**Asymmetric Disaster Impact** *(Planned)*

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
  STORM_BARRIER: { reduces: ['FLOOD', 'TSUNAMI'], effectiveness: 0.6 },
  FIRE_BREAK: { reduces: ['WILDFIRE'], effectiveness: 0.7 },
  EMERGENCY_SHELTER: { reduces: ['CASUALTIES'], effectiveness: 0.5 },
  SEISMIC_FOUNDATION: { reduces: ['EARTHQUAKE'], effectiveness: 0.6 },
}
```

**Design Philosophy**:
- No settlement can defend against ALL disasters
- Players must choose which threats to prioritize
- Encourages settlement networks (spread risk across biomes)
- Cooperation essential for comprehensive disaster response

#### 2.3 Settlement Components by Category

**CATEGORY 1: Core Infrastructure** *(Implemented)*
```typescript
HOUSE:        Population capacity +5
STORAGE:      Storage capacity +500 (warehouse)
TOWN_HALL:    Unlocks advanced features, settlement tier upgrades
WORKSHOP:     Advanced crafting, structure upgrades
MARKETPLACE:  Trading hub, NPC trade routes
```

**CATEGORY 2: Resource Production** *(Implemented)*
```typescript
// Extractors (placed on resource tiles)
FARM:         Food production
LUMBER_MILL:  Wood production
QUARRY:       Stone production
MINE:         Ore production
FISHING_DOCK: Food from water
HUNTERS_LODGE: Pelts and food
HERB_GARDEN:  Special resource (herbs) production
```

**CATEGORY 3: Disaster Response Structures** *(Planned)*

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

**CATEGORY 4: NPC Interaction Structures** *(Planned)*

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

**CATEGORY 5: Research & Technology Structures** *(Planned)*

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

**CATEGORY 6: Guild & Social Structures** *(Planned)*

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

**CATEGORY 7: Settlement Specialization Structures** *(Planned)*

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
    militaryDisabled: true, // Can't build defensive structures (peaceful focus)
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

#### 2.4 Settlement Networks & Expansion *(Planned)*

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
  riskDiversification: 'Settle in different biomes to spread disaster risk',
  specialization: 'Each settlement specializes in different production',
  cooperativeDefense: 'Settlements support each other during disasters'
}
```

**Settlement Synergies**:
- **Tech Sharing**: Research unlocked at one settlement available to all
- **Resource Redistribution**: Transfer resources between own settlements (transport time based on distance)
- **Population Flow**: People migrate to settlements with better opportunities
- **Disaster Response**: Settlements can send aid to each other automatically

#### 2.5 Settlement Placement & Founding
- **Plot System**: Settlements built on specific tiles
- **Terrain Requirements**: Must be land (not ocean)
- **Resource Access**: Nearby tiles determine available resources
- **Strategic Positioning**: 
  - Biome selection impacts disaster vulnerability
  - Distance from other players affects cooperation opportunities
  - Proximity to NPC settlements provides trade/quest access
  - Network distribution (your own settlements) affects disaster resilience

---

### 3. Population System

#### 3.1 Population Dynamics *(Recently Implemented)*

**Current Implementation**:
```typescript
interface PopulationState {
  current: number;        // Actual population count
  capacity: number;       // Max from housing structures
  growthRate: number;     // Percentage per hour
  happiness: number;      // 0-100 scale
  immigrationChance: number;
  emigrationChance: number;
  lastGrowthTick: number;
}
```

**Happiness Calculation** *(Reweighted for PvE Focus)*:
```
Happiness = Weighted Average of:
  - Resource Sufficiency (30%): Do we have food/water?
  - Housing Quality (20%): Is housing adequate?
  - Disaster Preparedness (15%): Shelters, warnings, defenses
  - Recent Trauma (15%): Penalty from recent disasters (decays over time)
  - Morale Bonuses (15%): From entertainment structures
  - NPC Relations (5%): Positive relations with NPCs
```

**Note**: *Weights are subject to balance adjustments based on playtesting*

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

#### 3.3 Population Assignment & Labor *(Planned)*

**Structure Staffing System**:
```typescript
interface PopulationAssignment {
  // Population as "Currency" for Structures
  availablePopulation: number; // Unassigned population
  assignedPopulation: number; // Working in structures
  
  // Structure Requirements
  structureStaffing: {
    FARM: { required: 2, bonus: '+10% production per worker' },
    MINE: { required: 3, bonus: '+8% production per worker' },
    RESEARCH_LAB: { required: 5, bonus: 'Required for research' },
    HOSPITAL: { required: 3, bonus: 'Required for treatment' },
    WATCHTOWER: { required: 2, bonus: 'Required for warnings' },
    WORKSHOP: { required: 2, bonus: '+5% upgrade speed' }
  };
  
  // Assignment Mechanics
  onStructureBuild: 'AUTO_ASSIGN_IF_AVAILABLE', // Population moves to structure
  onStructureDemolish: 'RETURN_TO_AVAILABLE', // Workers freed
  insufficientPopulation: 'STRUCTURE_INACTIVE' // Need more people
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

**Future Expansion** *(Not Implemented Initially)*:
- Skilled population system (experience gains over time)
- Manual worker reassignment
- Population specialization (farmers, miners, scholars)
- Training time when assigning to new roles

#### 3.4 Disaster Impact on Population *(Planned)*

**Immediate Disaster Effects**:
```typescript
interface DisasterImpact {
  // Casualties
  casualties: {
    baseRate: number, // % of population affected (varies by disaster)
    shelterReduction: number, // % saved by Emergency Shelters
    hospitalReduction: number, // % saved by Hospitals (post-disaster)
    finalCasualties: number // Actual population lost
  };
  
  // Psychological Impact
  trauma: {
    happinessPenalty: number, // Immediate happiness drop (-10 to -50)
    recoveryTime: number, // Hours to recover (with Relief Center)
    withoutRelief: number // Hours to recover naturally (slower)
  };
  
  // Emigration Spike
  postDisasterEmigration: {
    chance: number, // Chance per check (0.1 to 0.6)
    affected: 'UNHAPPY_POPULATION', // Only unhappy people leave
    duration: 48 // hours of elevated emigration
  };
}
```

**Disaster Severity Scale** *(Subject to Balance)*:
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

**Note**: *All values subject to playtesting and balance adjustments*

**Sheltering & Protection Mechanics**:
```typescript
interface EvacuationSystem {
  // Shelter Capacity Calculation
  shelterCapacity: {
    fromEmergencyShelters: 50, // per shelter structure
    fromHousing: 'AUTOMATIC', // All houses provide shelter
    fromSpecialStructures: 'VARIES' // Fortress, bunkers, etc.
  };
  
  // Protection Logic
  protection: {
    sheltered: 'IMMUNE_TO_CASUALTIES', // 100% protected
    unsheltered: 'FULL_CASUALTY_RISK', // Subject to disaster severity
    hospital: 'TREATS_INJURED_AFTER' // Saves % of casualties post-disaster
  };
  
  // Example Scenario
  scenario: {
    totalPopulation: 500,
    shelterCapacity: 300, // 3x Emergency Shelters + housing
    earthquake: {
      baseCasualties: 0.2, // 20% casualty rate
      shelteredPopulation: 300, // 0 casualties
      unshelteredPopulation: 200, // 40 potential casualties (20% of 200)
      hospitalTreats: 20, // Hospital saves 50% of 40
      finalCasualties: 20, // 4% of total population
      populationAfter: 480
    }
  };
}
```

**Structure Staffing During Disasters**:
- **Emergency Shelters**: Consume resources while sheltering (food, water)
- **Hospitals**: Staff treats casualties, consumes herbs/water/food
- **Watchtower**: Staff provides advance warning (if active)
- **Disaster Command Center**: Coordinates response (requires staff)

#### 3.5 Population Recovery & Resilience *(Planned)*

**Post-Disaster Recovery Timeline**:
```typescript
interface RecoveryPhases {
  // Phase 1: Immediate (0-24 hours)
  immediate: {
    casualties: 'COUNT_AND_REMOVE',
    hospitalTreatment: 'SAVE_PERCENTAGE_IF_RESOURCES',
    happinessDrop: 'APPLY_TRAUMA_PENALTY',
    emigrationSpike: 'BEGIN_ELEVATED_CHANCE',
    reliefDistribution: 'IF_RELIEF_CENTER_AVAILABLE',
    structureStaffing: 'CASUALTIES_FREE_UP_POSITIONS'
  };
  
  // Phase 2: Early Recovery (1-7 days)
  earlyRecovery: {
    happinessRecovery: '+5 per day (with Relief Center, slower without)',
    emigrationSpike: 'CONTINUES_IF_HAPPINESS_<35',
    rebuilding: 'PLAYER_REPAIRS_STRUCTURES',
    allyAid: 'RECEIVE_RESOURCES_FROM_ALLIES',
    restaffing: 'REASSIGN_POPULATION_TO_STRUCTURES'
  };
  
  // Phase 3: Long-term Recovery (7-30 days)
  longTermRecovery: {
    happinessRecovery: '+2 per day',
    immigrationReturns: 'IF_HAPPINESS_>60',
    npcAid: 'NPC_SETTLEMENTS_OFFER_HELP',
    normalOperations: 'RESUME_NORMAL_GROWTH_RATES'
  };
  
  // Phase 4: Full Recovery (30+ days)
  fullRecovery: {
    traumaRemoved: true,
    growthRateNormal: true,
    reputationBonus: 'RESILIENCE_REPUTATION_GAINED'
  };
}
```

**Note**: *Recovery timelines subject to balance adjustments*

**Settlement Resilience System** *(Planned)*:
```typescript
interface SettlementResilience {
  // Resilience Score (0-100)
  score: number;
  
  // Factors Increasing Resilience
  positiveFactors: {
    disastersSurvived: '+5 per disaster survived',
    fullShelterCapacity: '+10 (100% population can be sheltered)',
    hospitalAvailable: '+10',
    reliefCenterAvailable: '+5',
    disasterCommandCenter: '+15',
    npcAllies: '+5 per Trusted NPC',
    guildSupport: '+10 if in guild',
    personalAlliances: '+5 per active ally'
  };
  
  // Resilience Benefits
  benefits: {
    fasterRecovery: 'Happiness recovers faster',
    lowerEmigration: 'Reduced emigration chance',
    casualtyReduction: 'Slight casualty reduction',
    fasterRebuild: 'Structure repairs complete faster',
    reputationBonus: 'Higher resilience = better reputation'
  };
  
  // Player Feedback
  resilienceRatings: [
    '0-20: Vulnerable - Disasters will devastate your settlement',
    '21-40: Unprepared - Significant impact expected',
    '41-60: Prepared - Can survive moderate disasters',
    '61-80: Resilient - Strong disaster response capabilities',
    '81-100: Fortress - Minimal impact from most disasters'
  ]
}
```

**Design Note**: *Resilience system provides long-term progression goal and player feedback on disaster preparedness. Specific bonuses and thresholds subject to balance testing.*

#### 3.6 Population Contributions *(Planned)*

**Temporary Population Assignments**:
```typescript
interface TemporaryAssignments {
  // NPC Assistance Quests
  npcHelpers: {
    available: number, // Population willing to help NPCs
    currentlyHelping: number, // On NPC quest
    duration: '24-48 hours',
    returnBonus: 'NPC relationship + resources',
    requiresStructure: 'NPC_GUEST_QUARTERS'
  };
  
  // Guild Projects
  guildContributors: {
    contributing: number, // Working on guild cooperative projects
    effect: '+10% project completion speed per contributor',
    duration: 'Until project complete',
    requiresStructure: 'GUILD_OUTPOST or GUILD_HEADQUARTERS'
  };
  
  // Disaster Response Teams (Future)
  disasterTeams: {
    rescueTeams: 'Search for survivors post-disaster',
    rebuilders: 'Repair damaged structures faster',
    medics: 'Assist hospitals with casualties'
  };
}
```

**Mechanics**:
- **Temporary assignments reduce available population** (can't build new structures)
- **Assignments are voluntary** (happiness affects willingness)
- **Returns with rewards** (resources, reputation, experience)
- **Can be recalled early** (with penalties)

#### 3.7 Happiness Factor Details *(For Implementation)*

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

**Note**: *All happiness values subject to balance adjustments during playtesting*

---

### 4. Building & Construction System

#### 4.1 Structure Categories

**EXTRACTOR** - Resource production
- Placed on resource plots
- Production scales with tile quality
- Upgradeable (Level 1-5)
- Cannot be moved once built

**BUILDING** - Settlement infrastructure
- Placed in settlement area
- Provides modifiers/bonuses
- Upgradeable (Level 1-10)
- Can be demolished for 50% refund

#### 4.2 Construction Time System *(Planned)*

**Time-Based Construction**:
```typescript
interface ConstructionTiming {
  // Tier 1: Basic Structures (Instant - 5 minutes)
  tier1: {
    TENT: 0, // Instant
    FARM: 180, // 3 minutes
    LUMBER_MILL: 180,
    QUARRY: 180,
    MINE: 240, // 4 minutes
    STORAGE: 300 // 5 minutes
  };
  
  // Tier 2: Intermediate Structures (5-30 minutes)
  tier2: {
    HOUSE: 600, // 10 minutes
    WORKSHOP: 900, // 15 minutes
    MARKETPLACE: 1800, // 30 minutes
    NPC_EMBASSY: 1200 // 20 minutes
  };
  
  // Tier 3: Advanced Structures (30min - 4 hours)
  tier3: {
    TOWN_HALL: 3600, // 1 hour
    RESEARCH_LAB: 5400, // 1.5 hours
    HOSPITAL: 7200, // 2 hours
    LIBRARY: 3600, // 1 hour
    RELIEF_CENTER: 4800, // 1.3 hours
    DISASTER_COMMAND_CENTER: 14400 // 4 hours
  };
  
  // Tier 4: Disaster Defense (2-8 hours)
  tier4: {
    EMERGENCY_SHELTER: 7200, // 2 hours
    WATCHTOWER: 10800, // 3 hours
    SEISMOLOGY_STATION: 21600, // 6 hours
    METEOROLOGY_CENTER: 21600, // 6 hours
    TRADE_CARAVAN_STATION: 7200 // 2 hours
  };
  
  // Tier 5: Guild & Specialization (12 hours - 30 days)
  tier5: {
    GUILD_HEADQUARTERS: 86400, // 24 hours
    GUILD_OUTPOST: 7200, // 2 hours
    GUILD_WORKSHOP: 43200, // 12 hours
    GUILD_MONUMENT: 2592000, // 30 days (cooperative project)
    ALLIANCE_PAVILION: 28800, // 8 hours
    
    // Specialization Structures (12-24 hours)
    ADVANCED_GREENHOUSE: 43200, // 12 hours
    DEEP_MINING_COMPLEX: 57600, // 16 hours
    FORTRESS: 86400, // 24 hours
    GRAND_MARKET: 43200, // 12 hours
    ADVANCED_ACADEMY: 57600 // 16 hours
  };
  
  // Speed Modifiers
  modifiers: {
    WORKSHOP_BONUS: 0.1, // +10% faster construction
    GUILD_WORKSHOP: 0.2, // +20% faster for guild projects
    EMERGENCY_MODE: 2.0 // 2x faster for disaster structures during crisis
  };
}
```

**Construction Queue System**:
```typescript
interface ConstructionQueue {
  maxSimultaneous: 3, // Can build 3 structures at once
  queueSize: 10, // Can queue up to 10 structures
  
  queueManagement: {
    reorder: true, // Can reorder queue
    cancel: true, // Can cancel with 50% refund if not started
    pause: false, // Cannot pause once started
    rush: false // Cannot pay to speed up (no pay-to-win)
  };
  
  multipleSettlements: {
    independentQueues: true, // Each settlement has own queue
    sharedWorkers: false // Workers don't move between settlements
  };
}
```

**Note**: *Construction times subject to balance adjustments during playtesting*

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

#### 4.4 Prerequisites System *(Planned)*

```typescript
interface StructurePrerequisites {
  // Basic Structures (No Prerequisites)
  noRequirements: [
    'TENT', 'FARM', 'LUMBER_MILL', 'QUARRY', 'MINE', 
    'STORAGE', 'HOUSE'
  ];
  
  // Intermediate Structures (Building Prerequisites)
  buildingRequired: {
    WORKSHOP: { requires: ['TOWN_HALL'] },
    MARKETPLACE: { requires: ['TOWN_HALL'] },
    LIBRARY: { requires: ['RESEARCH_LAB'] },
    GUILD_WORKSHOP: { requires: ['GUILD_HEADQUARTERS'] },
    GUILD_MONUMENT: { requires: ['GUILD_HEADQUARTERS_TIER_3'] },
    IRRIGATION_NETWORK: { requires: ['ADVANCED_GREENHOUSE'] }
  };
  
  // Advanced Structures (Tech Prerequisites)
  techRequired: {
    EMERGENCY_SHELTER: { tech: 'BASIC_SHELTER_TECH' },
    HOSPITAL: { tech: 'EMERGENCY_MEDICINE_TECH' },
    RELIEF_CENTER: { tech: 'BASIC_SHELTER_TECH' },
    WATCHTOWER: { tech: 'WEATHER_PREDICTION_TECH' },
    SEISMOLOGY_STATION: { tech: ['SEISMIC_ANALYSIS_TECH', 'RESEARCH_LAB'] },
    METEOROLOGY_CENTER: { tech: ['WEATHER_PREDICTION_TECH', 'RESEARCH_LAB'] },
    DISASTER_COMMAND_CENTER: { tech: 'DISASTER_COORDINATION_TECH' },
    NPC_GUEST_QUARTERS: { tech: 'NPC_EMBASSY' }
  };
  
  // Specialization Structures (Multi-Requirement)
  complexRequirements: {
    ADVANCED_GREENHOUSE: {
      building: 'RESEARCH_LAB',
      tech: 'AGRICULTURAL_TECH',
      population: 50 // Minimum population
    },
    DEEP_MINING_COMPLEX: {
      building: 'RESEARCH_LAB',
      tech: 'ADVANCED_MINING_TECH',
      population: 50
    },
    FORTRESS: {
      building: 'RESEARCH_LAB',
      tech: 'FORTIFICATION_TECH',
      population: 100
    },
    GRAND_MARKET: {
      building: 'MARKETPLACE',
      tech: 'COMMERCE_TECH',
      population: 75
    },
    ADVANCED_ACADEMY: {
      building: ['RESEARCH_LAB', 'LIBRARY'],
      tech: 'ADVANCED_LEARNING_TECH',
      population: 100
    }
  };
}
```

**Validation Logic**:
```typescript
function validateConstruction(
  structure: StructureType, 
  settlement: Settlement
): ValidationResult {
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

#### 4.5 Structure Damage & Repair System *(Planned)*

**Hybrid Damage Model** (Threshold-Based with Variance):
```typescript
interface StructureDamageSystem {
  // Base damage calculation
  damageFormula: 'SEVERITY - PREPAREDNESS ± 20% variance',
  
  // Structure Health
  maxHealth: 100,
  currentHealth: number, // 0-100
  
  // Damage Calculation
  onDisaster: {
    step1: 'Calculate base damage (disaster severity)',
    step2: 'Subtract settlement preparedness',
    step3: 'Apply ±20% random variance',
    step4: 'Apply structure-specific resistances',
    step5: 'Clamp to 0-100 range'
  };
  
  // Example: Major Earthquake (Severity 60)
  examples: {
    unpreparedSettlement: {
      baseDamage: 60,
      preparedness: 0,
      netDamage: 60,
      variance: '48-72%', // 60 ± 20%
      guarantee: 'ALWAYS_DAMAGED'
    },
    
    preparedSettlement: {
      baseDamage: 60,
      preparedness: 30, // Shelters, warnings
      netDamage: 30,
      variance: '24-36%', // 30 ± 20%
      guarantee: 'ALWAYS_DAMAGED'
    },
    
    fortifiedSettlement: {
      baseDamage: 60,
      preparedness: 50, // Fortress specialization
      netDamage: 10,
      variance: '0-18%', // 10 ± 20%, can avoid damage!
      guarantee: 'MINOR_DISASTERS_AVOIDABLE'
    }
  };
  
  // Structure-Specific Resistances
  resistances: {
    SEISMIC_FOUNDATION: { earthquake: -0.6 }, // 60% less earthquake damage
    FIRE_RESISTANT_WOOD: { fire: -0.7 }, // From special resource
    FORTRESS: { all: -0.3 }, // 30% less all damage
    ADVANCED_GREENHOUSE: { drought: -0.4 }, // 40% less drought damage
    DEEP_MINING_COMPLEX: { earthquake: -0.2 } // But +40% vulnerability!
  };
}
```

**Performance Impact by Health**:
```typescript
interface HealthEffects {
  pristine: {
    range: '95-100%',
    effectiveness: 1.0, // 100% performance
    label: 'Pristine'
  },
  excellent: {
    range: '80-94%',
    effectiveness: 0.95, // 95% performance
    label: 'Excellent Condition'
  },
  good: {
    range: '60-79%',
    effectiveness: 0.85, // 85% performance
    label: 'Good Condition'
  },
  damaged: {
    range: '40-59%',
    effectiveness: 0.60, // 60% performance
    label: 'Damaged'
  },
  poor: {
    range: '20-39%',
    effectiveness: 0.25, // 25% performance
    label: 'Poor Condition'
  },
  critical: {
    range: '1-19%',
    effectiveness: 0.10, // 10% performance
    label: 'Critical'
  },
  destroyed: {
    range: '0%',
    effectiveness: 0.0, // Non-functional
    label: 'Destroyed'
  }
}
```

**Repair System** (Disaster-Dependent Costs):
```typescript
interface RepairSystem {
  // Cost depends on damage source
  disasterCostMultipliers: {
    // Easy to repair (localized damage)
    fire: 0.15, // 15% of original cost per 10% health
    storm: 0.20, // 20% (water damage, roof repairs)
    
    // Moderate to repair (structural damage)
    earthquake: 0.25, // 25% (foundation cracks)
    flood: 0.30, // 30% (water + mud + structural)
    drought: 0.20, // 20% (infrastructure stress)
    
    // Hard to repair (extensive damage)
    tornado: 0.35, // 35% (scattered debris)
    tsunami: 0.40, // 40% (water + debris + structural)
    catastrophic: 0.50 // 50% (may be cheaper to rebuild)
  };
  
  // Automatic Repair (Slow)
  passiveRepair: {
    rate: 1, // 1% health per hour
    requires: 'WORKSHOP',
    cost: 'FREE'
  };
  
  // Manual Repair (Immediate)
  activeRepair: {
    time: 'INSTANT',
    costFormula: 'original_cost × disaster_multiplier × (health_restored / 10)',
    requires: 'WORKSHOP'
  };
  
  // Emergency Repair Discount (Post-Disaster)
  emergencyRepair: {
    available: '48 hours after disaster',
    discount: 0.5, // 50% cheaper
    priority: 'CRITICAL_STRUCTURES_FIRST',
    allyAssistance: 'ALLIES_CAN_SEND_RESOURCES'
  };
  
  // Example: Hospital Damaged by Different Disasters
  examples: {
    hospital: { wood: 500, stone: 300, ore: 100 },
    
    // Fire damage (30% health lost)
    fireDamage: {
      healthLost: 30,
      costMultiplier: 0.15,
      repairCost: {
        wood: 225, // 500 × 0.15 × 3
        stone: 135,
        ore: 45
      },
      percentOfOriginal: '45%'
    },
    
    // Earthquake damage (30% health lost)
    earthquakeDamage: {
      healthLost: 30,
      costMultiplier: 0.25,
      repairCost: {
        wood: 375, // 500 × 0.25 × 3
        stone: 225,
        ore: 75
      },
      percentOfOriginal: '75%'
    },
    
    // Catastrophic damage (50% health lost)
    catastrophicDamage: {
      healthLost: 50,
      costMultiplier: 0.50,
      repairCost: {
        wood: 1250, // 500 × 0.50 × 5
        stone: 750,
        ore: 250
      },
      percentOfOriginal: '250%',
      recommendation: 'Consider demolishing and rebuilding instead'
    }
  };
}
```

**Structure Health Display** (Hybrid Visual + Details):
```typescript
interface HealthDisplay {
  // Default Glance View (Visual Only)
  glanceView: {
    colorIndicator: {
      green: '80-100% health',
      yellow: '40-79% health',
      red: '1-39% health',
      gray: '0% health (destroyed)'
    },
    icon: 'Structural integrity icon with color',
    animation: {
      pristine: 'No effects',
      damaged: 'Cracks visible, slight smoke',
      critical: 'Heavy cracks, smoke, debris',
      destroyed: 'Rubble only'
    }
  };
  
  // Detailed Hover/Click View
  detailView: {
    exactHealth: '73%',
    healthLabel: 'Good Condition',
    functionalityPenalty: '-15% effectiveness',
    repairCost: { wood: 150, stone: 90, ore: 30 },
    damageSource: 'Earthquake (2 days ago)',
    repairTime: 'Instant (with Workshop)',
    recommendation: 'Repair soon to restore full functionality'
  };
  
  // Priority Alerts
  alerts: {
    critical: '⚠️ Structure critically damaged! Repair immediately.',
    warning: '⚡ Structure damaged. Functionality reduced.',
    destroyed: '💀 Structure destroyed. Rebuild or clear debris.'
  };
}
```

**Note**: *All damage values, costs, and thresholds subject to balance testing*

#### 4.6 Emergency Construction *(Planned)*

**Fast-Track Building During Disasters**:
```typescript
interface EmergencyConstruction {
  // When Available
  trigger: 'DISASTER_WARNING_ISSUED',
  duration: '24 hours before + 72 hours after disaster',
  
  // Eligible Structures (Disaster Response Only)
  allowedStructures: {
    EMERGENCY_SHELTER: {
      speedMultiplier: 2.0, // 2x faster (1 hour instead of 2)
      costMultiplier: 2.5 // 2.5x resource cost
    },
    HOSPITAL: {
      speedMultiplier: 2.0,
      costMultiplier: 2.5
    },
    RELIEF_CENTER: {
      speedMultiplier: 2.0,
      costMultiplier: 2.0 // Slightly cheaper
    },
    HOUSING: {
      speedMultiplier: 1.5, // 1.5x faster (post-disaster homelessness)
      costMultiplier: 1.5
    }
  };
  
  // Restrictions
  restrictions: {
    cannotRush: [
      'SPECIALIZATION', 
      'GUILD_STRUCTURES', 
      'RESEARCH', 
      'WATCHTOWER' // Can't rush warnings
    ],
    queuePriority: 'EMERGENCY_STRUCTURES_JUMP_QUEUE',
    populationRequired: 'NORMAL', // Still need workers
    workshopBonus: 'STACKS' // Workshop bonus still applies
  };
  
  // Use Case Example
  scenario: {
    situation: 'Earthquake warning issued, player has no shelters',
    action: 'Player builds Emergency Shelter (emergency mode)',
    normalCost: { wood: 300, stone: 200 },
    emergencyCost: { wood: 750, stone: 500 }, // 2.5x cost
    normalTime: 7200, // 2 hours
    emergencyTime: 3600, // 1 hour
    benefit: 'Shelter ready before earthquake hits, saves 50 population',
    tradeoff: 'Expensive but critical for survival'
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

**Note**: *All costs and times subject to balance adjustments*

#### 4.8 Upgrade System *(Partially Implemented)*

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

#### 5.1 World Template System *(Planned)*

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

#### 5.2 World Generation *(Implemented)*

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

| Biome | Climate | Resources | Building Bonus | Disaster Risk | Notes |
|-------|---------|-----------|----------------|---------------|-------|
| **Grassland** | Temperate | Food++, Water+ | None | Balanced | Standard difficulty, good starter biome |
| **Forest** | Temperate | Wood+++, Food+ | Wood cost -20% | Balanced | Fire risk offset by abundant wood |
| **Desert** | Arid | Stone++, Ore+ | Heat resistance needed | High Risk | Extreme: Water scarcity, harsh disasters |
| **Mountain** | Cold | Stone+++, Ore+++ | Defense +20% | High Risk | Extreme: Seismic activity, high ore rewards |
| **Tundra** | Arctic | Pelts++, Ore+ | Heating required | Balanced | Cold disasters, manageable with prep |
| **Swamp** | Humid | Herbs+++, Water++ | Disease risk | Balanced | Disease risk offset by herb abundance |
| **Coastal** | Temperate | Fish+++, Trade | Naval structures | High Risk | Extreme: Tsunami/hurricane, trade benefits |
| **Ocean** | N/A | Fish+++, Trade | Naval structures only | Low Risk | No land disasters, but limited building |

**Biome Balance Philosophy**:
- **Balanced Biomes** (Grassland, Forest, Tundra, Swamp): Equal total disaster risk, different types
- **High Risk/High Reward** (Desert, Mountain, Coastal): More dangerous but better resources/bonuses
- **Safe Haven** (Ocean): Fewest disasters but limited settlement options

#### 5.4 Disaster System *(Planned)*

**Disaster Categories**:
```typescript
interface DisasterSystem {
  // Disaster Types
  categories: {
    NATURAL: ['EARTHQUAKE', 'FLOOD', 'DROUGHT', 'WILDFIRE', 'TSUNAMI'],
    WEATHER: ['HURRICANE', 'TORNADO', 'BLIZZARD', 'HEATWAVE'],
    BIOLOGICAL: ['PLAGUE', 'LOCUST_SWARM', 'BLIGHT'],
    GEOLOGICAL: ['VOLCANIC_ERUPTION', 'LANDSLIDE', 'SINKHOLE'],
    CATASTROPHIC: ['MEGAQUAKE', 'SUPERSTORM', 'APOCALYPSE_EVENT'] // Late game
  };
  
  // Disaster Frequency (World Template Dependent)
  frequency: {
    RARE: '1 disaster per 7-14 days per region',
    NORMAL: '1 disaster per 3-7 days per region',
    FREQUENT: '1 disaster per 1-3 days per region'
  };
  
  // Severity Scale (0-100)
  severity: {
    MILD: '0-25: Minor inconvenience, minimal casualties',
    MODERATE: '26-50: Significant damage, moderate casualties',
    MAJOR: '51-75: Heavy damage, major casualties',
    CATASTROPHIC: '76-100: Devastating damage, massive casualties'
  };
  
  // Trigger System
  triggers: {
    RANDOM: 'Probabilistic based on world template',
    BIOME_BASED: 'Certain biomes trigger specific disasters',
    CASCADING: 'One disaster can trigger another (future expansion)',
    SEASONAL: 'Some disasters more likely in certain seasons (future)',
    PLAYER_TRIGGERED: 'Extreme resource depletion triggers droughts (future)'
  };
}
```

**Note**: *Disaster frequencies subject to balance adjustments during playtesting*

**Biome-Specific Disaster Vulnerabilities**:
```typescript
interface BiomeDisasterMap {
  // BALANCED BIOMES (Equal total risk, different types)
  GRASSLAND: {
    highRisk: ['DROUGHT', 'TORNADO', 'LOCUST_SWARM'],
    moderateRisk: ['FLOOD', 'WILDFIRE', 'HEATWAVE'],
    lowRisk: ['EARTHQUAKE', 'TSUNAMI'],
    totalRiskScore: 60,
    notes: 'Well-rounded biome, moderate vulnerability to most disasters'
  };
  
  FOREST: {
    highRisk: ['WILDFIRE', 'INSECT_PLAGUE', 'BLIGHT'],
    moderateRisk: ['FLOOD', 'TORNADO', 'DROUGHT'],
    lowRisk: ['EARTHQUAKE', 'TSUNAMI', 'HEATWAVE'],
    totalRiskScore: 60,
    notes: 'Fire catastrophic but wood abundance helps recovery'
  };
  
  TUNDRA: {
    highRisk: ['BLIZZARD', 'EXTREME_COLD', 'AVALANCHE'],
    moderateRisk: ['EARTHQUAKE', 'PLAGUE'],
    lowRisk: ['WILDFIRE', 'DROUGHT', 'HEATWAVE'],
    totalRiskScore: 60,
    notes: 'Cold-related disasters, population survival critical'
  };
  
  SWAMP: {
    highRisk: ['FLOOD', 'PLAGUE', 'INSECT_SWARM'],
    moderateRisk: ['WILDFIRE', 'BLIGHT', 'SINKHOLE'],
    lowRisk: ['DROUGHT', 'EARTHQUAKE', 'TORNADO'],
    totalRiskScore: 60,
    notes: 'Disease outbreaks dangerous, herb resources help treatment'
  };
  
  // HIGH RISK / HIGH REWARD BIOMES
  DESERT: {
    highRisk: ['DROUGHT', 'SANDSTORM', 'EXTREME_HEAT', 'LOCUST_SWARM'],
    moderateRisk: ['SINKHOLE', 'WILDFIRE'],
    lowRisk: ['FLOOD', 'TSUNAMI', 'BLIZZARD'],
    totalRiskScore: 85,
    notes: 'EXTREME: Harsh disasters, water scarcity lethal. Reward: Stone/Ore abundant'
  };
  
  MOUNTAIN: {
    highRisk: ['EARTHQUAKE', 'AVALANCHE', 'LANDSLIDE', 'VOLCANIC_ERUPTION'],
    moderateRisk: ['BLIZZARD', 'WILDFIRE'],
    lowRisk: ['FLOOD', 'TORNADO', 'DROUGHT'],
    totalRiskScore: 85,
    notes: 'EXTREME: Frequent seismic activity, structural damage. Reward: Ore+++, Defense bonus'
  };
  
  COASTAL: {
    highRisk: ['TSUNAMI', 'HURRICANE', 'FLOOD', 'STORM_SURGE'],
    moderateRisk: ['EARTHQUAKE', 'TORNADO', 'WILDFIRE'],
    lowRisk: ['DROUGHT', 'BLIZZARD'],
    totalRiskScore: 85,
    notes: 'EXTREME: Water-based catastrophes. Reward: Fish+++, trade routes, naval access'
  };
  
  // LOW RISK BIOME
  OCEAN: {
    highRisk: [], // No land disasters
    moderateRisk: ['HURRICANE', 'STORM'], // Affects naval structures only
    lowRisk: ['TSUNAMI'], // Minimal impact on floating structures
    totalRiskScore: 20,
    notes: 'SAFE: Fewest disasters. Limitation: Can only build naval structures'
  };
}
```

**Disaster Mechanics**:
```typescript
interface DisasterMechanics {
  // Phase 1: Warning (if detection available)
  warning: {
    baseDuration: '2-4 hours', // Natural warning time (animals fleeing, etc.)
    advanceNotice: {
      noWatchtower: 0, // No warning
      watchtowerT1: 3600, // 1 hour
      watchtowerT3: 7200, // 2 hours
      meteorologyCenterT1: 7200, // 2 hours for weather
      meteorologyCenterT3: 14400, // 4 hours for weather
      seismologyStationT1: 3600, // 1 hour for seismic
      seismologyStationT3: 7200 // 2 hours for seismic
    },
    
    playerActions: [
      'Activate Emergency Shelters (evacuate population)',
      'Rush emergency construction (2x speed, 2.5x cost)',
      'Request ally assistance (send distress signal)',
      'Redistribute resources to critical settlements',
      'Toggle defensive structures (prepare for impact)'
    ]
  };
  
  // Phase 2: Impact (disaster strikes)
  impact: {
    duration: '5 minutes to 2 hours', // Varies by disaster type
    effects: {
      structureDamage: 'SEVERITY - PREPAREDNESS ± 20%',
      populationCasualties: 'Based on shelter capacity',
      resourceLoss: 'Damaged storage destroys resources',
      productionHalt: 'Damaged structures stop producing'
    },
    
    cascadingEffects: '(Future Expansion)',
    examples: {
      earthquake_tsunami: 'Coastal earthquake triggers tsunami',
      wildfire_spread: 'Fire spreads to adjacent forest tiles',
      drought_famine: 'Extended drought affects multiple harvests',
      plague_spread: 'Disease spreads via trade routes'
    }
  };
  
  // Phase 3: Aftermath (recovery)
  aftermath: {
    duration: '24 hours to 30 days',
    immediateEffects: {
      casualtyCount: 'Permanent population loss',
      structureDamage: 'Need repairs',
      happinessDrop: 'Trauma penalty (-10 to -50 happiness)',
      emigrationSpike: 'Elevated emigration chance for 48 hours'
    },
    
    recoveryPhase: {
      emergencyRepairs: '48 hours discount window (50% cheaper)',
      allyAid: 'Allies can send resources via Alliance Pavilion',
      npcAssistance: 'NPCs offer help quests (relationship gain)',
      reliefDistribution: 'If Relief Center active (+20 happiness)',
      populationRecovery: 'Happiness recovers over 7-30 days'
    },
    
    longTermEffects: {
      resilienceGain: '+5 resilience per disaster survived',
      reputationBonus: 'Community reputation increases',
      settlementMemory: 'Stored in disaster history',
      achievementProgress: 'Counts toward disaster survival achievements'
    }
  };
}
```

**World-Scale Disasters** *(Late Game)*:
```typescript
interface WorldScaleDisasters {
  // Design Philosophy
  approach: {
    earlyMidGame: 'OPTIONAL_REGIONAL', // Volunteers only, regional impact
    lateGame: 'MANDATORY_WORLD', // All players must respond or world suffers
    participation: 'REWARDED_NOT_REQUIRED' // Until late game
  };
  
  // Optional Regional Events (Early/Mid Game)
  regionalDisasters: {
    REGIONAL_EARTHQUAKE: {
      severity: 70,
      affectedArea: 'SINGLE_REGION', // ~15% of world
      duration: '2 hours',
      participation: 'VOLUNTARY',
      requirements: {
        minimumParticipants: 3, // Can fail if too few help
        coordinatedDefense: 'Shared disaster warnings',
        resourceContribution: 'Pool resources for repairs'
      },
      rewards: {
        participants: '+200 reputation, special resources',
        nonParticipants: 'No penalty, no reward',
        failure: 'Region suffers extra damage, no world penalty'
      }
    },
    
    REGIONAL_SUPERSTORM: {
      severity: 75,
      affectedArea: 'WEATHER_ZONE', // ~20% of world
      duration: '4 hours',
      participation: 'VOLUNTARY',
      requirements: {
        weatherNetwork: '3+ Meteorology Centers coordinating',
        evacuationRoutes: 'Multi-settlement evacuation',
        emergencySupplies: 'Shared resource pools'
      },
      rewards: {
        participants: '+250 reputation, advanced weather tech',
        nonParticipants: 'No penalty, no reward',
        failure: 'Affected region devastated, other regions unaffected'
      }
    }
  };
  
  // Mandatory World Events (Late Game Only)
  worldCatastrophes: {
    trigger: 'LATE_GAME_MILESTONE', // After 100+ hours world time
    frequency: 'VERY_RARE', // Once per 30-60 days
    
    WORLD_MEGAQUAKE: {
      severity: 95,
      affectedArea: 'ENTIRE_WORLD', // All settlements impacted
      duration: '8 hours real-time',
      participation: 'MANDATORY',
      requirements: {
        simultaneousDefense: 'ALL settlements must prepare',
        globalResourcePool: 'World-wide resource contribution',
        npcAlliances: 'ALL NPC settlements must assist',
        cooperativeProjects: 'Joint defensive structures'
      },
      successRewards: {
        worldSurvival: 'World continues, minimal damage',
        permanentBonus: '+15% earthquake resistance world-wide',
        specialResources: 'Rare materials for all participants',
        achievementUnlock: '"World Savior" title'
      },
      failurePenalty: {
        worldWideDebuff: '-30% all production for 60 days',
        permanentScars: 'Devastated regions marked on map',
        npcDistrust: 'All NPC relationships drop to Neutral',
        massEmigration: 'World-wide population exodus'
      }
    },
    
    APOCALYPSE_STORM: {
      severity: 98,
      affectedArea: 'ENTIRE_WORLD',
      duration: '12 hours real-time',
      participation: 'MANDATORY',
      requirements: {
        meteorologyNetwork: 'ALL Meteorology Centers active',
        globalShelterCapacity: 'Shelter for 80% world population',
        resourceReserves: 'World-wide 7-day emergency supplies',
        allianceCoordination: 'ALL guilds/alliances cooperating'
      },
      successRewards: {
        worldSurvival: 'World continues, moderate damage',
        permanentBonus: '+20% storm resistance world-wide',
        legendaryStatus: 'All participants get "Storm Survivor" title',
        uniqueStructures: 'Unlock "Monument to Resilience"'
      },
      failurePenalty: {
        worldDestruction: 'World becomes unplayable (extreme mode only)',
        majorDebuff: '-50% all production for 90 days',
        npcCollapse: 'Half of all NPC settlements destroyed',
        playerExodus: '50% of world population emigrates permanently'
      }
    }
  };
  
  // Notification System
  warnings: {
    firstWarning: '7 days before: "World-scale disaster detected"',
    secondWarning: '3 days before: "All settlements must prepare"',
    thirdWarning: '24 hours before: "Final preparations underway"',
    countdownTimer: 'Real-time countdown displayed to all players'
  };
}
```

**Disaster History & Achievements**:
```typescript
interface DisasterHistory {
  // Settlement-Level Tracking
  settlementMemory: {
    disastersSurvived: number,
    disasterTypes: Map<DisasterType, number>, // Count per type
    lastDisaster: {
      type: DisasterType,
      severity: number,
      timestamp: Date,
      casualties: number,
      structuresDamaged: number
    },
    totalCasualties: number,
    resilienceScore: number // +5 per disaster survived
  };
  
  // World-Level Tracking
  worldDisasterLog: {
    totalDisasters: number,
    disastersByRegion: Map<Region, number>,
    catastrophicEvents: number,
    worldScaleDisasters: number,
    playerParticipation: Map<PlayerId, number> // Response count
  };
  
  // Achievement System (Cosmetic Rewards)
  achievements: {
    // Survival Achievements
    'FIRST_DISASTER': 'Survive your first disaster',
    'VETERAN_SURVIVOR': 'Survive 10 disasters',
    'DISASTER_MASTER': 'Survive 25 disasters',
    'APOCALYPSE_SURVIVOR': 'Survive 50 disasters',
    'LEGENDARY_RESILIENCE': 'Survive 100 disasters',
    
    // Type-Specific
    'EARTHQUAKE_EXPERT': 'Survive 10 earthquakes',
    'STORM_CHASER': 'Survive 10 hurricanes/tornadoes',
    'DROUGHT_SURVIVOR': 'Survive 10 droughts',
    'PLAGUE_DOCTOR': 'Survive 5 plagues',
    
    // Zero Casualties
    'PERFECT_DEFENSE': 'Survive disaster with 0 casualties',
    'FLAWLESS_PROTECTION': 'Survive 5 disasters with 0 casualties',
    'GUARDIAN_SETTLEMENT': 'Survive 10 disasters with 0 casualties',
    
    // World Events
    'REGIONAL_HERO': 'Participate in 5 regional disasters',
    'WORLD_SAVIOR': 'Participate in world-scale disaster',
    'APOCALYPSE_PREVENTER': 'Prevent world destruction',
    
    // Cooperation
    'DISASTER_ALLY': 'Help 10 allied settlements during disasters',
    'RESCUE_TEAM': 'Send emergency aid 25 times',
    'GLOBAL_COORDINATOR': 'Coordinate response in world-scale event'
  };
  
  // Cosmetic Rewards Only (No Mechanical Bonuses)
  cosmeticRewards: {
    titles: 'Display above player name',
    badges: 'Show on profile',
    settlementFlags: 'Special banners for settlement',
    structures: 'Cosmetic variants (Reinforced Hospital, etc.)',
    monuments: 'Build memorial structures'
  };
}
```

#### 5.5 Tile Properties

```typescript
interface Tile {
  id: string;
  worldId: string;
  x: number;
  y: number;
  tileType: 'OCEAN' | 'LAND';
  
  // Resource properties
  primaryResource: ResourceType;
  quality: number; // 1-100
  
  // Biome properties
  biome: BiomeType;
  elevation: number; // -100 to 100
  precipitation: number; // 0-100
  temperature: number; // -50 to 50
  
  // Special features
  specialResource?: SpecialResource;
  landmark?: string;
}
```

---

### 6. Real-Time Game Loop

#### 6.1 System Architecture *(Implemented)*

**60Hz Tick System**:
```
TICK_RATE: 60 ticks/second
TICK_INTERVAL: 16.67ms

Per Tick:
  1. Calculate resource production (all settlements)
  2. Apply resource consumption (all settlements)
  3. Update storage (clamp to capacity, track waste)
  4. Check warnings (storage near full, resources low)
  5. Emit Socket.IO events to clients

Every 36,000 ticks (10 minutes):
  6. Process population growth
  7. Check immigration/emigration
  8. Emit population events
```

**Performance Optimization**:
- Batch processing for multiple settlements
- Dirty flag system (only recalculate when changed)
- Database write batching (every N ticks)
- Event throttling (limit emit frequency)

#### 6.2 Event System *(Implemented + Planned Expansions)*

**Socket.IO Events**:
```typescript
// Server → Client (Implemented)
'connected'         // Initial connection
'authenticated'     // Auth success
'world-joined'      // Joined world room
'game-state'        // Full state snapshot
'state-update'      // Incremental update
'resource-tick'     // Resource changes
'structure-built'   // Building complete
'population-growth' // Population changed
'population-warning'// Population issue
'settler-arrived'   // Immigration event
'settler-left'      // Emigration event
'error'             // Error notification

// Server → Client (Planned - Disasters)
'disaster-warning'       // Disaster detected, advance notice
'disaster-imminent'      // Disaster about to strike (30 min warning)
'disaster-impact-start'  // Disaster began
'disaster-damage-update' // Structure damage progression (every 10 min)
'disaster-impact-end'    // Disaster finished
'structure-damaged'      // Individual structure took damage
'structure-destroyed'    // Structure reached 0% health
'casualties-report'      // Population casualties from disaster
'disaster-aftermath'     // Recovery phase started
'emergency-aid-received' // Ally sent resources during disaster
'world-disaster-alert'   // World-scale disaster announced

// Server → Client (Planned - Construction)
'construction-started'   // Structure added to queue
'construction-progress'  // Construction milestone (25%, 50%, 75%)
'construction-complete'  // Structure finished building
'queue-updated'          // Construction queue changed

// Client → Server (Implemented)
'authenticate'      // Login
'join-world'        // Enter world
'leave-world'       // Exit world
'request-game-state'// Request full state
'build-structure'   // Build action
'upgrade-structure' // Upgrade action
'collect-resources' // Manual collection

// Client → Server (Planned - Disasters)
'activate-shelter'       // Evacuate population to shelter
'send-emergency-aid'     // Send resources to ally during disaster
'request-emergency-aid'  // Ask allies for help
'rush-construction'      // Emergency construction during disaster
'toggle-warning-system'  // Activate/deactivate watchtower/meteorology

// Client → Server (Planned - Construction)
'cancel-construction'    // Cancel queued structure
'reorder-queue'          // Change construction priority
```

#### 6.3 Construction Queue Processing *(Planned)*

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
          c => c.id !== construction.id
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
    if (currentTime % 36000 === 0) { // Every 10 minutes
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
    id: generateId(),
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

#### 6.4 Disaster Event Processing *(Planned)*

**Disaster Scheduling System** (Hybrid Approach):

```typescript
interface DisasterScheduler {
  // Random Regional Disasters (Probability-Based)
  regionalDisasters: {
    checkInterval: 3600000, // Check every hour (real-time)
    probabilityCalculation: (
      worldTemplate: WorldTemplate,
      region: Region,
      biome: BiomeType
    ) => number;
    
    // Example probabilities per hour
    exampleRates: {
      RARE_MODE: 0.005, // 0.5% chance per hour per region
      NORMAL_MODE: 0.015, // 1.5% chance per hour per region
      FREQUENT_MODE: 0.04 // 4% chance per hour per region
    };
  };
  
  // Scheduled World-Scale Disasters (Pre-Planned)
  worldScaleDisasters: {
    scheduling: 'PRE_SCHEDULED', // Scheduled at world creation
    milestones: {
      firstWorldDisaster: 'After 100 hours world time',
      subsequentDisasters: 'Every 30-60 days (randomized)',
      lateGameFrequency: 'Every 15-30 days'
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
  
  // 1. Check for disaster triggers (hourly)
  if (currentTime % 3600000 === 0) {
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
  const activeWarnings = world.disasters.filter(d => d.status === 'WARNING');
  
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
  const activeImpacts = world.disasters.filter(d => d.status === 'IMPACT');
  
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

function applyDisasterDamage(
  world: World,
  disaster: DisasterEvent,
  progress: number
) {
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
  const aftermathDisasters = world.disasters.filter(d => d.status === 'AFTERMATH');
  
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
    if (elapsedTime >= 2592000000) { // 30 days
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
    when: 'DURING_WARNING_OR_IMPACT',
    effect: 'Evacuate population, consume food/water',
    cost: { food: 5, water: 10 }, // Per hour sheltered
    benefit: 'Protected population immune to casualties'
  };
  
  // Action 2: Send Emergency Aid to Ally
  sendEmergencyAid: {
    when: 'DURING_IMPACT_OR_AFTERMATH',
    effect: 'Transfer resources to ally settlement',
    requires: 'ALLIANCE_PAVILION',
    benefit: 'Help ally repair, boost relationship +20'
  };
  
  // Action 3: Request Emergency Aid
  requestEmergencyAid: {
    when: 'DURING_IMPACT_OR_AFTERMATH',
    effect: 'Send distress signal to allies/guild',
    requires: 'ALLIANCE_PAVILION or GUILD_OUTPOST',
    benefit: 'Allies notified, can send resources'
  };
  
  // Action 4: Rush Emergency Construction
  rushConstruction: {
    when: 'DURING_WARNING (24hr before)',
    effect: 'Build shelter/hospital at 2x speed, 2.5x cost',
    benefit: 'Last-minute preparation'
  };
  
  // Action 5: Redistribute Resources
  redistributeResources: {
    when: 'DURING_WARNING',
    effect: 'Move resources to safer settlements',
    requires: 'MULTIPLE_SETTLEMENTS',
    benefit: 'Protect resources from damage/loss'
  };
}
```

#### 6.5 Game Loop Integration *(Planned)*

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
      if (tickCount % 60 === 0) { // Every second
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
    settlementFailure: 'Skip settlement, log error, continue with others',
    databaseFailure: 'Cache updates, retry in background',
    disasterFailure: 'Cancel disaster, log error, compensate players'
  };
}
```

**Note**: *All processing frequencies and optimization strategies subject to performance testing and adjustment based on server load and player count.*

---

### 7. Multiplayer Features

#### 7.1 World Instances *(Implemented)*

**Room-Based System**:
- Each world is a Socket.IO room
- Players in same world see each other's actions
- Broadcasting limited to world members
- Prevents cross-world information leakage

#### 7.2 Reputation System *(Planned)*

**Player Reputation Tracking**:
```typescript
interface PlayerReputation {
  playerId: string;
  worldId: string;
  
  // Core Reputation Stats (0-100 each)
  helpfulness: number;      // Resource gifts, disaster aid
  reliability: number;      // Kept trade promises
  leadership: number;       // Led cooperative projects
  innovation: number;       // Tech discoveries, optimizations
  
  // Additional Reputation Stats
  generosity: number;       // Resources gifted vs. received ratio
  responsiveness: number;   // Quick response to aid requests
  sustainability: number;   // Efficient resource use, low waste
  exploration: number;      // Discovered regions, biomes, landmarks
  mentorship: number;       // Helped new players succeed
  resilience: number;       // Survived disasters independently
  cooperation: number;      // Participated in alliances, projects
  stewardship: number;      // Maintained infrastructure
  consistency: number;      // Active participation over time
  versatility: number;      // Contributed across categories
  
  // Overall Score
  overall: number;          // Weighted average of all stats
  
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

#### 7.3 Guild System *(Planned)*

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

#### 7.4 Alliance System *(Planned)*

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

#### 7.5 NPC Settlement System *(Planned)*

**Cooperative NPC Settlements**:
```typescript
interface NPCSettlement {
  id: string;
  name: string;
  worldId: string;
  location: { x: number, y: number };
  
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

#### 7.6 Trade System *(Planned)*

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

#### 7.7 Competitive Features *(Planned)*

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

## See Also

- **[<- Previous: Game Overview](02_GameOverview.md)** - Player journey and session types
- **[Next: Detailed Features ->](04_DetailedFeatureSpecifications.md)** - Implemented features
- **[Content & Balance](06_ContentBalance.md)** - All balance values and formulas
- **[User Experience](07_UserExperience.md)** - UI/UX mockups for all systems
- **[Technical Architecture](05_TechnicalArchitecture.md)** - Implementation details

---

**Navigation**: [<- Previous: Game Overview](02_GameOverview.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Detailed Features ->](04_DetailedFeatureSpecifications.md)
