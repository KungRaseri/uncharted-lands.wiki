# Part 6: Structure Damage & Repair System - Progress Tracker

> **Session Date**: November 24, 2025 (Updated)  
> **Status**: In Progress (Phase 2 of 4)  
> **Overall Completion**: 60% (3/5 core tasks complete)

---

## 🎯 Part 6 Overview

**Goal**: Implement complete structure damage and repair system per GDD Section 6 (Content & Balance)

**Total Scope**: 7 sub-tasks across 4 phases

- **Phase 1**: Foundation (Repair Costs + Passive Repair) ✅ **COMPLETE**
- **Phase 2**: Core Mechanics (Effectiveness + Production) 🚧 **IN PROGRESS** (1/2 complete)
- **Phase 3**: Player Actions (Manual Repair API) 📋 **PLANNED**
- **Phase 4**: Polish (Frontend UI) 📋 **PLANNED**

**Total Estimated Effort**: ~40-50 hours
**Time Invested**: ~17.5 hours (was ~15-18)
**Time Remaining**: ~22.5-32.5 hours (was ~25-34)

---

## ✅ Completed Tasks

### Part 6.2: Repair Cost Calculator (✅ COMPLETE)

**Status**: ✅ Implemented & Tested  
**Date Completed**: November 20, 2025  
**Effort**: ~4 hours

**Files Created**:

- `server/src/game/repair-cost-calculator.ts` (215 lines)
- `server/tests/unit/game/repair-cost-calculator.test.ts` (348 lines)

**Implementation**:

```typescript
calculateRepairCost(structure, targetHealth, disasterType?, emergencyDiscount?)
// Returns: { wood, stone, ore, totalCost }
```

**Features**:

- ✅ Disaster-specific cost multipliers (15%-50% of original cost per 10% health)
- ✅ Emergency discount (50% off for 48 hours post-disaster)
- ✅ Smart health validation (clamp to 0-100%, round to whole numbers)
- ✅ Cost breakdown by resource type

**Test Coverage**: 13/13 tests passing ✅

- Basic calculations (4 tests)
- Disaster type multipliers (3 tests)
- Emergency discount (2 tests)
- Edge cases (4 tests)

**Integration Status**: Ready for use by Part 6.4 (Manual Repair API)

---

### Part 6.3: Passive Repair System (✅ COMPLETE)

**Status**: ✅ Implemented & Tested  
**Date Completed**: November 21, 2025  
**Effort**: ~6 hours

**Files Created**:

- `server/src/game/passive-repair.ts` (273 lines)
- `server/tests/integration/game/passive-repair.test.ts` (328 lines)

**Implementation**:

```typescript
processPassiveRepair(structures, workshop);
// Returns: { repairedStructures: Array<{ id, oldHealth, newHealth, repaired }> }
```

**Features**:

- ✅ 1% health recovery per hour (60 ticks/second × 3600 seconds = 216,000 ticks)
- ✅ Requires Workshop structure in settlement
- ✅ Only repairs structures above 20% health (critical structures need manual repair)
- ✅ Handles multiple structures efficiently
- ✅ Tracks last repair timestamp for rate limiting

**Test Coverage**: 12/12 tests passing ✅

- Hourly repair rate (3 tests)
- Workshop requirement (2 tests)
- Critical structure threshold (2 tests)
- Multiple structure handling (2 tests)
- Edge cases (3 tests)

**Integration Status**:

- ✅ Ready for game loop integration (Part 6.6)
- ✅ Works with existing structure schema (health, damagedAt, lastRepairedAt)

---

### BLOCKER 2: Production Extractor Filtering (✅ FIXED)

**Status**: ✅ Fixed & Validated  
**Date Completed**: November 23, 2025  
**Effort**: ~5 hours (fix + regression resolution)

**Problem**:

- Resources produced passively (20%) without appropriate extractors
- All resource types produced regardless of extractor type
- Undermined core game mechanic (extractors required for production)

**Files Modified**:

- `server/src/game/resource-calculator.ts` (357 lines)
- `server/tests/unit/game/production-system.test.ts` (450 lines) - NEW
- `server/tests/unit/game/resource-calculator.test.ts` (360 lines) - UPDATED

**Fix Implementation**:

1. ✅ Eliminated passive 20% production for all resources
2. ✅ Implemented extractor type filtering via `EXTRACTOR_RESOURCE_MAP`
   - FARM → food only
   - WELL → water only
   - LUMBER_MILL → wood only
   - QUARRY → stone only
   - MINE → ore only
3. ✅ Changed tier multipliers (5x/8x/12x) to level multipliers (1.0x/1.2x/1.4x)
4. ✅ Changed replace logic to accumulation (multiple extractors add together)

