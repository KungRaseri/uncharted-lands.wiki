# 4. Detailed Feature Specifications

> **Navigation**: [[<- Previous: Core Systems|GDD-03-Core-Game-Systems]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: Technical Architecture ->|GDD-05-Technical-Architecture]]  
> **Part of**: [[Complete Game Design Document|GDD-Monolith]]  
> **Last Updated**: November 13, 2025

---

## Feature 1: Resource Production

**Status**: ✅ Implemented

**Description**: Automatic resource generation based on tile quality, biome efficiency, and structure levels.

**Implementation**:

```typescript
// File: server/src/game/resource-calculator.ts

export function calculateProduction(plot: Plot, tickCount: number = 1): Resources {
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

### Feature 3: Structure Building & Area System

**Status**: ✅ Implemented (includes Building Area System as of December 2025)

**Description**: Player can construct buildings and extractors to expand settlements. All buildings (except extractors) consume settlement area, which is limited by Town Hall level. This creates strategic choices about settlement layout and development priorities.

**Flow**:

```
1. Player selects structure from build menu
2. Client validates requirements (UI-only: resources, area, unique, TH level)
3. Form submission to server
4. Server validates ownership, resources, area availability, unique constraints, TH level
5. Resources deducted from storage
6. Structure created in database
7. Settlement areaUsed incremented
8. Modifiers applied to settlement
9. Socket.IO broadcast 'area:updated' to all players in world
10. Client updates UI (area display, building list)
```

#### **Building Area System**

**Purpose**: Limit settlement sprawl and force strategic building choices. Players must prioritize essential structures and upgrade Town Hall to unlock more space.

**Area Capacity Formula**:

```typescript
// File: server/src/utils/area-calculator.ts

export function calculateBuildingArea(townHallLevel: number): number {
  return 500 + (townHallLevel * 100);
}

// Examples:
// No Town Hall (TH0): 500 area (Outpost - basic structures only)
// TH Level 1:         600 area (Village - +100 area)
// TH Level 2:         700 area (Village - +200 area)
// TH Level 3:         800 area (Town - +300 area)
// TH Level 5:        1000 area (Town - +500 area)
// TH Level 10:       1500 area (City - +1000 area)
```

**Building Categories**:

1. **Unique Buildings** - Core infrastructure, 1 per settlement (e.g., Town Hall, Workshop, Marketplace)
2. **Non-Unique Buildings** - Housing and utilities, limited only by available area (e.g., Houses, Warehouses)
3. **Extractors** - Resource production, use plotSlots system, consume 0 area (e.g., Farms, Mines)

**Area Costs by Building Type**:

| Structure | Category | Unique | Area Cost | Min TH Level |
|-----------|----------|--------|-----------|--------------|
| **Tier 0: Outpost (No TH Required)** ||||
| Tent | Housing | No | 25 | 0 |
| Warehouse | Storage | No | 50 | 0 |
| Farm, Well, Lumber Mill, Quarry | Extractor | No | 0 | 0 |
| **Tier 1: Village (TH Level 1+)** ||||
| Town Hall | Infrastructure | Yes | 100 | 0 |
| Workshop | Infrastructure | Yes | 75 | 1 |
| House | Housing | No | 50 | 1 |
| Mine, Fishing Dock, Hunting Lodge | Extractor | No | 0 | 1 |
| **Tier 2: Town (TH Level 3+)** ||||
| Marketplace | Commerce | Yes | 100 | 3 |
| Library | Research | Yes | 75 | 3 |
| Hospital | Disaster | No | 100 | 3 |
| **Tier 3: City (TH Level 5+)** ||||
| Relief Center | Disaster | Yes | 125 | 5 |
| Emergency Shelter | Disaster | No | 100 | 5 |
| Meteorology Center | Monitoring | Yes | 150 | 5 |
| Seismology Station | Monitoring | Yes | 150 | 5 |

**Progression Example**:

```
Outpost (TH Level 0): 500 area
- Starting Tent: 25 area
- 3 more Tents: 75 area (100/500 used)
- 2 Warehouses: 100 area (200/500 used)
- Remaining: 300 area for future growth

