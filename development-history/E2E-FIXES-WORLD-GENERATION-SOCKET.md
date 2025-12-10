# E2E Test Fixes: World Generation Polling & Socket.IO Connection

> **Created**: December 9, 2025  
> **Updated**: December 9, 2025  
> **Status**: 🚧 In Progress  
> **Issues**: E2E tests not polling for async world generation, Socket.IO connection timing

---

## Summary

E2E tests were treating world generation as **synchronous** when it's **intentionally asynchronous**. The production client correctly polls the `status` field from `'GENERATING'` → `'READY'`, but E2E tests were missing this polling logic.

**What's Now Working**:

- ✅ Docker networking between containers
- ✅ User registration via POST /api/auth/register
- ✅ User elevation to ADMINISTRATOR role
- ✅ Test server creation
- ✅ Test world creation (API call succeeds)

**What Needs Fixing**:

- ❌ E2E tests don't poll for world generation completion
- ❌ Tests try to create settlements before tiles exist
- ❌ Socket.IO connection timing (needs explicit wait)

**Solution**:

1. Create `waitForWorldGeneration` helper that polls `/api/worlds/:id` until `status === 'READY'`
2. Create `waitForSocketConnection` helper that ensures Socket.IO is connected before joining rooms
3. Update E2E tests to use these helpers (matches production client behavior)

---

## Issues Identified

### Issue 1: E2E Tests Not Polling for World Generation Completion

**Problem**: E2E tests expect world generation to be synchronous, but it's **intentionally asynchronous**. The API returns immediately with `status: 'GENERATING'`, and the client should poll until `status: 'READY'`.

**Location**: `client/tests/e2e/helpers/worlds.ts` (missing helper)

**Current Behavior**:
```typescript
// E2E test creates world and immediately tries to use it
const world = await createWorldViaAPI(api, serverId, { name: 'Test World' });
// ❌ world.status = 'GENERATING' but test doesn't wait
```

**Expected Behavior** (matches production client pattern):
```typescript
// Create world (returns immediately with GENERATING status)
const world = await createWorldViaAPI(api, serverId, { name: 'Test World' });

// ✅ Poll until generation completes
await waitForWorldGeneration(api, world.id, 30000); // 30 second timeout

// Now world.status = 'READY' and regions/tiles exist
```

**Impact**: E2E tests try to create settlements before world generation finishes, causing "no tiles available" errors.

---

### Issue 2: Socket.IO Connection Timing

**Problem**: Socket.IO connection isn't established before tests try to join world rooms.

**Location**: `client/tests/e2e/resources.spec.ts` (lines 220-227)

**Current Flow**:
```typescript
await page.goto(`/game/settlements/${testSettlementId}`);
await page.waitForLoadState('networkidle');

// ❌ Socket might not be connected yet
await joinWorldRoom(page, testWorldId, account.id);
```

**Root Cause**: The `networkidle` event fires when HTTP requests finish, but Socket.IO connects asynchronously and may not be ready.

**Impact**: `joinWorldRoom` fails with "Socket not connected" error.

---

## Fixes

### Fix 1: Add World Generation Polling Helper

**File**: `client/tests/e2e/helpers/worlds.ts` (new file)

**Create New Helper**:

```typescript
/**
 * World Helper Utilities for E2E Tests
 * Provides functions for creating worlds and waiting for generation
 */

import type { APIRequestContext } from '@playwright/test';

/**
 * Wait for world generation to complete
 * Polls the world status until it changes from 'GENERATING' to 'READY'
 * 
 * @param api - Playwright APIRequestContext
 * @param worldId - World ID to poll
 * @param timeoutMs - How long to wait (default 30 seconds)
 * @returns World object when ready
 */
export async function waitForWorldGeneration(
  api: APIRequestContext,
  worldId: string,
  timeoutMs: number = 30000
): Promise<any> {
  console.log('[E2E] Waiting for world generation to complete...', { worldId });
  
  const startTime = Date.now();
  const pollInterval = 500; // Check every 500ms
  
  while (Date.now() - startTime < timeoutMs) {
    // Fetch current world status
    const response = await api.get(`/api/worlds/${worldId}`);
    
    if (!response.ok()) {
      throw new Error(`Failed to fetch world status: ${response.status()}`);
    }
    
    const world = await response.json();
    
    // Check if generation is complete
    if (world.status === 'READY') {
      console.log('[E2E] World generation complete!', {
        worldId,
        status: world.status,
        duration: Date.now() - startTime
      });
      return world;
    }
    
    // Check for failure
    if (world.status === 'FAILED') {
      throw new Error(`World generation failed: ${world.id}`);
    }
    
    // Still generating, wait and try again
    await new Promise(resolve => setTimeout(resolve, pollInterval));
  }
  
  // Timeout
  throw new Error(`World generation timed out after ${timeoutMs}ms`);
}

/**
 * Create world via API and wait for generation to complete
 * 
 * @param api - Playwright APIRequestContext
 * @param serverId - Server ID
 * @param worldData - World configuration
 * @param waitForGeneration - Whether to wait for generation (default true)
 * @returns World object
 */
export async function createWorldViaAPI(
  api: APIRequestContext,
  serverId: string,
  worldData: {
    name: string;
    size?: 'SMALL' | 'MEDIUM' | 'LARGE' | 'MASSIVE';
    seed?: number;
  },
  waitForGeneration: boolean = true
): Promise<any> {
  console.log('[E2E] Creating world via API...', worldData);
  
  // Create world (returns immediately with GENERATING status)
  const response = await api.post('/api/worlds', {
    data: {
      serverId,
      name: worldData.name,
      size: worldData.size || 'SMALL',
      seed: worldData.seed
    }
  });
  
  if (!response.ok()) {
    throw new Error(`Failed to create world: ${response.status()}`);
  }
  
  const world = await response.json();
  console.log('[E2E] World created with status:', world.status);
  
  // If requested, wait for generation to complete
  if (waitForGeneration) {
    return await waitForWorldGeneration(api, world.id);
  }
  
  return world;
}
```

