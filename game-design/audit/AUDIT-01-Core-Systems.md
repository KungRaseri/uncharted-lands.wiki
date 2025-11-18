## Part 1: Core Systems Audit

### 1.1 Resource System

**GDD Specifications** (Section 3.1):

- 5 base resources (Food, Water, Wood, Stone, Ore)
- 6 special resources (Ancient Stone, Storm Crystals, Resilient Wood, Medicinal Herbs, Purified Crystals, Fertile Essence)
- Production formula: `BaseRate × Quality × BiomeEfficiency × StructureLevel × TickCount`
- Consumption rates (per capita per tick):
  - Food: 0.005 units/person/tick = 18 units/hour
  - Water: 0.010 units/person/tick = 36 units/hour
- Storage: Base 1000 + 500 per warehouse level
- Resource depletion and extractor repurposing (planned)

**Current Implementation**:

✅ **Implemented**:

- 5 base resources fully functional (`server/src/db/schema.ts`)
- Production calculation exists (`server/src/game/resource-calculator.ts`)
- Storage system with capacity tracking (`server/src/game/storage-calculator.ts`)
- Consumption tracking (`server/src/game/consumption-calculator.ts`)

❌ **Not Implemented**:

- Special resources (6 types) - Schema exists but not spawned in world generation
- Resource depletion system
- Extractor repurposing when tiles deplete
- World template system (No Magic / Low Magic / High Magic variants)

✅ **ISSUE #1: Consumption Rates Bug - RESOLVED**

**Decision**: **Fix consumption rates to match GDD specification**

**Problem**:

- Current consumption is **60x HIGHER** than GDD spec
- Food: 1,080/hour per person (should be 18/hour)
- Water: 2,160/hour per person (should be 36/hour)
- Players starve almost immediately

**GDD Specification** (Section 3.1):

- Food: 18 units/hour per person (0.005 per tick at 60 ticks/second)
- Water: 36 units/hour per person (0.010 per tick at 60 ticks/second)

**Root Cause**:
Constants in `server/src/game/consumption-calculator.ts` are incorrect:

```typescript
// CURRENT (WRONG):
const FOOD_CONSUMPTION_PER_PERSON_PER_TICK = 0.3;   // 60x too high
const WATER_CONSUMPTION_PER_PERSON_PER_TICK = 0.6;  // 60x too high
```

**Fix Specification**:

```typescript
// File: server/src/game/consumption-calculator.ts

// CORRECTED VALUES (matching GDD):
const FOOD_CONSUMPTION_PER_PERSON_PER_TICK = 0.005;  // 18 units/hour
const WATER_CONSUMPTION_PER_PERSON_PER_TICK = 0.010; // 36 units/hour

// Calculation verification:
// 0.005 units/tick × 60 ticks/second × 60 seconds/minute × 60 minutes/hour
// = 0.005 × 3600 = 18 units/hour ✓
```

**Implementation**:

- File: `server/src/game/consumption-calculator.ts`
- Change: Update two constants (lines ~5-6)
- Testing: Verify population of 100 consumes 1,800 food/hour and 3,600 water/hour
- Complexity: Trivial (2-minute fix)

**Impact**:

- ✅ Matches GDD "2-5 minute check-in" casual gameplay goal
- ✅ Resource production can keep up with consumption
- ✅ Allows for storage reserves and disaster preparation

**Status**: ✅ **Design Complete** - Ready for implementation in Phase 3

---

✅ **ISSUE #2: Production System Design - RESOLVED**

**Decision**: **Option C - Hybrid Production System with Clear UI**

**Design Specification**:

**Base Production (Passive - No Extractor)**:

- Plots produce **20% of full production** automatically when claimed
- Represents "natural gathering" or "basic foraging"
- Always active, even if extractor is destroyed
- Formula: `BaseRate × Quality × BiomeEfficiency × 0.20`

**Extractor Production (Active - With Extractor)**:

- Building an extractor provides a **multiplier** based on structure tier and level
- Multipliers are **variable by tier and level**:
  - **Tier 1 Extractors** (FARM, LUMBER_MILL, QUARRY, MINE):
    - Level 1: 5x multiplier
    - Level 5: 9x multiplier (5 + (level - 1) × 1)
  - **Tier 2 Advanced Extractors** (planned - FISHING_DOCK, HUNTERS_LODGE, HERB_GARDEN):
    - Level 1: 8x multiplier
    - Level 5: 12x multiplier (8 + (level - 1) × 1)
  - **Tier 3 Specialized Extractors** (planned - DEEP_MINE, ADVANCED_FARM):
    - Level 1: 12x multiplier
    - Level 5: 16x multiplier (12 + (level - 1) × 1)

