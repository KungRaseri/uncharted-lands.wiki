# Phase 1 Status Report - Plot to Tile Migration

> **Created**: November 28, 2025  
> **Status**: INCOMPLETE - Additional Files Require Updates

---

## Executive Summary

**Database Migration**: ✅ **COMPLETE** (Plot table removed from schema)  
**Application Code**: 🚧 **PARTIAL** (5/8 critical files updated, 3 remaining + new issues found)

**TypeScript Compilation**: ❌ **FAILING** (35 errors)

---

## Completed Updates ✅

### 1. ✅ queries.ts - COMPLETE

- **File**: `server/src/db/queries.ts`
- **Status**: ✅ Fully migrated
- **Changes Applied**:
  - ✅ Removed `plots` import
  - ✅ Changed `getSettlementWithDetails` to return `tile` (not `plot`)
  - ✅ Removed `leftJoin(plots, ...)` from query
  - ✅ Updated `createSettlement` to use `tileId` parameter

### 2. ✅ resource-calculator.ts - COMPLETE

- **File**: `server/src/game/resource-calculator.ts`
- **Status**: ✅ Fully migrated
- **Changes Applied**:
  - ✅ Changed `Plot` type to `Tile` throughout
  - ✅ Updated `calculateProduction(tile: Tile, ...)`
  - ✅ Updated `calculateBaseProduction` to use tile quality fields
  - ✅ Uses `tile.foodQuality`, `tile.waterQuality`, etc. (0-100 scale)

### 3. ✅ game-loop.ts - COMPLETE

- **File**: `server/src/game/game-loop.ts`
- **Status**: ✅ Fully migrated
- **Changes Applied**:
  - ✅ Changed destructuring to `const { storage, tile, biome, world } = settlementData;`
  - ✅ Filters extractors by `tileId` (not `plotId`)
  - ✅ Passes `tile` to `calculateProduction`

### 4. ✅ settlements.ts - COMPLETE

- **File**: `server/src/api/routes/settlements.ts`
- **Status**: ✅ Fully migrated
- **Changes Applied**:
  - ✅ Removed `plots` import
  - ✅ Removed Plot creation/claiming logic (lines 230-280)
  - ✅ TENT structure created with `tileId` + `slotPosition: 0`

### 5. ✅ structures.ts - COMPLETE

- **File**: `server/src/api/routes/structures.ts`
- **Status**: ✅ Fully migrated
- **Changes Applied**:
  - ✅ Removed `plots` import
  - ✅ Updated upgrade logic to use `tileId` (not `plotId`)
  - ✅ Removed Plot table queries from upgrade logic

---

## Remaining Issues ❌

### Critical Files Still Referencing Plots

#### 1. ❌ plots.ts - REQUIRES REMOVAL OR FULL REFACTOR

- **File**: `server/src/api/routes/plots.ts` (580 lines)
- **Issue**: Entire file is Plot-based API (no longer valid)
- **Compilation Errors**: 9 errors
  - `plots` not exported from db/index.js
  - `db.query.plots` doesn't exist
  - Invalid structure insert (using removed fields)
- **Options**:
  - **Option A**: Delete entire file (recommended)
  - **Option B**: Refactor to Tile-based API (rename to tiles.ts, update all logic)
- **Impact**: Used by index.ts router registration
- **Priority**: 🔥 **CRITICAL**

#### 2. ❌ geography.ts - STILL IMPORTS PLOTS

- **File**: `server/src/api/routes/geography.ts`
- **Issue**: Line 9 imports `plots` from db/index.js
- **Compilation Errors**: 2 errors
  - `plots` not exported
  - `db.query.plots` doesn't exist at line 389
- **Required Changes**:

  ```typescript
  // Line 9: REMOVE plots from import
  import { db, regions, tiles, settlements, worlds } from '../../db/index.js';

  // Find and remove all db.query.plots references
  ```

- **Priority**: 🔥 **CRITICAL**

#### 3. ❌ worlds.ts - STILL IMPORTS PLOTS

- **File**: `server/src/api/routes/worlds.ts`
- **Issue**: Line 10 imports `plots` from db/index.js
- **Compilation Errors**: 1 error
  - `plots` not exported
- **Required Changes**:
  ```typescript
  // Line 10: REMOVE plots from import
  import { db, worlds, regions, tiles } from '../../db/index.js';
  ```
- **Priority**: 🔥 **CRITICAL**

#### 4. ❌ world-creator.ts - STILL IMPORTS PLOTS

- **File**: `server/src/game/world-creator.ts`
- **Issue**: Line 25 imports `plots` from db/index.js
- **Compilation Errors**: 1 error (import only)
- **Required Changes**:

  ```typescript
  // Line 25: REMOVE plots from import
  import { db, worlds, regions, tiles } from '../db/index.js';

  // Check for any Plot creation logic in world generation
  ```

- **Priority**: 🔥 **CRITICAL**

#### 5. ❌ events/handlers.ts - REFERENCES plot FIELD

- **File**: `server/src/events/handlers.ts`
- **Issue**: Line 509 tries to access `settlementData.plot`
- **Compilation Errors**: 1 error
  - Property 'plot' does not exist
- **Required Changes**:

  ```typescript
  // Line 509: Change from plot to tile
  const { settlement, storage, tile, biome, world } = settlementData;

  // Update any logic using plot to use tile instead
  ```

- **Priority**: 🔥 **CRITICAL**

#### 6. ❌ index.ts - REGISTERS PLOTS ROUTER

