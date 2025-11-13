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

| Resource | Icon | Description | Primary Use | Rarity |
|----------|------|-------------|-------------|--------|
| **Food** | 🌾 | Sustains population | Population consumption, trading | Common |
| **Water** | 💧 | Essential for survival | Population consumption, farming | Common |
| **Wood** | 🪵 | Basic building material | Construction, fuel | Common |
| **Stone** | 🪨 | Durable construction material | Advanced buildings, defenses | Common |
| **Ore** | ⛏️ | Metallic minerals | Tools, weapons, advanced structures | Uncommon |

#### 1.2 Special Resources (Future)
| Resource | Icon | Description | Primary Use | Rarity |
|----------|------|-------------|-------------|--------|
| **Gems** | 💎 | Precious stones | Luxury goods, high-value trade | Rare |
| **Exotic Wood** | 🌳 | Rare timber | Elite buildings, crafting | Rare |
| **Magical Herbs** | 🌿 | Mystical plants | Alchemy, medicine | Rare |
| **Ancient Stone** | 🗿 | Mysterious ruins material | Research, monuments | Very Rare |

#### 1.3 Resource Mechanics

**Production System** *(Implemented)*
- **Base Production Rate**: Varies by resource and extraction method
- **Quality Modifiers**: Tile quality (1-100) affects production
- **Biome Efficiency**: Different biomes have efficiency multipliers
- **Structure Levels**: Upgradeable extractors increase production
- **Real-Time Generation**: 60 ticks/second calculation

**Consumption System** *(Implemented)*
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
```

**Storage System** *(Implemented)*
- **Base Capacity**: 1000 units per resource type
- **Warehouse Bonus**: +500 capacity per warehouse level
- **Waste Tracking**: Resources exceeding capacity are lost
- **Warnings**: Alerts at 80% capacity

#### 1.4 Resource Balance Goals
- **Early Game**: Scarcity forces tough choices
- **Mid Game**: Surplus allows expansion
- **Late Game**: Focus shifts to rare resources and optimization

---

### 2. Settlement System

#### 2.1 Settlement Types

| Type | Description | Max Population | Requirements |
|------|-------------|----------------|--------------|
| **Outpost** | Small frontier camp | 50 | Initial settlement |
| **Village** | Growing community | 200 | 5+ structures |
| **Town** | Established settlement | 500 | Town Hall, 15+ structures |
| **City** | Major population center | 1000+ | Multiple town halls, 30+ structures |

#### 2.2 Settlement Components

**Core Buildings** *(Implemented)*
```typescript
HOUSE:        Population capacity +5
STORAGE:      Storage capacity +500
TOWN_HALL:    Unlocks advanced features
WORKSHOP:     Advanced crafting
MARKETPLACE:  Trading hub
GUILD_HALL:   Guild coordination center (Planned)
```

**Environmental Defense Structures** *(Planned)*
```typescript
STORM_BARRIER:      Reduces flood/storm damage by 40%
FIRE_BREAK:         Prevents wildfire spread
EMERGENCY_SHELTER:  Protects 50 population during disasters
WEATHER_STATION:    30-minute advance disaster warning
SEISMIC_FOUNDATION: 60% less earthquake damage
DROUGHT_RESERVOIR:  Emergency water supply (5000 capacity)
```

**Production Structures** *(Implemented)*
```typescript
FARM:         Food production
LUMBER_MILL:  Wood production
QUARRY:       Stone production
MINE:         Ore production
FISHING_DOCK: Food from water
HUNTERS_LODGE: Pelts and food
HERB_GARDEN:  Herb production
```

#### 2.3 Settlement Placement
- **Plot System**: Settlements built on specific tiles
- **Terrain Requirements**: Must be land (not ocean)
- **Resource Access**: Nearby tiles determine available resources
- **Strategic Positioning**: Distance from other players matters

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

**Happiness Calculation**:
```
Happiness = Weighted Average of:
  - Resource Sufficiency (35%): Do we have food/water?
  - Housing Quality (25%): Is housing adequate?
  - Morale Bonuses (20%): From entertainment structures
  - Defense (15%): Are we protected?
  - Other Factors (5%): Events, disasters, etc.
```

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

#### 4.2 Construction Process

```
1. SELECT STRUCTURE
   ↓
2. VALIDATE REQUIREMENTS
   - Area available?
   - Resources available?
   - Prerequisites met?
   ↓
3. DEDUCT RESOURCES
   ↓
4. CREATE STRUCTURE RECORD
   ↓
5. APPLY MODIFIERS
   ↓