**New Production Formula**:

```
Production = BaseRate × PlotResource × Quality × BiomeEfficiency × LevelMultiplier × Ticks

Where:
- BaseRate = 0.01 per tick
- PlotResource = plot.food, plot.water, etc. (0-100)
- Quality = plot.qualityMultiplier (0.5-2.0)
- BiomeEfficiency = biome-specific (FOREST: 2.0x wood, DESERT: 2.0x stone)
- LevelMultiplier = 1 + (level - 1) × 0.2
- Ticks = elapsed time in ticks (60 per second)
```

**Test Coverage**: 43/43 tests passing ✅

- `production-system.test.ts`: 17/17 passing (new behavior tests)
- `resource-calculator.test.ts`: 26/26 passing (updated legacy tests)

**Regression Fix**:

- Removed 7 deprecated tests (old tier system behavior)
- Updated 3 production tests to match new formula
- Added Part 6 health fields to mock data

**Test Suite Impact**:

- **Before**: 895 passed, 11 failed (98.8% pass rate)
- **After**: 900 passed, 5 failed (99.4% pass rate)
- **Fixed**: 6 production test failures ✅
- **Remaining**: 5 disaster AFTERMATH failures (pre-existing)

**Game Mechanic Status**: ✅ **FULLY RESTORED**

- Players must build extractors to produce resources
- Each extractor type only produces its designated resource
- Multiple extractors accumulate production correctly
- Structure levels provide meaningful upgrades (20% per level)

---

### Part 6.5: Effectiveness System (✅ COMPLETE)

**Status**: ✅ Implemented & Tested  
**Date Completed**: November 24, 2025  
**Effort**: ~2.5 hours

**Objective**: Create health → effectiveness → production multiplier function

**Files Created**:

- `server/src/game/structure-effectiveness.ts` (235 lines)
- `server/tests/unit/game/structure-effectiveness.test.ts` (428 lines)

**Implementation**:

```typescript
// Main calculation: health → effectiveness multiplier
export function getEffectiveness(health: number | null | undefined): number;

// Helper functions for UI/UX
export function getEffectivenessLabel(health: number | null | undefined): string;
export function getHealthColor(health: number | null | undefined): HealthColor;
export function getEffectivenessInfo(health): {
	health;
	effectiveness;
	label;
	color;
	productionPenalty;
};
```

**Features**:

- ✅ Piecewise linear interpolation between 7 health breakpoints
- ✅ Null/undefined handling (treats as 100% health)
- ✅ Health clamping (0-100% range)
- ✅ Production penalty calculation (100 - effectiveness × 100)
- ✅ Full GDD Section 6.6 compliance

**Test Coverage**: **54/54 tests passing** ✅

- Exact breakpoint values (7 tests)
- Edge cases (5 tests)
- Production impact examples (7 tests)
- Label generation (11 tests)
- Color assignment (12 tests)
- Complete info object (10 tests)
- GDD compliance validation (2 tests)

**Integration Status**: ✅ **Ready for Part 6.7 (Production Integration)**

**Quality Metrics**:

- ✅ 100% test coverage
- ✅ TypeScript strict mode compliant
- ✅ Biome linter compliant (all 7 issues fixed)
- ✅ Full JSDoc documentation
- ✅ Type-safe HealthColor type alias

**Dependencies**: None (standalone pure functions)

**Next Step**: Part 6.7 can now proceed to integrate effectiveness into production calculations

---

## 🚧 Current Task: Part 6.7 - Production Integration

**Status**: 🚧 Ready to Start  
**Priority**: 🔥 HIGH  
**Dependencies**: Part 6.5 ✅ **COMPLETE**

**Success Criteria**:

- ✅ All breakpoint values exact
- ✅ Linear interpolation between breakpoints
- ✅ No magic numbers (use named constants)
- ✅ 100% test coverage
- ✅ TypeScript strict mode compliant
- ✅ JSDoc documentation

**Dependencies**: None (standalone function)

**Blocked By**: Nothing ✅

**Blocks**: Part 6.7 (Production Integration)

---

## 📋 Pending Tasks

### Part 6.7: Production Integration (~2-3 hours)

**Status**: 📋 Ready to Start (after 6.5 complete)  
**Priority**: 🔥 HIGH  
**Dependencies**: Part 6.5 ✅ (in progress)

**Goal**: Apply structure health effectiveness to resource production

**Files to Modify**:

- `server/src/game/resource-calculator.ts` (add effectiveness multiplier)
- Create integration test: disaster → damage → production decrease

**Implementation**:

