# E2E Test #5 Fix - Wait for Game Loop to Refresh Structures

**File**: `client/tests/e2e/resources.spec.ts`  
**Test**: "should increase capacity when building houses" (lines 367-410)  
**Issue**: Test waits for 2 population-state events but capacity still shows 10  
**Root Cause**: Game loop fetches structures at START of processing, before House is included

---

## Problem Analysis

From `server/src/game/game-loop.ts` line 544:

```typescript
// Fetch settlement structures
const structureData = await getSettlementStructures(settlementId);
```

**This happens ONCE per settlement** at the start of processing, then the structures array is reused for:
- Resource production calculation
- Population capacity calculation  
- All other calculations in that tick

**Timeline**:
1. **T=0s**: Game loop tick starts
2. **T=0.001s**: Structures fetched → Array does NOT include House (not built yet)
3. **T=1s**: Test builds House structure
4. **T=2s**: Population calculation runs → Uses OLD structures array → capacity = 10
5. **T=2.1s**: `population-state` emitted → capacity = 10 ❌
6. **T=10s**: NEXT game loop tick starts
7. **T=10.001s**: Structures fetched AGAIN → NOW includes House
8. **T=12s**: Population calculation → Uses NEW structures → capacity = 25 ✅
9. **T=12.1s**: `population-state` emitted → capacity = 25 ✅

**Current test waits for 2 events**, which might BOTH happen before the game loop re-fetches structures.

---

## Solution

**Wait for 3 population-state events** instead of 2 to guarantee the game loop has run a full cycle AFTER the House was built.

---

## Manual Fix Instructions

**File**: `client/tests/e2e/resources.spec.ts`

**Find this code** (lines 389-395):

```typescript
// Wait for structure:built Socket.IO event
await waitForSocketEvent(page, 'structure:built', 10000);

// Wait for TWO population-state events after building (to ensure structures are refreshed)
// First event: Might be from tick that started before structure was built
// Second event: Guaranteed to include new structure in capacity calculation
await waitForSocketEvent(page, 'population-state', 15000);
await waitForSocketEvent(page, 'population-state', 15000);

// Verify structure count increased
```

**Replace with**:

```typescript
// Wait for structure:built Socket.IO event
await waitForSocketEvent(page, 'structure:built', 10000);

// Wait for THREE population-state events after building
// Game loop fetches structures at START of each tick processing
// Event 1: May be from tick that STARTED before House was built
// Event 2: May STILL be using structures fetched before House existed  
// Event 3: GUARANTEED to have fetched structures AFTER House was created
await waitForSocketEvent(page, 'population-state', 15000);
await waitForSocketEvent(page, 'population-state', 15000);
await waitForSocketEvent(page, 'population-state', 15000);

// Verify structure count increased
```

---

## Key Changes

1. **Add ONE more `waitForSocketEvent` call** (total 3 instead of 2)
2. **Update comments** to explain why 3 events are needed
3. **No other changes** - rest of test remains the same

---

## Expected Result

After this fix, the test should:
- ✅ Wait long enough for game loop to re-fetch structures
- ✅ See capacity increase from 10 → 25 (10 base + 15 from House)
- ✅ Pass the `expect(newCapacity).toBeGreaterThan(initialCapacity)` assertion

---

## Alternative Solution (If 3 events still fails)

If waiting for 3 events doesn't work, we can add an explicit 11-second wait:

```typescript
// Wait for structure:built Socket.IO event
await waitForSocketEvent(page, 'structure:built', 10000);

// Wait for game loop to run a full population cycle (10 seconds + buffer)
await page.waitForTimeout(11000);

// Now read capacity (should include House modifier)
```

This guarantees the game loop has run at least once AFTER the House was built.
