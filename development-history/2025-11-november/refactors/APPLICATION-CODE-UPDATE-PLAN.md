# Application Code Update Plan - Plot to Tile Migration

> **Created**: December 19, 2024  
> **Status**: Ready to Execute  
> **Phase**: Application Code Updates (Phase 2)

---

## Overview

Database schema migration is **COMPLETE**. Plot table has been removed. Now updating 8 application files to work with the new Tile-based architecture.

**Schema Change Summary**:
```
BEFORE: Settlement → Plot → Tile
AFTER:  Settlement → Tile (direct)

SettlementStructure BEFORE: plotId (FK to Plot)
SettlementStructure AFTER:  tileId (FK to Tile) + slotPosition (0-4)
```

---

## Critical Files Analysis

### 1. ✅ **resource-calculator.ts** - CRITICAL (Foundation)

**File**: `server/src/game/resource-calculator.ts` (638 lines)

**Current Issues**:
- Line 80: `import type { Plot, SettlementStructure }`
- Line 135: `calculateProduction(plot: Plot, extractors, ...)`
- Line 45: `calculateBaseProduction(plot: Plot, biomeEfficiency)`
- Uses: `plot.baseProductionRate`, `plot.qualityMultiplier`, `plot[resourceType]`

**Required Changes**:
```typescript
// BEFORE
import type { Plot, SettlementStructure } from '../db/schema.js';

function calculateProduction(
  plot: Plot,
  extractors: StructureWithInfo[],
  tickCount: number = 1,
  biomeName?: string | null,
  worldTemplateMultiplier: number = 1
): Resources {
  const baseRate = plot.baseProductionRate || 1;
  const quality = plot.qualityMultiplier || 1;
  const plotResourceValue = plot[resourceType] || 0;
  // ...
}

// AFTER
import type { Tile, SettlementStructure } from '../db/schema.js';

function calculateProduction(
  tile: Tile,
  extractors: StructureWithInfo[],
  tickCount: number = 1,
  biomeName?: string | null,
  worldTemplateMultiplier: number = 1
): Resources {
  // Use tile quality fields (0-100 scale)
  // For FOOD: tile.foodQuality
  // For WATER: tile.waterQuality  
  // For WOOD: tile.woodQuality
  // For STONE: tile.stoneQuality
  // For ORE: tile.oreQuality
  
  // Base production calculation using tile quality
  const resourceQuality = tile[`${resourceType}Quality`] || 0;
  const qualityMultiplier = resourceQuality / 100; // Convert 0-100 to 0-1
  // ...
}
```

**Affected Functions**:
- `calculateProduction(plot: Plot, ...)` → `calculateProduction(tile: Tile, ...)`
- `calculateBaseProduction(plot: Plot, ...)` → `calculateBaseProduction(tile: Tile, ...)`
- `calculateTimedProduction(plot: Plot, ...)` → `calculateTimedProduction(tile: Tile, ...)`

**Priority**: **HIGHEST** (Used by game-loop, settlements, structures)

---

### 2. ✅ **game-loop.ts** - CRITICAL (Uses resource-calculator)

**File**: `server/src/game/game-loop.ts` (789 lines)

**Current Issues**:
- Line 282: `const { storage, plot, biome, world } = settlementData;`
- Line 305: `const extractors = structureData.filter((row) => row.structure.plotId === plot.id ...)`
- Line 360: `const baseProduction = calculateProduction(plot, extractors, ticksSinceUpdate, biome?.name, productionMultiplier);`

**Required Changes**:
```typescript
// Line 282: Change destructuring
const { storage, tile, biome, world } = settlementData;

// Line 305: Filter extractors by tileId (not plotId)
const extractors = structureData
  .filter(
    (row) => row.structure.tileId === tile.id && row.structureDef?.category === 'EXTRACTOR'
  )
  .map((row) => ({
    ...row.structure,
    category: row.structureDef?.category,
    extractorType: row.structureDef?.extractorType,
    buildingType: row.structureDef?.buildingType,
  }));

// Line 360: Pass tile instead of plot
const baseProduction = calculateProduction(
  tile,
  extractors,
  ticksSinceUpdate,
  biome?.name,
  productionMultiplier
);
```