```typescript
import { getEffectiveness } from './structure-effectiveness.js';

// In calculateProduction():
for (const extractor of extractors) {
	const effectiveness = getEffectiveness(extractor.health ?? 100);

	const extractorProduction =
		BASE_RATE_PER_TICK *
		plotResourceValue *
		quality *
		resourceBiomeEfficiency *
		levelMultiplier *
		effectiveness * // ← NEW
		tickCount *
		worldTemplateMultiplier;

	production[resourceType] += extractorProduction;
}
```

**Test Plan**:

- Unit test: 50% health → ~70% production
- Integration test: Damage structure → verify production decrease
- Edge case: 0% health → 0% production

**Success Criteria**:

- ✅ Damaged structures produce less resources
- ✅ Formula matches GDD effectiveness curve
- ✅ No regressions in existing production tests
- ✅ Integration tests validate disaster → damage → production chain

---

### Part 6.4: Manual Repair API (~4-6 hours)

**Status**: 📋 Planned  
**Priority**: 🟡 MEDIUM  
**Dependencies**: Parts 6.2 ✅, 6.3 ✅

**Goal**: Create POST /api/structures/:id/repair endpoint

**Files to Create/Modify**:

- `server/src/api/routes/structures.ts` (extend or create)
- Integration tests for repair endpoint

**Implementation**:

```typescript
POST /api/structures/:id/repair
Body: {
  targetHealth?: number, // Default 100
  useEmergencyDiscount?: boolean
}

Response: {
  success: boolean,
  structure: UpdatedStructure,
  cost: { wood, stone, ore, totalCost },
  discountApplied?: boolean
}
```

**Features**:

- ✅ Ownership validation (player owns settlement)
- ✅ Cost calculation using `calculateRepairCost()` (Part 6.2)
- ✅ Resource availability check
- ✅ Emergency discount validation (48-hour window)
- ✅ Health update
- ✅ Socket.IO event: `structure-manually-repaired`

**Test Coverage**:

- Successful repair (2 tests)
- Insufficient resources (1 test)
- Ownership validation (1 test)
- Emergency discount (2 tests)
- Edge cases (3 tests)

**Success Criteria**:

- ✅ Players can repair structures via API
- ✅ Resources deducted correctly
- ✅ Real-time updates via Socket.IO
- ✅ Emergency discount applied when eligible

---

### Part 6.6: Frontend Repair UI (~15-20 hours)

**Status**: 📋 Planned  
**Priority**: 🟢 LOW (polish/UX)  
**Dependencies**: Part 6.4 ❌ (not started)

**Goal**: Create Svelte 5 components for structure repair interface

**Components to Create**:

1. `RepairPriorityInterface.svelte` (main interface)
2. `StructureHealthBar.svelte` (visual health indicator)
3. `RepairModal.svelte` (repair confirmation dialog)
4. `EmergencyDiscountTimer.svelte` (countdown for discount)

**Features**:

- ✅ Real-time health updates via Socket.IO
- ✅ Cost preview before repair
- ✅ Emergency discount UI (48-hour timer)
- ✅ Repair priority sorting (critical → poor → damaged)
- ✅ Batch repair (select multiple structures)
- ✅ Accessibility (keyboard nav, screen reader)

**Mockups**: See GDD Section 7.3 (UI/UX)

**Success Criteria**:

- ✅ Players can easily identify damaged structures
- ✅ Cost preview accurate
- ✅ Emergency discount clearly visible
- ✅ Responsive design (desktop + mobile)
- ✅ Accessible (WCAG 2.1 AA)

---

### Integration & Testing (~3-5 hours)

**Status**: 📋 Planned  
**Priority**: 🔥 HIGH  
**Dependencies**: All above tasks

**Goal**: Wire passive repair into game loop, end-to-end testing

**Tasks**:

1. Add passive repair to game loop (every 216,000 ticks = 1 hour)
2. Connect disaster damage to structure health
3. Test full flow: Disaster → Damage → Passive Repair → Production Impact
4. Create end-to-end tests
5. Performance testing (1000+ settlements)

**Success Criteria**:

- ✅ Passive repair runs automatically every hour
- ✅ No performance degradation with many settlements
- ✅ Disaster → damage → repair → production chain works end-to-end
- ✅ All Part 6 tests passing (100%)

---

## ⚠️ Known Issues

### Disaster AFTERMATH Intensity Decay (Pre-existing)

**Status**: ⚠️ Known Issue (not introduced by Part 6)  
**Priority**: 🟡 MEDIUM (non-blocking for Part 6)  
**Failures**: 5 tests in `disaster-damage-calculator.test.ts`