6. BROADCAST UPDATE (Socket.IO)
```

#### 4.3 Structure Costs & Requirements

**Tier 1 (Early Game)**:
```typescript
TENT:     { wood: 10, stone: 0, ore: 0 }
FARM:     { wood: 20, stone: 10, ore: 0 }
WAREHOUSE: { wood: 40, stone: 20, ore: 0 }
```

**Tier 2 (Mid Game)**:
```typescript
HOUSE:       { wood: 50, stone: 20, ore: 0 }
WORKSHOP:    { wood: 60, stone: 60, ore: 30 }
MARKETPLACE: { wood: 120, stone: 80, ore: 0 }
```

**Tier 3 (Late Game)**:
```typescript
TOWN_HALL:  { wood: 200, stone: 150, ore: 50 }
BARRACKS:   { wood: 100, stone: 80, ore: 20 }
WALL:       { stone: 100, ore: 30 }
```

#### 4.4 Upgrade System *(Partially Implemented)*

**Mechanics**:
- Each level increases effectiveness by 20-30%
- Cost scales exponentially (Level N cost = Base × 1.5^N)
- Max level depends on structure type
- Upgrade time TBD (instant vs. timed construction)

---

### 5. World System

#### 5.1 World Generation *(Implemented)*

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

#### 5.2 Biomes & Terrain

| Biome | Climate | Resources | Building Bonus | Challenges |
|-------|---------|-----------|----------------|------------|
| **Grassland** | Temperate | Food++, Water+ | None | Balanced |
| **Forest** | Temperate | Wood+++, Food+ | Wood cost -20% | Limited farming |
| **Desert** | Arid | Stone++, Ore+ | Heat resistance needed | Water scarcity |
| **Mountain** | Cold | Stone+++, Ore+++ | Defense +20% | Food scarcity |
| **Tundra** | Arctic | Pelts++, Ore+ | Heating required | Harsh conditions |
| **Swamp** | Humid | Herbs+++, Water++ | Disease risk | Building difficult |
| **Ocean** | N/A | Fish+++, Trade | Naval structures only | No land building |

#### 5.3 Tile Properties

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

#### 6.2 Event System *(Implemented)*

**Socket.IO Events**:
```typescript
// Server → Client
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

// Client → Server
'authenticate'      // Login
'join-world'        // Enter world
'leave-world'       // Exit world
'request-game-state'// Request full state
'build-structure'   // Build action
'upgrade-structure' // Upgrade action
'collect-resources' // Manual collection
```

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

## Detailed Feature Specifications

### Feature 1: Resource Production

**Status**: ✅ Implemented

**Description**: Automatic resource generation based on tile quality, biome efficiency, and structure levels.

**Implementation**:
```typescript
// File: server/src/game/resource-calculator.ts

export function calculateProduction(
  plot: Plot,
  tickCount: number = 1
): Resources {
  const baseRate = getBaseProductionRate(plot.primaryResource);
  const quality = plot.quality / 100;
  const biomeEfficiency = getBiomeEfficiency(plot.biome, plot.primaryResource);
  
  return {
    [plot.primaryResource]: baseRate * quality * biomeEfficiency * tickCount
  };
}
```

**Balance**:
- Base production: 1-10 units per tick depending on resource
- Quality multiplier: 0.01 to 1.0 (linear scaling)
- Biome efficiency: 0.5 to 2.0 (varies by resource/biome pair)

**UI/UX**:
- Real-time counter on settlement dashboard
- Production rate tooltip on hover
- Visual indicators for high/low production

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
    .filter(s => s.name.includes('Warehouse'))
    .reduce((sum, s) => sum + (500 * s.level), 0);
  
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
┌──────────────────────────────────────────────────────────────┐
│                       CLIENT LAYER                           │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  SvelteKit Application (Vercel)                        │  │
│  │  - SSR + Client-side Routing                           │  │
│  │  - Svelte 5 Runes                                      │  │
│  │  - Skeleton UI + Tailwind CSS                          │  │
│  │  - Socket.IO Client                                    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                            ↕ HTTP/WebSocket
┌──────────────────────────────────────────────────────────────┐
│                       SERVER LAYER                           │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Node.js Server (Railway/Render)                       │  │
│  │  - Express REST API                                    │  │
│  │  - Socket.IO Server                                    │  │
│  │  - 60Hz Game Loop                                      │  │
│  │  - TypeScript                                          │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                            ↕ Database Queries
┌──────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                          │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL (Production)                               │  │
│  │  - Drizzle ORM                                         │  │
│  │  - Migrations                                          │  │
│  │  - Indexes for performance                             │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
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

**Core Tables**:
```sql
-- Authentication & Accounts
Account (id, email, passwordHash, userAuthToken, role)
Profile (id, username, picture, accountId)

