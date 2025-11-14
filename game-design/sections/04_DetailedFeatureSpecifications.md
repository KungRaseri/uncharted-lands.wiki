# 4. Detailed Feature Specifications

> **Navigation**: [<- Previous: Core Systems](03_CoreGameSystems.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Technical Architecture ->](05_TechnicalArchitecture.md)  
> **Part of**: [Complete Game Design Document](../GAME_DESIGN_DOCUMENT.md)  
> **Last Updated**: November 13, 2025

---

## Feature 1: Resource Production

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

## See Also

- **[<- Previous: Core Systems](03_CoreGameSystems.md)** - All game mechanics
- **[Next: Technical Architecture ->](05_TechnicalArchitecture.md)** - Implementation details
- **[Implementation Tracker](../GDD_IMPLEMENTATION_TRACKER.md)** - Current development status
- **[Feature Spec Template](../../templates/FEATURE_SPEC_TEMPLATE.md)** - Template for new features

---

**Navigation**: [<- Previous: Core Systems](03_CoreGameSystems.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Technical Architecture ->](05_TechnicalArchitecture.md)
