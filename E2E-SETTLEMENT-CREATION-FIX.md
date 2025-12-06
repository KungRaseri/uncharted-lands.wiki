# E2E Settlement Creation Fix

> **Issue**: E2E tests fail with NO_SUITABLE_TILES error during settlement creation  
> **Root Cause**: E2E test creates "legacy mode" world with no tiles  
> **Discovery Date**: December 4, 2025  
> **Status**: 🔥 **CRITICAL FIX REQUIRED**

---

## Problem Summary

**What's Failing**:
- 5 out of 9 E2E tests in `resources.spec.ts` failing
- All failures at settlement creation step
- Error: `404 NO_SUITABLE_TILES`

**Why It Fails**:
```typescript
// E2E test INCORRECTLY creates world like this:
const createResponse = await request.post(`${apiUrl}/worlds`, {
  data: {
    name: 'E2E Test World',
    size: 'SMALL',        // ❌ API doesn't recognize 'size'
    seed: 'test-seed-123' // ❌ API uses 'elevationSeed' not 'seed'
  }
});
// This creates a "legacy mode" world with NO tiles!
```

**What the API Actually Expects** (for server-side generation with tiles):
```typescript
{
  name: string,         // ✅ World name
  serverId: string,     // ✅ REQUIRED
  generate: true,       // ✅ REQUIRED to trigger tile generation
  width: number,        // ✅ REQUIRED (e.g., 100 for SMALL)
  height: number,       // ✅ REQUIRED (e.g., 100 for SMALL)
  elevationSeed?: number // ⚠️ Optional (defaults to Date.now())
}
```

---

## Evidence

### 1. World Creation API (server/src/api/routes/worlds.ts)

**Line 267**: Server-side generation mode check
```typescript
// Server-side generation mode (FULL world with tiles and plots)
if (generate && width && height) {
  // Creates world with status 'generating'
  // Calls createWorld() function
  // Generates regions, tiles, biomes
  // Updates status to 'ready'
  return res.status(201).json(createdWorld);
}
```

**Line 389**: Legacy mode fallback (NO tile generation)
```typescript
// Legacy mode: Manual world creation (regions only, no tiles/plots)
const [newWorld] = await db.insert(worlds).values({
  id: createId(),
  name,
  serverId,
  elevationSettings: elevationSettings || {},
  // ... NO tile generation!
});
```

### 2. Integration Test Factory Pattern (WORKING)

**File**: `server/tests/helpers/integration-test-factory.ts`

**Line 182**: How integration tests create worlds
```typescript
// Integration tests MANUALLY create world + region + tiles + biome
const [world] = await db.insert(worlds).values({
  id: worldId,
  name: options.worldName || `Test World - ${worldId}`,
  serverId,
  status: 'READY',
  // ... manually created, not generated
});

// Then SEPARATELY create region
const [region] = await db.insert(regions).values({ worldId, ... });

// Then SEPARATELY create tile
const [tile] = await db.insert(tiles).values({ regionId, biomeId, ... });
```

**Why it works**: Integration tests don't rely on world generation API. They manually seed all required database records.

### 3. Settlement Creation Requirement

**File**: `server/src/api/routes/settlements.ts` lines 230-280

```typescript
// Settlement creation queries for unclaimed tiles
const suitableTiles = await db.query.tiles.findMany({
  where: and(
    inArray(tiles.regionId, regionIds), // From world's regions
    isNull(tiles.settlementId)          // Not already claimed
  ),
  limit: 1000
});

// Filters tiles by elevation, precipitation, temperature
let viableTiles = suitableTiles.filter(
  (tile) => tile.elevation > 0 && tile.elevation < 80 &&
            tile.precipitation >= 20 && tile.temperature > -20
);

// Returns 404 if no tiles found
if (viableTiles.length === 0) {
  return res.status(404).json({
    error: 'No viable tiles for settlement found',
    code: 'NO_SUITABLE_TILES'
  });
}
```

**Settlement creation REQUIRES tiles to exist** in the world's regions!

---

## Solution Options

### Option A: Fix E2E World Creation (Use Server-Side Generation) ✅ **RECOMMENDED**

**Pros**:
- Tests real world generation flow
- More realistic E2E test
- Tests actual production behavior
- One-time setup per test suite

**Cons**:
- Slower test execution (world generation takes ~2-5 seconds for 100x100)
- Need to wait for generation to complete