**Why This Works**:

- Matches the production client pattern (poll status field)
- Respects the async world generation architecture
- Configurable timeout for different test scenarios
- Logs progress for debugging

---

### Fix 2: Wait for Socket.IO Connection in E2E Tests

**File**: `client/tests/e2e/helpers/game-state.ts`

**Add New Helper** (at top of file, after imports):

```typescript
/**
 * Wait for Socket.IO to connect
 * @param page - Playwright page object
 * @param timeoutMs - How long to wait (default 10 seconds)
 * @returns true if connected
 */
export async function waitForSocketConnection(
	page: Page,
	timeoutMs: number = 10000
): Promise<boolean> {
	console.log('[E2E] Waiting for Socket.IO connection...');

	const result = await page.evaluate(
		({ timeout }) => {
			return new Promise((resolve) => {
				const startTime = Date.now();

				const checkConnection = () => {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					const w = globalThis as any;
					const socket = w.socket || w.__socket || w.io?.sockets?.[0];

					if (!socket) {
						if (Date.now() - startTime > timeout) {
							console.error('[E2E] Timeout: Socket.IO not found on window');
							resolve({ success: false, error: 'Socket.IO not found on window' });
							return;
						}
						// Keep checking
						setTimeout(checkConnection, 100);
						return;
					}

					if (socket.connected) {
						console.log('[E2E] Socket.IO connected!', { socketId: socket.id });
						resolve({ success: true, socketId: socket.id });
						return;
					}

					// Socket exists but not connected yet
					if (Date.now() - startTime > timeout) {
						console.error('[E2E] Timeout: Socket found but not connected');
						resolve({
							success: false,
							error: 'Socket found but not connected',
							socketId: socket.id
						});
						return;
					}

					// Keep checking
					setTimeout(checkConnection, 100);
				};

				checkConnection();
			});
		},
		{ timeout: timeoutMs }
	);

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const typedResult = result as any;

	if (!typedResult.success) {
		console.error('[E2E] Socket connection failed:', typedResult.error);
		return false;
	}

	console.log('[E2E] Socket.IO connection verified:', typedResult.socketId);
	return true;
}
```

**Update `joinWorldRoom`** (around line 17):

```typescript
// BEFORE (Current - No connection check)
export async function joinWorldRoom(page: Page, worldId: string, playerId: string): Promise<void> {
	console.log('[E2E] joinWorldRoom called with:', { worldId, playerId });

	const result = await page.evaluate(
		({ worldId, playerId }) => {
			// ... existing code
```

```typescript
// AFTER (Fixed - Check connection first)
export async function joinWorldRoom(page: Page, worldId: string, playerId: string): Promise<void> {
	console.log('[E2E] joinWorldRoom called with:', { worldId, playerId });

	// ✅ Wait for Socket.IO to be connected before attempting to join
	const isConnected = await waitForSocketConnection(page, 10000);
	if (!isConnected) {
		throw new Error('Socket.IO not connected - cannot join world room');
	}

	const result = await page.evaluate(
		({ worldId, playerId }) => {
			// ... existing code
```

**Export the New Helper**:

Make sure to export `waitForSocketConnection` at the bottom of the file where other exports are.

---

**File**: `client/tests/e2e/resources.spec.ts`

**Update Test Setup** (around line 180-200):

```typescript
// BEFORE (Current - Doesn't wait for generation)
// Create test world
const worldResponse = await request.post('/api/worlds', {
  data: {
    serverId: testServer.id,
    name: 'E2E Test World',
    size: 'SMALL'
  }
});
testWorld = await worldResponse.json();
// ❌ Immediately tries to use world (might still be generating)
```

```typescript
// AFTER (Fixed - Polls for completion)
import { createWorldViaAPI, waitForWorldGeneration } from './helpers/worlds';

// Create test world and wait for generation
testWorld = await createWorldViaAPI(request, testServer.id, {
  name: 'E2E Test World',
  size: 'SMALL'
});
// ✅ Now testWorld.status === 'READY' and tiles exist

console.log('[E2E] Test world ready:', {
  id: testWorld.id,
  status: testWorld.status
});
```

