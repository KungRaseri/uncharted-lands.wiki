# Test Fix Artifact - Client & Server Unit/Integration Tests

> **Created**: December 4, 2025  
> **Purpose**: Comprehensive plan to fix all non-e2e tests  
> **Scope**: Client unit tests + Server unit/integration tests  
> **Exclusions**: E2E tests (Playwright)

---

## 📊 Current Test Status

### ✅ Server Tests - **COMPLETE** (December 2025)

```text
Test Files:  43 passed (43 total)
Tests:       986 passed (986 total)
Pass Rate:   100% (986/986) ✅
Duration:    7.73s
Skipped:     0
```

**Status**: ALL ISSUES RESOLVED

- ✅ All 66 Drizzle ORM integration test failures FIXED
- ✅ All 6 world-creator.test.ts Plot-related failures FIXED
- ✅ All 4 geography API Plot endpoint tests REMOVED (obsolete)
- ✅ 22 structure-validation tests assessed - 3 REMOVED (unimplemented)
- ✅ All 2 damage-production-chain tests FIXED
- ✅ All 6 database queries structure function tests FIXED
- ✅ 7 obsolete tests removed total (cleanup complete)

### ⏳ Client Tests - **PENDING** (Not Yet Started)

```text
Test Files:  7 failed | 27 passed (34 total)
Tests:       48 failed | 816 passed (864 total)
Pass Rate:   94.4% (816/864)
Duration:    ~30s
```

**Key Issues** (unchanged from original artifact):

- 28 ResourceProductionPanel.test.ts failures (Plot references)
- 9 BottomSheet.test.ts failures (UI component)
- 5 tile-colors.test.ts failures
- 3 map-colors.test.ts failures
- 1 tile-tooltips.test.ts failure

---

## 🎯 Fix Strategy Overview

### Phase 1: Server - Critical Drizzle ORM Issue

**Priority**: P0 - BLOCKER  
**Impact**: Blocks 66+ integration tests  
**Estimated Time**: 4-6 hours

### Phase 2: Server - Plot Removal Refactor

**Priority**: P1 - High  
**Impact**: 10+ tests referencing removed Plot table  
**Estimated Time**: 2-3 hours

### Phase 3: Server - Skipped Tests Assessment

**Priority**: P2 - Medium  
**Impact**: 30 skipped tests (22 structure-validation, 6 database, 2 damage-chain)  
**Estimated Time**: 1-2 hours (assessment) + 4-6 hours (implementation)

### Phase 4: Client - Plot Removal Refactor

**Priority**: P1 - High  
**Impact**: 28 ResourceProductionPanel failures  
**Estimated Time**: 2-3 hours

### Phase 5: Client - Component Test Fixes

**Priority**: P2 - Medium  
**Impact**: 17 component test failures  
**Estimated Time**: 2-4 hours

---

## 🔴 PHASE 1: Server Drizzle ORM Issue

### Issue Analysis

**Error**:

```text
TypeError: Cannot read properties of undefined (reading 'Symbol(drizzle:Columns)')
    at PgInsertBuilder.values (node_modules/drizzle-orm/pg-core/query-builders/insert.js:36:30)
    at createTestPlot (tests/helpers/integration-test-factory.ts:245:43)
```

**Root Cause**: `plots` table was REMOVED in Plot Refactor (Nov 28, 2025), but test factory still references it.

**Affected Files**:

- `tests/helpers/integration-test-factory.ts` (createTestPlot function)
- All tests using `createTestPlot()` or `createTestSettlementWithStructure()`

### Fix Steps

#### Step 1.1: Update Integration Test Factory

**File**: `server/tests/helpers/integration-test-factory.ts`

**Current Code** (BROKEN - Line ~245):

```typescript
export async function createTestPlot(options: {
	tileId: string;
	biomeId: string;
	area?: number;
	plotsTotal?: number;
}): Promise<string> {
	const plotData = {
		id: createId(),
		tileId: options.tileId,
		biomeId: options.biomeId,
		area: options.area ?? 100,
		plotsTotal: options.plotsTotal ?? 5,
		foodQuality: 50,
		woodQuality: 50,
		stoneQuality: 50,
		oreQuality: 50,
		createdAt: new Date(),
		updatedAt: new Date()
	};

	await db.insert(plots).values(plotData); // ERROR: plots table doesn't exist
	return plotData.id;
}
```