**Implementation**:
```typescript
// In resources.spec.ts beforeEach:

// Get or create test server first
const serversResponse = await request.get(`${apiUrl}/servers`, {
  headers: { Cookie: `session=${sessionCookie.value}` }
});
const servers = await serversResponse.json();
let testServer = servers.find(s => s.name === 'E2E Test Server');

if (!testServer) {
  const createServerResponse = await request.post(`${apiUrl}/servers`, {
    headers: { Cookie: `session=${sessionCookie.value}` },
    data: {
      name: 'E2E Test Server',
      hostname: 'localhost',
      port: 3001
    }
  });
  testServer = await createServerResponse.json();
}

// Create world with server-side generation
const createWorldResponse = await request.post(`${apiUrl}/worlds`, {
  headers: { Cookie: `session=${sessionCookie.value}` },
  data: {
    name: 'E2E Test World',
    serverId: testServer.id,    // ✅ REQUIRED
    generate: true,              // ✅ REQUIRED for tile generation
    width: 100,                  // ✅ SMALL world = 100x100
    height: 100,                 // ✅ SMALL world = 100x100
    elevationSeed: 123456789,   // ⚠️ Consistent seed for reproducibility
    worldTemplateType: 'STANDARD' // ⚠️ Optional, defaults to STANDARD
  }
});

const world = await createWorldResponse.json();

// World generation is SYNCHRONOUS - status should be 'ready'
if (world.status !== 'ready') {
  throw new Error(`World generation failed, status: ${world.status}`);
}

// Now settlement creation will work because tiles exist!
```

**Test Execution Time Impact**:
- World generation: ~2-5 seconds (100x100 = 10,000 tiles)
- Only done ONCE per test suite (cached in `beforeEach` if world exists)
- Total test suite time: +2-5 seconds initial, then fast

---

### Option B: Use Integration Test Factory Pattern ⚠️ **NOT RECOMMENDED FOR E2E**

**Pros**:
- Faster test execution (no world generation)
- Follows proven pattern from integration tests

**Cons**:
- Not true E2E test (bypasses world generation API)
- Requires importing server-side test helpers into client tests
- More complex setup (create world, region, biome, tiles manually)
- Doesn't test real production flow

**Why Not Recommended**: E2E tests should test the actual user/API flow, not bypass it with direct database manipulation.

---

### Option C: Use Pre-Seeded Test World 🟡 **ALTERNATIVE**

**Pros**:
- Fastest test execution (no generation per test)
- One-time setup (seed test database once)

**Cons**:
- Requires test database seeding script
- Need to prevent test cleanup from deleting shared world
- More complex test isolation

**Implementation**:
```typescript
// In test setup (once):
// 1. Create persistent test world with tiles
// 2. Mark as 'test-fixture' to prevent deletion
// 3. All E2E tests use this world

// In beforeEach:
const worldResponse = await request.get(`${apiUrl}/worlds?name=E2E Fixture World`);
const world = await worldResponse.json();

// In afterEach:
// DON'T delete world, only delete settlements
```

**When to Use**: If E2E test suite becomes too slow (>60 seconds total).

---

## Recommended Fix: Option A

**Step 1**: Update `resources.spec.ts` world creation

**File**: `client/tests/e2e/resources.spec.ts`  
**Lines to Replace**: 84-122 (current world creation logic)

```typescript
// OLD CODE (BROKEN):
const createResponse = await request.post(`${apiUrl}/worlds`, {
  headers: { Cookie: `session=${sessionCookie.value}` },
  data: {
    name: 'E2E Test World',
    size: 'SMALL',        // ❌ Doesn't work
    seed: 'test-seed-123' // ❌ Wrong parameter name
  }
});

// NEW CODE (WORKING):
// 4a. Get or create test server
const serversResponse = await request.get(`${apiUrl}/servers`, {
  headers: { Cookie: `session=${sessionCookie.value}` }
});

if (!serversResponse.ok()) {
  throw new Error(`Failed to get servers: ${serversResponse.status()}`);
}

const servers = await serversResponse.json();
let testServer = servers.find(s => s.name === 'E2E Test Server');

if (!testServer) {
  const createServerResponse = await request.post(`${apiUrl}/servers`, {
    headers: { Cookie: `session=${sessionCookie.value}` },
    data: {
      name: 'E2E Test Server',
      hostname: 'localhost',
      port: 3001,
      status: 'ONLINE'
    }
  });

  if (!createServerResponse.ok()) {
    throw new Error(
      `Failed to create server: ${createServerResponse.status()} ${await createServerResponse.text()}`
    );
  }

  testServer = await createServerResponse.json();
}

// 4b. Get or create test world (with server-side generation)
const worldsResponse = await request.get(`${apiUrl}/worlds`, {
  headers: { Cookie: `session=${sessionCookie.value}` }
});

if (!worldsResponse.ok()) {
  throw new Error(`Failed to get worlds: ${worldsResponse.status()}`);
}

const worlds = await worldsResponse.json();
let world = worlds.find(w => w.name === 'E2E Test World');

if (!world) {
  console.log('[E2E] Creating test world with server-side generation...');
  const createWorldResponse = await request.post(`${apiUrl}/worlds`, {
    headers: { Cookie: `session=${sessionCookie.value}` },
    data: {
      name: 'E2E Test World',
      serverId: testServer.id,       // ✅ REQUIRED
      generate: true,                 // ✅ REQUIRED for tile generation
      width: 100,                     // ✅ SMALL world = 100x100
      height: 100,                    // ✅ SMALL world = 100x100
      elevationSeed: 123456789,      // Consistent seed for reproducibility
      worldTemplateType: 'STANDARD'  // Optional
    }
  });

  if (!createWorldResponse.ok()) {
    throw new Error(
      `Failed to create world: ${createWorldResponse.status()} ${await createWorldResponse.text()}`
    );
  }

  world = await createWorldResponse.json();
  
  // Verify world is ready
  if (world.status !== 'ready') {
    throw new Error(`World generation failed, status: ${world.status}`);
  }
  
  console.log(`[E2E] Test world created with ${world.regionCount || 'unknown'} regions and ${world.tileCount || 'unknown'} tiles`);
}

testWorldId = world.id;
```

