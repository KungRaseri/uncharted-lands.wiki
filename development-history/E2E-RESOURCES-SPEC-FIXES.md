# E2E Resources.spec.ts Test Fixes

> **Session Date**: December 5, 2025  
> **Status**: 🚧 In Progress  
> **Tests Passing**: 3/33 (9%)  
> **Tests Failing**: 30/33 (91%)  
> **Critical Issues Identified**: 3 major failure patterns

---

## Executive Summary

Working on fixing E2E tests in `resources.spec.ts`. After analysis, found **3 distinct failure patterns** affecting 30 tests across all browsers (Chromium, Firefox, WebKit):

1. **Starting Resources Mismatch** (3 tests) - Water shows 780 instead of expected 100
2. **Build UI Missing** (17 tests) - Cannot find structure selection buttons (`[data-structure-type="FARM"]`)
3. **Game Loop/Socket.IO Issues** (10 tests) - No resource-tick events, disaster API failures, population data missing

**Root Cause**: Tests are running but the UI is not loading correctly, suggesting either:

- Page routing issue (not navigating to settlement detail page)
- Component mounting issue (settlement detail components not rendering)
- Server state issue (settlement created but not properly initialized)

---

## Test Results Breakdown

### ✅ Passing Tests (3)

1. `Real-Time Game Loop › should verify Socket.IO connection is active` (all browsers)

### ❌ Failing Tests (30)

#### Pattern 1: Starting Resources Mismatch (3 tests)

**Test**: `Resource Production › should verify starting resources match expected values`  
**Browsers**: Chromium, Firefox, WebKit  
**Failure**: Water shows 780 instead of 100

```
Expected water to be 100, but got: 💧 Water 780 / 1,000  Production: +20/hr Consumption: -18/hr Net: +2/hr
```

**Location**: `helpers\settlements.ts:186`

**Analysis**: Settlement is being created with wrong starting resources, OR game loop has run for some time before test checks, OR test is checking an OLD settlement from previous test run.

---

#### Pattern 2: Build UI Missing (17 tests)

**Tests**:

- `Resource Production › should detect resource production over time` (3 browsers)
- `Resource Production › should calculate correct production rate` (3 browsers)
- `Population Management › should increase capacity when building houses` (3 browsers)
- `Structure Management › should count structures correctly` (3 browsers)
- `Helper Integration › should verify complete settlement flow with all helpers` (3 browsers)

**Failure**: Cannot find structure type buttons after clicking build button

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-structure-type="FARM"]')
```

**Locations**: Various test lines trying to click `[data-structure-type="FARM"]` or `[data-structure-type="HOUSE"]`

**Analysis**:

- Build modal is NOT opening when clicking `[data-testid="build-structure-btn"]`
- OR build modal opens but doesn't contain structure selection buttons
- OR the `data-structure-type` attributes are missing from the UI

**Next Step**: Inspect the actual settlement detail page to see if:

1. Build button exists with correct `data-testid`
2. Modal opens when clicked
3. Structure selection buttons exist with `data-structure-type` attributes

---

#### Pattern 3: Game Loop/API Issues (10 tests)

**Tests**:

- `Real-Time Game Loop › should verify game loop is running` (3 browsers)
- `Population Management › should display correct population data` (3 browsers)
- `Disaster System › should trigger disaster warning and verify UI` (3 browsers)
- `Disaster System › should track disaster impact and verify casualties` (3 browsers)

**Failure Types**:

1. **No resource-tick events** (3 tests):

```
Error: Game loop not running - no resource-tick events received
```

2. **Population is 0** (3 tests):

```
Error: expect(received).toBeGreaterThan(expected)
Expected: > 0
Received:   0
```

3. **Disaster API fails** (4 tests):

```
Error: expect(received).toBeTruthy()
Received: false

At: helpers\disasters.ts:62
```

**Analysis**:

- Socket.IO connection works (test passes) but game loop not emitting events
- Population data not initialized correctly on new settlements
- Disaster trigger API endpoint returns error (not 200 OK)

---

## Critical Files to Investigate

### 1. Settlement Detail Page

**File**: `client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

**Check**:

- Does it render when navigating to `/game/settlements/{id}`?
- Does it have `[data-testid="build-structure-btn"]`?
- What modal/dialog opens when clicking build?