-- Game World
Server (id, name, hostname, port, status)
World (id, name, serverId, seed, size, status)
Tile (id, worldId, x, y, tileType, biome, resources)

-- Player Progress
ProfileServerData (profileId, serverId, joinedAt)
Settlement (id, playerProfileId, worldId, plotId, name)
SettlementStorage (id, settlementId, food, water, wood, stone, ore)
SettlementPopulation (id, settlementId, currentPopulation, happiness)

-- Structures & Buildings
Plot (id, tileId, settlementId, claimedAt)
SettlementStructure (id, settlementId, plotId, category, type, level)
StructureRequirements (id, area, solar, wind, food, water, wood, stone, ore)
StructureModifier (id, structureId, name, description, value)

-- Future Tables (Not Yet Implemented)
TradeOffer (id, fromPlayerId, toPlayerId, offering, requesting, status)
PlayerRelationship (id, player1Id, player2Id, status, reputation)
MilitaryUnit (id, settlementId, unitType, count, status)
ResearchProgress (id, playerId, technologyId, progress, completed)
```

**Indexes**:
```sql
-- Performance-critical indexes
CREATE INDEX idx_settlement_player ON Settlement(playerProfileId);
CREATE INDEX idx_settlement_world ON Settlement(worldId);
CREATE INDEX idx_tile_world ON Tile(worldId);
CREATE INDEX idx_tile_position ON Tile(worldId, x, y);
CREATE INDEX idx_structure_settlement ON SettlementStructure(settlementId);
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

/plots
  GET  /:id         - Get plot details
  POST /claim       - Claim plot for settlement
```

**Socket.IO Events** (see [Event System](#62-event-system-implemented))

---

## Content & Balance

### Resource Balance Table

| Resource | Base Rate | Common Uses | Storage Priority | Abundance |
|----------|-----------|-------------|------------------|-----------|
| Food | 2.0/tick | Population, Trading | High | High (grassland) |
| Water | 1.5/tick | Population, Farming | High | Medium |
| Wood | 1.0/tick | Construction, Fuel | Medium | High (forest) |
| Stone | 0.8/tick | Buildings, Walls | Medium | Medium |
| Ore | 0.5/tick | Tools, Weapons | Low | Low (mountains) |

### Structure Balance

**Construction Time** (Future):
```
Tier 1: Instant (current implementation)
Tier 2: 5-15 minutes
Tier 3: 30 minutes - 2 hours
Tier 4: 4+ hours
```

**Upgrade Costs**:
```
Level N cost = Base Cost × (1.5 ^ (N - 1))

Example: House
Level 1: 50 wood, 20 stone
Level 2: 75 wood, 30 stone  (1.5x)
Level 3: 113 wood, 45 stone (2.25x)
Level 4: 169 wood, 68 stone (3.38x)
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
- ⏳ Research/Technology tree
- ⏳ Random events (droughts, festivals, discoveries)
- ⏳ Multiple settlements per player
- ⏳ Structure upgrades (improved UI)
- ⏳ Advanced resource chains
- ⏳ Player-to-player trading

### Phase 3: Cooperation & Disasters (📋 Planned)
- 📋 Disaster event system (droughts, floods, earthquakes, plagues)
- 📋 Guild system (permanent player organizations)
- 📋 Alliance system (temporary disaster response)
- 📋 NPC settlement system (cooperative NPCs with quests)
- 📋 Reputation system (contribution tracking)
- 📋 Cooperative projects (world wonders, megastructures)
- 📋 Environmental defense structures

### Phase 4: Late Game Content (📋 Planned)
- 📋 Rare resource exploitation
- 📋 World-scale disasters (require multi-player cooperation)
- 📋 Wonder buildings (cooperative mega-projects)
- 📋 Advanced technologies (disaster resistance, efficiency)
- 📋 Server-wide events (global challenges)
- 📋 Leaderboards (world-specific & server-wide)
- 📋 Achievement system (cosmetic rewards)

### Phase 5: Polish & Optimization (📋 Planned)
- 📋 Mobile optimization
- 📋 Performance improvements
- 📋 Tutorial system
- 📋 Analytics integration
- 📋 Admin tools
- 📋 Monetization (cosmetics)

---

## Appendices

### A. Balance Formulas

**Production Formula**:
```
Production = BaseRate × Quality × BiomeEfficiency × StructureLevel × TickCount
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