**Combined Production Formula**:

```typescript
function calculateProduction(plot: Plot, extractor?: Structure): number {
  const baseRate = getBaseResourceRate(plot.resourceType); // e.g., 1.0 wood/tick
  const quality = plot.quality / 100;
  const biomeEfficiency = getBiomeEfficiency(plot.biome, plot.resourceType);
  
  // Base passive production (20% of potential)
  const passiveProduction = baseRate * quality * biomeEfficiency * 0.20;
  
  // Extractor multiplier (if built)
  if (extractor) {
    const tierMultiplier = getExtractorBaseTier(extractor.type); // 5, 8, or 12
    const levelBonus = (extractor.level - 1) * 1; // +1 per level above 1
    const extractorMultiplier = tierMultiplier + levelBonus;
    
    return passiveProduction * extractorMultiplier;
  }
  
  return passiveProduction;
}
```

**Example Production Rates** (Forest plot, 80% quality, 1.2 biome efficiency):

- **No Extractor**: 1.0 × 0.8 × 1.2 × 0.20 = **0.192 wood/tick** (~692/hour)
- **Tier 1 Lumber Mill (L1)**: 0.192 × 5 = **0.96 wood/tick** (~3,456/hour)
- **Tier 1 Lumber Mill (L5)**: 0.192 × 9 = **1.728 wood/tick** (~6,221/hour)
- **Tier 3 Advanced Mill (L5)**: 0.192 × 16 = **3.072 wood/tick** (~11,059/hour)

**Disaster Impact Specification**:

Disasters have **variable impact** based on type:

**Type 1: Structure Destruction** (Earthquake, Tornado, Tsunami)

- Destroys extractor structures (health → 0%)
- Base production (20%) **remains intact** (plot is damaged but still yields resources)
- Recovery: Rebuild or repair extractor to restore full production
- Impact: **Immediate production drop from 100% → 20%**

**Type 2: Resource Depletion** (Drought, Famine, Blight, Locust Swarm)

- Extractor structures **remain intact**
- **Reduces base production rate** temporarily (affects both passive and active)
- Formula: `BaseRate × DisasterSeverity × Quality × BiomeEfficiency`
  - Drought severity 60% → reduces water base rate to 40%
  - Famine severity 80% → reduces food base rate to 20%
- Duration: 24-72 hours (real-time) depending on severity
- Impact: **Gradual production reduction affecting both base and extractors**

**Example - Drought (Severity 60%)**:

- **Before**: Water production = 1.5/tick × 0.8 × 1.0 × 0.20 = 0.24/tick (base), 1.2/tick with L1 Well (5x)
- **During Drought**: Water production = 1.5/tick × **0.40** × 0.8 × 1.0 × 0.20 = 0.096/tick (base), 0.48/tick with L1 Well
- **After 48 hours**: Base rate slowly recovers (linear recovery over 7 days)

**Type 3: Hybrid Impact** (Flood, Wildfire)

- **Destroys some extractors** (health damage)
- **Temporarily reduces base production** (soil contamination, ash coverage)
- Recovery: Repair structures AND wait for base production to recover

**UI Display Specification**:

**Resource Production Panel** (Split Display):

```
┌─────────────────────────────────────────────┐
│ 🌾 Food Production                          │
├─────────────────────────────────────────────┤
│ Base (Passive):     +450/hour               │
│ Extractors:       +2,700/hour (6x from Farm)│
│ ─────────────────────────────────────────── │
│ Total:            +3,150/hour               │
│                                             │
│ 💡 Tip: Upgrade Farm to Level 2 for         │
│    +540/hour additional production!         │
└─────────────────────────────────────────────┘
```

**Plot Inspection Tooltip**:

```
┌─────────────────────────────────────────────┐
│ Forest Plot (Quality: 85%, Fertile)         │
├─────────────────────────────────────────────┤
│ 🪵 Wood Production:                         │
│   Base (No Extractor):    +720/hour         │
│   With Lumber Mill (L1):  +3,600/hour (5x)  │
│   With Lumber Mill (L5):  +6,480/hour (9x)  │
│                                             │
│ Current: +720/hour (no extractor built)     │
│                                             │
│ [Build Lumber Mill] (Cost: 20W, 10S)        │
└─────────────────────────────────────────────┘
```

**Disaster Impact Display**:

