# Building Area System - Final Design

**Decision Locked:** Option B - Town Hall Tier = Settlement Tier Gates Building Types  
**Game Focus:** PvE (Player vs Environment) - Survival, Disasters, Cooperation  
**Date:** December 20, 2025

---

## Core Design Principles

### 1. **Town Hall as Settlement Tier**
- Town Hall level directly determines settlement tier
- Each tier unlocks new building types
- Area capacity scales with Town Hall level
- No separate "settlement level" concept

### 2. **Hybrid Unique/Non-Unique System**
- **Unique Buildings**: Core infrastructure, 1 per settlement (Town Hall, Workshop, etc.)
- **Non-Unique Buildings**: Housing, storage, disaster response (Houses, Warehouses, etc.)
- Non-unique buildings limited by available area

### 3. **Fixed Area Cost Per Building**
- Each building consumes a fixed amount of area (regardless of level)
- Upgrades do NOT consume additional area
- Simple to understand: "Can I fit 3 more Houses?"

### 4. **PvE Focus - No Military Structures**
- NO Barracks, Guard Towers, Walls, Fortifications
- Focus: Disaster preparedness, resource management, cooperation
- Defensive structures are disaster-specific (Storm Barrier, Emergency Shelter)

---

## Area Capacity Formula

```typescript
/**
 * Total building area available to settlement
 * Town Hall level directly determines capacity
 */
function calculateBuildingArea(townHallLevel: number): number {
  return 500 + (townHallLevel * 100);
}

// Examples:
// No Town Hall (TH0): 500 area (Outpost - basic structures only)
// TH Level 1:         600 area
// TH Level 2:         700 area
// TH Level 3:         800 area
// TH Level 5:        1000 area (Town tier)
// TH Level 10:       1500 area (City tier)
```

**Why This Formula?**
- Simple linear scaling (+100 per level)
- Meaningful progression (2-4 new buildings per Town Hall upgrade)
- Encourages Town Hall upgrades as priority
- No complex math for players to calculate

---

## Building Categories & Area Costs

### **Tier 0: Outpost (No Town Hall Required)**
Starting structures available immediately:

```typescript
// Housing
TENT: { 
  unique: false, 
  areaCost: 25,
  benefit: '+2 population per level',
  maxLevel: 3 
}

// Basic Resources
FARM:         { category: 'EXTRACTOR', areaCost: 0 } // Uses plotSlots system
LUMBER_MILL:  { category: 'EXTRACTOR', areaCost: 0 }
WELL:         { category: 'EXTRACTOR', areaCost: 0 }
QUARRY:       { category: 'EXTRACTOR', areaCost: 0 }

// Basic Storage
WAREHOUSE: { 
  unique: false, 
  areaCost: 50,
  benefit: '+500 storage per level',
  maxLevel: 10
}
```

**Total Starter Area Usage**: 500 area allows ~6-8 Tents + 1-2 Warehouses

---

### **Tier 1: Village (Town Hall Level 1-2)**
Town Hall unlocks core infrastructure:

```typescript
TOWN_HALL: { 
  unique: true, 
  areaCost: 100,
  benefit: '+100 area capacity per level',
  maxLevel: 10,
  note: 'Consumes area it provides at L1'
}

WORKSHOP: { 
  unique: true, 
  areaCost: 75,
  benefit: '+10% construction speed per level',
  maxLevel: 10
}

HOUSE: { 
  unique: false, 
  areaCost: 50,
  benefit: '+5 population per level',
  maxLevel: 10
}

// Advanced Extractors
MINE:           { category: 'EXTRACTOR', areaCost: 0 }
FISHING_DOCK:   { category: 'EXTRACTOR', areaCost: 0 }
HUNTING_LODGE:  { category: 'EXTRACTOR', areaCost: 0 }
HERB_GARDEN:    { category: 'EXTRACTOR', areaCost: 0 }
```

**Area Math:**
- TH L1 provides 600 total area
- Town Hall itself uses 100 area → 500 remaining
- Workshop uses 75 area → 425 remaining
- Can build 8-10 Houses OR mix of Houses + Tents + Warehouses

---

### **Tier 2: Town (Town Hall Level 3-4)**
Commerce and research unlocked:

```typescript
MARKETPLACE: { 
  unique: true, 
  areaCost: 100,
  benefit: 'NPC trade routes, guild recruitment',
  maxLevel: 5
}

LIBRARY: { 
  unique: true, 
  areaCost: 75,
  benefit: 'Research speed boost, guild access',
  maxLevel: 5
}

HOSPITAL: { 
  unique: true, 
  areaCost: 100,
  benefit: 'Health recovery, disaster casualty reduction',
  maxLevel: 5
}
```

**Area Math:**
- TH L3 provides 800 total area
- Town Hall (100) + Workshop (75) + Marketplace (100) + Library (75) + Hospital (100) = 450 used
- 350 remaining for Houses, Warehouses, disaster structures

---

### **Tier 3: City (Town Hall Level 5+)**
Advanced disaster response and guild systems:

```typescript
// Disaster Response (Non-Unique)
EMERGENCY_SHELTER: { 
  unique: false, 
  areaCost: 100,
  benefit: 'Protects 50 population during disasters',
  maxLevel: 5,
  note: 'Multiple shelters for larger populations'
}

RELIEF_CENTER: { 
  unique: true, 
  areaCost: 125,
  benefit: 'Post-disaster recovery speed +50%',
  maxLevel: 5
}

// Specialized Monitoring (Unique)
SEISMOLOGY_STATION: { 
  unique: true, 
  areaCost: 150,
  benefit: 'Early warning for earthquakes, landslides',
  maxLevel: 3
}

METEOROLOGY_CENTER: { 
  unique: true, 
  areaCost: 150,
  benefit: 'Early warning for storms, floods, droughts',
  maxLevel: 3
}

WATCHTOWER: { 
  unique: false, 
  areaCost: 75,
  benefit: 'Early wildfire detection, wider observation',
  maxLevel: 5
}

// Guild System (Planned - v0.9.0)
GUILD_HEADQUARTERS: { 
  unique: true, 
  areaCost: 200,
  benefit: 'Guild membership, cooperative projects',
  maxLevel: 3
}
```

**Area Math:**
- TH L5 provides 1000 total area
- Core infrastructure: ~550 area (Town Hall, Workshop, Marketplace, Library, Hospital, Relief Center)
- Remaining 450 for: Housing, Warehouses, Emergency Shelters, Monitoring Stations
- Encourages specialization: Focus on earthquake prep (Seismology + Shelters) OR storm prep (Meteorology + Shelters)

---

## Removed Military Structures

The following structures from `server/src/data/structures.ts` are **NOT part of the PvE vision** and should be removed:

```typescript
// ❌ REMOVE - No PvP/military mechanics in game
BARRACKS: { 
  buildingType: 'BARRACKS', 
  // Used for: Military units, defense forces
}

WALL: { 
  buildingType: 'WALL',
  // Used for: Settlement fortifications, PvP defense
}
```

**Rationale:**
- Game design is fully PvE (Player vs Environment)
- Threats come from disasters, not other players
- Defense is disaster-specific (Emergency Shelters, Storm Barriers)
- Cooperation encouraged over competition

---

## Area System Implementation

### Database Schema Changes

```typescript
// settlementStructures table
interface SettlementStructure {
  id: string;
  settlementId: string;
  structureType: string;
  level: number;
  health: number;
  
  // CHANGE: Make tileId nullable for buildings
  tileId: string | null;  // null for buildings, required for extractors
  slotPosition: number | null; // null for buildings
  
  // NEW: Add for area system
  consumesArea: boolean; // false for extractors, true for buildings
  
  createdAt: Date;
  updatedAt: Date;
}

// settlements table
interface Settlement {
  id: string;
  name: string;
  playerId: string;
  worldId: string;
  
  // NEW: Track area usage
  areaUsed: number; // Sum of all buildings' areaCost
  areaCapacity: number; // Calculated from Town Hall level
  
  // ... existing fields
}
```

### Structure Definition Extension