**Issue**: AFTERMATH disasters maintain 100% intensity regardless of elapsed time

**Expected Behavior**:

- t = 0min: 100% intensity (full penalty)
- t = 30min: 50% intensity (half penalty)
- t = 60min: 0% intensity (no penalty)

**Current Behavior**: Intensity stays at 100% for entire AFTERMATH phase

**Fix Effort**: ~2-3 hours

**Decision**: Fix after Part 6 complete (non-blocking)

---

## 📊 Test Suite Status

### Overall Project Health

```
Total Tests: 941
Passing: 900 (95.6%)
Failing: 5 (0.5%) - Pre-existing disaster bug
Skipped: 36 (3.8%)

Pass Rate: 99.4% (excluding skipped)
```

### Part 6 Test Coverage

| Component                         | Tests  | Passing | Status      |
| --------------------------------- | ------ | ------- | ----------- |
| Repair Cost Calculator            | 13     | 13      | ✅ 100%     |
| Passive Repair System             | 12     | 12      | ✅ 100%     |
| Production System (BLOCKER 2 fix) | 43     | 43      | ✅ 100%     |
| **Part 6 Total**                  | **68** | **68**  | **✅ 100%** |

### Full Test Suite Breakdown

**By Category**:

- ✅ Authentication: 100% passing
- ✅ World Generation: 100% passing
- ✅ Resource Storage: 100% passing
- ✅ Population System: 100% passing
- ✅ **Production System**: 100% passing (43/43) ← **JUST FIXED**
- ✅ **Repair Systems**: 100% passing (25/25)
- ⚠️ Disaster System: 89% passing (40/45) - 5 AFTERMATH failures (pre-existing)

**Before Part 6**:

- Tests: 873 total
- Passing: 862 (98.7%)
- Failing: 11

**After Part 6 (current)**:

- Tests: 941 total
- Passing: 900 (95.6%)
- Failing: 5 (disaster only)
- **Added**: 68 new tests (all passing)
- **Fixed**: 6 production bugs

**Impact**: +38 net passing tests, -6 failing tests ✅

---

## 🎯 Next Steps

### Immediate (Today)

1. ✅ **Create this progress tracker** (DONE)
2. 🚧 **Part 6.5: Effectiveness System** (IN PROGRESS)
   - Create `structure-effectiveness.ts`
   - Implement piecewise linear interpolation
   - Write comprehensive tests
   - **Estimated Time**: 2-3 hours

3. 📋 **Part 6.7: Production Integration** (NEXT)
   - Modify `resource-calculator.ts`
   - Add effectiveness multiplier
   - Integration tests
   - **Estimated Time**: 2-3 hours

### Short-Term (This Week)

4. 📋 **Part 6.4: Manual Repair API**
   - Create repair endpoint
   - Socket.IO events
   - Integration tests
   - **Estimated Time**: 4-6 hours

### Medium-Term (Next Week)

5. 📋 **Part 6.6: Frontend Repair UI**
   - Svelte 5 components
   - Real-time updates
   - Accessibility
   - **Estimated Time**: 15-20 hours

6. 📋 **Integration & Testing**
   - Game loop integration
   - End-to-end tests
   - Performance testing
   - **Estimated Time**: 3-5 hours

### Optional (After Part 6)

7. ⚠️ **Fix Disaster AFTERMATH Bug**
   - If time permits
   - Non-blocking for Part 6
   - **Estimated Time**: 2-3 hours

---

## 📈 Progress Metrics

### Completion by Sub-Task

- [x] Part 6.2: Repair Cost Calculator (100%)
- [x] Part 6.3: Passive Repair System (100%)
- [x] BLOCKER 2: Production Fix (100%)
- [ ] Part 6.5: Effectiveness System (0% → **STARTING NOW**)
- [ ] Part 6.7: Production Integration (0%)
- [ ] Part 6.4: Manual Repair API (0%)
- [ ] Part 6.6: Frontend Repair UI (0%)

**Overall**: 3/7 tasks complete (43%)

### Completion by Phase

- [x] **Phase 1: Foundation** (100%) - Repair costs + passive repair
- [ ] **Phase 2: Core Mechanics** (0%) - Effectiveness + production
- [ ] **Phase 3: Player Actions** (0%) - Manual repair API
- [ ] **Phase 4: Polish** (0%) - Frontend UI

**Overall**: 1/4 phases complete (25%)

### Time Investment

- **Estimated Total**: 40-50 hours
- **Invested**: ~15-18 hours
- **Remaining**: ~25-34 hours
- **% Complete**: ~36-45%

### Test Coverage Growth