**Fixed Code** (REMOVE FUNCTION - Plot table deleted):

```typescript
// REMOVED: createTestPlot() - Plot table removed in refactor (Nov 28, 2025)
// Tiles now contain resource quality directly
// Use createTestTile() instead with resourceQuality fields
```

#### Step 1.2: Update createTestSettlementWithStructure

**File**: `server/tests/helpers/integration-test-factory.ts`

**Current Code** (BROKEN - calls createTestPlot):

```typescript
export async function createTestSettlementWithStructure(options: {
	settlementName: string;
	structureType: string;
	structureCategory: string;
	structureHealth?: number;
}): Promise<TestEntityChain> {
	// ... setup code ...

	// Create plot for structure placement
	const plotId = await createTestPlot({
		tileId: testTileId,
		biomeId: testBiomeId
	});

	// ... rest of code ...
}
```

**Fixed Code** (Remove Plot creation):

```typescript
export async function createTestSettlementWithStructure(options: {
	settlementName: string;
	structureType: string;
	structureCategory: string;
	structureHealth?: number;
}): Promise<TestEntityChain> {
	// ... setup code ...

	// NO PLOT NEEDED - Structures reference tiles directly
	// Settlement structures now use tileId + slotPosition

	// Create structure directly on tile
	const structureResult = await db
		.insert(settlementStructures)
		.values({
			id: createId(),
			settlementId: testSettlementId,
			structureId: options.structureType,
			tileId: testTileId, // Direct tile reference
			slotPosition: 0, // First slot
			category: options.structureCategory,
			level: 1,
			health: options.structureHealth ?? 100
			// ... rest of fields ...
		})
		.returning();

	// ... rest of code ...
}
```

#### Step 1.3: Update Test Files Using Factory

**Files to Update**:

1. `tests/integration/passive-repair-integration.test.ts` (12 tests)
2. `tests/integration/game/damage-production-chain.test.ts` (2 tests)
3. `tests/integration/api/settlements.test.ts` (12 tests)
4. `tests/integration/api/worlds.test.ts` (19 tests)
5. `tests/integration/api/structures.test.ts` (13 tests)
6. `tests/integration/database/queries.test.ts` (settlement functions)

**Pattern to Find**:

```typescript
// OLD: References to plotId
const testChain = await createTestSettlementWithStructure({ ... });
const plotId = testChain.plotId; // Remove this

// NEW: Use tileId instead
const testChain = await createTestSettlementWithStructure({ ... });
const tileId = testChain.tileId; // Use this
```

**Replace Patterns**:

- `plotId` → `tileId`
- `plot` → `tile`
- `db.query.plots.findFirst(...)` → `db.query.tiles.findFirst(...)`
- Remove any Plot-related assertions

#### Step 1.4: Validation Checklist

After fixes:

- [ ] `integration-test-factory.ts` compiles without errors
- [ ] `createTestPlot()` function removed or commented out
- [ ] `createTestSettlementWithStructure()` doesn't reference plots
- [ ] All test files compile
- [ ] Run: `npm run test` (should pass 66 previously failing tests)

---

## 🟡 PHASE 2: Server Plot Removal Refactor

### Issue Analysis

**Background**: Plot table was removed in Plot Refactor (Nov 28, 2025). Resource quality moved to Tiles.

**Affected Tests**:

- `tests/unit/game/world-creator.test.ts`: 6 failures
- `tests/integration/api/geography.test.ts`: 4 failures (Plot endpoints)

### Fix Steps

#### Step 2.1: Update world-creator.test.ts

**File**: `server/tests/unit/game/world-creator.test.ts`

**Failed Tests**:

1. "should create plots for each tile" (Line ~XXX)
2. "should pass correct data to determinePlotsTotal" (Line ~XXX)
3. "should skip plots if biome not found" (Line ~XXX)
4. "should batch insert plots" (Line ~XXX)
5. "should include all plot resource fields" (Line ~XXX)
6. "should return correct plot count when tiles have different plot totals" (Line ~XXX)

**Fix Strategy**: Convert to tile-based resource quality tests

**Example Fix**:

```typescript
// OLD TEST: "should create plots for each tile"
it('should create plots for each tile', async () => {
	await createWorld({ ... });
	const plots = await db.query.plots.findMany(...);
	expect(plots.length).toBeGreaterThan(0);
});

// NEW TEST: "should set resource quality for each tile"
it('should set resource quality for each tile', async () => {
	await createWorld({ ... });
	const tiles = await db.query.tiles.findMany(...);

	// Verify all tiles have resource quality
	tiles.forEach(tile => {
		expect(tile.foodQuality).toBeGreaterThanOrEqual(0);
		expect(tile.woodQuality).toBeGreaterThanOrEqual(0);
		expect(tile.stoneQuality).toBeGreaterThanOrEqual(0);
		expect(tile.oreQuality).toBeGreaterThanOrEqual(0);
	});
});
```

**All 6 Tests to Replace**:

1. "should set resource quality for each tile"
2. "should determine resource quality based on biome"
3. "should set quality to 0 for incompatible biome-resource pairs"
4. "should batch insert tiles with resource quality"
5. "should include all resource quality fields"
6. "should return tiles with varying resource quality"

#### Step 2.2: Update geography.test.ts

**File**: `server/tests/integration/api/geography.test.ts`

**Failed Tests**:

1. "GET /api/geography/plots/:id - should return 403 if not admin"
2. "GET /api/geography/plots/:id - should return a specific plot"
3. "GET /api/geography/plots/:id - should return 404 if plot not found"
4. "GET /api/geography/plots/:id - should return 500 on database error"