```typescript
// server/src/data/structures.ts
export interface StructureDefinition {
  name: string;
  description: string;
  category: StructureCategory;
  extractorType: ExtractorType;
  buildingType: BuildingType;
  maxLevel: number;
  requirements: ResourceCost;
  
  // NEW: Area system properties
  unique: boolean;        // Can only build 1?
  areaCost: number;       // Area consumed (0 for extractors)
  minTownHallLevel: number; // Tier gating
}

// Example updated definitions:
export const STRUCTURES: StructureDefinition[] = [
  {
    name: 'Tent',
    category: 'BUILDING',
    buildingType: 'HOUSE',
    unique: false,
    areaCost: 25,
    minTownHallLevel: 0, // Available immediately
    maxLevel: 3,
    // ... other fields
  },
  {
    name: 'Town Hall',
    category: 'BUILDING',
    buildingType: 'TOWN_HALL',
    unique: true,
    areaCost: 100,
    minTownHallLevel: 0, // Can build at Outpost
    maxLevel: 10,
    // ... other fields
  },
  {
    name: 'Workshop',
    category: 'BUILDING',
    buildingType: 'WORKSHOP',
    unique: true,
    areaCost: 75,
    minTownHallLevel: 1, // Requires TH L1
    maxLevel: 10,
    // ... other fields
  },
  {
    name: 'Hospital',
    category: 'BUILDING',
    buildingType: 'HOSPITAL',
    unique: true,
    areaCost: 100,
    minTownHallLevel: 3, // Requires TH L3 (Town tier)
    maxLevel: 5,
    // ... other fields
  },
  {
    name: 'Emergency Shelter',
    category: 'BUILDING',
    buildingType: 'EMERGENCY_SHELTER',
    unique: false, // Can build multiple!
    areaCost: 100,
    minTownHallLevel: 5, // Requires TH L5 (City tier)
    maxLevel: 5,
    // ... other fields
  },
  {
    name: 'Farm',
    category: 'EXTRACTOR',
    extractorType: 'FARM',
    unique: false,
    areaCost: 0, // Extractors use plotSlots, not area
    minTownHallLevel: 0,
    maxLevel: Infinity, // Remove maxLevel constraint
    // ... other fields
  },
];
```

### Validation Logic

```typescript
// server/src/api/routes/structures.ts

interface BuildStructureRequest {
  settlementId: string;
  structureType: string;
  tileId?: string; // Optional for buildings
  slotPosition?: number; // Only for extractors
}

async function validateBuildingPlacement(
  settlement: Settlement,
  structureDef: StructureDefinition
): Promise<{ valid: boolean; error?: string }> {
  
  // 1. Check Town Hall level requirement
  const townHall = await getTownHallLevel(settlement.id);
  if (townHall < structureDef.minTownHallLevel) {
    return { 
      valid: false, 
      error: `Requires Town Hall Level ${structureDef.minTownHallLevel}. Currently at ${townHall}.` 
    };
  }
  
  // 2. Check unique constraint (for buildings only)
  if (structureDef.unique && structureDef.category === 'BUILDING') {
    const existing = await db
      .select()
      .from(settlementStructures)
      .where(
        and(
          eq(settlementStructures.settlementId, settlement.id),
          eq(settlementStructures.structureType, structureDef.buildingType)
        )
      );
    
    if (existing.length > 0) {
      return { 
        valid: false, 
        error: `${structureDef.name} is unique - already built in this settlement.` 
      };
    }
  }
  
  // 3. Check area availability (for buildings only)
  if (structureDef.category === 'BUILDING' && structureDef.areaCost > 0) {
    const areaCapacity = calculateBuildingArea(townHall);
    const areaUsed = settlement.areaUsed || 0;
    const areaRemaining = areaCapacity - areaUsed;
    
    if (structureDef.areaCost > areaRemaining) {
      return { 
        valid: false, 
        error: `Insufficient area. Need ${structureDef.areaCost}, have ${areaRemaining}. Upgrade Town Hall to increase capacity.` 
      };
    }
  }
  
  // 4. Check resource requirements
  const hasResources = await validateResources(settlement.id, structureDef.requirements);
  if (!hasResources) {
    return { 
      valid: false, 
      error: 'Insufficient resources.' 
    };
  }
  
  return { valid: true };
}

async function buildStructure(req: BuildStructureRequest): Promise<SettlementStructure> {
  const structureDef = STRUCTURES.find(s => s.buildingType === req.structureType);
  const settlement = await getSettlement(req.settlementId);
  
  // Validate placement
  const validation = await validateBuildingPlacement(settlement, structureDef);
  if (!validation.valid) {
    throw new Error(validation.error);
  }
  
  // Deduct resources
  await deductResources(settlement.id, structureDef.requirements);
  
  // Create structure
  const structure = await db.insert(settlementStructures).values({
    settlementId: settlement.id,
    structureType: req.structureType,
    level: 1,
    health: 100,
    tileId: req.tileId || null, // null for buildings
    slotPosition: req.slotPosition || null,
    consumesArea: structureDef.category === 'BUILDING',
  });
  
  // Update settlement area usage (for buildings only)
  if (structureDef.category === 'BUILDING') {
    await db.update(settlements)
      .set({ 
        areaUsed: (settlement.areaUsed || 0) + structureDef.areaCost 
      })
      .where(eq(settlements.id, settlement.id));
  }
  
  return structure;
}

async function demolishStructure(structureId: string): Promise<void> {
  const structure = await getStructure(structureId);
  const structureDef = STRUCTURES.find(s => 
    s.buildingType === structure.structureType || 
    s.extractorType === structure.structureType
  );
  
  // Refund 50% of resources
  const refund = calculateRefund(structureDef.requirements, 0.5);
  await addResources(structure.settlementId, refund);
  
  // Update settlement area usage (for buildings only)
  if (structureDef.category === 'BUILDING') {
    const settlement = await getSettlement(structure.settlementId);
    await db.update(settlements)
      .set({ 
        areaUsed: Math.max(0, (settlement.areaUsed || 0) - structureDef.areaCost)
      })
      .where(eq(settlements.id, structure.settlementId));
  }
  
  // Delete structure
  await db.delete(settlementStructures).where(eq(settlementStructures.id, structureId));
}
```

