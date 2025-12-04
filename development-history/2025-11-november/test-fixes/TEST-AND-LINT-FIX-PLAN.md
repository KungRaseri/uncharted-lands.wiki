# Test and Lint Fix Plan

> **Created**: December 2, 2025  
> **Status**: Analysis Complete - Ready for Implementation  
> **Priority**: CRITICAL - Must complete before any new features

---

## Executive Summary

### Current State

- **Server Tests**: 115 failed | 869 passed | 32 skipped (1016 total) - **88.7% failing**
- **Client Tests**: 94 failed | 793 passed (887 total) - **10.6% failing**
- **Server Lint**: ✅ PASSING (0 errors)
- **Client Lint**: ❌ FAILING (29 errors, 3 warnings)

### Root Causes Identified

1. **Plot Table Removal** - Recent schema refactor removed Plot table, breaking tests
2. **Component Props Issues** - Undefined props causing runtime errors in Svelte 5
3. **Test Mocks Out of Date** - Tests using old schema/API patterns
4. **Production Formula Changes** - BLOCKER 2 changes not reflected in all tests
5. **Unused Variables** - Cleanup needed across client components

---

## Phase 1: Server Tests (Priority 1 - CRITICAL)

### 1.1 Plot-Related Test Failures (55 tests)

**Root Cause**: Plot table removed in schema refactor (Nov 28, 2025). Tests still reference plots.

**Affected Files**:

- `tests/unit/game/world-creator.test.ts` (6 tests)
- `tests/integration/database/queries.test.ts` (6 skipped tests)
- `tests/integration/api/geography.test.ts` (4 tests)
- `tests/integration/passive-repair-integration.test.ts` (12 tests)
- `tests/integration/game/damage-production-chain.test.ts` (2 skipped tests)

**Decision Required**:

- ⚠️ **STOP**: Need to understand if Plot removal is permanent or temporary
- Review `SCHEMA-REFACTOR-COMPLETE.md` to confirm intention
- Check if any functionality needs restoration or tests need complete rewrite

**Proposed Solutions**:

1. **IF Plot removal is permanent**: Update all tests to use Tile-based approach
2. **IF Plot will return**: Skip tests temporarily, create restore task

### 1.2 Production System Test Failures (33 tests)

**Root Cause**: BLOCKER 2 production refactor changed formulas. Tests expect old values.

**Affected Files**:

- `tests/unit/game/production-effectiveness.test.ts` (15 failed)
- `tests/unit/game/resource-calculator.test.ts` (7 failed)
- `tests/unit/game/production-system.test.ts` (11 failed)

**Key Changes**:

- Old: Linear production (0.1 per tick at L1)
- New: Tier-based (1.0 per tick at L1 = 10x increase)
- Old: 0% production without extractors (instant death)
- New: 20% base production (survival)
- Old: Health directly scales production
- New: Health breakpoint system (95-100% = 100%, 80-94% = 95%, etc.)

**Fix Strategy**:

1. Update test expectations to match new formula
2. Add tests for tier multipliers (5x/10x/16x for T1/T2/T3)
3. Add tests for 20% base production
4. Update health effectiveness tests to match breakpoints

**Estimated Time**: 2 hours

---

## Phase 2: Client Lint Errors (Priority 2 - HIGH)

### 2.1 Unused Variable Errors (26 errors)

**Categories**:

1. **Unused Imports** (6 errors)
   - `SettlementDetails.svelte`: TrendingUp, Globe, CloudRain, Thermometer
   - `WorldDetails.svelte`: World
   - `AftermathSummaryModal.svelte`: StructureHealthBar
   - `DisasterAftermathModal.svelte`: formatDistanceToNow

2. **Unused Function Parameters** (11 errors)
   - `DraggablePanelList.svelte`: panelId, newPosition
   - `LayoutPresetSelector.svelte`: presetName
   - `MobileLayout.svelte`: panelId
   - `Region.svelte`: coords
   - `NextActionSuggestion.svelte`: suggestionId
   - `StructureGridPanel.svelte`: cell, structure
   - `ExtractorBuildModal.svelte`: tileId, slotPosition

3. **Unused State Variables** (9 errors)
   - `QuickActionsBar.svelte`: goto, buildMenuOpen, aidModalOpen, alertsModalOpen
   - `SettlementDashboard.svelte`: settlement, mockAlerts, mockPopulation, mockActiveProjects, mockQueuedProjects
   - `DesktopLayout/MobileLayout/TabletLayout.svelte`: settlementId
   - Various panels: settlementId

**Fix Strategy**:

- **Remove** truly unused imports/variables
- **Prefix with underscore** if needed for future use: `_settlementId`
- **Use** variables if functionality incomplete

**Estimated Time**: 1 hour

### 2.2 Accessibility Errors (2 errors)