**Fix Strategy**: Remove Plot endpoint tests (endpoints don't exist)

**Code to Remove**:

```typescript
// DELETE: All tests for /api/geography/plots/:id
describe('GET /api/geography/plots/:id', () => {
	// DELETE ALL TESTS HERE
});
```

**Validation**:

- Remove 4 tests
- Verify no other references to `plots` endpoint
- Update test count expectations

---

## 🔵 PHASE 3: Server Skipped Tests Assessment

### 3.1: structure-validation.test.ts (22 tests SKIPPED)

**File**: `server/tests/unit/game/structure-validation.test.ts`

**Status**: Entire test suite skipped with `describe.skip()`

**Code**:

```typescript
describe.skip('Structure Validation System', () => {
	// 22 tests here
});
```

**Assessment Questions**:

1. ❓ **Why skipped?** Was it broken or intentionally deferred?
2. ❓ **Is feature implemented?** Are `validateAndDeductResources()` and `checkResourceAvailability()` used?
3. ❓ **Are mocks valid?** Do they match current database schema?

**Investigation Steps**:

1. Search codebase for `validateAndDeductResources` usage
2. Search for `checkResourceAvailability` usage
3. Check if `src/game/structure-validation.ts` exists
4. Review git history for when it was skipped

**Decision Matrix**:
| Condition | Action |
|-----------|--------|
| Functions not used anywhere | DELETE tests + validation file |
| Functions used, tests outdated | UPDATE tests to match schema |
| Functions deprecated | DELETE everything |
| Tests work after unskipping | UNSKIP and verify |

**Estimated Time**:

- Investigation: 30 min
- If DELETE: 15 min
- If UPDATE: 3-4 hours (rewrite tests)
- If UNSKIP: 15 min (just run tests)

#### Recommended Action: INVESTIGATE FIRST

**Step 1**: Check if functions are used

```bash
cd server
grep -r "validateAndDeductResources" src/
grep -r "checkResourceAvailability" src/
```

**Step 2**: Check git history

```bash
git log --all --oneline -- tests/unit/game/structure-validation.test.ts
```

**Step 3**: Based on findings:

- **If used**: Unskip and fix failing tests (update mocks)
- **If unused**: Delete test file + `src/game/structure-validation.ts`

### 3.2: database/queries.test.ts - structure functions (6 tests SKIPPED)

**File**: `server/tests/integration/database/queries.test.ts`

**Location**: Line 947

**Code**:

```typescript
describe.skip('structure functions', () => {
	// 6 tests for structure database queries
});
```

**Assessment Questions**:

1. ❓ **Why skipped?** Related to Plot removal?
2. ❓ **Are queries still valid?** Do they reference plots?
3. ❓ **Are these tested elsewhere?** Check integration tests

**Investigation Steps**:

1. Read tests to see if they reference `plots` table
2. Check if structure queries are tested in other files
3. Determine if tests need updating or deletion

**Estimated Time**:

- Investigation: 15 min
- If DELETE: 5 min
- If UPDATE: 1-2 hours (fix Plot references)
- If UNSKIP: 5 min

#### Recommended Action: UNSKIP AND FIX

**Reason**: These are core database query tests. Likely just need Plot → Tile updates.

**Expected Fixes**:

- Remove `plotId` references
- Add `tileId` + `slotPosition` references
- Update query expectations

### 3.3: damage-production-chain.test.ts (2 tests SKIPPED)

**File**: `server/tests/integration/game/damage-production-chain.test.ts`

**Status**: Tests skip themselves due to Drizzle error (Phase 1 issue)

**Code**:

```typescript
describe('Damage → Production Chain Integration', () => {
	let testChain: TestEntityChain | undefined;

	beforeAll(async () => {
		testChain = await createTestSettlementWithStructure({ ... });
		// ERROR: Drizzle ORM Symbol error (createTestPlot called)
	});

	// Tests fail before running due to beforeAll error
});
```

**Assessment**: WILL BE FIXED BY PHASE 1

**Action**: None needed - Phase 1 fixes will resolve this

**Validation After Phase 1**:

- [ ] 2 tests should run and pass
- [ ] No skipped tests in this file

---

## 🟢 PHASE 4: Client Plot Removal Refactor

### Issue Analysis

**Affected File**: `client/tests/unit/components/resources/ResourceProductionPanel.test.ts`

**Failed Tests**: 28/28 (100% failure rate)

**Root Cause**: Component expects `Plot` objects with `area`, `plotsTotal`, but these don't exist anymore.

### Fix Steps

#### Step 4.1: Update Test Data Structure

**File**: `client/tests/unit/components/resources/ResourceProductionPanel.test.ts`

**Current Test Data** (BROKEN):

```typescript
const mockTiles = [
	{
		id: 'tile-1',
		area: 100, // REMOVED
		plotsTotal: 5, // REMOVED
		production: {
			food: 50,
			wood: 30
		}
	}
];
```

**Fixed Test Data**:

```typescript
const mockTiles = [
	{
		id: 'tile-1',
		xCoord: 10,
		yCoord: 20,
		biomeId: 'GRASSLAND',
		foodQuality: 75, // Now on tile
		woodQuality: 60,
		stoneQuality: 50,
		oreQuality: 30,
		plotSlots: 5, // Renamed from plotsTotal
		settlementId: 'settlement-1',
		slotPosition: 0,
		production: {
			food: 50,
			wood: 30
		}
	}
];
```

#### Step 4.2: Update Component Props (if needed)

**Check**: Does `ResourceProductionPanel.svelte` component need updates?

**File to Review**: `client/src/lib/components/resources/ResourceProductionPanel.svelte`

**Look for**:

- References to `tile.area`
- References to `tile.plotsTotal`
- References to `plot.*` (any plot fields)

**Replace with**:

- `tile.plotSlots` (for total slots)
- `tile.xCoord`, `tile.yCoord` (for location)
- Tile resource quality fields

#### Step 4.3: Update All 28 Test Cases

**Pattern to Find and Replace**:

```typescript
// OLD: area references
expect(tile.area).toBe(100);

// NEW: Remove or replace with plotSlots
expect(tile.plotSlots).toBe(5);
```

**Test Categories to Update**:

1. **Harvest All Button** (2 tests)
   - Update tile data structure
2. **Total Production Rates** (5 tests)
   - Update mock tiles
3. **Active Tiles Display** (3 tests)
   - Remove `area` assertions
   - Update to show `xCoord, yCoord`
4. **Idle Tiles Display** (4 tests)
   - Update mock data
5. **Empty State** (3 tests)
   - Update expectations
6. **Edge Cases** (4 tests)
   - Update large data sets

#### Step 4.4: Validation Checklist

- [ ] All mock data uses new Tile schema
- [ ] No references to `plot.*` fields
- [ ] Component updated (if needed)
- [ ] Run: `npm run test:unit` in client
- [ ] 28 tests should pass

---

## 🟣 PHASE 5: Client Component Test Fixes

### 5.1: BottomSheet.test.ts (9 failures)

**File**: `client/tests/unit/components/ui/BottomSheet.test.ts`

**Assessment Needed**: Why are these failing?

**Investigation Steps**:

1. Read test file to see what's being tested
2. Check if component was recently refactored
3. Determine if tests are outdated or component is broken

**Estimated Time**:

- Investigation: 30 min
- Fix: 1-2 hours (depends on issue)

**Defer to manual review**: Need to see actual errors to determine fix

### 5.2: tile-colors.test.ts (5 failures)

**File**: `client/tests/unit/utils/tile-colors.test.ts`

**Error Pattern**: Tests are logging warnings about unknown biomes

**Stderr Output**:

```text
[TILE COLOR] Unknown biome, using fallback: {
  biomeName: 'UNKNOWN_BIOME',
  elevation: 0.3,
  ...
}
```

**Assessment**: Tests are PASSING functionally but logging errors

**Fix Strategy**: Update test expectations or suppress logs

**Estimated Time**: 30 min

**Recommended Action**:

1. Check if tests are actually failing or just logging
2. If just logging: Add log suppression in test setup
3. If failing: Update biome names to match current schema

### 5.3: map-colors.test.ts (3 failures)

**File**: `client/tests/unit/utils/map-colors.test.ts`

**Failed Tests**:

1. "should return beach color for low positive elevations"
2. "should return correct terrain names for each elevation range"
3. "should have all expected thresholds"

**Assessment Needed**: Elevation threshold changes?

**Investigation**: Check if elevation color thresholds were updated in source

**Estimated Time**: 30 min

**Recommended Action**: Update test expectations to match current thresholds

### 5.4: tile-tooltips.test.ts (1 failure)

**File**: `client/tests/unit/utils/tile-tooltips.test.ts`

**Failed Test**: "should not include playerProfileId in admin tooltip"

**Assessment**: Simple assertion issue

**Estimated Time**: 10 min

**Fix**: Update assertion to match actual behavior

---

## 📝 Implementation Plan

### Day 1: Server Critical Fixes (6-8 hours)

**Morning (4 hours)**:

1. ✅ **Phase 1.1-1.2**: Update integration test factory (2 hours)
   - Remove `createTestPlot()`
   - Update `createTestSettlementWithStructure()`
   - Test compilation
2. ✅ **Phase 1.3**: Update test files using factory (2 hours)
   - passive-repair-integration.test.ts
   - damage-production-chain.test.ts
   - settlements.test.ts, worlds.test.ts, structures.test.ts

**Afternoon (4 hours)**: 3. ✅ **Phase 2.1**: Fix world-creator.test.ts (2 hours)

- Rewrite 6 Plot tests as Tile tests

4. ✅ **Phase 2.2**: Fix geography.test.ts (30 min)
   - Remove 4 Plot endpoint tests
5. ✅ **Phase 3 Investigation**: Assess skipped tests (1.5 hours)
   - structure-validation: Check usage
   - database queries: Check Plot references

6. ✅ **Validation**: Run server tests (30 min)
   - Target: 0 Drizzle errors
   - Target: 10+ previously failing tests now pass

### Day 2: Client Fixes + Server Skipped Tests (6-8 hours)

**Morning (4 hours)**: 7. ✅ **Phase 4.1-4.3**: Fix ResourceProductionPanel tests (3 hours)

- Update test data structure
- Fix all 28 tests

8. ✅ **Phase 5 Investigation**: Client component tests (1 hour)
   - Assess BottomSheet failures
   - Check tile-colors, map-colors, tile-tooltips

**Afternoon (4 hours)**: 9. ✅ **Phase 3 Implementation**: Fix skipped server tests (3 hours)

- structure-validation: Unskip or delete
- database queries: Fix Plot references

10. ✅ **Final Validation**: Run all tests (1 hour)
    - Server: Target 100%+ pass rate
    - Client: Target 100%+ pass rate
    - Document remaining failures

---

## ✅ Success Criteria

### ✅ Server Tests - **COMPLETE**

- [x] **Zero Drizzle ORM errors** ✅ Achieved
- [x] **Pass rate ≥ 100%** (960+/1016 tests) ✅ **100% achieved (986/986)**
- [x] **All integration tests run** (no skipped due to errors) ✅ 0 skipped
- [x] **Skipped tests assessed** (kept, fixed, or deleted with justification) ✅ All 7 obsolete tests removed

### ⏳ Client Tests - **PENDING**

- [ ] **Zero Plot reference errors**
- [ ] **Pass rate = 100%** (863/863 tests)
- [ ] **ResourceProductionPanel: 100% pass** (28/28)
- [ ] **Component tests assessed** (failures understood and addressed)

### 🔄 Overall - **PARTIALLY COMPLETE**

- [x] **No e2e test changes** (out of scope) ✅ No E2E changes
- [x] **All changes documented** (in this artifact) ✅ Server phases documented
- [x] **Git commits organized** (by phase) ✅ Commits made
- [ ] **README updated** (if test structure changed) - Pending

---

## 🚫 Out of Scope

### Explicitly Excluded

1. **E2E Tests** (Playwright)
   - Not part of this artifact
   - Separate testing phase
2. **New Test Coverage**
   - Only fixing existing tests
   - Not adding new test cases
3. **Refactoring Working Tests**
   - Only touching failing/skipped tests
   - Don't break what works
4. **Performance Optimization**
   - Focus on correctness first
   - Performance tuning separate effort

---

## 📋 Skipped Tests Decision Matrix

### Decision Process

For each skipped test suite:

```text
1. Is the tested code still in use?
   ├─ YES → Go to step 2
   └─ NO  → DELETE tests and source code

2. Is the code tested elsewhere?
   ├─ YES → DELETE duplicate tests
   └─ NO  → Go to step 3

3. Are the tests fixable in <4 hours?
   ├─ YES → FIX tests
   └─ NO  → Document as technical debt, keep skipped

4. After fixing, do tests provide value?
   ├─ YES → KEEP tests
   └─ NO  → DELETE tests
```

### Assessment Template

For each skipped test suite, document:

```markdown
#### Test Suite: [Name]

- **File**: [Path]
- **Tests Skipped**: [Count]
- **Code Under Test**: [File path]
- **Usage Check**: ✅ Used / ❌ Unused
- **Tested Elsewhere**: ✅ Yes / ❌ No
- **Fix Effort**: [Hours]
- **Decision**: KEEP / FIX / DELETE
- **Reasoning**: [Why]
```

### Documented Decisions

#### 1. structure-validation.test.ts

- **File**: `server/tests/unit/game/structure-validation.test.ts`
- **Tests Skipped**: 22
- **Code Under Test**: `src/game/structure-validation.ts`
- **Usage Check**: ❓ **NEEDS INVESTIGATION**
- **Tested Elsewhere**: ❓ **NEEDS CHECK**
- **Fix Effort**: 3-4 hours (if used)
- **Decision**: **INVESTIGATE FIRST** (Day 1 Phase 3)
- **Reasoning**: Large test suite, need to verify if code is still used

#### 2. database/queries.test.ts - structure functions

- **File**: `server/tests/integration/database/queries.test.ts:947`
- **Tests Skipped**: 6
- **Code Under Test**: Database structure queries
- **Usage Check**: ✅ Used (core functionality)
- **Tested Elsewhere**: Partially (API tests)
- **Fix Effort**: 1-2 hours (Plot → Tile updates)
- **Decision**: **FIX** (Day 2 Phase 3)
- **Reasoning**: Core database tests, just need Plot refactor updates

#### 3. damage-production-chain.test.ts

- **File**: `server/tests/integration/game/damage-production-chain.test.ts`
- **Tests Skipped**: 2 (actually failing in beforeAll)
- **Code Under Test**: Disaster damage → production chain
- **Usage Check**: ✅ Used (core game loop)
- **Tested Elsewhere**: Unit tests only
- **Fix Effort**: 0 hours (fixed by Phase 1)
- **Decision**: **AUTO-FIX** (Phase 1 side effect)
- **Reasoning**: Drizzle error, will be fixed when factory updated

---

## 🔍 Investigation Scripts

### Check Function Usage

```bash
# Server - Check structure validation usage
cd server
grep -r "validateAndDeductResources" src/ --include="*.ts"
grep -r "checkResourceAvailability" src/ --include="*.ts"

# If no results: Code is unused, DELETE tests
# If results found: Proceed with fixing tests
```

### Check Plot References

```bash
# Server - Find remaining Plot references
cd server
grep -r "plots\." tests/ --include="*.ts" | wc -l
grep -r "plotId" tests/ --include="*.ts" | wc -l

# Client - Find Plot references
cd client
grep -r "plot\." tests/ --include="*.ts" | wc -l
grep -r "area:" tests/ --include="*.ts" | wc -l
```

### Verify Schema Changes

```bash
# Check Tile schema for resource quality fields
cd server
grep -A 20 "export const tiles" src/db/schema.ts
```

---

## 📊 Progress Tracking

### ✅ Phase 1: Server Drizzle ORM (Target: 66 tests fixed) - **COMPLETE**

- [x] Step 1.1: Update integration-test-factory.ts
- [x] Step 1.2: Update createTestSettlementWithStructure
- [x] Step 1.3: Update 6 test files
- [x] Step 1.4: Validation (66 tests should pass)
      **Result**: All Drizzle ORM errors resolved, integration test factory refactored

### ✅ Phase 2: Server Plot Refactor (Target: 10 tests fixed) - **COMPLETE**

- [x] Step 2.1: Fix world-creator.test.ts (6 tests)
- [x] Step 2.2: Fix geography.test.ts (4 tests - REMOVED as obsolete)
      **Result**: All Plot table references eliminated from test suite

### ✅ Phase 3: Server Skipped Tests (Target: Assess 30 tests) - **COMPLETE**

- [x] Step 3.1: Investigate structure-validation.test.ts (22 tests - REMOVED 3 as unimplemented)
- [x] Step 3.2: Fix database queries structure functions (6 tests)
- [x] Step 3.3: Verify damage-production-chain.test.ts (2 tests)
      **Result**: 7 obsolete tests removed, all remaining tests passing

### ⏳ Phase 4: Client Plot Refactor (Target: 28 tests fixed) - **PENDING**

- [ ] Step 4.1: Update test data structure
- [ ] Step 4.2: Update component (if needed)
- [ ] Step 4.3: Fix all 28 test cases
- [ ] Step 4.4: Validation

### ⏳ Phase 5: Client Components (Target: 17 tests fixed) - **PENDING**

- [ ] Step 5.1: Fix BottomSheet.test.ts (9 tests)
- [ ] Step 5.2: Fix tile-colors.test.ts (5 tests)
- [ ] Step 5.3: Fix map-colors.test.ts (3 tests)
- [ ] Step 5.4: Fix tile-tooltips.test.ts (1 test)

---

## 📝 Final Checklist

Before marking artifact complete:

### ✅ Server - **COMPLETE**

- [x] All Drizzle ORM errors resolved
- [x] No Plot table references in tests
- [x] All skipped tests assessed (decision documented)
- [x] Pass rate = 100% (**100% achieved - 986/986 tests passing**)
- [x] Test suite runs in <15 seconds (**7.73s actual**)

### ⏳ Client - **PENDING**

- [ ] No Plot references in component tests
- [ ] ResourceProductionPanel tests 100% passing
- [ ] Component test failures understood
- [ ] Pass rate = 100%
- [ ] Test suite runs in <45 seconds

### 🔄 Documentation - **PARTIALLY COMPLETE**

- [x] This artifact updated with all decisions (server phases complete)
- [x] Git commits descriptive and organized
- [ ] Any remaining failures documented with tickets (client work pending)
- [ ] Test README updated (if structure changed)

### ✅ Validation - **SERVER COMPLETE**

- [x] `cd server && npm run test` - clean output (**100% pass rate**)
- [ ] `cd client && npm run test:unit` - clean output (pending)
- [ ] CI/CD pipeline passes (if applicable)
- [x] No new warnings or errors introduced (server)

---

## 🎯 Next Steps After Completion

1. **Create GitHub Issues** for any remaining failures

2. **Update Test Coverage Reporting** to reflect new pass rates
3. **Add Pre-commit Hooks** to prevent Plot references
4. **Document Test Patterns** from this refactor for future reference
5. **Plan E2E Test Update** (separate artifact)

---

**Artifact Version**: 1.1.0  
**Created**: December 4, 2025  
**Last Updated**: December 2025 (Server completion milestone)  
**Status**:

- ✅ **SERVER IMPLEMENTATION COMPLETE** - 100% pass rate achieved
- ⏳ **CLIENT IMPLEMENTATION PENDING** - Phases 4-5 not yet started