Village (TH Level 1): 600 area
- Build Town Hall: 100 area (300/600 used)
- Area paradox: TH uses 100 area but provides 100 capacity → net zero
- Build Workshop: 75 area (375/600 used)
- Build 4 Houses: 200 area (575/600 used)
- Remaining: 25 area (only 1 Tent fits)

Town (TH Level 3): 800 area
- Upgrade Town Hall to Level 3: +300 capacity total
- Build Marketplace: 100 area (675/800 used)
- Build Library: 75 area (750/800 used)
- Build Hospital: 100 area (850/800 - EXCEEDS CAPACITY!)
- Must demolish a Tent (25 area refunded) → 825/800
- Or upgrade Town Hall to Level 4 → 900 capacity
```

**Validation Rules**:

```typescript
// File: server/src/utils/building-validator.ts

export function validateBuildingPlacement(
  settlement: Settlement,
  structureType: StructureType
): ValidationResult {
  // 1. Check Town Hall level requirement
  if (structureType.minTownHallLevel > settlement.townHallLevel) {
    return { valid: false, error: 'Town Hall level too low' };
  }

  // 2. Check unique building constraint
  if (structureType.unique) {
    const existing = settlement.structures.find(s => s.type === structureType.id);
    if (existing) {
      return { valid: false, error: 'Unique building already exists' };
    }
  }

  // 3. Check area availability (extractors always pass)
  if (structureType.category !== 'EXTRACTOR') {
    const areaCapacity = calculateBuildingArea(settlement.townHallLevel);
    const projectedArea = settlement.areaUsed + structureType.areaCost;
    if (projectedArea > areaCapacity) {
      return { valid: false, error: 'Insufficient building area' };
    }
  }

  return { valid: true };
}
```

**API Endpoints**:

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
  areaCost: number;  // NEW
  unique: boolean;   // NEW
}

// File: server/src/api/routes/settlement-area.ts

GET /api/settlement-area/:settlementId
Response: {
  areaUsed: number;
  areaCapacity: number;
  buildings: Array<{
    id: string;
    name: string;
    type: string;
    areaCost: number;
  }>;
}
```

**Socket.IO Events**:

```typescript
// Emitted when building is built/demolished or TH upgraded
socket.emit('area:updated', {
  settlementId: string;
  areaUsed: number;
  areaCapacity: number;
  buildings: Building[];
});
```

**UI Components**:

- **SettlementAreaDisplay**: Progress bar showing areaUsed / areaCapacity with color coding (green <80%, yellow 80-95%, red >95%)
- **MobileBuildMenu**: Shows area cost badge, unique badge, and TH level lock icon for each structure
- **BuildingsListPanel**: Displays area cost for each existing building
- **Error Toasts**: "Insufficient building area", "Unique building already exists", "Requires Town Hall Level X"

**Validation (December 2025)**:

- ✅ Settlement exists
- ✅ Player owns settlement
- ✅ Resources available
- ✅ Area capacity checked (Buildings only, Extractors exempt)
- ✅ Unique building constraint enforced
- ✅ Town Hall level requirement validated
- ✅ Socket.IO real-time area updates
- ✅ Test Coverage: 28/28 tests passing (5 unit + 15 integration + 8 E2E)
- ❌ Construction time (future)
- ❌ Prerequisites/Tech tree (future)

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

## See Also

- **[[<- Previous: Core Systems|GDD-03-Core-Game-Systems]]** - All game mechanics
- **[[Next: Technical Architecture ->|GDD-05-Technical-Architecture]]** - Implementation details
- **[[Implementation Tracker|GDD-Implementation-Tracker]]** - Current development status
- **[[Feature Spec Template|Feature-Spec-Template]]** - Template for new features

---

**Navigation**: [[<- Previous: Core Systems|GDD-03-Core-Game-Systems]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: Technical Architecture ->|GDD-05-Technical-Architecture]]