**Import the New Helper**:

```typescript
import { createWorldViaAPI, waitForWorldGeneration } from './helpers/worlds';
```

---

## Testing the Fixes

### Step 1: Create World Helpers File

```powershell
# Create new helper file
New-Item -Path "client/tests/e2e/helpers/worlds.ts" -ItemType File -Force
```

Copy the `waitForWorldGeneration` and `createWorldViaAPI` functions from Fix 1 above.

### Step 2: Update Resources Test

```powershell
# Edit: client/tests/e2e/resources.spec.ts
# Replace world creation with createWorldViaAPI helper
```

### Step 3: Run E2E Tests

```powershell
cd client
npm run test:e2e
```

**Expected Output** (Fixed):

```
[E2E] Creating world via API... { name: 'E2E Test World', size: 'SMALL' }
[E2E] World created with status: GENERATING
[E2E] Waiting for world generation to complete... { worldId: 'abc123' }
[E2E] World generation complete! { worldId: 'abc123', status: 'READY', duration: 2347 }
[E2E] Test world ready: { id: 'abc123', status: 'READY' }
```

---

## Testing the Fixes

### Step 1: Apply Fixes

```powershell
# Apply world API fix
# Edit: server/src/api/routes/worlds.ts (line ~365)

# Apply Socket helpers fix
# Edit: client/tests/e2e/helpers/game-state.ts (add waitForSocketConnection)

# Update resources.spec.ts
# Edit: client/tests/e2e/resources.spec.ts (line ~220)
```

### Step 2: Restart Server

```powershell
cd server
npm run dev
```

### Step 3: Run E2E Tests

```powershell
cd client
npm run test:e2e
```

**Expected Output** (Fixed):
```
[E2E] Creating test world with server-side generation...
[E2E] Test world created with 4 regions and 400 tiles  # ✅ Now shows actual counts
[E2E] Waiting for Socket.IO connection...
[E2E] Socket.IO connected! { socketId: 'abc123' }
[E2E] joinWorldRoom called with: { worldId: '...', playerId: '...' }
[E2E] Received world-joined event: { worldId: '...', playerId: '...' }
```

---

## Verification Checklist

After applying fixes:

- [ ] World helper file created (`client/tests/e2e/helpers/worlds.ts`)
- [ ] `waitForWorldGeneration` polls every 500ms until status = 'READY'
- [ ] `createWorldViaAPI` waits for generation by default
- [ ] E2E tests log "World generation complete!" with actual status
- [ ] No "Socket not connected" errors in E2E output
- [ ] `waitForSocketConnection` helper logs "Socket.IO connected!"
- [ ] `joinWorldRoom` succeeds and logs "Received world-joined event"
- [ ] Resource production tests pass (Socket.IO events received)
- [ ] No arbitrary `waitForTimeout` calls needed for world generation

---

## Root Cause Analysis

### Why Tests Failed with "Unknown Regions/Tiles"

The E2E tests were treating world creation as **synchronous**, but the architecture is **intentionally async**:

1. **POST /api/worlds** → Returns immediately with `{ id, status: 'GENERATING' }`
2. **Background job** → Generates regions/tiles (takes 2-5 seconds for SMALL)
3. **Status update** → Changes to `status: 'READY'` when complete

**Production client** handles this correctly by polling the status field.

**E2E tests** were missing this polling logic, causing them to:

- Try to create settlements before tiles existed
- Log "unknown regions/tiles" because generation wasn't finished yet
- Fail with "no tiles available" errors

**Fix**: Add `waitForWorldGeneration` helper that polls `/api/worlds/:id` until `status === 'READY'`, matching production behavior.

### Why Socket Connection Failed

The E2E test environment doesn't have the same lifecycle as the browser UI. Specifically:

1. **Browser**: SvelteKit loads `+layout.svelte` → Socket connects → User navigates
2. **E2E**: Playwright navigates → `networkidle` fires → Socket might not be ready yet

**Fix**: Add explicit `waitForSocketConnection` helper that polls until socket is connected, with timeout.

---

## Implementation Order

1. ✅ **Fix 1 first** (World API response) - 5 minutes, server restart required
2. ✅ **Fix 2 second** (Socket helpers) - 10 minutes, no server restart
3. ✅ **Test** - Run E2E suite to verify

---

## Next Steps After Fixes

Once these fixes are applied and verified:

1. **Update Test Assertions**: Change E2E tests to expect specific region/tile counts
2. **Remove Workarounds**: Clean up arbitrary `waitForTimeout` calls
3. **Document Pattern**: Add this Socket connection pattern to E2E test documentation
4. **Expand Tests**: Add more game state E2E tests (disasters, structures, etc.)

---

**Status**: Ready to implement  
**Estimated Time**: 20-30 minutes total  
**Blocks**: Artifact 2, 3, 4 (all game E2E tests)