---

## UI/UX Considerations

### Settlement Overview Panel

```typescript
// Display at top of settlement screen
interface SettlementAreaDisplay {
  townHallLevel: number;
  areaUsed: number;
  areaCapacity: number;
  areaPercentage: number; // areaUsed / areaCapacity * 100
}

// Example UI:
// ┌─────────────────────────────────────────────┐
// │ Settlement Area: 650 / 800 (81%)            │
// │ [████████████████████░░░░]                  │
// │ Town Hall Level 3 → Upgrade for +100 area   │
// └─────────────────────────────────────────────┘
```

### Build Structure Modal

```typescript
// Show before player confirms build
interface BuildPreview {
  structureName: string;
  areaCost: number;
  areaRemaining: number; // After building
  unique: boolean;
  minTownHallLevel: number;
  canBuild: boolean;
  errorMessage?: string;
}

// Example UI:
// ┌─────────────────────────────────────────────┐
// │ Build Hospital                              │
// │ Area Cost: 100                              │
// │ Area After: 550 / 800 (68%)                 │
// │ Unique: Yes (1 per settlement)              │
// │ Requires: Town Hall Level 3 ✓              │
// │                                             │
// │ [Build] [Cancel]                            │
// └─────────────────────────────────────────────┘
```

### Error Messages

```typescript
const ERROR_MESSAGES = {
  AREA_FULL: 'Settlement area full. Upgrade Town Hall or demolish structures.',
  UNIQUE_EXISTS: '{structureName} already exists in this settlement.',
  TOWN_HALL_LOW: 'Requires Town Hall Level {required}. Currently at {current}.',
  NO_RESOURCES: 'Insufficient resources: {missingResources}',
};
```

---

## Progression Examples

### Early Game (Outpost → Village)
```
Starting State: 500 area, no Town Hall
- Build 4 Tents (4 × 25 = 100 area)
- Build 1 Warehouse (50 area)
- Build Farm, Lumber Mill, Well, Quarry (0 area - extractors)
- Area used: 150 / 500 (30%)

Goal: Build Town Hall to unlock more buildings
- Save 200 wood, 150 stone, 50 ore
- Build Town Hall Level 1 (100 area)
- New capacity: 600 area
- Area used: 250 / 600 (41%)
- UNLOCKED: Workshop, House, advanced extractors
```

### Mid Game (Village → Town)
```
Town Hall Level 2: 700 area capacity
- Town Hall (100) + Workshop (75) = 175 area (infrastructure)
- 5 Houses (5 × 50 = 250 area) for population
- 2 Warehouses (2 × 50 = 100 area) for storage
- Area used: 525 / 700 (75%)

Goal: Upgrade to Town Hall Level 3 to unlock commerce
- Upgrade Town Hall L2 → L3
- New capacity: 800 area
- Build Marketplace (100 area) + Library (75 area)
- Area used: 700 / 800 (87%)
- UNLOCKED: NPC trading, research, Hospital
```