- **File**: `server/src/api/index.ts`
- **Issue**: Line 17 imports and registers plotsRouter
- **Required Changes**:

  ```typescript
  // Line 17: REMOVE (if deleting plots.ts)
  import plotsRouter from './routes/plots.js';

  // Remove router registration:
  app.use('/api/plots', plotsRouter);
  ```

- **Priority**: 🔥 **CRITICAL** (blocks server startup)

---

## Additional Schema Issues

### Schema Circular Reference Errors (3 errors)

**File**: `server/src/db/schema.ts`

```
Line 385: 'settlementStorage' implicitly has type 'any' (circular reference)
Line 389: Function implicitly has return type 'any' (circular reference)
Line 430: Function implicitly has return type 'any' (circular reference)
```

**Cause**: Likely due to relations referencing each other (Settlement → Storage → Settlement)

**Fix**: Add explicit type annotations or restructure relations

### Unused @ts-expect-error Directives (3 warnings)

**File**: `server/src/db/schema.ts`

```
Line 485: Unused '@ts-expect-error' directive
Line 495: Unused '@ts-expect-error' directive
Line 500: Unused '@ts-expect-error' directive
```

**Fix**: Remove these lines (errors were likely fixed by schema refactor)

---

## Other Files With Type Errors

### 1. construction-queue-processor.ts

- **Error**: Invalid structure insert (includes removed fields like `name`)
- **Line**: 96
- **Fix**: Remove invalid fields from insert statement

### 2. disaster-damage-calculator.ts

- **Errors**: 12 errors trying to access `buildingType` and `name` properties
- **Cause**: Structure objects don't have these properties directly
- **Fix**: Access via joined `structureDef` object (like game-loop does)

---

## Validation Checklist Status

### After Phase 1 Complete (Target State)

- [ ] TypeScript compiles (`npm run build` in server/) - ❌ **FAILING (35 errors)**
- [ ] Server starts (`npm run dev` in server/) - ❌ **NOT TESTED**
- [ ] No Plot table references in logs - ❌ **NOT TESTED**
- [ ] Settlement creation works (POST /api/settlements) - ⏸️ **PENDING**
- [ ] Tile claimed (tile.settlementId set) - ⏸️ **PENDING**
- [ ] TENT structure created with tileId + slotPosition=0 - ⏸️ **PENDING**
- [ ] Resource production works (game loop running) - ⏸️ **PENDING**
- [ ] Structure building works (tileId + slotPosition assigned) - ⏸️ **PENDING**
- [ ] Structure upgrades work (no Plot queries) - ⏸️ **PENDING**

---

## Recommended Next Steps

### Immediate Actions (Fix Compilation)

**Step 1**: Fix Critical API Routes (30 min)

```powershell
# 1. Remove plots import from geography.ts (line 9)
# 2. Remove plots import from worlds.ts (line 10)
# 3. Remove plots import from world-creator.ts (line 25)
# 4. Fix events/handlers.ts line 509 (plot → tile)
# 5. Remove plotsRouter registration from index.ts
```

**Step 2**: Handle plots.ts File (Decision Required)

```powershell
# OPTION A: Delete entire file (RECOMMENDED)
# - Remove from codebase
# - Update any frontend code calling /api/plots/* endpoints
# - Frontend must use new Tile-based endpoints instead

# OPTION B: Refactor to tiles.ts (60-90 min)
# - Rename file
# - Replace all Plot logic with Tile logic
# - Update all db.query.plots to db.query.tiles
# - Add slotPosition validation
# - Test all endpoints
```

**Step 3**: Fix Schema Issues (15 min)

```typescript
// Add explicit type annotations to fix circular references
// Remove unused @ts-expect-error directives
```

**Step 4**: Fix Other Type Errors (30 min)

```typescript
// construction-queue-processor.ts: Fix insert statement
// disaster-damage-calculator.ts: Access buildingType via structureDef
```

### Total Estimated Time to Compilation

- **Minimum** (Delete plots.ts): 1.5 hours
- **Maximum** (Refactor plots.ts): 3 hours

---

## Risk Assessment

**High Risk**:

- Deleting plots.ts may break frontend if it's calling /api/plots/\* endpoints
- Schema circular reference issues could indicate deeper relational problems
- Multiple files accessing structure properties incorrectly suggests pattern fix needed

**Mitigation**:

- Search frontend codebase for `/api/plots` references before deletion
- Test compilation after each file fix
- Consider adding explicit types to schema relations
- Create utility function for safe structure property access

---

## Rollback Plan

If issues encountered:

1. Git revert to pre-Phase-1 commit
2. Database is fine (migration already complete and working)
3. Can retry code updates with different approach

**Current Branch**: Verify you're on feature branch (not main)

```powershell
git branch  # Should show refactor/plot-to-tile-application-code
```

---

## Summary

**What's Working**:

- ✅ Database schema migration complete
- ✅ Core game logic files updated (queries, resource-calculator, game-loop)
- ✅ Settlement creation logic updated
- ✅ Structure creation/upgrade logic updated

**What's Blocking**:

- ❌ 6 files still importing or using Plot-related code
- ❌ Schema circular reference issues
- ❌ Type errors in construction/disaster files
- ❌ Decision needed on plots.ts (delete vs refactor)

**Recommendation**:

1. Fix the 6 critical import/reference errors first
2. Delete plots.ts (frontend likely doesn't use it)
3. Fix schema type annotations
4. Fix remaining type errors
5. Test compilation
6. Manual testing of game flow

---

**Status**: Ready for next round of fixes  
**Next Update**: After compilation errors resolved
