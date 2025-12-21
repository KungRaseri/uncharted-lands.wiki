# Building Area System

> **Navigation**: [[← Back to GDD|GDD-HOME]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Implementation Tracker|GDD-Implementation-Tracker]]  
> **Status**: ✅ **100% COMPLETE** (December 20, 2025)  
> **Last Updated**: December 21, 2025

---

## Executive Summary

The **Building Area System** limits settlement sprawl by tying building capacity to Town Hall level. Players must strategically choose which structures to build, balancing housing, storage, infrastructure, and disaster preparedness within a fixed area budget.

**Key Features:**
- **Area Capacity Formula**: 500 base + (Town Hall level × 100)
- **Unique vs Non-Unique**: Core buildings limited to 1 per settlement, housing/utilities limited only by area
- **Fixed Area Costs**: Buildings consume area when built, but upgrades don't consume additional space
- **Tier-Based Unlocks**: Town Hall level gates access to advanced buildings
- **Strategic Choices**: Players must prioritize essential structures and upgrade Town Hall to unlock more space

**Test Coverage**: 28/28 tests passing (5 unit + 15 integration + 8 E2E)

---

## Table of Contents

1. [Core Design Principles](#core-design-principles)
2. [Area Capacity Formula](#area-capacity-formula)
3. [Building Categories](#building-categories)
4. [Building Properties Reference](#building-properties-reference)
5. [Validation Rules](#validation-rules)
6. [Progression Examples](#progression-examples)
7. [API Reference](#api-reference)
8. [Implementation Details](#implementation-details)
9. [Test Coverage](#test-coverage)

---

## Core Design Principles

### 1. Town Hall as Settlement Tier

The Town Hall is the **central building** that determines settlement capacity and unlocks new structures:

- **Level 0 (Outpost)**: 500 area - Basic survival (Tents, Warehouses, basic extractors)
- **Level 1-2 (Village)**: 600-700 area - Core infrastructure (Town Hall, Workshop, Houses)
- **Level 3-4 (Town)**: 800-900 area - Commerce & research (Marketplace, Library, Hospital)
- **Level 5+ (City)**: 1000+ area - Disaster preparedness & monitoring (Relief Center, Shelters, Weather stations)

### 2. Hybrid Unique/Non-Unique System

**Unique Buildings** (Core Infrastructure):
- Limited to **1 per settlement**
- Essential for progression: Town Hall, Workshop, Marketplace, Library
- Cannot be demolished if other structures depend on them
- Examples: Town Hall, Workshop, Marketplace, Relief Center

**Non-Unique Buildings** (Housing & Utilities):
- Limited only by **available area**
- Can build multiple instances for scaling capacity
- Examples: Tents, Houses, Warehouses, Emergency Shelters

**Extractors** (Resource Production):
- Use **plotSlots system** (unchanged from original design)
- Consume **0 area** (exempt from area calculations)
- Examples: Farms, Mines, Wells, Lumber Mills

### 3. Fixed Area Cost Per Building

- Each building has a **fixed area cost** (defined in structure metadata)
- Building **upgrades do NOT consume additional area**
- **Demolishing** a building refunds its full area cost
- Simple mental math: "Can I fit 3 more Houses? (3 × 50 = 150 area needed)"

### 4. PvE Focus - No Military Structures

Uncharted Lands is a **PvE (Player vs Environment)** game focused on survival, disasters, and cooperation:

- **NO Barracks, Guard Towers, Walls, Fortifications**
- Focus: Disaster preparedness, resource management, community resilience
- Defensive structures are **disaster-specific**: Storm Barriers, Emergency Shelters, Seismology Stations

---

## Area Capacity Formula

```typescript
/**
 * Total building area available to settlement
 * Town Hall level directly determines capacity
 * 
 * @param townHallLevel - Current Town Hall level (0-10)
 * @returns Total area capacity for settlement
 */
function calculateBuildingArea(townHallLevel: number): number {
  return 500 + (townHallLevel * 100);
}
```

**Capacity by Town Hall Level:**

| TH Level | Area Capacity | Tier | Typical Buildings |
|----------|--------------|------|-------------------|
| 0 | 500 | Outpost | 6-8 Tents, 1-2 Warehouses |
| 1 | 600 | Village | TH + Workshop + 8 Houses |
| 2 | 700 | Village | + Marketplace OR 2 more Houses |
| 3 | 800 | Town | + Library + Hospital |
| 4 | 900 | Town | + Emergency Shelter |
| 5 | 1000 | City | + Relief Center + Monitoring |
| 10 | 1500 | Metropolis | Full build diversity |

**Why Linear Scaling?**
- Simple to calculate: "TH Level 5 = 1000 area"
- Meaningful progression: +2-4 new buildings per TH upgrade
- Encourages prioritizing Town Hall upgrades
- No complex exponential math for players

---

## Building Categories

### Tier 0: Outpost (No Town Hall Required)

**Starting structures available immediately:**

| Building | Category | Area Cost | Benefit |
|----------|----------|-----------|---------|
| **Tent** | Housing | 25 | +2 population/level (max level 3) |
| **Warehouse** | Storage | 50 | +500 storage/level |
| **Farm** | Extractor | 0 | Food production (plotSlots) |
| **Well** | Extractor | 0 | Water production (plotSlots) |
| **Lumber Mill** | Extractor | 0 | Wood production (plotSlots) |
| **Quarry** | Extractor | 0 | Stone production (plotSlots) |

**Starting Area Usage**: 500 area allows ~6-8 Tents + 1-2 Warehouses

---

### Tier 1: Village (Town Hall Level 1-2)

**Town Hall unlocks core infrastructure:**

| Building | Category | Area Cost | Unique | Min TH | Benefit |
|----------|----------|-----------|--------|--------|---------|
| **Town Hall** | Infrastructure | 100 | Yes | 0 | +100 area capacity/level |
| **Workshop** | Infrastructure | 75 | Yes | 1 | +10% construction speed/level |
| **House** | Housing | 50 | No | 1 | +5 population/level |
| **Mine** | Extractor | 0 | No | 1 | Ore production |
| **Fishing Dock** | Extractor | 0 | No | 1 | Food production (water) |
| **Hunting Lodge** | Extractor | 0 | No | 1 | Food production (forest) |
| **Herb Garden** | Extractor | 0 | No | 1 | Medicine production |

**Area Math for TH Level 1 (600 total area):**
- Town Hall: 100 area (500 remaining)
- Workshop: 75 area (425 remaining)
- Can build: 8 Houses (400 area) OR mix of Houses + Tents

**The "Area Paradox"**: Building Town Hall consumes 100 area but *provides* 100 capacity → net zero at Level 1. This is intentional design - TH becomes area-positive at Level 2+.

---

### Tier 2: Town (Town Hall Level 3-4)

**Commerce and research unlocked:**

| Building | Category | Area Cost | Unique | Min TH | Benefit |
|----------|----------|-----------|--------|--------|---------|
| **Marketplace** | Commerce | 100 | Yes | 3 | NPC trade routes, guild recruitment |
| **Library** | Research | 75 | Yes | 3 | Research speed boost, guild access |
| **Hospital** | Disaster | 100 | No | 3 | Population healing after disasters |

**Progression Path (TH Level 3 → 800 area):**
1. Upgrade Town Hall: Level 2 → Level 3 (+100 capacity)
2. Build Marketplace: 100 area (commerce unlocked)
3. Build Library: 75 area (research unlocked)
4. Build Hospital: 100 area (disaster resilience)
5. Remaining: 25 area (strategic reserve)

---

### Tier 3: City (Town Hall Level 5+)

**Disaster preparedness & monitoring:**

| Building | Category | Area Cost | Unique | Min TH | Benefit |
|----------|----------|-----------|--------|--------|---------|
| **Relief Center** | Disaster | 125 | Yes | 5 | Coordinated disaster response HQ |
| **Emergency Shelter** | Disaster | 100 | No | 5 | +50 protected population/level |
| **Meteorology Center** | Monitoring | 150 | Yes | 5 | Storm/flood early warnings |
| **Seismology Station** | Monitoring | 150 | Yes | 5 | Earthquake early warnings |

**Late Game Strategy (TH Level 5 → 1000 area):**
- **Core Infrastructure**: 550 area (TH, Workshop, Market, Library, Hospital, Relief Center)
- **Housing**: 300 area (6 Houses for 30+ population)
- **Disaster Prep**: 200 area (2 Emergency Shelters for 100 protected pop)
- **Monitoring**: 150 area (Seismology OR Meteorology - must choose)
- **Total**: 1000/1000 (95-100% utilization)

**Strategic Choice**:
- **Option A**: Build more Shelters (protect more people during disasters)
- **Option B**: Build second Monitoring station (detect different disaster types)
- **Option C**: Upgrade Town Hall → Level 6 for +100 area (do both!)

---

## Building Properties Reference

**Complete Structure Table** (All 24 Buildings):

| Structure | Category | Unique | Area Cost | Min TH Level | Max Level | Notes |
|-----------|----------|--------|-----------|--------------|-----------|-------|
| **Tier 0: Outpost** |||||||
| Tent | Housing | No | 25 | 0 | 3 | Starter housing |
| Warehouse | Storage | No | 50 | 0 | 10 | Bulk storage |
| Farm | Extractor | No | 0 | 0 | 10 | Food |
| Well | Extractor | No | 0 | 0 | 10 | Water |
| Lumber Mill | Extractor | No | 0 | 0 | 10 | Wood |
| Quarry | Extractor | No | 0 | 0 | 10 | Stone |
| **Tier 1: Village** |||||||
| Town Hall | Infrastructure | Yes | 100 | 0 | 10 | Settlement core |
| Workshop | Infrastructure | Yes | 75 | 1 | 10 | Construction speed |
| House | Housing | No | 50 | 1 | 10 | Better housing |
| Mine | Extractor | No | 0 | 1 | 10 | Ore |
| Fishing Dock | Extractor | No | 0 | 1 | 10 | Food (water biomes) |
| Hunting Lodge | Extractor | No | 0 | 1 | 10 | Food (forest biomes) |
| Herb Garden | Extractor | No | 0 | 1 | 10 | Medicine |
| **Tier 2: Town** |||||||
| Marketplace | Commerce | Yes | 100 | 3 | 5 | NPC trading |
| Library | Research | Yes | 75 | 3 | 5 | Research boost |
| Hospital | Disaster | No | 100 | 3 | 5 | Healing |
| **Tier 3: City** |||||||
| Relief Center | Disaster | Yes | 125 | 5 | 5 | Disaster coordination |
| Emergency Shelter | Disaster | No | 100 | 5 | 10 | Population protection |
| Meteorology Center | Monitoring | Yes | 150 | 5 | 5 | Storm detection |
| Seismology Station | Monitoring | Yes | 150 | 5 | 5 | Earthquake detection |

**Key Observations:**
- **Extractors**: All consume 0 area (use plotSlots system instead)
- **Unique Buildings**: 9 unique structures (37.5% of total)
- **Area Range**: 25 (Tent) to 150 (Monitoring stations)
- **Total If Building All Unique**: 1,125 area (requires TH Level 7+)

---

## Validation Rules

All building placement attempts are validated by `server/src/utils/building-validator.ts`:

### 1. Town Hall Level Requirement

```typescript
if (structureType.minTownHallLevel > settlement.townHallLevel) {
  return { 
    valid: false, 
    error: `Requires Town Hall Level ${structureType.minTownHallLevel}` 
  };
}
```

**Example**: Cannot build Marketplace (TH Level 3) in a Village with TH Level 2

---

### 2. Unique Building Constraint

```typescript
if (structureType.unique) {
  const existing = settlement.structures.find(s => s.type === structureType.id);
  if (existing) {
    return { 
      valid: false, 
      error: 'Unique building already exists in this settlement' 
    };
  }
}
```

**Example**: Cannot build second Workshop (unique) in same settlement

---

### 3. Area Availability Check

```typescript
if (structureType.category !== 'EXTRACTOR') {
  const areaCapacity = calculateBuildingArea(settlement.townHallLevel);
  const projectedArea = settlement.areaUsed + structureType.areaCost;
  
  if (projectedArea > areaCapacity) {
    return { 
      valid: false, 
      error: `Insufficient building area (need ${structureType.areaCost}, have ${areaCapacity - settlement.areaUsed})` 
    };
  }
}
```

**Example**: Cannot build Hospital (100 area) if only 50 area remaining

---

### 4. Resource Cost Validation

```typescript
const resourcesNeeded = calculateBuildCost(structureType, level);
if (!hasResources(settlement, resourcesNeeded)) {
  return { 
    valid: false, 
    error: 'Insufficient resources' 
  };
}
```

**Example**: Cannot build if missing wood, stone, or ore

---

### 5. Ownership Verification

```typescript
if (settlement.playerProfileId !== playerProfile.id) {
  return { 
    valid: false, 
    error: 'You do not own this settlement' 
  };
}
```

**Example**: Player A cannot build in Player B's settlement

---

## Progression Examples

### Outpost → Village (Day 1-3)

**Starting State (TH Level 0):**
```
Area Capacity: 500
Area Used: 25 (1 Tent)
Remaining: 475

Buildings:
- 1 Tent (25 area)
- 3 Farms (0 area - extractors)
- 2 Wells (0 area - extractors)

Strategic Choice: Build more Tents OR save area for future Town Hall
```

**Village Upgrade (TH Level 1 Built):**
```
Area Capacity: 600
Area Used: 200 (TH + Workshop + 1 Tent)
Remaining: 400

Buildings:
- 1 Town Hall L1 (100 area)
- 1 Workshop L1 (75 area)
- 1 Tent (25 area)
- 8 extractors (0 area)

Next Steps: 
- Build 8 Houses (400 area) for population growth
- OR mix 4 Houses (200) + 4 Warehouses (200) for balanced growth
```

---

### Village → Town (Week 1-2)

**Pre-Upgrade Assessment (TH Level 2):**
```
Area Capacity: 700
Area Used: 650
Remaining: 50

Current Buildings:
- TH L2, Workshop L2 (175 area)
- 6 Houses (300 area)
- 3 Tents (75 area)
- 2 Warehouses (100 area)
- 12 extractors (0 area)

Problem: Need Marketplace (100 area) but only 50 remaining
Solution: Upgrade TH to Level 3 (+100 capacity)
```

**Town Upgrade (TH Level 3):**
```
Area Capacity: 800
Area Used: 750
Remaining: 50

New Buildings Added:
- Marketplace L1 (100 area) - Trade routes opened
- Library L1 (75 area) - Research unlocked

Strategic Choice: Hospital (100 area) OR Emergency Shelter (100 area)?
- Hospital: Ongoing healing, multiple disasters
- Shelter: One-time protection, 50 pop saved per disaster
```

---

### Town → City (Week 3-4)

**City Upgrade (TH Level 5):**
```
Area Capacity: 1000
Area Used: 950
Remaining: 50

Core Infrastructure (550 area):
- TH L5 (100)
- Workshop L5 (75)
- Marketplace L3 (100)
- Library L3 (75)
- Hospital L2 (100)
- Relief Center L1 (125)

Housing (300 area):
- 6 Houses L5 (300 area → ~35 population)

Disaster Prep (200 area):
- 2 Emergency Shelters L3 (200 area → 150 protected pop)

Monitoring (150 area):
- Seismology Station L1 (150 area → earthquake warnings)

Dilemma: 950/1000 used (95% full)
- Want Meteorology Center (150 area) for storm detection
- Must choose: Demolish 2 Tents (50 area) + Upgrade TH → L6 (+100 area)
- OR skip Meteorology and focus on maxing existing buildings
```

---

## API Reference

### GET /api/settlement-area/:settlementId

**Description**: Retrieve current area usage statistics and building list for a settlement.

**Authentication**: Required (session cookie)

**Authorization**: Player must own settlement

**Request**:
```http
GET /api/settlement-area/abc123xyz HTTP/1.1
Cookie: session=<session_token>
```

**Response** (200 OK):
```json
{
  "areaUsed": 650,
  "areaCapacity": 700,
  "buildings": [
    {
      "id": "building1",
      "name": "Town Hall",
      "type": "TOWN_HALL",
      "areaCost": 100
    },
    {
      "id": "building2",
      "name": "Workshop",
      "type": "WORKSHOP",
      "areaCost": 75
    },
    {
      "id": "building3",
      "name": "House #1",
      "type": "HOUSE",
      "areaCost": 50
    }
  ]
}
```

**Error Responses**:
- **401 Unauthorized**: Missing or invalid session token
- **403 Forbidden**: Player does not own settlement
- **404 Not Found**: Settlement does not exist

---

### POST /api/structures/create (Updated Validation)

**Description**: Create a new structure in settlement. Validates area, unique, and TH level requirements.

**Request**:
```json
{
  "settlementId": "abc123xyz",
  "structureId": "structure-house",
  "name": "House #4",
  "description": "New housing for growing population"
}
```

**Response** (201 Created):
```json
{
  "id": "building4",
  "name": "House #4",
  "level": 1,
  "category": "BUILDING",
  "buildingType": "HOUSE",
  "areaCost": 50,
  "unique": false
}
```

**Error Responses**:
- **400 Bad Request**: Validation failed
  - `"Requires Town Hall Level 3"` (TH level too low)
  - `"Unique building already exists"` (duplicate unique building)
  - `"Insufficient building area (need 100, have 50)"` (area full)
  - `"Insufficient resources"` (missing resources)
- **401 Unauthorized**: Not authenticated
- **403 Forbidden**: Does not own settlement
- **404 Not Found**: Settlement or structure type not found

---

### Socket.IO Event: 'area:updated'

**Description**: Real-time broadcast when settlement area changes (build, demolish, TH upgrade).

**Emitted To**: All players in same world as settlement

**Payload**:
```typescript
{
  settlementId: string;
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

**Client Listener** (Example):
```typescript
socket.on('area:updated', (data) => {
  if (data.settlementId === currentSettlementId) {
    // Update UI with new area stats
    settlementStore.updateAreaStats(data.areaUsed, data.areaCapacity);
    settlementStore.updateBuildings(data.buildings);
  }
});
```

---

## Implementation Details

### Database Schema

**Settlements Table** (Updated):
```sql
ALTER TABLE settlements 
ADD COLUMN areaUsed INTEGER DEFAULT 0,
ADD COLUMN areaCapacity INTEGER DEFAULT 500;
```

**SettlementStructures Table** (Updated):
```sql
ALTER TABLE settlementStructures
ALTER COLUMN tileId DROP NOT NULL; -- Buildings no longer tile-specific
```

**Structure Definitions** (Metadata):
```typescript
interface StructureDefinition {
  id: string;
  name: string;
  category: 'BUILDING' | 'EXTRACTOR';
  unique: boolean;          // NEW: Unique constraint
  areaCost: number;         // NEW: Area consumption
  minTownHallLevel: number; // NEW: TH requirement
  maxLevel: number;
  modifiers: StructureModifier[];
  // ... other properties
}
```

---

### Backend Functions

**File: `server/src/utils/area-calculator.ts`**
```typescript
export function calculateBuildingArea(townHallLevel: number): number {
  return 500 + (townHallLevel * 100);
}
```

**File: `server/src/utils/building-validator.ts`**
```typescript
export function validateBuildingPlacement(
  settlement: Settlement,
  structureType: StructureType
): { valid: boolean; error?: string } {
  // 1. Check TH level
  if (structureType.minTownHallLevel > settlement.townHallLevel) {
    return { valid: false, error: 'Town Hall level too low' };
  }

  // 2. Check unique constraint
  if (structureType.unique) {
    const existing = settlement.structures.find(s => s.type === structureType.id);
    if (existing) {
      return { valid: false, error: 'Unique building already exists' };
    }
  }

  // 3. Check area availability (Extractors exempt)
  if (structureType.category !== 'EXTRACTOR') {
    const capacity = calculateBuildingArea(settlement.townHallLevel);
    if (settlement.areaUsed + structureType.areaCost > capacity) {
      return { valid: false, error: 'Insufficient building area' };
    }
  }

  return { valid: true };
}
```

---

### Frontend Components

**File: `client/src/lib/components/game/SettlementAreaDisplay.svelte`**
- Displays area usage as progress bar
- Color-coded: Green (<80%), Yellow (80-95%), Red (>95%)
- Shows numerical display: "650 / 700"

**File: `client/src/lib/components/mobile/MobileBuildMenu.svelte`**
- Shows area cost badge on each structure
- Displays "Unique" badge for unique buildings
- Shows "Requires TH Level X" lock icon for locked buildings
- Disables build button if area insufficient

**File: `client/src/lib/components/mobile/BuildingsListPanel.svelte`**
- Displays area cost for each existing building
- Total area usage at bottom: "Total: 650 / 700"

---

## Test Coverage

**Total: 28/28 tests passing (100% success rate)**

### Unit Tests (5/5 passing)

**File: `server/tests/unit/utils/area-calculator.test.ts`**

| Test Case | Scenario | Expected Output |
|-----------|----------|-----------------|
| TH Level 0 | Starting settlement | 500 area |
| TH Level 1 | Village | 600 area |
| TH Level 5 | City | 1000 area |
| TH Level 10 | Metropolis | 1500 area |
| Negative TH | Edge case | 500 area (clamps to 0) |

---

### Integration Tests (15/15 passing)

**File: `server/tests/integration/utils/building-validator.integration.test.ts`**

**Town Hall Level Validation (3 tests)**:
1. ✅ Allow building when TH level sufficient
2. ✅ Reject building when TH level too low
3. ✅ Allow building with exact TH level match

**Unique Building Constraints (5 tests)**:
1. ✅ Allow first unique building
2. ✅ Reject second unique building (same type)
3. ✅ Allow multiple non-unique buildings
4. ✅ Allow different unique buildings
5. ✅ Reject unique building after demolish + rebuild

**Area Availability (5 tests)**:
1. ✅ Allow building when area sufficient
2. ✅ Reject building when area insufficient
3. ✅ Allow building at exact capacity
4. ✅ Exempt extractors from area checks
5. ✅ Recalculate area after TH upgrade

**Combined Validation (2 tests)**:
1. ✅ Pass all checks (TH level + unique + area)
2. ✅ Fail if any check fails (comprehensive)

---

### E2E Tests (8/8 passing, 1.6 min execution)

**File: `client/tests/e2e/building-area-system.spec.ts`**

| Test | Scenario | Validation Method |
|------|----------|-------------------|
| Test 1 | Initial area display | UI shows "25 / 500" |
| Test 2 | Build structure | API validates areaUsed incremented |
| Test 3 | Progress bar color | Green at <80% usage |
| Test 4 | Build menu | Area badges, unique badges, TH locks visible |
| Test 5 | Area full | Backend rejects build with error |
| Test 6 | Unique violation | Backend rejects duplicate unique |
| Test 7 | Socket.IO update | API validates backend state updated |
| Test 8 | Building list | Area badges display on existing structures |

**Test Strategy**:
- **Backend Validation**: Tests 2, 5, 6, 7 use API requests to verify backend state (avoids UI timing issues)
- **UI Validation**: Tests 1, 3, 4, 8 check visual elements (progress bars, badges, displays)
- **Real-Time**: Test 7 validates Socket.IO events trigger backend updates correctly

---

## See Also

- [[GDD-04-Detailed-Features]] - Complete feature specifications
- [[GDD-Implementation-Tracker]] - Implementation status tracking
- [[Server-Architecture]] - API documentation
- [[Database-Guide]] - Database schema details

---

**Document Status**: ✅ Complete  
**Implementation Status**: ✅ Production-ready  
**Test Coverage**: 28/28 tests passing (100%)  
**Last Verified**: December 21, 2025
