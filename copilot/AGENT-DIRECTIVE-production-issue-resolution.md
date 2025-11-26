# Agent Directive: Production Issue Resolution (AUDIT Phase 2)

> **Created**: November 25, 2025  
> **Status**: 🔥 ACTIVE  
> **Priority**: HIGH (Architectural Blockers)  
> **Estimated Duration**: 5-7 hours  
> **Phase**: AUDIT Phase 2 - Core System Fixes

---

## Objective

Fix 2 architectural blockers in the production and settlement systems to align implementation with Game Design Document (GDD) specifications. These issues were identified in the comprehensive AUDIT and prevent proper gameplay balance.

**Blockers to Resolve**:

1. **BLOCKER 1**: Settlement starting configuration (missing TENT, incorrect resources)
2. **BLOCKER 2**: Production system architecture (automatic vs. extractor-based)

---

## Context & Background

### Current Status

- ✅ Integration test refactoring: **100% COMPLETE** (160/162 passing, 98.8%)
- ✅ All critical issues (AUDIT #1-6): **RESOLVED**
- ✅ Structure costs refactoring: **COMPLETE** (26/26 tests passing)
- ✅ Test infrastructure: Factory pattern validated across all files

### Why These Blockers Matter

Per `AUDIT-GDD-Implementation-Status.md`:

- **BLOCKER 1** (Settlement Config): New settlements start without shelter or proper resources, causing immediate population loss
- **BLOCKER 2** (Production System): Resources auto-generate from tiles without extractors, breaking core gameplay loop (build extractors → produce resources)

### Previous Phase Completion

Integration test refactoring completed Nov 24-25, 2025:

- settlements.test.ts: 12/12 passing ✅
- structures.test.ts: 13/13 passing ✅
- worlds.test.ts: 19/19 passing ✅
- plots.test.ts: 16/16 passing + 2 skipped (API route bugs, not test issues) ✅

**Note**: 2 skipped tests in plots.test.ts are due to API route implementation bugs (missing structureId lookup), NOT incomplete refactoring. These are documented and can be fixed later (30-60 min).

---

## Tasks Breakdown

### ✅ Task 1: Verify Consumption Rates (5 minutes) - ALREADY COMPLETE

**File**: `server/src/game/consumption-calculator.ts`

**Verification**:

```typescript
// Confirm these values match GDD spec:
const FOOD_PER_CAPITA = 0.005; // units per person per tick
const WATER_PER_CAPITA = 0.01; // units per person per tick
```

**Status**: ✅ **VERIFIED CORRECT** per AUDIT Issue #1 (fixed Nov 18, 2025)

**Action**: Quick visual confirmation only (< 5 min)

---

### ✅ Task 2: Fix Storage Capacity (15 minutes) - ALREADY COMPLETE

**File**: `server/src/game/storage-calculator.ts`

**Verification**:

```typescript
// Confirm these values match GDD spec:
BASE_CAPACITY = 1000; // Base storage per resource
WAREHOUSE_BONUS = 500; // +500 per warehouse level
```

**Status**: ✅ **VERIFIED CORRECT** per AUDIT Issue #3

**Action**: Quick visual confirmation only (< 5 min)

---

### 🔥 Task 3: Fix Settlement Starting Configuration (30 minutes) - BLOCKER 1

**File**: `server/src/api/routes/settlements.ts`

**Current Problem**:

```typescript
// Currently creates settlement with NO structures and WRONG resources
// Problem 1: No TENT structure → 0 population capacity → immediate death
// Problem 2: Resources don't match GDD spec
```

**GDD Specification** (from AUDIT Issue #8):

```typescript
// Starting structures:
- TENT (provides 5 population capacity)

// Starting resources:
{
  food: 50,
  water: 100,
  wood: 50,
  stone: 30,
  ore: 10
}
```

**Implementation Steps**:

1. **Read current settlement creation logic** (5 min)

   ```typescript
   // Find POST /api/settlements/create route
   // Understand current flow:
   // 1. Create Settlement record
   // 2. Create SettlementStorage record
   // 3. Create SettlementPopulation record
   ```

2. **Add TENT structure auto-creation** (15 min)

   ```typescript
   // After creating settlement, add:
   import { STRUCTURE_COSTS } from '../../data/structure-costs.js';

   // Create TENT structure
   const tentStructure = await db
   	.insert(settlementStructures)
   	.values({
   		id: createId(),
   		settlementId: newSettlement.id,
   		category: 'BUILDING',
   		buildingType: 'TENT',
   		name: 'Starting Tent',
   		description: 'Basic shelter for first settlers',
   		level: 1,
   		health: 100
   	})
   	.returning();

   // Create structure modifier (+5 population capacity)
   await db.insert(structureModifiers).values({
   	id: createId(),
   	structureId: tentStructure.id,
   	name: 'Housing Capacity',
   	description: 'Provides shelter for 5 people',
   	value: 5
   });
   ```

3. **Update starting resources** (5 min)

   ```typescript
   // In SettlementStorage creation, change from:
   {
     food: 100,
     water: 100,
     wood: 100,
     stone: 100,
     ore: 100
   }

   // To GDD spec:
   {
     food: 50,
     water: 100,
     wood: 50,
     stone: 30,
     ore: 10
   }
   ```

4. **Test settlement creation** (5 min)

   ```bash
   # Run existing tests to verify no regressions
   npm test tests/integration/api/settlements.test.ts

   # Verify:
   # - Settlement created successfully
   # - TENT structure exists
   # - Resources match GDD spec
   # - Population capacity = 5 (from TENT)
   ```

**Success Criteria**:

- ✅ New settlements auto-create TENT structure
- ✅ Starting resources match GDD: food:50, water:100, wood:50, stone:30, ore:10
- ✅ Population capacity = 5 (TENT modifier)
- ✅ All existing tests still passing (12/12)
- ✅ No regressions in settlement creation flow

**Files to Modify**:

- `server/src/api/routes/settlements.ts` (primary changes)
- Possibly: `server/src/db/queries.ts` (if using query helpers)

---

### 🔥 Task 4: Refactor Production System (4-6 hours) - BLOCKER 2

**File**: `server/src/game/resource-calculator.ts`

**Current Problem**:

```typescript
// Production is AUTOMATIC from plots (wrong per GDD)
// Resources generate passively without extractors
// This breaks core gameplay loop: build extractors → produce resources
```

**GDD Specification** (from AUDIT Issue #2 - Hybrid Production System):

```typescript
/**
 * HYBRID PRODUCTION MODEL
 *
 * Tiles produce resources in two ways:
 * 1. BASE PRODUCTION (Passive): 20% of full production
 *    - Always active (no extractor needed)
 *    - Represents natural accumulation
 *
 * 2. EXTRACTOR PRODUCTION (Active): Multipliers by tier/level
 *    - Requires extractor structure on plot
 *    - Tier 1 (Level 1-3): 5x multiplier
 *    - Tier 2 (Level 4-6): 10x multiplier
 *    - Tier 3 (Level 7-10): 16x multiplier
 *
 * COMBINED FORMULA:
 * totalProduction = basePassiveProduction × extractorMultiplier
 *
 * DISASTER IMPACT:
 * - Structure health affects production:
 *   production × (structureHealth / 100)
 * - Example: 50% health = 50% production
 */
```

**Production Formula Details**:

```typescript
// Base production (tile quality × biome efficiency × 0.2)
baseProduction = tileQuality × biomeEfficiency × 0.2;

// Extractor multipliers
if (hasExtractor) {
  if (extractorLevel <= 3) multiplier = 5;
  else if (extractorLevel <= 6) multiplier = 10;
  else multiplier = 16;
} else {
  multiplier = 1; // No extractor = just base production
}

// Disaster impact (structure health)
healthModifier = structureHealth / 100;

// Final production
totalProduction = baseProduction × multiplier × healthModifier;
```

**Implementation Steps**:

1. **Analyze current production system** (30 min)

   ```typescript
   // Read server/src/game/resource-calculator.ts
   // Understand current flow:
   // - How are resources calculated?
   // - Where does tile quality come from?
   // - How are biome efficiencies applied?
   // - What's the current formula?
   ```

2. **Design new production architecture** (1 hour)

   ```typescript
   // Plan changes:
   // 1. Separate base production from extractor production
   // 2. Add extractor lookup logic
   // 3. Implement tier-based multipliers
   // 4. Add structure health modifiers
   // 5. Handle plots with/without extractors
   ```

3. **Implement base production calculation** (30 min)

   ```typescript
   /**
    * Calculate base passive production (20% of max)
    * This always happens, even without extractors
    */
   function calculateBaseProduction(
     tile: Tile,
     biomeEfficiency: number
   ): number {
     const quality = tile.quality / 100; // Convert 0-100 to 0-1
     return quality × biomeEfficiency × 0.2; // 20% base rate
   }
   ```

4. **Implement extractor lookup and multipliers** (1.5 hours)

   ```typescript
   /**
    * Get extractor multiplier for a plot
    * Returns 1 if no extractor (just base production)
    */
   async function getExtractorMultiplier(
   	plotId: string
   ): Promise<{ multiplier: number; health: number }> {
   	// Query plot for associated structure
   	const plot = await db.query.plots.findFirst({
   		where: eq(plots.id, plotId),
   		with: {
   			structures: {
   				where: eq(settlementStructures.category, 'EXTRACTOR')
   			}
   		}
   	});

   	if (!plot?.structures?.[0]) {
   		return { multiplier: 1, health: 100 }; // No extractor
   	}

   	const structure = plot.structures[0];
   	const level = structure.level;

   	// Tier-based multipliers
   	let multiplier = 1;
   	if (level <= 3)
   		multiplier = 5; // Tier 1
   	else if (level <= 6)
   		multiplier = 10; // Tier 2
   	else multiplier = 16; // Tier 3

   	return {
   		multiplier,
   		health: structure.health || 100
   	};
   }
   ```

5. **Integrate disaster impact (structure health)** (30 min)

   ```typescript
   /**
    * Apply structure health modifier to production
    */
   function applyHealthModifier(
     production: number,
     healthPercent: number
   ): number {
     return production × (healthPercent / 100);
   }
   ```

6. **Refactor main production calculation** (1.5 hours)

   ```typescript
   /**
    * Calculate total resource production for a plot
    * Combines base production + extractor multiplier + health modifier
    */
   async function calculatePlotProduction(
     plotId: string,
     tile: Tile,
     biomeEfficiency: number
   ): Promise<number> {
     // Step 1: Base production (always happens)
     const baseProduction = calculateBaseProduction(
       tile,
       biomeEfficiency
     );

     // Step 2: Get extractor multiplier (1 if none)
     const { multiplier, health } = await getExtractorMultiplier(plotId);

     // Step 3: Apply multiplier
     const extractorProduction = baseProduction × multiplier;

     // Step 4: Apply health modifier (disaster impact)
     const finalProduction = applyHealthModifier(
       extractorProduction,
       health
     );

     return finalProduction;
   }
   ```

7. **Update game loop integration** (30 min)

   ```typescript
   // In server/src/game/game-loop.ts
   // Update processResourceProduction() to use new system

   async function processResourceProduction(settlement: Settlement) {
   	// Get all plots for settlement
   	const plots = await getSettlementPlots(settlement.id);

   	let totalProduction = { food: 0, water: 0, wood: 0, stone: 0, ore: 0 };

   	for (const plot of plots) {
   		const tile = await getTile(plot.tileId);
   		const biomeEff = getBiomeEfficiency(tile.biome, tile.primaryResource);

   		const production = await calculatePlotProduction(plot.id, tile, biomeEff);

   		totalProduction[tile.primaryResource] += production;
   	}

   	return totalProduction;
   }
   ```

8. **Test production calculations** (30 min)

   ```bash
   # Create test scenarios:
   # 1. Plot with no extractor (should produce 20% base)
   # 2. Plot with Tier 1 extractor (should produce 5x base)
   # 3. Plot with Tier 2 extractor (should produce 10x base)
   # 4. Plot with damaged extractor (should reduce by health %)

   npm test tests/integration/game/production.test.ts
   ```

9. **Handle edge cases and validation** (30 min)

   ```typescript
   // Edge cases to handle:
   // - Plot without tile (error handling)
   // - Extractor on wrong resource type
   // - Multiple extractors on same plot (use highest level)
   // - Destroyed extractor (0% health = 0 production)
   // - Biome efficiency edge cases
   ```

10. **Integration testing with settlements** (30 min)

    ```bash
    # Run full integration test suite
    npm test tests/integration/api/

    # Verify:
    # - Settlements still create correctly
    # - Resources accumulate properly
    # - Extractor structures affect production
    # - No regressions in existing tests
    ```

**Success Criteria**:

- ✅ Production requires extractors for full output (5x-16x multipliers)
- ✅ Base production (20%) still works without extractors
- ✅ Structure health affects production (disaster impact)
- ✅ Tier-based multipliers working (Tier 1: 5x, Tier 2: 10x, Tier 3: 16x)
- ✅ All integration tests passing (maintain 160/162 minimum)
- ✅ Game loop properly calculates production per tick
- ✅ No performance regressions (maintain 60Hz tick rate)

**Files to Modify**:

- `server/src/game/resource-calculator.ts` (primary refactor)
- `server/src/game/game-loop.ts` (update integration)
- Possibly: `server/src/db/queries.ts` (add plot/structure queries)
- Possibly: `server/src/data/biome-efficiency.ts` (reference data)

---

## Testing Strategy

### Unit Tests

```bash
# Test individual functions
npm test tests/unit/game/resource-calculator.test.ts
npm test tests/unit/game/consumption-calculator.test.ts
npm test tests/unit/game/storage-calculator.test.ts
```

### Integration Tests

```bash
# Test API endpoints
npm test tests/integration/api/settlements.test.ts  # BLOCKER 1
npm test tests/integration/api/structures.test.ts   # Extractor creation
npm test tests/integration/api/plots.test.ts        # Plot production

# Full suite
npm test tests/integration/api/
```

### Manual Testing

```typescript
// Test scenario: New settlement
// 1. Create settlement via API
// 2. Verify TENT structure exists
// 3. Verify starting resources correct
// 4. Verify population capacity = 5

// Test scenario: Production without extractor
// 1. Create settlement with plots
// 2. Wait for resource tick
// 3. Verify 20% base production only

// Test scenario: Production with extractor
// 1. Build FARM extractor on plot
// 2. Wait for resource tick
// 3. Verify 5x multiplier (Tier 1)
// 4. Upgrade to Level 4
// 5. Verify 10x multiplier (Tier 2)
```

---

## Rollback Plan

**If BLOCKER 1 fails**:

1. Revert changes to `settlements.ts`
2. Keep TENT creation code for reference
3. Document issue in AUDIT tracker
4. Proceed to BLOCKER 2 (independent)

**If BLOCKER 2 fails**:

1. Keep old production system active
2. Create feature branch for new system
3. Implement in parallel without breaking main
4. Merge when stable

**Database Rollback**:

- No schema changes needed for either blocker
- All changes are logic-only (safe to revert)

---

## Success Metrics

### After BLOCKER 1 Complete:

- ✅ 100% of new settlements have TENT structure
- ✅ 100% of new settlements have correct starting resources
- ✅ 0 population deaths on settlement creation
- ✅ settlements.test.ts: 12/12 passing (maintain)

### After BLOCKER 2 Complete:

- ✅ Production WITHOUT extractors: ~20% of GDD max rate
- ✅ Production WITH Tier 1 extractor: ~100% of GDD max rate (5x × 20%)
- ✅ Production WITH Tier 2 extractor: ~200% of GDD max rate (10x × 20%)
- ✅ Production WITH Tier 3 extractor: ~320% of GDD max rate (16x × 20%)
- ✅ Damaged structures reduce production proportionally
- ✅ All tests passing: 160/162 minimum (maintain 98.8%+)
- ✅ Game loop performance: <17ms per tick (60Hz maintained)

### Overall Phase 2 Success:

- ✅ Both architectural blockers resolved
- ✅ Core gameplay balance matches GDD
- ✅ No regressions in test suite
- ✅ Production system ready for disaster mechanics (Phase 3)

---

## Reference Documents

### Primary References

- **AUDIT Document**: `client/docs/game-design/AUDIT-GDD-Implementation-Status.md`
  - Issue #2: Production system specification (140 lines)
  - Issue #8: Settlement starting config specification
- **GDD Tracker**: `client/docs/game-design/GDD-Implementation-Tracker.md`
  - Core Systems Status → BLOCKER 1 & 2
- **GDD Monolith**: `client/docs/game-design/GDD-Monolith.md`
  - Section 3.1: Resource System
  - Section 4.1: Building & Construction

### Code References

- **Structure Costs**: `server/src/data/structure-costs.ts`
- **Database Schema**: `server/src/db/schema.ts`
- **Current Production**: `server/src/game/resource-calculator.ts`
- **Game Loop**: `server/src/game/game-loop.ts`
- **Settlement API**: `server/src/api/routes/settlements.ts`

### Test Files

- **Integration Tests**: `server/tests/integration/api/`
  - settlements.test.ts (12/12)
  - structures.test.ts (13/13)
  - plots.test.ts (16/16 + 2 skipped)
- **Factory Pattern**: `server/tests/integration/integration-test-factory.ts`

---

## Timeline & Checkpoints

### Hour 1: BLOCKER 1 (Settlement Config)

- ✅ Read current settlement creation (15 min)
- ✅ Add TENT auto-creation (20 min)
- ✅ Update starting resources (10 min)
- ✅ Test and verify (15 min)

### Hours 2-3: BLOCKER 2 Planning & Base Production

- ✅ Analyze current production system (30 min)
- ✅ Design new architecture (1 hour)
- ✅ Implement base production calculation (30 min)

### Hours 4-5: BLOCKER 2 Extractor System

- ✅ Implement extractor lookup (45 min)
- ✅ Implement tier-based multipliers (45 min)
- ✅ Integrate health modifiers (30 min)

### Hours 6-7: BLOCKER 2 Integration & Testing

- ✅ Refactor main production calculation (1 hour)
- ✅ Update game loop integration (30 min)
- ✅ Test and validate (30 min)

### Final Hour: Polish & Documentation

- ✅ Edge case handling (30 min)
- ✅ Update GDD Tracker (15 min)
- ✅ Update AUDIT document (15 min)

---

## Post-Completion Actions

1. **Update GDD Implementation Tracker**
   - Mark BLOCKER 1 as ✅ RESOLVED
   - Mark BLOCKER 2 as ✅ RESOLVED
   - Update "Core Systems Status" section

2. **Update AUDIT Document**
   - Mark Issue #2 (Production) as IMPLEMENTED
   - Mark Issue #8 (Settlement Config) as IMPLEMENTED
   - Add completion timestamps

3. **Archive This Directive**
   - Move to `client/docs/copilot/archive/`
   - Create completion summary

4. **Create Next Phase Directive**
   - Likely: Disaster System Implementation (AUDIT Phase 3)
   - OR: Fix 2 API route bugs in plots.test.ts (30-60 min quick win)

5. **Optional: Document API Route Bugs**
   - Create `client/docs/issues/plots-api-route-bugs.md`
   - Track for future resolution

---

## Notes & Warnings

### ⚠️ Critical Warnings

- **BLOCKER 2 is complex**: 4-6 hours is realistic, don't rush
- **Test frequently**: After each major change, run integration tests
- **Database queries**: Production system will query structures per plot - watch performance
- **Game loop impact**: New production logic must complete in <17ms per tick (60Hz)

### 💡 Tips

- **Start with BLOCKER 1**: Quick win (30 min) builds momentum
- **Incremental BLOCKER 2**: Implement in small steps, test after each
- **Use existing patterns**: Factory pattern validated in integration tests
- **Reference structure-costs.ts**: Already has extractor definitions

### 🔍 Known Issues to Avoid

- **plots.test.ts bugs**: 2 API routes broken (build-extractor, harvest) - NOT blocking this work
- **Session auth**: All routes use session cookies, not Bearer tokens
- **Real app exports**: Tests use actual app, not mocks

---

## Success Definition

**Phase 2 is COMPLETE when**:

1. ✅ New settlements auto-create TENT with correct resources
2. ✅ Production system requires extractors for full output
3. ✅ Base production (20%) works without extractors
4. ✅ Tier-based multipliers functioning (5x, 10x, 16x)
5. ✅ Structure health affects production (disaster readiness)
6. ✅ All tests passing: ≥160/162 (98.8%+)
7. ✅ Game loop maintains 60Hz performance
8. ✅ Documentation updated (GDD Tracker, AUDIT)

**At this point, the core resource economy is GDD-compliant and ready for disaster mechanics (Phase 3).**

---

**Agent**: Begin with Task 3 (BLOCKER 1 - Settlement Starting Config). This is the critical path to enabling proper gameplay.

**Estimated Time to Completion**: 5-7 hours total (30 min for BLOCKER 1, 4-6 hours for BLOCKER 2)

**Good luck! 🚀**