**Step 2**: Update `afterEach` cleanup to handle server

```typescript
// In afterEach, add server cleanup:
// Delete test server (will cascade delete worlds/settlements)
if (testServer?.id) {
  await request.delete(`${apiUrl}/servers/${testServer.id}`, {
    headers: { Cookie: `session=${sessionCookie.value}` }
  });
}
```

**OR** keep server/world persistent across tests for speed:

```typescript
// In afterEach, only delete settlements (keep world):
if (testSettlementId) {
  await request.delete(`${apiUrl}/settlements/${testSettlementId}`, {
    headers: { Cookie: `session=${sessionCookie.value}` }
  });
}
// DON'T delete world - reuse in next test
```

---

## Validation

### Before Fix
```bash
# Run E2E tests - expect 5 failures
npm run test:e2e -- resources.spec.ts --workers=1

# Expected output:
# ❌ 5 tests failed with NO_SUITABLE_TILES error
# ✅ 4 tests passed (don't require settlement)
```

### After Fix
```bash
# Run E2E tests - expect all passing
npm run test:e2e -- resources.spec.ts --workers=1

# Expected output:
# ✅ 9/9 tests passed
# [E2E] Creating test world with server-side generation...
# [E2E] Test world created with 1 regions and 10000 tiles
```

### Debug Logging

Add this to verify tile creation:
```typescript
// After world creation:
const tilesResponse = await request.get(`${apiUrl}/worlds/${world.id}/tiles`, {
  headers: { Cookie: `session=${sessionCookie.value}` }
});
const tiles = await tilesResponse.json();
console.log(`[E2E DEBUG] World has ${tiles.length} tiles`);
console.log(`[E2E DEBUG] Sample tiles:`, tiles.slice(0, 3));
```

---

## Implementation Checklist

- [ ] Update `resources.spec.ts` world creation (use server-side generation)
- [ ] Add server creation/retrieval logic
- [ ] Add world status validation (`status === 'ready'`)
- [ ] Update `afterEach` cleanup (decide: delete world or keep)
- [ ] Run E2E tests and verify all 9 pass
- [ ] Check test execution time (should be <10 seconds total)
- [ ] Remove debug logging after verification
- [ ] Update other E2E test files if they have same pattern
- [ ] Document world creation pattern in E2E testing guide

---

## Related Files

**To Update**:
- `client/tests/e2e/resources.spec.ts` (lines 84-122 + afterEach)

**Reference**:
- `server/src/api/routes/worlds.ts` (world creation API)
- `server/src/api/routes/settlements.ts` (settlement creation + tile query)
- `server/tests/helpers/integration-test-factory.ts` (integration test pattern)

**Documentation**:
- `client/docs/Testing-Guide.md` (add E2E world creation best practices)
- `client/docs/game-design/GDD-Implementation-Tracker.md` (update after fix)

---

## Timeline

**Estimated Time**: 30-60 minutes
1. Update world creation logic (20 min)
2. Add server creation logic (10 min)
3. Update cleanup logic (5 min)
4. Test and validate (15 min)
5. Document changes (10 min)

**Priority**: 🔥 **CRITICAL** - Blocks all E2E testing

**Owner**: [Developer Name]

**Status**: 📋 Ready to Implement

---

**Document Created**: December 4, 2025  
**Last Updated**: December 4, 2025  
**Version**: 1.0.0