```
┌─────────────────────────────────────────────┐
│ ⚠️ Drought Active (Severity: 60%)           │
├─────────────────────────────────────────────┤
│ 💧 Water Production Impact:                 │
│   Base Rate: 1.5/tick → 0.6/tick (-60%)     │
│                                             │
│   Well #1 (L3):                             │
│     Normal:  +1,800/hour                    │
│     Current:   +720/hour (-60%)             │
│                                             │
│   Total Production: 2,160/hour → 864/hour   │
│                                             │
│ Recovery: Gradual over 7 days after drought │
└─────────────────────────────────────────────┘
```

**Implementation Files to Update**:

1. `server/src/game/resource-calculator.ts` - Add hybrid production logic
2. `server/src/game/disaster-impact-calculator.ts` - NEW FILE - Disaster production modifiers
3. `server/src/db/schema.ts` - Add `baseProductionModifier` to Tile table (for resource depletion disasters)
4. `client/src/lib/components/game/ProductionPanel.svelte` - NEW FILE - Split display UI
5. `client/src/lib/components/game/PlotInspectionTooltip.svelte` - NEW FILE - Tooltip with projections

**Status**: ✅ **Design Complete** - Ready for implementation in Phase 3

---

✅ **ISSUE #3: Storage Capacity System - VERIFIED CORRECT**

**Decision**: **No changes needed - implementation matches GDD**

**GDD Specification** (Section 3.1):

- Base capacity: 1000 units per resource type
- Warehouse bonus: +500 capacity per warehouse level
- Applies uniformly to all 5 resources (Food, Water, Wood, Stone, Ore)

**Implementation Verified**:

**File: `server/src/game/storage-calculator.ts`**:

```typescript
// Base storage capacity (CORRECT - matches GDD):
export const BASE_STORAGE_CAPACITY: StorageCapacity = {
  food: 1000,
  water: 1000,
  wood: 1000,   // ✓ Same as Food/Water
  stone: 1000,  // ✓ Same as Food/Water
  ore: 1000,    // ✓ Same as Food/Water
};

// Warehouse modifier handling (CORRECT):
for (const modifier of structure.modifiers) {
  if (modifier.name === 'Storage Capacity') {
    // Apply to ALL resources equally
    capacity.food += modifier.value;   // +500
    capacity.water += modifier.value;  // +500
    capacity.wood += modifier.value;   // +500 ✓
    capacity.stone += modifier.value;  // +500 ✓
    capacity.ore += modifier.value;    // +500 ✓
  }
}
```

**File: `client/src/lib/game/structures.ts`**:

```typescript
warehouse: {
  modifiers: [
    {
      name: 'Storage Capacity',
      description: 'Increases max storage',
      value: 500  // ✓ Matches GDD (+500 per warehouse)
    }
  ]
}
```

**Capacity Calculation Examples**:

- **No Warehouses**: 1,000 per resource (all 5)
- **1 Warehouse**: 1,500 per resource (all 5)
- **3 Warehouses**: 2,500 per resource (all 5)

**Starting Resources** (Separate from capacity):

- Food: 50, Water: 100, Wood: 50, Stone: 30, Ore: 10
- These are **starting amounts**, not capacity limits
- All resources use same 1,000 base capacity ✓

**Status**: ✅ **Verified Correct** - No implementation needed

---

### 1.2 Settlement System

**GDD Specifications** (Section 3.2):

- Settlement types: Outpost → Village → Town → City
- Starting configuration: TENT structure + resources (50 food, 100 water, 50 wood, 30 stone, 10 ore)
- 7 structure categories (30+ total structures)
- Plot claiming system
- Settlement vulnerability by biome
- Multiple settlements per player

**Current Implementation**:

✅ **Implemented**:

- Settlement creation with proper starting resources (`server/src/api/routes/settlements.ts`)
- TENT structure automatically created on settlement founding (verified in code)
- Plot claiming system functional (`server/src/db/schema.ts` - Plot table)
- Multiple settlements per player supported (database schema allows it)
- Settlement renaming/updating

✅ **VERIFIED CORRECT** (Previous audit flagged as missing):

```typescript
// server/src/api/routes/settlements.ts, line ~120
// TENT structure IS created automatically
const [structure] = await tx
  .insert(settlementStructures)
  .values({
    id: createId(),
    structureId: tentStructure.id,
    settlementId: settlement.id,
    level: 1,
    populationAssigned: 0,
  })
  .returning();
```

❌ **Not Implemented**:

- Settlement types/tiers (all settlements are same type currently)
- Settlement upgrades (Outpost → Village → Town → City)
- Settlement vulnerability system (biome-specific disaster risks)
- Settlement networks and synergies
- Settlement specialization structures (7 categories from GDD Section 3.2.7)