1. **MobileBuildMenu.svelte**: `<nav>` with role="tablist" (line 39)
   - Fix: Change to `<div role="tablist">` or remove role

2. **StructureGridPanel.svelte**: Grid role without tabindex (line 334)
   - Fix: Add `tabindex="0"` or remove role

**Estimated Time**: 15 minutes

### 2.3 Type Errors (1 error)

1. **index.d.ts**: 'Tabulator' is not defined (line 2:11)
   - Fix: Add type declaration or import

**Estimated Time**: 10 minutes

---

## Phase 3: Client Tests (Priority 3 - MEDIUM)

### 3.1 Component Test Failures (94 tests)

**Root Causes**:

1. **Undefined Props**: Components expect props that tests don't provide
   - `ExtractorBuildModal.svelte`: `tile` prop undefined → `tile.structures` crashes
   - `ResourceProductionPanel.svelte`: `tiles` prop undefined → `tiles.filter` crashes

2. **Mock Data Missing**: Tests use incomplete mock objects

**Affected Files**:

- `tests/unit/components/resources/ExtractorBuildModal.test.ts` (60 tests)
- `tests/unit/components/resources/ResourceProductionPanel.test.ts` (34 tests)

**Fix Strategy**:

1. **Add proper mock data** to test setup:

```typescript
const mockTile = {
	id: 'tile-1',
	structures: [],
	foodQuality: 80,
	waterQuality: 60
	// ... complete tile properties
};
```

2. **Add null checks** in components:

```typescript
let usedSlots = $derived(tile?.structures?.length || 0);
let producingTiles = $derived((tiles || []).filter(...));
```

3. **Update test assertions** to match actual component output

**Estimated Time**: 3 hours

### 3.2 Utility Test Failures (16 tests)

**Affected Files**:

- `tests/unit/utils/map-colors.test.ts` (3 failed)
- `tests/unit/utils/tile-tooltips.test.ts` (8 failed)
- `tests/unit/utils/tile-colors.test.ts` (5 failed)

**Root Cause**: Test expectations don't match actual utility output

**Fix Strategy**: Update test expectations to match implementation

**Estimated Time**: 1 hour

---

## Implementation Order

### Step 1: Critical Blocker Resolution (MUST DO FIRST)

⚠️ **STOP AND CONSULT**: Review Plot table removal decision

- Read `SCHEMA-REFACTOR-COMPLETE.md`
- Read `SCHEMA-REFACTOR-SUCCESS.md`
- Confirm: Are plots permanently removed?
- IF YES: Proceed with test rewrites
- IF NO/UNSURE: Create restoration plan first

**Time**: 30 minutes (review + decision)

### Step 2: Server Production Tests (IF Step 1 = YES to proceed)

Fix production formula test expectations
**Time**: 2 hours

### Step 3: Client Lint Cleanup

Fix all lint errors (easy wins)
**Time**: 1.5 hours

### Step 4: Client Component Tests

Fix prop issues and mock data
**Time**: 3 hours

### Step 5: Server Plot Tests (IF Step 1 = Rewrite)

Rewrite tests to use Tile-only approach
**Time**: 4 hours

### Step 6: Utility Tests

Fix remaining test expectations
**Time**: 1 hour

---

## Total Time Estimate

**Best Case** (Plot removal permanent, straightforward fixes):

- Server production tests: 2 hours
- Client lint: 1.5 hours
- Client component tests: 3 hours
- Utility tests: 1 hour
- **TOTAL**: ~7.5 hours

**Worst Case** (Plot needs restoration or complex refactor):

- Schema review & decision: 1 hour
- Server plot tests rewrite: 4 hours
- Server production tests: 2 hours
- Client lint: 1.5 hours
- Client component tests: 3 hours
- Utility tests: 1 hour
- **TOTAL**: ~12.5 hours

---

## Risk Assessment

### High Risk

1. **Plot Table Decision**: If unclear, could waste time on wrong solution
2. **Production Formula**: Changes might break game balance if tests are "fixed" incorrectly

### Medium Risk

1. **Component Props**: Null checks might hide real bugs
2. **Test Coverage**: Skipping tests reduces confidence

### Low Risk

1. **Lint Cleanup**: Straightforward removals
2. **Utility Tests**: Just expectation updates

---

## Success Criteria

### Phase 1 Complete

- [ ] Server tests: <10% failure rate (currently 88.7%)
- [ ] All production formula tests passing
- [ ] Plot-related tests resolved (skip or fix)

### Phase 2 Complete

- [ ] Client lint: 0 errors (currently 29)
- [ ] Client lint: 0 warnings (currently 3)

### Phase 3 Complete

- [ ] Client tests: <5% failure rate (currently 10.6%)
- [ ] All component tests passing
- [ ] All utility tests passing

### Final Success

