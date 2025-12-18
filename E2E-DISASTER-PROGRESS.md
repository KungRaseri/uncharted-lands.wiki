# Disaster E2E Testing Progress

## ✅ Completed

### Server-Side Configuration
- **Added environment variable**: `E2E_DISASTER_WARNING_SECONDS`
  - File: `server/src/api/routes/admin.ts`
  - Default: 10 seconds (fast E2E testing)
  - Usage: `process.env.E2E_DISASTER_WARNING_SECONDS || 10`
  
### Test Helpers Updated
- **Shortened disaster durations** for fast testing (`client/tests/e2e/helpers/disasters.ts`):
  - EARTHQUAKE_MINOR: 300s → 30s
  - FLOOD_MODERATE: 600s → 60s  
  - DROUGHT_MAJOR: 1800s → 120s
  
- **Updated impact banner timeout**: 5000ms → 20000ms (20 seconds with buffer)

### Tests Passing
1. ✅ **Warning Banner Test** - Fully working with 10-second warning time
2. ❌ **Countdown Timer Test** - Failing due to UI display format issue (see below)

### Svelte 5 Fixes
- Fixed `$effect` bugs in `structures.svelte.ts` and `disaster.svelte.ts`
- Moved socket listener initialization to `initialize()` methods called after connection
- Added debouncing to disaster-imminent events (>2s threshold)

### Profile Creation Fix
- Created `profile.ts` helper with `ensureProfileExists()`
- Returns `{profile, settlementId}` - solves Socket.IO authentication requirement

## 🚧 Current Issue: Countdown Timer Display Format

### Problem
The countdown timer displays format is `timeUntilImpactFormatted` which shows `"Xh Ym"` (hours and minutes only, **no seconds**).

**Example**:
- 10 seconds → `"0h 0m"` → Parses to `0` seconds
- 70 seconds → `"0h 1m"` → Parses to `60` seconds  
- 130 seconds → `"0h 2m"` → Parses to `120` seconds

### Test Expectation vs Reality
With 10-second warning time:
- Test expects: `initialTime > 0`
- Actual result: `initialTime = 0` (because 10s displays as "0h 0m")

### Solutions

#### Option 1: Change UI Display Format (Recommended)
Update `disaster.svelte.ts` to show seconds when time < 60s:

```typescript
get timeUntilImpactFormatted() {
  if (!this.timeUntilImpact) return '';
  
  const totalSeconds = Math.floor(this.timeUntilImpact / 1000);
  
  // Show seconds if less than 1 minute
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  
  // Otherwise show hours/minutes
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
```

#### Option 2: Update Test Helper
Make `getWarningTimeRemaining()` return actual `timeUntilImpact` milliseconds instead of parsing formatted string:

```typescript
export async function getWarningTimeRemaining(page: Page): Promise<number> {
  const timeMs = await page.evaluate(() => {
    const win = globalThis as unknown as WindowWithSocket;
    return win.disasterStore.timeUntilImpact;
  });
  return Math.floor((timeMs || 0) / 1000); // Convert to seconds
}
```

#### Option 3: Increase Warning Time
Set `E2E_DISASTER_WARNING_SECONDS=65` to guarantee >1 minute display.  
**Downside**: Tests take longer (65+ seconds per test).

## 📋 Remaining Work

### Phase 1: Basic Disaster Lifecycle (10 tests total)
1. ✅ should show disaster warning banner when disaster triggered  
2. ❌ should show countdown timer that decreases (UI format issue)
3. ⏸️ should transition from warning to impact phase
4. ⏸️ should show damage feed during impact phase
5. ⏸️ should show structure health decreasing during impact
6. ⏸️ should show aftermath modal when impact ends
7. ⏸️ should show casualty count in aftermath report
8. ⏸️ should show structures damaged in aftermath report  
9. ⏸️ should decrease happiness after disaster
10. ⏸️ should allow closing aftermath modal and continue gameplay

### Next Steps
1. **Fix countdown display** using Option 1 or 2 above
2. **Run remaining 8 tests** to identify UI/component issues
3. **Fix missing data-testids** or element selectors
4. **Validate full disaster lifecycle** end-to-end

## 🔧 How to Run Tests

### Start Server with E2E Config
```powershell
cd server
$env:E2E_DISASTER_WARNING_SECONDS=10
npm run dev
```

### Run Disaster Tests
```powershell
cd client
npx playwright test disaster.spec.ts --workers=1 --timeout=60000
```

### Run Specific Test
```powershell
npx playwright test disaster.spec.ts --grep "warning banner" --workers=1
```

## 📊 Performance Impact

**Before**: 5-minute warning + 5-minute duration = 10+ minutes per test  
**After**: 10-second warning + 30-second duration = ~45 seconds per test

**Est. Full Suite Time**:
- 10 tests × 45 seconds = ~7.5 minutes (vs. 100+ minutes before)

## 🎯 Recommendation

**Implement Option 1** (update UI to show seconds when <60s):
- Improves UX for players seeing short warnings
- Makes E2E tests work with realistic fast timing
- No changes needed to test helpers
- Maintains accurate countdown display
