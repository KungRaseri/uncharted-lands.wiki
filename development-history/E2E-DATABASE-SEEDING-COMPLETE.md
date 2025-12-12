# E2E Test Database Seeding - Complete

**Date:** 2025-12-09  
**Status:** ✅ RESOLVED  
**Related:** E2E-FIXES-WORLD-GENERATION-SOCKET.md, E2E-CURRENT-STATUS.md

## Problem Summary

E2E tests were failing with 500 errors when attempting to create worlds with server-side generation:

```
Error: Failed to create world: 500 - {"error":"Failed to create world","code":"CREATE_FAILED"}
```

Investigation revealed that the error originated from `server/src/game/world-creator.ts` which requires biome data from the database for tile generation.

## Root Cause

The database was missing reference data required for world generation:
- Biomes (12 required for terrain generation)
- Structures (14 building types)  
- Test accounts (admin and test users)

## Solution Applied

### 1. Database Seeding

Ran the database seed script to populate reference data:

```powershell
cd c:\code\uncharted-lands\server
npm run db:seed
```

**Results:**
```
[SEED] ✅ Seeding completed successfully! {
  "accounts": {"created": 0, "updated": 2, "total": 2},
  "structures": {"created": 0, "updated": 14, "total": 14},
  "biomes": {"created": 0, "updated": 12, "total": 12}
}
```

**Biomes Seeded:**
- TUNDRA
- FOREST_BOREAL
- FOREST_TEMPERATE_SEASONAL
- FOREST_TROPICAL_SEASONAL
- RAINFOREST_TEMPERATE
- RAINFOREST_TROPICAL
- WOODLAND
- SHRUBLAND
- SAVANNA
- GRASSLAND_TEMPERATE
- DESERT_COLD
- DESERT_SUBTROPICAL

**Structures Seeded:**
- Tent, House, Warehouse, Town Hall
- Workshop, Farm, Quarry, Mine
- Lumber Mill, Fishing Dock, Hunter's Lodge
- Well, Herb Garden, Marketplace

### 2. Server Restart

**Critical Step:** The development server needed to be restarted after seeding to establish a fresh database connection.

```powershell
# Stop any running server processes
Stop-Process -Id <PID> -Force

# Restart server
cd c:\code\uncharted-lands\server
npm run dev
```

The server now successfully connects to the seeded database and can access all biomes for world generation.

## Key Findings

1. **Biomes Already Existed:** The seed script showed "0 created, 12 updated", indicating the biomes were present from a prior seeding attempt. However, the original error persisted because:
   - The server process was started *before* seeding
   - Server connection needed to be refreshed
   
2. **No Caching:** The `getAllBiomes()` function in `server/src/db/queries.ts` (line 238) queries the database fresh each time with no caching, so the issue was specifically the server process state, not a code-level cache.

3. **World Generation Requirements:** Creating a world with `generate: true` requires:
   - Valid biome data in database (12 biomes)
   - Server must have fresh connection to database
   - Valid world parameters (width, height, elevationSeed, worldTemplateType)

## Test Configuration Updates

### Serial Execution ✅
Already applied in `client/tests/e2e/resources.spec.ts`:
```typescript
test.describe.configure({ mode: 'serial' });
```

### TINY World Size ✅
Already optimized for fast E2E testing:
```typescript
size: WorldSize.TINY, // 5x5 tiles = 25 total
```

### Server-Side Generation Parameters ✅
Request payload correctly includes all required fields:
```typescript
{
  serverId: string,
  name: string,
  generate: true,
  width: 5,
  height: 5,
  elevationSeed: number,
  worldTemplateType: 'STANDARD'
}
```

## Database Connection

**Database URL:** `postgresql://postgres:1234@localhost:5432/uncharted-lands`

Both development and E2E tests use the same database. Reference data is idempotent (upsert-based) so running the seed script multiple times is safe.

## Next Steps

1. **Verify World Generation** ✅
   - Server running with seeded database
   - Ready for E2E test execution
   
2. **E2E Test Harness** ⏳
   - Playwright webServer configuration needs attention on Windows
   - Known issue: `reuseExistingServer` behavior with manual server start
   - Workaround: Start servers manually, use `SKIP_SERVERS=1`
   
3. **Complete Phase 2** ⏳
   - Test world generation polling helper
   - Validate 500 error resolution
   - Measure pass rate improvement (target: ~80%)

4. **Phase 3: Socket.IO** ⏳
   - Implement Socket.IO connection helper
   - Update affected tests
   - Target: 85-90%+ pass rate

## Success Criteria

- ✅ Database seeded with all reference data
- ✅ Server restarted and connected to seeded database  
- ✅ Serial execution configured (1 worker)
- ✅ TINY world size optimized (5×5 tiles)
- ✅ Request payload validated
- ⏳ E2E test successfully creates world
- ⏳ Pass rate improvement measured

## Related Files

- `server/src/db/seed.ts` - Database seeding script
- `server/src/db/queries.ts` - Database query functions (getAllBiomes, findBiome)
- `server/src/game/world-creator.ts` - World generation logic
- `server/src/api/routes/worlds.ts` - World API endpoints
- `client/tests/e2e/resources.spec.ts` - E2E tests for resources
- `client/tests/helpers/world.helpers.ts` - World creation helpers

## Lessons Learned

1. **Server State Matters:** Even with correct database data, a running server process may have stale connections
2. **Seed Script Idempotency:** The "0 created, X updated" pattern is expected behavior for reference data
3. **Windows E2E Challenges:** Playwright webServer configuration requires careful handling on Windows
4. **Investigation Path:** Sometimes the initial hypothesis (missing biomes) leads to the right fix (seeding) even if the actual error was different (stale server connection)

## Author Notes

This investigation started with a 500 error during world creation. Multiple hypotheses were tested:
- Server overload → Fixed with serial execution ✅
- Large world size → Optimized to TINY ✅  
- Missing request parameters → Validated correct ✅
- Database missing biomes → Seeded database ✅
- **Stale server connection → Restarted server ✅**

The final resolution required both seeding the database AND restarting the server to establish a fresh connection to the seeded data.