### 2. Build Structure Modal/Dialog

**Files to find**:

- Structure selection UI component
- Where `data-structure-type` attributes are added

**Check**:

- Does it have `[data-structure-type="FARM"]`, `[data-structure-type="HOUSE"]`, etc.?
- Is it accessible (not hidden by z-index, display:none, etc.)?

### 3. Settlement Creation Logic

**Files**:

- `server/src/api/routes/settlements.ts` (backend)
- `client/tests/e2e/helpers/settlements.ts` (test helper)

**Check**:

- `createTestSettlement()` - Does it create settlement with correct starting resources?
- Does it initialize population correctly?
- Does it create the TENT structure?

### 4. Game Loop

**File**: `server/src/game/game-loop.ts`

**Check**:

- Is it running when settlements exist?
- Why no `resource-tick` events for test settlements?
- Are test settlements in the correct world/room?

### 5. Disaster API

**File**: `server/src/api/routes/disasters.ts` (if exists)

**Check**:

- Does the disaster trigger endpoint exist?
- What's causing it to return error response?
- Is it admin-only and tests don't have permissions?

---

## Investigation Plan

### Phase 1: UI Structure Investigation (30 min)

**Goal**: Understand why build UI is missing

**Steps**:

1. Run client dev server manually
2. Create account, server, world, settlement manually via UI
3. Navigate to settlement detail page
4. Inspect elements:
   - Find build button, check `data-testid`
   - Click build, see what opens
   - Look for structure selection, check attributes
5. Compare with test expectations

**Commands**:

```powershell
cd c:\code\uncharted-lands\client
npm run dev
# Open http://localhost:5173
# Create test data manually
# Inspect UI elements
```

### Phase 2: Test Helper Review (20 min)

**Goal**: Verify test helpers are using correct selectors

**Files to Review**:

```
client/tests/e2e/helpers/settlements.ts
client/tests/e2e/helpers/navigation.ts
```

**Questions**:

- Are selectors in helpers matching actual UI?
- Is `createTestSettlement()` creating settlements correctly?
- Is `navigateToSettlement()` going to the right page?

### Phase 3: Settlement Initialization (20 min)

**Goal**: Fix starting resources and population

**Check**:

- `server/src/api/routes/settlements.ts` - POST endpoint
- Does it set correct starting resources (food:50, water:100, wood:50, stone:30)?
- Does it create initial population?
- Does it create TENT structure?

**Reference**: `BLOCKER 1 COMPLETE` mentioned in docs - starting resources should be fixed already

### Phase 4: Game Loop & Socket.IO (30 min)

**Goal**: Fix resource-tick events

**Check**:

- Are test settlements joining the correct Socket.IO room?
- Is game loop processing test settlements?
- Are events being emitted to the right room?

**Files**:

```
server/src/game/game-loop.ts
server/src/events/handlers.ts
client/tests/e2e/helpers/game-state.ts
```

### Phase 5: Disaster API (20 min)

**Goal**: Make disaster trigger work for tests

**Check**:

- Does disaster endpoint exist?
- What permissions are required?
- Test users are already elevated to ADMINISTRATOR, so should have access

**Files**:

```
server/src/api/routes/disasters.ts (if exists)
client/tests/e2e/helpers/disasters.ts (line 62 - where it fails)
```

---

## Quick Fixes to Try First

### Fix 1: Check Page Navigation

**Test**: Are we actually on the settlement detail page?

**Add debug to test**:

```typescript
// In resources.spec.ts, after navigateToSettlement()
console.log('Current URL:', page.url());
console.log('Page title:', await page.title());
await page.screenshot({ path: 'debug-settlement-page.png' });
```

### Fix 2: Wait for Settlement Page Load

**Issue**: Maybe page isn't fully loaded before tests interact

**Add to navigation helper**:

```typescript
// In helpers/navigation.ts - navigateToSettlement()
await page.goto(`/game/settlements/${settlementId}`);
await page.waitForLoadState('networkidle'); // Add this
await page.waitForSelector('h1'); // Wait for heading
```

### Fix 3: Check Build Button Selector

**Issue**: Maybe button has different testid or structure

**Inspect actual button**:

```typescript
// Add to test
const buildButton = page.locator('[data-testid="build-structure-btn"]');
const isVisible = await buildButton.isVisible();
console.log('Build button visible:', isVisible);

if (!isVisible) {
	// Try alternative selectors
	const alternatives = await page.locator('button').count();
	console.log('Total buttons on page:', alternatives);
}
```

---

## Files to Read/Modify

### Must Read (Critical Path)

1. `client/src/routes/(protected)/game/settlements/[id]/+page.svelte` - Settlement detail page
2. `client/tests/e2e/helpers/settlements.ts` - Test helper (line 186 fails)
3. `client/tests/e2e/resources.spec.ts` - The test file
4. `server/src/api/routes/settlements.ts` - Settlement creation API

### Should Read (Supporting)

5. `client/tests/e2e/helpers/navigation.ts` - Navigation helpers
6. `client/tests/e2e/helpers/game-state.ts` - Game loop helpers (line 211 fails)
7. `client/tests/e2e/helpers/disasters.ts` - Disaster helpers (line 62 fails)
8. `server/src/game/game-loop.ts` - Game loop implementation

### May Read (If Needed)

9. `server/src/events/handlers.ts` - Socket.IO event handlers
10. `server/src/api/routes/disasters.ts` - Disaster API (if exists)

---

## Expected Outcomes

### Success Criteria

- [ ] Starting resources test passes (water = 100, not 780)
- [ ] Build UI tests pass (can click structure types)
- [ ] Game loop test passes (resource-tick events received)
- [ ] Population test passes (population > 0)
- [ ] Disaster tests pass (API returns success)

### Completion Target

**Goal**: Get to 30/33 passing (90% pass rate)

**Realistic First Step**: Fix Pattern 2 (Build UI) - would fix 17 tests immediately

---

## Next Session Checklist

When continuing this work:

1. [ ] Read this artifact fully
2. [ ] Start client dev server (`npm run dev`)
3. [ ] Manually test UI flow:
   - [ ] Create settlement
   - [ ] Navigate to settlement detail
   - [ ] Click build button
   - [ ] Verify structure selection UI
4. [ ] Compare UI with test expectations
5. [ ] Fix selectors or UI to match
6. [ ] Run tests again: `npm run test:e2e -- resources.spec.ts`
7. [ ] Update this artifact with findings

---

## Context Files Referenced

- GDD Implementation Tracker mentions BLOCKER 1 complete (settlement starting resources fixed)
- Production system BLOCKER 2 complete (production calculation fixed)
- Tests running against local server at `http://localhost:5173`
- Test users elevated to ADMINISTRATOR via helper

---

## Debug Commands

```powershell
# Run single failing test with debug
cd c:\code\uncharted-lands\client
$env:DEBUG="pw:api"; npm run test:e2e -- resources.spec.ts --grep "should verify starting resources"

# Run with headed mode to see browser
npm run test:e2e -- resources.spec.ts --headed --grep "should detect resource production"

# Run with trace to see detailed timeline
npm run test:e2e -- resources.spec.ts --trace on --grep "should calculate correct production"

# Generate HTML report
npm run test:e2e -- resources.spec.ts
# Then open: http://localhost:9323
```

---

## Summary

**What We Know**:

- 3/33 tests passing (Socket.IO connection works)
- 30/33 tests failing in 3 distinct patterns
- Most failures are UI-related (can't find build modal/buttons)
- Some failures are game state-related (wrong starting resources, no population)
- Some failures are API-related (disaster endpoint fails)

**What We Need to Find Out**:

- Why settlement detail page isn't rendering build UI correctly
- Why starting resources are wrong (780 water vs 100)
- Why game loop isn't emitting resource-tick events
- Why population is 0 on new settlements
- Why disaster API returns error

**Next Steps**:

1. Manually inspect settlement detail page UI
2. Fix selectors or UI to match test expectations
3. Fix settlement creation to use correct starting resources
4. Fix game loop to emit events for test settlements
5. Fix disaster API endpoint or test permissions

**Estimated Time to Fix**: 2-4 hours (if no major blockers found)

---

**Created**: December 5, 2025  
**Last Updated**: December 5, 2025  
**Next Review**: When continuing this work
