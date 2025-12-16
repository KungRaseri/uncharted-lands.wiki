# Fix E2E Test #5 - Wait for Population State Event

## Problem
Test #5 "should increase capacity when building houses" fails because:
- Population capacity is calculated **dynamically** in the game loop (every 30 minutes)
- The test waits for `structure:built` event but capacity won't update until the game loop runs
- Game loop calls `calculatePopulationCapacity(structures)` and emits `population-state` with updated capacity
- Current test checks capacity immediately after structure creation, before game loop processes it

## Root Cause (Code Flow)
1. Player builds House structure → POST /api/structures/create
2. Server creates structure successfully (201 response)
3. Server emits `structure:built` Socket.IO event ✅
4. **Game loop runs every 30 minutes** (POPULATION_INTERVAL_SEC = 1800)
5. Game loop calls `calculatePopulationState(...)` → `calculatePopulationCapacity(structures)`
6. Capacity calculated: 100 (initial) + 15 (House modifier) = 115
7. Game loop emits `population-state` with updated capacity
8. **Test needs to wait for step 7**

## Solution
Wait for `population-state` Socket.IO event instead of just waiting 500ms after `structure:built`.

## File to Edit
`client/tests/e2e/resources.spec.ts` (lines 387-397)

## Change Required

**OLD CODE** (lines 387-397):
```typescript
		// Wait for structure:built Socket.IO event to ensure modifiers are recalculated
		await waitForSocketEvent(page, 'structure:built', 10000);

		// Give UI a moment to update after event
		await page.waitForTimeout(500);

		// ⚠️ WORKAROUND (Root Cause #8): Server creates "Tent" instead of "House"
		// Verify structure count increased instead of checking structure name
		const newStructureCount = await page.locator('[data-testid="structure"]').count();
		expect(newStructureCount).toBe(initialStructureCount + 1);

		const newCapacity = await getPopulationCapacity(page);
```

**NEW CODE**:
```typescript
		// Wait for structure:built Socket.IO event to ensure modifiers are recalculated
		await waitForSocketEvent(page, 'structure:built', 10000);

		// ⚠️ ROOT CAUSE: Population capacity is calculated dynamically in the game loop.
		// The game loop runs every 30 minutes and emits 'population-state' with
		// updated capacity. We must wait for this event after building structures.
		// Game loop calls calculatePopulationCapacity(structures) which sums
		// population_capacity modifiers from all structures (House adds 15).
		await waitForSocketEvent(page, 'population-state', 35000);

		// Verify structure count increased
		const newStructureCount = await page.locator('[data-testid="structure"]').count();
		expect(newStructureCount).toBe(initialStructureCount + 1);

		const newCapacity = await getPopulationCapacity(page);
```

## Manual Edit Instructions
1. Open `client/tests/e2e/resources.spec.ts`
2. Find lines 387-397 (inside the "should increase capacity when building houses" test)
3. Replace the 3 lines after `waitForSocketEvent(page, 'structure:built', 10000);`:
   - DELETE: `await page.waitForTimeout(500);`
   - DELETE: `// ⚠️ WORKAROUND (Root Cause #8): Server creates "Tent" instead of "House"`
   - DELETE: (blank line)
   - ADD: `// ⚠️ ROOT CAUSE: Population capacity is calculated dynamically in the game loop.`
   - ADD: `// The game loop runs every 30 minutes and emits 'population-state' with`
   - ADD: `// updated capacity. We must wait for this event after building structures.`
   - ADD: `// Game loop calls calculatePopulationCapacity(structures) which sums`
   - ADD: `// population_capacity modifiers from all structures (House adds 15).`
   - ADD: `await waitForSocketEvent(page, 'population-state', 35000);`
   - ADD: (blank line)
4. Remove "instead of checking structure name" from the next comment
5. Save the file

## Expected Test Result After Fix
- Test should wait up to 35 seconds for `population-state` event
- Game loop will emit event within 30 seconds (POPULATION_INTERVAL_SEC)
- Capacity will update from 100 → 115
- Test assertion `expect(newCapacity).toBeGreaterThan(initialCapacity)` will PASS ✅

## Alternative Fix (If This Doesn't Work)
If waiting for the event doesn't work because the game loop is too slow in test environment, we could:
1. Add environment variable `POPULATION_INTERVAL_SEC=10` for E2E tests (faster game loop)
2. Or modify POST /structures/create to emit `population-state` immediately after structure creation
3. Or add a test-only endpoint to trigger population recalculation

## Files Referenced
- `client/tests/e2e/resources.spec.ts` (line 387) - Test file
- `server/src/game/game-loop.ts` (line 78, 1025) - Game loop configuration and population-state emission
- `server/src/game/population-calculator.ts` (line 476, 485) - Population capacity calculation
- `client/tests/e2e/helpers/game-state.ts` (line 35) - waitForSocketEvent helper