**Also Check**:
- Line 276: Verify `getSettlementWithDetails` returns tile (not plot)

**Priority**: **HIGHEST** (Core game loop)

---

### 3. ✅ **queries.ts** - CRITICAL (Returns plot field)

**File**: `server/src/db/queries.ts` (433 lines)

**Current Issues**:
- Lines 95-113: `getSettlementWithDetails` still joins Plot table and returns `plot` field
- Lines 106-107: `leftJoin(plots, eq(plots.tileId, tiles.id))` - **PLOT TABLE DOESN'T EXIST**

**Required Changes**:
```typescript
// BEFORE (Lines 95-113)
export async function getSettlementWithDetails(settlementId: string) {
  const [settlement] = await db
    .select({
      settlement: settlements,
      storage: settlementStorage,
      plot: plots,  // ❌ REMOVE THIS
      biome: biomes,
      world: worlds,
    })
    .from(settlements)
    .leftJoin(settlementStorage, eq(settlements.settlementStorageId, settlementStorage.id))
    .leftJoin(tiles, eq(settlements.tileId, tiles.id))
    .leftJoin(plots, eq(plots.tileId, tiles.id))  // ❌ REMOVE THIS LINE
    .leftJoin(biomes, eq(tiles.biomeId, biomes.id))
    .leftJoin(regions, eq(tiles.regionId, regions.id))
    .leftJoin(worlds, eq(regions.worldId, worlds.id))
    .where(eq(settlements.id, settlementId))
    .limit(1);

  return settlement;
}

// AFTER
export async function getSettlementWithDetails(settlementId: string) {
  const [settlement] = await db
    .select({
      settlement: settlements,
      storage: settlementStorage,
      tile: tiles,  // ✅ ADD THIS (replace plot)
      biome: biomes,
      world: worlds,
    })
    .from(settlements)
    .leftJoin(settlementStorage, eq(settlements.settlementStorageId, settlementStorage.id))
    .leftJoin(tiles, eq(settlements.tileId, tiles.id))
    // ✅ REMOVED: leftJoin(plots, ...)
    .leftJoin(biomes, eq(tiles.biomeId, biomes.id))
    .leftJoin(regions, eq(tiles.regionId, regions.id))
    .leftJoin(worlds, eq(regions.worldId, worlds.id))
    .where(eq(settlements.id, settlementId))
    .limit(1);

  return settlement;
}
```

**Additional Cleanup**:
- Remove `import { plots }` if present
- Search for any other Plot-related query functions

**Priority**: **HIGHEST** (Blocks game-loop and settlements)

---

### 4. ✅ **settlements.ts** - CRITICAL (Creates settlements)

**File**: `server/src/api/routes/settlements.ts` (415 lines)

**Current Issues**:
- Lines 8-11: Imports `plots` table
- Lines 230-280: Plot creation/claiming logic (entire section must be removed)
- Line 280+: TENT structure created with `plotId: firstPlot.id`

**Required Changes**:
```typescript
// REMOVE Import (Line 11)
import { plots } from '../../db/schema.js';

// REMOVE Entire Plot Logic (Lines 230-280)
// Delete this entire section:
const tileChildPlots = await db.query.plots.findMany(...);
if (tileChildPlots.length === 0) {
  await db.insert(plots).values({ ... });
} else {
  await db.update(plots).set({ settlementId }).where(...);
}

// ADD Tile Claiming Logic (Replace lines 230-280)
// Validate tile not already claimed
const existingSettlement = await db.query.settlements.findFirst({
  where: eq(settlements.tileId, chosenTile.id)
});

if (existingSettlement) {
  throw new Error('Tile already claimed by another settlement');
}

// Claim tile directly (no Plot intermediary)
await db.update(tiles)
  .set({ settlementId: settlementId })
  .where(eq(tiles.id, chosenTile.id));

// UPDATE TENT Structure Creation (Line 280+)
// BEFORE
await db.insert(settlementStructures).values({
  id: tentId,
  structureId: tentMaster.id,
  settlementId: settlementId,
  plotId: firstPlot.id,  // ❌ REMOVE
  level: 1,
});

// AFTER
await db.insert(settlementStructures).values({
  id: tentId,
  structureId: tentMaster.id,
  settlementId: settlementId,
  tileId: chosenTile.id,     // ✅ ADD
  slotPosition: 0,            // ✅ ADD (first slot on tile)
  level: 1,
});
```