- [ ] `npm test` passes in server (95%+ pass rate)
- [ ] `npm test` passes in client (95%+ pass rate)
- [ ] `npm run lint` passes in server
- [ ] `npm run lint` passes in client
- [ ] CI/CD pipeline green

---

## Decisions Made (December 2, 2025)

### ✅ Question 1: Phase 1 Approach (Plot Tests)

**Decision**: **Option A - Completely rewrite tests to use Tile approach**

- Rationale: Plot table removal is permanent (confirmed Nov 28, 2025)
- Action: Rewrite 55 failing tests to use Tile-based relationships
- Estimated Time: 4-6 hours

### ✅ Question 2: Unused Variable Cleanup

**Decision**: **Option B - Prefix with underscore for future use**

- Rationale: Preserve variables that may be needed for future features
- Action: Change `settlementId` → `_settlementId`, `buildMenuOpen` → `_buildMenuOpen`, etc.
- Future Action: Review and implement or remove unused variables in dedicated cleanup sprint
- Estimated Time: 1 hour (mechanical changes)

### ✅ Question 3: Component Test Mocks

**Decision**: **Option B - Fix test mocks only (ensure props are never undefined)**

- Rationale: Catch bugs where data is missing, maintain strict component contracts
- Action: Add complete mock data to test setup (tiles with all properties, settlements with all fields)
- Trade-off: More brittle if API changes, but better at catching real bugs
- Estimated Time: 3 hours

---

## Next Actions

**IMMEDIATE**:

1. ✅ Create this analysis document
2. ✅ **READ**: `SCHEMA-REFACTOR-COMPLETE.md`
3. ✅ **READ**: `SCHEMA-REFACTOR-SUCCESS.md`
4. ✅ **DECIDED**: Plot table status - permanent removal confirmed
5. ✅ **CONFIRMED**: User approved approach - proceeding with implementation

**IMPLEMENTATION ORDER**: 6. **Phase 1A**: Fix server production tests (2 hours) - Quick win first 7. **Phase 1B**: Rewrite server plot tests to use Tile approach (4-6 hours) 8. **Phase 2**: Fix client lint errors with underscore prefixes (1 hour) 9. **Phase 3**: Fix client component tests with proper mocks (3 hours) 10. **Phase 4**: Fix utility tests (1 hour) 11. Verify all tests pass 12. Commit with descriptive messages 13. Update documentation

---

## Files Requiring Changes

### Server (Production Tests)

- `tests/unit/game/production-effectiveness.test.ts`
- `tests/unit/game/resource-calculator.test.ts`
- `tests/unit/game/production-system.test.ts`

### Server (Plot Tests - Decision Dependent)

- `tests/unit/game/world-creator.test.ts`
- `tests/integration/database/queries.test.ts`
- `tests/integration/api/geography.test.ts`
- `tests/integration/passive-repair-integration.test.ts`
- `tests/integration/game/damage-production-chain.test.ts`

### Client (Lint)

- `src/index.d.ts`
- `src/lib/components/admin/SettlementDetails.svelte`
- `src/lib/components/admin/WorldDetails.svelte`
- `src/lib/components/game/AftermathSummaryModal.svelte`
- `src/lib/components/game/DisasterAftermathModal.svelte`
- `src/lib/components/game/DraggablePanelList.svelte`
- `src/lib/components/game/LayoutPresetSelector.svelte`
- `src/lib/components/game/MobileBuildMenu.svelte`
- `src/lib/components/game/QuickActionsBar.svelte`
- `src/lib/components/game/SettlementDashboard.svelte`
- `src/lib/components/game/layouts/DesktopLayout.svelte`
- `src/lib/components/game/layouts/MobileLayout.svelte`
- `src/lib/components/game/layouts/TabletLayout.svelte`
- `src/lib/components/game/map/Region.svelte`
- `src/lib/components/game/modals/SettingsModal.svelte`
- `src/lib/components/game/panels/*.svelte` (multiple)
- `src/lib/components/resources/ExtractorBuildModal.svelte`

### Client (Component Tests)

- `tests/unit/components/resources/ExtractorBuildModal.test.ts`
- `tests/unit/components/resources/ResourceProductionPanel.test.ts`

### Client (Utility Tests)

- `tests/unit/utils/map-colors.test.ts`
- `tests/unit/utils/tile-tooltips.test.ts`
- `tests/unit/utils/tile-colors.test.ts`

---

## Documentation Updates Required

After fixes complete:

- [ ] Update `GDD-Implementation-Tracker.md` with test status
- [ ] Update this document with actual time spent
- [ ] Create `TEST-FIX-COMPLETE.md` summary
- [ ] Update any affected feature specs

---

**Status**: ✅ USER DECISIONS CONFIRMED - READY TO IMPLEMENT  
**Next Step**: Begin Phase 1A - Fix server production tests (2 hours)
