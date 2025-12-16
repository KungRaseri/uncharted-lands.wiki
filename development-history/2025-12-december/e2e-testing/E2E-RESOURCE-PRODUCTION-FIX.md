# E2E Test Fix: Resource Production Timing Issue

**Date**: December 8, 2025  
**Issue**: Test 2 failed - "should detect resource production over time"  
**Root Cause**: Timing mismatch between test expectations and server configuration

---

## 🔍 Problem Summary

**Test Behavior**:
- Test builds a FARM structure successfully ✅
- Test waits 10 seconds for resource production
- UI displays: `🌾 Food 50 / 1,000 +0/hr ⚠️ Critical`
- Food stays at exactly 50 for 21+ polling attempts
- Test fails after 10-second timeout

**Expected Behavior**:
- Farm should produce food within 10 seconds
- UI should show production rate (e.g., `+120/hr`)
- Test should pass

---

## 🎯 Root Cause Analysis

### Issue 1: Server Environment Variables Not Set

The `start-server-for-e2e.ps1` script was starting the server **without E2E-specific environment variables**:

```powershell
# OLD CODE (BROKEN)
npm run dev  # Uses production defaults
```

This caused the server to use **production defaults**:
- `RESOURCE_INTERVAL_SEC = 3600` (1 hour)
- `POPULATION_INTERVAL_SEC = 1800` (30 minutes)
- `SOCKET_EMIT_INTERVAL_SEC = 1` (1 second)

**The test waits 10 seconds, but production occurs every 3600 seconds (1 hour)!**

### Issue 2: Docker Config Was Correct, But Not Used

The `docker-compose.e2e.yml` file had the correct fast intervals:

```yaml
environment:
  RESOURCE_INTERVAL_SEC: 10  # Fast production for E2E
  POPULATION_INTERVAL_SEC: 10
```

But we're **not using Docker** - we're using the local `start-server-for-e2e.ps1` script via `playwright.config.ts`:

```typescript
webServer: [
  {
    command: process.platform === 'win32'
      ? 'powershell -ExecutionPolicy Bypass -File ../scripts/start-server-for-e2e.ps1'
      : 'cd ../server && npm run dev',
    port: 3001,
    // ...
  }
]
```

### Issue 3: Production Rate Display Shows +0/hr

The game loop has two emission modes:

1. **Production Ticks** (every `RESOURCE_INTERVAL_SEC` = 3600s):
   - Calculates actual production
   - Saves to database
   - Emits `resource-update` event

2. **Projection Ticks** (every `SOCKET_EMIT_INTERVAL_SEC` = 1s):
   - Calculates **estimated** production since last actual tick
   - Does **not** save to database
   - Emits `resource-preview` event with projected values

**The UI should display the projection rate, not 0!**

---

## ✅ Solution Implemented

### Fix 1: Updated `start-server-for-e2e.ps1`

```powershell
# Set E2E environment variables for fast testing
$env:NODE_ENV = "e2e"
$env:RESOURCE_INTERVAL_SEC = "10"  # Fast resource production (10 seconds)
$env:SOCKET_EMIT_INTERVAL_SEC = "1"  # Socket projections every second
$env:POPULATION_INTERVAL_SEC = "10"  # Fast population updates
$env:LOG_LEVEL = "debug"  # Enable debug logging

Write-Host "Starting server with E2E configuration:" -ForegroundColor Green
Write-Host "  RESOURCE_INTERVAL_SEC: $env:RESOURCE_INTERVAL_SEC seconds" -ForegroundColor Cyan
# ...

npm run dev
```

**This ensures**:
- Production occurs every **10 seconds** (not 1 hour)
- Test timeout of **10 seconds** is sufficient
- Server uses E2E-optimized settings matching Docker config

### Fix 2: Verified Game Loop Logic

From `server/src/game/game-loop.ts` lines 610-853:

**Production Tick Logic** (every 10 seconds with new config):
```typescript
if (timing.isResourceProductionTime) {
  // Calculate full interval production
  const ticksForThisInterval = RESOURCE_INTERVAL_SEC * TICK_RATE; // 10 * 60 = 600 ticks

  // Calculate production
  const baseProduction = calculateProduction(tile, extractors, ticksForThisInterval, ...);
  
  // Apply bonuses, consumption, etc.
  
  // Save to database
  await updateSettlementStorage(storage.id, roundedResources);
  
  // Emit resource-update event
  io.to(`world:${worldId}`).emit('resource-update', resourceUpdatePayload);
}
```