**Priority**: **HIGHEST** (Blocks settlement creation)

---

### 5. ✅ **structures.ts** - HIGH (Structure building/upgrades)

**File**: `server/src/api/routes/structures.ts` (404 lines)

**Current Issues**:
- Line 6: Imports `plots` table
- Lines 180-210: Extractor upgrade uses `structure.plotId`, queries Plot table

**Required Changes**:
```typescript
// REMOVE Import (Line 6)
import { plots } from '../../db/index.js';

// UPDATE Upgrade Logic (Lines 180-210)
// BEFORE
if (structure.structure?.category === 'EXTRACTOR' && structure.plotId) {
  const plot = await db.query.plots.findFirst({
    where: eq(plots.id, structure.plotId),
    with: { tile: { with: { biome: true } } }
  });
  
  if (plot?.resourceType && structure.structure.extractorType) {
    // ... calculate new production rate
    await db.update(plots).set({ baseProductionRate: newProductionRate })
      .where(eq(plots.id, structure.plotId));
  }
}

// AFTER
if (structure.structure?.category === 'EXTRACTOR' && structure.tileId) {
  const tile = await db.query.tiles.findFirst({
    where: eq(tiles.id, structure.tileId),
    with: { biome: true }
  });
  
  // Production now calculated from tile quality directly
  // No need to update tile (quality is intrinsic property)
  // Just log the upgrade for monitoring
  logger.info('[STRUCTURES] Extractor upgraded', {
    structureId: structure.id,
    tileId: structure.tileId,
    newLevel: nextLevel,
    extractorType: structure.structure.extractorType
  });
}
```

**ADD Slot Validation** (POST /create endpoint):
```typescript
// Validate tileId and slotPosition in request body
const { tileId, slotPosition } = req.body;

// Validate tile exists and belongs to settlement
const tile = await db.query.tiles.findFirst({
  where: eq(tiles.id, tileId)
});

if (!tile) {
  return res.status(404).json({ error: 'Tile not found' });
}

if (tile.settlementId !== structure.settlementId) {
  return res.status(403).json({ error: 'Tile does not belong to settlement' });
}

// Validate slotPosition in range
if (slotPosition < 0 || slotPosition >= tile.plotSlots) {
  return res.status(400).json({ 
    error: `slotPosition must be 0-${tile.plotSlots - 1}` 
  });
}

// Check slot availability
const existingStructure = await db.query.settlementStructures.findFirst({
  where: and(
    eq(settlementStructures.tileId, tileId),
    eq(settlementStructures.slotPosition, slotPosition)
  )
});

if (existingStructure) {
  return res.status(409).json({ error: 'Slot already occupied' });
}
```

**Priority**: **HIGH** (Blocks structure operations)

---

### 6. ⏸️ **world-generator.ts** - MEDIUM (Only runs on world creation)

**File**: `server/src/game/world-generator.ts`

**Likely Issues**:
- May have Plot creation logic when generating worlds
- Should only create Tiles (no Plots)

**Action**: Search for `plots` import and any Plot creation logic. Remove if present.

**Priority**: **MEDIUM** (Only affects new world creation)

---

### 7. ⏸️ **Frontend Components** - MEDIUM (UI polish)

**Likely Locations**:
- `client/src/lib/components/game/` - Settlement/structure display components
- `client/src/routes/(protected)/game/` - Game pages