### Late Game (Town → City)
```
Town Hall Level 5: 1000 area capacity
- Core infrastructure: 550 area (TH, Workshop, Market, Library, Hospital, Relief Center)
- Housing: 6 Houses (300 area) for 30+ population
- Disaster prep: 2 Emergency Shelters (200 area) for 100 protection
- Monitoring: Seismology Station (150 area) for earthquake warnings
- Area used: 950 / 1000 (95%)

Strategic choice:
- Option A: Build more Shelters (protect more people)
- Option B: Build Meteorology Center (detect different disaster type)
- Option C: Upgrade Town Hall L5 → L6 for +100 area (do both!)
```

---

## Implementation Checklist

### Phase 1: Database & Schema (2-3 hours)
- [ ] Add migration for `settlementStructures.tileId` to be nullable
- [ ] Add `settlements.areaUsed` and `settlements.areaCapacity` columns
- [ ] Update `structures.ts` interface: add `unique`, `areaCost`, `minTownHallLevel`
- [ ] Remove `BARRACKS` and `WALL` from structures.ts
- [ ] Update all structure definitions with new properties

### Phase 2: Backend Logic (3-4 hours)
- [ ] Implement `calculateBuildingArea(townHallLevel)` utility
- [ ] Implement `validateBuildingPlacement()` with all checks
- [ ] Update `buildStructure()` API to handle area system
- [ ] Update `demolishStructure()` to refund area
- [ ] Update `upgradeTownHall()` to recalculate area capacity
- [ ] Add `getSettlementAreaStats()` API endpoint

### Phase 3: Frontend UI (4-5 hours)
- [ ] Add Settlement Area Display component to overview
- [ ] Update Build Structure Modal with area cost preview
- [ ] Add area validation UI (red border when area full)
- [ ] Add "Unique" badge to unique building cards
- [ ] Add "Requires TH Level X" lock icon for locked buildings
- [ ] Update error toast messages for area/unique violations

### Phase 4: Testing (2-3 hours)
- [ ] Unit tests: calculateBuildingArea() edge cases
- [ ] Integration tests: Build validation (unique, area, TH level)
- [ ] Integration tests: Area updates on build/demolish/upgrade
- [ ] E2E tests: Full progression flow (Outpost → City)
- [ ] E2E tests: Error handling (area full, unique violation)

### Phase 5: Documentation (1 hour)
- [ ] Update GDD Section 4 (Structures) with area system
- [ ] Update Implementation Tracker with new building properties
- [ ] Add Building Area System Design to wiki
- [ ] Update API documentation for structure endpoints

---

## Future Enhancements (Post-MVP)

### Construction Time System (v0.8.0)
- Buildings take time to construct (seconds to days)
- Construction queue (3 simultaneous builds)
- Workshop bonus (+10% speed per level)

### Guild Structures (v0.9.0)
- Guild Headquarters (unique, 200 area)
- Guild Workshop (unique, 150 area)
- Guild Monument (cooperative project, 500 area)

### Disaster Defense Specialization (v0.9.0)
- Storm Barrier (non-unique, 125 area) - reduces flood/tsunami damage
- Fire Break (non-unique, 100 area) - reduces wildfire spread
- Seismic Foundation (upgrade for existing buildings) - earthquake resistance

---

## Summary

**LOCKED DECISIONS:**
- ✅ Town Hall tier = Settlement tier (no separate settlement level)
- ✅ Hybrid system: Unique infrastructure + Non-unique housing/response
- ✅ Fixed area cost per building (upgrades don't consume more area)
- ✅ Linear area scaling: 500 base + (TH level × 100)
- ✅ Remove military structures (BARRACKS, WALL)
- ✅ Extractors use plotSlots system (unchanged, 0 area cost)
- ✅ Buildings can be placed anywhere in settlement (not tile-specific)

**READY FOR IMPLEMENTATION:**
- All formulas defined
- Database schema changes specified
- Validation logic detailed
- UI/UX flows designed
- Test cases outlined
- ~12-15 hours total implementation time

**Next Step:** Begin Phase 1 (Database & Schema) after critical math fixes are complete.