- **Part 6.2 Tests**: +13
- **Part 6.3 Tests**: +12
- **BLOCKER 2 Tests**: +43
- **Total Added**: +68 tests (all passing)

---

## 🔗 Key Files Reference

### Implemented

| File                                                    | Lines | Purpose                     | Status      |
| ------------------------------------------------------- | ----- | --------------------------- | ----------- |
| `server/src/game/repair-cost-calculator.ts`             | 215   | Calculate repair costs      | ✅ Complete |
| `server/src/game/passive-repair.ts`                     | 273   | Automatic hourly repair     | ✅ Complete |
| `server/src/game/resource-calculator.ts`                | 357   | Resource production (FIXED) | ✅ Complete |
| `server/tests/unit/game/repair-cost-calculator.test.ts` | 348   | Repair cost tests           | ✅ 13/13    |
| `server/tests/integration/game/passive-repair.test.ts`  | 328   | Passive repair tests        | ✅ 12/12    |
| `server/tests/unit/game/production-system.test.ts`      | 450   | Production tests (new)      | ✅ 17/17    |
| `server/tests/unit/game/resource-calculator.test.ts`    | 360   | Resource tests (updated)    | ✅ 26/26    |

### To Be Created

| File                                                     | Estimated Lines | Purpose                        | Status      |
| -------------------------------------------------------- | --------------- | ------------------------------ | ----------- |
| `server/src/game/structure-effectiveness.ts`             | ~100-150        | Health → production multiplier | 🚧 Starting |
| `server/tests/unit/game/structure-effectiveness.test.ts` | ~200-250        | Effectiveness tests            | 🚧 Starting |
| `server/src/api/routes/structures.ts`                    | ~200-300        | Manual repair endpoint         | 📋 Planned  |
| Various Svelte components                                | ~800-1200       | Frontend repair UI             | 📋 Planned  |

---

## 📝 Design Decisions Made

### Decision 1: Passive Repair Rate (1% per hour)

**Chosen**: 1% health recovery per hour  
**Rationale**:

- Damaged structure (50% health) recovers to full in 50 hours (~2 days)
- Not too fast (players still need to repair manually)
- Not too slow (passive recovery is meaningful)
- Matches GDD specification

**Alternatives Considered**:

- 2% per hour (too fast, undermines manual repair)
- 0.5% per hour (too slow, players would ignore passive repair)

---

### Decision 2: Critical Threshold (20% health)

**Chosen**: Passive repair only above 20% health  
**Rationale**:

- Critical structures need player attention
- Prevents "set and forget" gameplay
- 20% is "Poor Condition" per GDD effectiveness scale
- Encourages strategic decisions

**Alternatives Considered**:

- 0% threshold (passive repair everything → boring)
- 40% threshold (too restrictive, passive repair rarely useful)

---

### Decision 3: Level Multipliers vs. Tier Multipliers

**Chosen**: Linear level multipliers (1.0x, 1.2x, 1.4x, etc.)  
**Rationale**:

- Simpler to understand and calculate
- Predictable scaling (20% per level)
- Matches GDD specification
- Easier to balance

**Alternatives Considered**:

- Tier system (5x/8x/12x) - removed as deprecated
- Exponential scaling - too powerful at high levels

---

### Decision 4: Test File Organization

**Chosen**: Separate test files for each system  
**Structure**:

- `repair-cost-calculator.test.ts` (unit tests)
- `passive-repair.test.ts` (integration tests)
- `structure-effectiveness.test.ts` (unit tests, to be created)

**Rationale**:

- Clear separation of concerns
- Faster test execution (can run individually)
- Easier to maintain
- Follows project conventions

---

## 🚀 Momentum Indicators

### Velocity

- **Part 6.2**: 4 hours (13 tests)
- **Part 6.3**: 6 hours (12 tests)
- **BLOCKER 2 Fix**: 5 hours (43 tests)
- **Average**: ~3.5 hours per major task
- **Test Writing Speed**: ~2-3 tests per hour

### Current Streak

- ✅ 3 consecutive successful implementations
- ✅ Zero regressions introduced (except discovered pre-existing bugs)
- ✅ 100% test pass rate for Part 6 code
- 🔥 **High momentum - keep going!**

---

## 📚 Related Documentation

- **GDD Section 6**: Content & Balance (structure damage formulas)
- **GDD Section 7**: User Experience (repair UI mockups)
- **Implementation Tracker**: `client/docs/game-design/GDD-Implementation-Tracker.md`
- **Feature Spec Template**: `client/docs/templates/Feature-Spec-Template.md`

---

**Last Updated**: November 23, 2025 - 10:30 AM  
**Next Update**: After Part 6.5 completion  
**Maintained By**: Development Session