**Required Changes**:
- Display tile quality (0-100) instead of plot data
- Show slot usage (e.g., "3/5 slots used on this tile")
- Update any plot references to tile references

**Action**: Search for "plot" (case-insensitive) in client code, update displays.

**Priority**: **MEDIUM** (UX improvement, not blocking)

---

### 8. ⏸️ **Tests** - LOW (Validation, not blocking)

**Files**:
- `server/tests/` - Unit and integration tests
- `client/tests/` - E2E tests

**Required Changes**:
- Update test fixtures: Remove Plot creation, use Tile instead
- Update assertions: Check tileId + slotPosition (not plotId)
- Fix failing tests after code changes

**Action**: Run tests after code changes, fix failures.

**Priority**: **LOW** (Quality assurance)

---

## Execution Order

### **Phase 1: Critical Path (MUST DO FIRST)**

These files must be updated together as they depend on each other:

1. ✅ **queries.ts** - Fix `getSettlementWithDetails` to return `tile` (not `plot`)
2. ✅ **resource-calculator.ts** - Change Plot → Tile throughout
3. ✅ **game-loop.ts** - Use tile field from queries, pass to resource-calculator
4. ✅ **settlements.ts** - Remove Plot creation, claim tiles directly
5. ✅ **structures.ts** - Use tileId + slotPosition, validate slots

**Estimated Time**: 2-3 hours  
**Validation**: TypeScript compiles, server starts without errors

### **Phase 2: Optional Improvements**

6. ⏸️ **world-generator.ts** - Remove any Plot creation (if present)
7. ⏸️ **Frontend components** - Update UI to show tile quality, slot usage
8. ⏸️ **Tests** - Fix failing tests

**Estimated Time**: 1-2 hours  
**Validation**: Tests pass, UI displays correctly

---

## Validation Checklist

After Phase 1 complete:

- [ ] TypeScript compiles (`npm run build` in server/)
- [ ] Server starts (`npm run dev` in server/)
- [ ] No Plot table references in logs
- [ ] Settlement creation works (POST /api/settlements)
- [ ] Tile claimed (tile.settlementId set)
- [ ] TENT structure created with tileId + slotPosition=0
- [ ] Resource production works (game loop running)
- [ ] Structure building works (tileId + slotPosition assigned)
- [ ] Structure upgrades work (no Plot queries)

After Phase 2 complete:

- [ ] All tests pass
- [ ] Frontend displays tile quality
- [ ] Frontend shows slot usage
- [ ] No "plot" references in codebase (except comments/docs)

---

## Risk Assessment

**High Risk**:
- Incorrect tile quality field mapping could break production
- Missing slot validation could allow duplicate structures on same slot
- Forgetting to update game-loop could cause production to fail

**Mitigation**:
- Test each file change individually
- Keep Drizzle Studio open for visual verification
- Use transactions for multi-step operations in settlements.ts
- Add comprehensive validation in structures.ts

**Rollback Plan**:
- All changes are code-only (database already migrated)
- Git revert if issues found
- No database rollback needed

---

## Next Steps

**Recommended Approach**:

```powershell
# 1. Create feature branch
git checkout -b refactor/plot-to-tile-application-code

# 2. Update files in order (Phase 1)
# Start with queries.ts (foundation)
# Then resource-calculator.ts
# Then game-loop.ts
# Then settlements.ts
# Then structures.ts

# 3. Test compilation after each file
cd server
npm run build

# 4. Test server startup after all Phase 1 complete
npm run dev

# 5. Manual testing
# - Create settlement
# - Verify tile claimed
# - Verify TENT structure has tileId + slotPosition
# - Verify resource production works

# 6. Commit changes
git add .
git commit -m "refactor: migrate application code from Plot to Tile-based architecture"

# 7. Optional: Phase 2 improvements
# Update world-generator, frontend, tests

# 8. Merge to main
git checkout main
git merge refactor/plot-to-tile-application-code
```

---

**Ready to begin Phase 1 updates when you are!**