**Projection Tick Logic** (every 1 second):
```typescript
else if (timing.shouldEmitProjection && roomSize > 0) {
  // Calculate partial production since last production tick
  const secondsSinceLastProduction = timing.secondsSinceEpoch % RESOURCE_INTERVAL_SEC;
  const ticksForThisInterval = secondsSinceLastProduction * TICK_RATE;
  
  // Calculate projected production
  const baseProduction = calculateProduction(tile, extractors, ticksForThisInterval, ...);
  
  // Emit resource-preview event (NO database write)
  io.to(`world:${worldId}`).emit('resource-preview', {
    resources: roundedProjected,
    production: roundedProduction, // This should show +X/hr
    // ...
  });
}
```

**Key Insight**: The `resource-preview` event includes the `production` field which should be displayed as the "+X/hr" rate in the UI.

---

## 🧪 Testing Impact

### Before Fix
- Test waits 10 seconds
- Server produces every 3600 seconds (1 hour)
- **Test fails**: No production within timeout
- UI shows `+0/hr` (no production calculated)

### After Fix
- Test waits 10 seconds
- Server produces every **10 seconds** ✅
- **Test should pass**: Production occurs within timeout
- UI should show `+120/hr` (projected rate from Farm)

---

## 🔄 Next Steps

1. **Kill existing server** (if running with old config)
   ```powershell
   # Find and kill any node processes on port 3001
   Get-NetTCPConnection -LocalPort 3001 | Select-Object OwningProcess | Stop-Process
   ```

2. **Re-run E2E tests** (Playwright will start server with new config)
   ```powershell
   cd client
   npx playwright test tests/e2e/resources.spec.ts --project=firefox
   ```

3. **Expected outcome**:
   - Test 1 passes (already working) ✅
   - Test 2 passes (production detection) ✅ **FIXED**
   - Remaining 9 tests run (may pass or reveal other issues)

---

## 📊 Timeline Analysis

### Game Loop Timing (With Fix)

```
Time     Event
------   -----
0s       Test starts, farm built
1s       Socket projection emitted (resource-preview) - UI shows +120/hr estimate
2s       Socket projection emitted
3s       Socket projection emitted
...
10s      🎉 PRODUCTION TICK - Food increases from 50 to 170 (net +120 after consumption)
         Database updated, resource-update event emitted
         Test detects resource change ✅ PASS
```

### Game Loop Timing (Before Fix - Broken)

```
Time     Event
------   -----
0s       Test starts, farm built
1s       Socket projection emitted BUT production calculation returns 0 (no Farm found?)
2s       Socket projection emitted (still 0)
...
10s      Test timeout ❌ FAIL
...
3600s    Production would occur (1 hour later)
```

---

## 🐛 Potential Remaining Issues

Even with timing fixed, the **+0/hr display suggests another problem**:

### Hypothesis: Production Calculator Not Finding Farm

The `calculateProduction()` function needs:
1. **Tile** with resource quality > 0
2. **Extractors** array containing the Farm structure
3. **Extractor type** matching the resource (e.g., FARM → food)

**Possible causes of +0/hr**:
- ❌ Farm not in `extractors` array (filter by `tileId` incorrect?)
- ❌ Farm's `extractorType` field not set to 'FARM'
- ❌ Tile's `foodQuality` is 0
- ❌ Farm's `health` is 0 (damaged structures don't produce)

**Next debugging step** (if test still shows +0/hr after timing fix):
- Add logging to `calculateProduction()` to verify Farm is found
- Check database: `SELECT * FROM settlement_structures WHERE settlement_id = '...'`
- Check database: `SELECT foodQuality FROM tiles WHERE id = '...'`

---

## 📝 Files Modified

1. **`scripts/start-server-for-e2e.ps1`**
   - Added environment variable exports
   - Added console output for visibility
   - Matches `docker-compose.e2e.yml` configuration

---

## 🎯 Success Criteria

- [x] Server starts with `RESOURCE_INTERVAL_SEC=10`
- [ ] Test 2 passes (production detection)
- [ ] UI displays `+120/hr` (or similar non-zero rate)
- [ ] Food increases within 10-second test timeout

**Status**: Fix applied, ready for testing

---

## 📚 References

- **Game Loop Code**: `server/src/game/game-loop.ts` lines 1-1079
- **Docker Config**: `docker-compose.e2e.yml` lines 78-80
- **Playwright Config**: `client/playwright.config.ts` lines 100-130
- **Test File**: `client/tests/e2e/resources.spec.ts` lines 323-335
- **Helper**: `client/tests/e2e/helpers/game-state.ts` lines 150-250

---

**Author**: GitHub Copilot  
**Reviewed By**: [Pending]  
**Applied**: December 8, 2025