📋 **Planned but Not Started**:

- Disaster defense structures (Emergency Shelter, Watchtower, etc.)
- Guild structures (Guild HQ, Outpost, Workshop, Monument)
- Specialization structures (Agricultural, Mining, Defensive, Trade, Research)
- NPC interaction structures (Embassy, Trade Caravan Station, Guest Quarters)

**Status**: ✅ Core settlement creation correct, expansion features planned

---

### 1.3 Population System

**GDD Specifications** (Section 3.3):

- Population dynamics (growth, immigration, emigration)
- Happiness calculation (multi-factor: 30% resources, 20% housing, 15% disaster prep, 15% trauma, 15% morale, 5% NPC relations)
- Growth rate: 2% per hour at 100 happiness, scaled linearly
- Immigration: >75 happiness, 2-5 settlers per event, every 10 minutes
- Emigration: <35 happiness, 1-3 settlers per event, every 10 minutes
- Consumption: 18 food/hour, 36 water/hour per person
- Housing requirements: 1 unit per 5 people (minimum), 1 per 3 (comfort), 1 per 2 (luxury)
- Population assignment to structures (planned)

**Current Implementation**:

✅ **Implemented**:

- Population tracking (`SettlementPopulation` table)
- Happiness calculation (`server/src/game/population-calculator.ts`)
- Growth mechanics with happiness-based rates
- Immigration and emigration events
- Population capacity from housing structures
- Socket.IO events for population updates
- UI display (`client/src/lib/components/game/PopulationPanel.svelte`)

🚧 **Partially Implemented**:

- Consumption rates exist but are **60x too high** (see Issue #1)
- Happiness factors exist but **weights may need adjustment** (GDD specifies disaster prep, current implementation unclear on this)

❌ **Not Implemented**:

- Population assignment to structures (staffing system)
- Population jobs/roles
- Disaster impact on population (casualties, trauma, emigration spikes)
- Population recovery & resilience after disasters
- Skilled population system
- Population specialization (farmers, miners, scholars)

📋 **Planned Features from GDD Section 3.3.3**:

```typescript
// Population as "Currency" for Structures
interface PopulationAssignment {
  availablePopulation: number;
  assignedPopulation: number;
  structureStaffing: {
    FARM: { required: 2, bonus: '+10% production per worker' },
    MINE: { required: 3, bonus: '+8% production per worker' },
    // etc.
  };
}
```

**Status**: ✅ Core population mechanics working, ✅ consumption rates fix specified (ISSUE #1), 📋 staffing system planned

---

### 1.4 Building & Construction System

**GDD Specifications** (Section 3.4):

- Structure categories: Extractors, Buildings, Disaster Defense, NPC Interaction, Research, Guild, Specialization
- Construction time system: Instant (TENT) to 30 days (Guild Monument)
- Construction queue: 3 simultaneous, 10 queue max
- Prerequisites system (building + tech requirements)
- Structure damage & repair system (health 0-100%)
- Emergency construction (2x speed, 2.5x cost during disasters)
- Upgrade system (Level 1-10, costs scale exponentially)

**Current Implementation**:

✅ **Implemented**:

- Structure definitions exist (`client/src/lib/game/structures.ts`)
- Build validation (resources, ownership)
- Structure placement in database
- Structure modifiers applied to settlements
- Demolition system
- Basic upgrade system (backend exists)

❌ **Not Implemented**:

- **Construction time system** (all builds are instant currently)
- **Construction queue** (no time-based queuing)
- **Prerequisites validation** (schema exists but not enforced)
- **Structure damage system** (no health tracking)
- **Structure repair system** (no repair costs or mechanics)
- **Emergency construction** (no disaster-triggered fast builds)
- **Upgrade UI improvements** (costs not clearly displayed)

✅ **ISSUE #4 & #6: Structure Costs DRY Violation - RESOLVED**

**Decision**: Create centralized structure costs config and refactor all code to use it

---

**CRITICAL FINDING**: The file `server/src/config/structure-costs.ts` **DOES NOT EXIST** (previously assumed to exist). Structure costs are currently hardcoded in 2 places only:

1. ❌ **server/src/events/handlers.ts** (lines ~318-378) - AUTHORITATIVE for building, WRONG VALUES
2. ❌ **client/src/lib/game/structures.ts** (lines ~144-271) - UI DISPLAY ONLY, DIFFERENT WRONG VALUES

---

**COST COMPARISON** (GDD vs Server vs Client):

| Structure | GDD Spec | Server (handlers.ts) | Client (structures.ts) | Status |
|-----------|----------|---------------------|----------------------|--------|
| **FARM** | {wood: 20, stone: 10} | {wood: 30, stone: 10, **water: 10**} | {wood: 20, stone: 5, **food: 10, water: 20**} | ❌❌ Both wrong, different values |
| **LUMBER_MILL** | {wood: 20, stone: 10} | {wood: 40, stone: 30, **water: 5, ore: 10**} | {wood: 40, stone: 20, **food: 15, water: 10, ore: 10**} | ❌❌ Both wrong, different values |
| **QUARRY** | {wood: 20, stone: 10} | {wood: 30, stone: 20, **water: 10, ore: 15**} | {wood: 30, stone: 20, **food: 20, water: 15, ore: 15**} | ❌❌ Both wrong, **same** values (server/client match) |
| **MINE** | {wood: 30, stone: 20} | {wood: 50, stone: 60, **water: 15, ore: 20**} | {wood: 50, stone: 60, **food: 30, water: 20, ore: 20**} | ❌❌ Both wrong, **same** values (server/client match) |
| **HOUSE** | {wood: 50, stone: 20} | {wood: 50, stone: 20} ✅ | {wood: 50, stone: 20} ✅ | ✅✅ Both correct |

**Pattern Analysis**:

- **HOUSE** is the ONLY structure with correct costs in both places
- **FARM** and **LUMBER_MILL** have DIFFERENT wrong values (server ≠ client)
- **QUARRY** and **MINE** have MATCHING wrong values (server = client, but both ≠ GDD)
- Server costs include extra resources (water, ore) NOT in GDD spec
- Client costs include extra resources (food, water, ore) NOT in GDD spec

**Critical Issue**: Players see DIFFERENT costs in UI (client) than what they're actually charged (server)!

---

**ROOT CAUSE ANALYSIS**:

**handlers.ts Comment** (line ~315):

```typescript
// Define structure types and their costs
// In a real implementation, this would come from a configuration file or database
const structureTypes: Record<string, {...}> = { ... }
```

**Comment Found**: Code explicitly acknowledges this is temporary and should use config!

**structures.ts Header** (lines 1-30):

```typescript
/**
 * ⚠️ IMPORTANT: This file is UI-ONLY for display purposes
 * 
 * 🔒 Server Authority: server/src/events/handlers.ts is the authoritative source
 * 
 * 🔄 Sync Warning: Structure definitions here should match server definitions
 *    to avoid confusion where UI shows different costs than server enforces
 * 
 * 🚀 Future Improvement: Move to database or shared config file to eliminate
 *    duplication and prevent drift
 */
```

**Both files acknowledge the problem exists!**

---

**REFACTOR SPECIFICATION**:

**Phase 1: Create Single Source of Truth** ✅ **COMPLETE** (November 18, 2025)

1. ✅ **Created** `server/src/data/structure-costs.ts` (**NOTE**: Changed from `config/` to `data/` folder per user requirement for database seeding capability)
2. ✅ **Defined** centralized structure costs matching GDD Section 6.7 exactly (all 32 structures):

   ```typescript
   export const STRUCTURE_COSTS: StructureCostDefinition[] = [
     { id: 'FARM', name: 'FARM', displayName: 'Farm', costs: { wood: 20, stone: 10 }, ... },
     { id: 'LUMBER_MILL', name: 'LUMBER_MILL', displayName: 'Lumber Mill', costs: { wood: 20, stone: 10 }, ... },
     { id: 'QUARRY', name: 'QUARRY', displayName: 'Quarry', costs: { wood: 20, stone: 10 }, ... },
     MINE: { wood: 30, stone: 20 },
     HOUSE: { wood: 50, stone: 20 },
     TENT: { wood: 10 },
     STORAGE: { wood: 40, stone: 20 },
     WORKSHOP: { wood: 60, stone: 60, ore: 30 },
     MARKETPLACE: { wood: 120, stone: 80 },
     TOWN_HALL: { wood: 200, stone: 150, ore: 50 },
     // ... etc (30+ structures from GDD Table 6.7)
   };
   ```

**Phase 2: Refactor Server** (1-2 hours) - **READY TO START**

1. **Delete** hardcoded `structureTypes` object in handlers.ts (lines ~318-378)
2. **Import** from structure-costs.ts:

   ```typescript
   import { getStructureCostByName, isValidStructure } from '../data/structure-costs';
   ```

3. **Update** cost checking logic to use `getStructureCostByName(structureType)`
4. **Add** validation: Use `isValidStructure(structureType)` to reject invalid types

**Phase 3: Sync Client** (1 hour) - **PENDING** (after Phase 2)

1. **Update** client `structures.ts` to import from server data:

   ```typescript
   // Client will need to fetch structure definitions from API
   // OR create client-side copy that stays in sync
   ```

2. **Update** all cost values in `client/src/lib/game/structures.ts` lines 144-271
3. **Add** sync test to prevent future drift
4. **Document** sync process in README

**Phase 4: Add Validation Tests** (1 hour)

1. **Unit Test**: Verify all structures in GDD have costs defined
2. **Integration Test**: Verify server rejects invalid structure costs
3. **Sync Test**: Verify client and server costs match exactly
4. **Regression Test**: Verify HOUSE still costs {wood: 50, stone: 20}

---

**IMPLEMENTATION FILES**:

**New Files** (Phase 1 ✅ COMPLETE):

- ✅ `server/src/data/structure-costs.ts` (created - 398 lines, 32 structures)
- 📋 `tests/unit/data/structure-costs.test.ts` (pending Phase 4)
- 📋 `tests/integration/sync/client-server-costs.test.ts` (pending Phase 4)

**Modified Files** (Phases 2-4):

- 🔄 `server/src/events/handlers.ts` (Phase 2 - refactor lines 315-378, remove hardcoded costs)
- 📋 `client/src/lib/game/structures.ts` (Phase 3 - update all cost values to match structure-costs.ts)

**Database Changes**: None (costs are not stored in database currently, but structure-costs.ts is seedable format)

---

**TESTING CHECKLIST**:

✅ **Before Refactor** (Establish Baseline):

- [ ] Test: Build FARM, verify charged 30 wood + 10 stone + 10 water (current WRONG behavior)
- [ ] Test: UI shows FARM costs {wood: 20, stone: 5, food: 10, water: 20} (current UI)
- [ ] Document: All structure costs currently charged by server

✅ **After Refactor** (Verify Fix):

- [ ] Test: Build FARM, verify charged 20 wood + 10 stone ONLY (GDD correct behavior)
- [ ] Test: UI shows FARM costs {wood: 20, stone: 10} (matches server)
- [ ] Test: Build HOUSE, still costs {wood: 50, stone: 20} (regression test)
- [ ] Test: All 30+ structures charge GDD-correct costs
- [ ] Test: Client UI displays exactly what server charges
- [ ] Test: Attempting to build with insufficient resources shows correct missing amounts

---

**COMPLEXITY ESTIMATE**:

- **Fix Effort**: 3-4 hours total (30min Phase 1 + 2hr Phase 2 + 1hr Phase 3 + 1hr Phase 4)
- **Risk Level**: Medium (changes authoritative building logic)
- **Impact**: HIGH - Fixes critical player confusion (UI shows wrong costs)
- **Priority**: 🔥 HIGH - Should be fixed immediately after consumption bug

**Status**: ✅ Design Complete - Ready for Phase 3

---

**Construction Time Implementation Notes**:

**GDD Section 4.2** specifies complete construction times:

**Tier 1** (1-5 minutes):

- TENT: 1 minute (60 seconds)
- FARM: 3 minutes (180 seconds)
- LUMBER_MILL: 3 minutes
- QUARRY: 3 minutes
- MINE: 4 minutes (240 seconds)
- STORAGE: 5 minutes (300 seconds)

**Tier 2** (5-30 minutes):

- HOUSE: 10 minutes (600 seconds)
- WORKSHOP: 15 minutes (900 seconds)
- MARKETPLACE: 30 minutes (1800 seconds)

**Tier 3** (30min - 4 hours):

- TOWN_HALL: 1 hour (3600 seconds)
- RESEARCH_LAB: 1.5 hours (5400 seconds)
- HOSPITAL: 2 hours (7200 seconds)

**Tier 4** (2-8 hours):

- EMERGENCY_SHELTER: 2 hours (7200 seconds)
- WATCHTOWER: 3 hours (10800 seconds)
- SEISMOLOGY_STATION: 6 hours (21600 seconds)

**Tier 5** (12 hours - 30 days):

- GUILD_HEADQUARTERS: 24 hours (86400 seconds)
- GUILD_MONUMENT: 30 days (2592000 seconds)
- FORTRESS: 24 hours (86400 seconds)

**Implementation Requirements**:

- Database: Add `constructionStartedAt` and `constructionCompletesAt` timestamps to `SettlementStructure` table
- Game Loop: Check every tick if `Date.now() >= constructionCompletesAt`, then mark structure as complete
- Queue Management: Track active (3 max) and queued (10 max) constructions
- Socket.IO Events: `construction-started`, `construction-progress`, `construction-complete`

**Status**: ❌ Not implemented, 📋 High priority (Phase 3 per roadmap)

---

### 1.5 World System

**GDD Specifications** (Section 3.5):

- World template system (5 configurations: Survival, Standard, Relaxed, Fantasy, Apocalypse)
- Procedural generation (seed-based, Perlin noise)
- 7 biomes (Grassland, Forest, Desert, Mountain, Tundra, Swamp, Coastal)
- World sizes: Small (100x100), Medium (250x250), Large (500x500), Massive (1000x1000)
- Disaster system (regional + world-scale)
- Tile properties (elevation, precipitation, temperature, biome, resources)

**Current Implementation**:

✅ **Implemented**:

- Procedural world generation (`server/src/game/world-generator.ts`)
- 7 biomes with proper distribution
- Seed-based generation (reproducible)
- World sizes supported in database schema
- Tile properties (elevation, precipitation, temperature)
- Resource placement by biome

❌ **Not Implemented**:

- **World template system** (all worlds use same settings currently)
- **Disaster system** (no disasters implemented at all)
- **Special resource spawning** (special resources defined but not placed)
- **Landmarks and special features**
- Custom template builder (player-configurable settings)

📋 **Disaster System (GDD Section 3.5.4) - Not Started**:

**Regional Disasters**:

- 15+ disaster types (Earthquake, Flood, Drought, Wildfire, Tsunami, Hurricane, Tornado, Blizzard, Heatwave, Plague, Locust Swarm, Blight, Volcanic Eruption, Landslide, Sinkhole)
- Probability-based scheduling (checked every hour)
- Biome-specific vulnerabilities
- Severity scale: Minor (0-25) to Catastrophic (76-100)

**World-Scale Disasters**:

- Pre-scheduled catastrophic events (Megaquake, Superstorm, Apocalypse)
- Trigger after 100+ hours world time
- Require server-wide cooperation
- Success/failure consequences

**Database Requirements**:

```sql
-- Missing tables:
DisasterEvent (id, worldId, type, severity, status, scheduledAt, impactStartedAt, etc.)
DisasterHistory (id, settlementId, disasterId, casualties, structuresDamaged, etc.)
```

**Status**: ✅ World generation complete, ❌ Disaster system not started

---

### 1.6 Real-Time Game Loop

**GDD Specifications** (Section 3.6):

- 60Hz tick system (16.67ms intervals)
- Resource production calculated every tick
- Resource consumption calculated every tick
- Population processing every 36,000 ticks (10 minutes)
- Construction queue processing (planned)
- Disaster event processing at 10Hz (planned)
- Performance optimization (dirty flags, event batching, database write batching)

**Current Implementation**:

✅ **Implemented**:

- 60Hz tick system functional (`server/src/game/game-loop.ts`)
- Resource production every tick
- Resource consumption every tick
- Storage updates with capacity clamping
- Population processing every 10 minutes
- Socket.IO event broadcasting
- Settlement registration/unregistration

❌ **Not Implemented**:

- **Construction queue processing** (no time-based construction)
- **Disaster event processing** (no disaster system)
- **Dirty flag optimization** (recalculates all settlements every tick)
- **Database write batching** (writes may be too frequent)

✅ **ISSUE #5: Performance Optimization - DEFERRED TO PHASE 2**

**Decision**: Option 1 - Defer to Phase 2 (Optimization Phase)

**Current Implementation**:

- Game loop processes ALL registered settlements every tick (60/second)
- No dirty flag system (recalculates even when nothing changed)
- No database write batching (potentially writes every tick)
- No Socket.IO event throttling (emits 60 times/second)

**Performance Analysis**:

| Metric | Current State | Impact | Priority |
|--------|--------------|---------|----------|
| **Scalability** | Works well <50 settlements | Lag expected at 100+ | Medium |
| **CPU Usage** | Recalculates all settlements every tick | Wasted cycles on unchanged state | Low |
| **Database I/O** | Potentially writes every tick | High write load | Medium |
| **Network Traffic** | Emits 60 events/second | Socket.IO spam | Low |

**GDD Solution** (Section 3.6.2 - Complete Specification Exists):

**1. Dirty Flag System**:

```typescript
interface Settlement {
  isDirty: boolean;
  markDirty(): void;
}

// Only recalculate settlements that changed
for (const settlement of settlements) {
  if (!settlement.isDirty) continue;
  recalculateResources(settlement);
  settlement.isDirty = false;
}
```

**2. Database Write Batching**:

```typescript
const BATCH_INTERVAL = 10 * 60 * 1000; // 10 minutes
const changedSettlements = new Set<Settlement>();

// Batch writes every 10 minutes OR when N settlements changed
setInterval(() => {
  if (changedSettlements.size > 0) {
    db.batchUpdate(Array.from(changedSettlements));
    changedSettlements.clear();
  }
}, BATCH_INTERVAL);
```

**3. Event Throttling**:

```typescript
const EMIT_INTERVAL = 1000; // 1 second (60 ticks)
let lastEmit = 0;

// Emit once per second instead of 60 times/second
if (now - lastEmit >= EMIT_INTERVAL) {
  socket.emit('resource-tick', aggregatedState);
  lastEmit = now;
}
```

**Rationale for Deferring**:

✅ **Pros**:

- Current implementation works correctly (core loop functional)
- GDD already documents complete solution (no design work needed)
- Not blocking gameplay (<50 settlements performs fine)
- Higher priorities exist (consumption bug, structure costs affect gameplay NOW)
- Aligns with GDD roadmap (Phase 2 = Optimization, Phase 3 = Core Features)
- Can optimize when metrics show actual problems

⚠️ **Cons**:

- Will need optimization before large-scale testing (100+ settlements)
- Database may accumulate write load over time
- Network traffic higher than necessary

**Defer Criteria**:

- Implement in Phase 2 (after Phase 3 core features complete)
- Monitor performance metrics during Phase 3 testing
- If testing reveals performance issues with <50 settlements, reprioritize

**Implementation Estimate** (When Ready):

- Dirty flags: 2 hours
- Database batching: 1 hour
- Event throttling: 1 hour
- Testing: 1 hour
- **Total**: ~5 hours

**Status**:

- ✅ **Current**: Core loop working correctly
- ✅ **Design**: Complete solution documented in GDD Section 3.6.2
- 📋 **Implementation**: Deferred to Phase 2 (Optimization)
- ⏸️ **Priority**: Low (works for early game, optimize when needed)

---

### 1.7 Multiplayer Features

**GDD Specifications** (Section 3.7):

- Room-based worlds (Socket.IO rooms per world)
- Reputation system (14 factors, 0-100 each)
- Guild system (permanent organizations, shared storage, cooperative projects)
- Alliance system (personal + disaster response)
- NPC settlement system (cooperative NPCs with quests)
- Trade system (player-to-player, escrow, fair trade)
- Leaderboards (world-specific & server-wide)
- Achievements (cosmetic rewards only)

**Current Implementation**:

✅ **Implemented**:

- Socket.IO setup with typed events (`server/src/types/socket-events.ts`)
- Room-based worlds (players join `world:${worldId}` rooms)
- Real-time state updates and broadcasting
- Player authentication via Socket.IO

❌ **Not Implemented**:

- **Trade system** (no player-to-player trading)
- **Reputation system** (no tracking of helpful actions)
- **Guild system** (no guilds, shared storage, or cooperative projects)
- **Alliance system** (no personal or disaster response alliances)
- **NPC settlement system** (no NPCs, quests, or relationships)
- **Diplomacy system** (no alliances, treaties, or relations)
- **Chat system** (no global, world, or whisper chat)
- **Leaderboards** (no rankings or competitions)
- **Achievements** (no cosmetic unlocks or titles)

**Database Requirements (All Missing)**:

```sql
-- Trading
TradeOffer (id, fromPlayerId, toPlayerId, offering, requesting, status, expiresAt)

-- Reputation
PlayerReputation (id, playerId, worldId, helpfulness, reliability, leadership, ...)

-- Guilds
Guild (id, name, worldId, leaderId, storagePolicy, guildReputation)
GuildMember (id, guildId, playerId, role, joinedAt)

-- Alliances
Alliance (id, name, type, expiresAt)
AllianceMember (id, allianceId, playerId, guildId)

-- NPCs
NPCSettlement (id, name, worldId, settlementType, population, resources)
NPCRelationship (id, playerId, npcSettlementId, relationshipLevel, completedQuests)

-- Research/Tech
Technology (id, name, cost, prerequisites, unlocks, researchTime)
ResearchProgress (id, playerId, technologyId, progress, completedAt)
```

**Status**: ✅ Multiplayer infrastructure ready, ❌ Social features not implemented

---

