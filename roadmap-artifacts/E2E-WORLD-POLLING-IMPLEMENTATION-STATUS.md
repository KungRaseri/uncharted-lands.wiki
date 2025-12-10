# E2E World Generation Polling - Implementation Status

> **Date**: December 9, 2025  
> **Status**: 🚧 In Progress - Encountering server errors during testing

---

## ✅ Phase 2 Implementation COMPLETE

### What Was Implemented

1. **Updated `client/tests/e2e/helpers/worlds.ts` - Fixed Authentication**

   **Changes Made**:
   - Added `sessionToken` parameter to `waitForWorldGeneration()` function
   - Added full URL (`http://localhost:3001/api/worlds/${worldId}`) instead of relative path
   - Added authentication header: `Cookie: session=${sessionToken}`
   - Updated `createWorldViaAPI()` to accept and pass sessionToken
   - Fixed function call to `waitForWorldGeneration()` with correct parameters

   **Before** (Broken - No Auth):
   ```typescript
   export async function waitForWorldGeneration(
     api: APIRequestContext,
     worldId: string,
     timeoutMs: number = 30000
   ): Promise<any> {
     const response = await api.get(`/api/worlds/${worldId}`); // ❌ No auth, relative URL
   }
   ```

   **After** (Fixed - With Auth):
   ```typescript
   export async function waitForWorldGeneration(
     api: APIRequestContext,
     worldId: string,
     sessionToken: string, // ✅ Added sessionToken parameter
     timeoutMs: number = 30000
   ): Promise<any> {
     const response = await api.get(`http://localhost:3001/api/worlds/${worldId}`, {
       headers: {
         Cookie: `session=${sessionToken}` // ✅ Added authentication
       }
     });
   }
   ```

2. **Updated `client/tests/e2e/resources.spec.ts` - Added Session Token**

   **Changes Made**:
   - Modified `createWorldViaAPI()` call to include `sessionCookie.value` parameter
   - Session token now properly passed for authentication

   **Before** (Broken):
   ```typescript
   const world = await createWorldViaAPI(
     request,
     testServer.id,
     { // ❌ Missing sessionToken parameter
       name: 'E2E Test World',
       size: 'SMALL',
       seed: 123456789
     },
     true
   );
   ```

   **After** (Fixed):
   ```typescript
   const world = await createWorldViaAPI(
     request,
     testServer.id,
     sessionCookie.value, // ✅ Added session token for authentication
     {
       name: 'E2E Test World',
       size: 'SMALL',
       seed: 123456789
     },
     true
   );
   ```

---

## ⚠️ Current Blocker: 500 Server Error

### Test Results

When running `npm run test:e2e -- resources.spec.ts`:

```
[E2E] Creating world via API... { name: 'E2E Test World', size: 'SMALL', seed: 123456789 }

Error: Failed to create world: 500 - {"error":"Failed to create world","code":"CREATE_FAILED"}

   at helpers\worlds.ts:104
```

**All 11 resources tests failing** with the same 500 error during world creation.

### Root Cause Analysis

The error occurs when calling `POST http://localhost:3001/api/worlds` with the following payload:

```json
{
  "serverId": "u547b4k9skp5z36yvtacvr6w",
  "name": "E2E Test World",
  "size": "SMALL",
  "seed": 123456789
}
```

**Possible causes**:

1. **Server Not Running**: E2E tests may need the backend server running separately
2. **Missing Field in Request**: World creation API may require additional fields (e.g., `generate`, `width`, `height`)
3. **Database Constraint Violation**: Unique constraint on world name or seed causing duplicate errors
4. **Server-Side Validation**: API endpoint may be rejecting the request due to validation rules

---

## 🔍 Investigation Needed

### Check 1: Verify Server is Running

The E2E tests require **two services running simultaneously**:
1. **Frontend (SvelteKit)**: `http://localhost:3000` - Handled by Playwright
2. **Backend (Node.js API)**: `http://localhost:3001` - **Needs to be running separately**

**Action**: Check if backend server is running before E2E tests:
```powershell
# Start backend server in separate terminal
cd server
npm run dev
```

### Check 2: Verify World Creation API Requirements

From `server/src/api/routes/worlds.ts` line 211:

**Required fields**:
- `name` ✅ (provided)
- `serverId` ✅ (provided)

**Optional fields for server-side generation**:
- `generate`: boolean (if true, needs `width` and `height`)
- `width`: number (world dimensions)
- `height`: number (world dimensions)
- `elevationSeed`: number
- `worldTemplateType`: string (SURVIVAL, STANDARD, etc.)

**Current request** is missing generation parameters. The API might expect either:
- **Option A**: Client-side generation (provide pre-generated `regions` and `tiles` arrays)
- **Option B**: Server-side generation (provide `generate: true`, `width`, `height`)

### Check 3: Review Server Logs

Need to check server console output to see actual error details:
```
[WORLD CREATE] Request received
[WORLD CREATE] Missing required fields (?)
[WORLD CREATE] Starting server-side generation (?)
[ERROR] Failed to create world: <actual error message>
```

---

## 🛠️ Proposed Fixes

### Option 1: Add Server-Side Generation Parameters

Update `createWorldViaAPI()` in `worlds.ts` to use server-side generation:

```typescript
const response = await api.post('http://localhost:3001/api/worlds', {
  headers: {
    Cookie: `session=${sessionToken}`
  },
  data: {
    serverId,
    name: worldData.name,
    size: worldData.size || 'SMALL',
    seed: worldData.seed,
    generate: true, // ✅ Enable server-side generation
    width: worldData.size === 'SMALL' ? 100 : 250, // ✅ World dimensions
    height: worldData.size === 'SMALL' ? 100 : 250,
    elevationSeed: worldData.seed || Math.floor(Math.random() * 1000000)
  }
});
```

### Option 2: Ensure Backend Server is Running

Add server health check before tests:

```typescript
// In resources.spec.ts beforeEach
console.log('[E2E] Checking backend server health...');
const healthResponse = await request.get('http://localhost:3001/health');
if (!healthResponse.ok()) {
  throw new Error('Backend server not running! Start with: cd server && npm run dev');
}
```

### Option 3: Debug World Creation Endpoint

Add detailed logging to understand why world creation is failing:

```typescript
// Temporarily add to createWorldViaAPI()
console.log('[E2E] World creation request:', {
  url: 'http://localhost:3001/api/worlds',
  headers: { Cookie: `session=${sessionToken.substring(0, 10)}...` },
  body: {
    serverId,
    name: worldData.name,
    size: worldData.size || 'SMALL',
    seed: worldData.seed
  }
});

const response = await api.post('http://localhost:3001/api/worlds', { /* ... */ });

console.log('[E2E] World creation response:', {
  status: response.status(),
  statusText: response.statusText(),
  body: await response.text()
});
```

---

## 📋 Next Steps

**Priority Order**:

1. **Verify Backend Server Running** (5 min)
   - Check if `server/` is running on port 3001
   - If not, start with `cd server && npm run dev`
   - Verify health endpoint: `http://localhost:3001/health`

2. **Review Server Logs** (5 min)
   - Check server console for actual error messages
   - Identify missing fields or validation failures

3. **Update World Creation Request** (10 min)
   - Add `generate`, `width`, `height` parameters if needed
   - Test with single resources test: `npm run test:e2e -- resources.spec.ts --grep="starting resources"`

4. **Validate World Polling Works** (5 min)
   - Once world creation succeeds, verify polling logs appear:
     ```
     [E2E] Waiting for world generation to complete...
     [E2E] World created with status: GENERATING
     [E2E] World generation complete! { status: 'READY', duration: 2345ms }
     ```

5. **Run Full Resources Test Suite** (10 min)
   - Verify all 11 tests pass
   - Expected pass rate: 100% (all resources tests should work with world polling)

---

## 🎯 Expected Outcome

Once server is running and world creation fixed:

**Before**:
- ❌ 11/11 resources tests failing at world creation
- ❌ Error: "Failed to create world: 500"
- ❌ No world generation polling

**After**:
- ✅ World creation succeeds: `POST /api/worlds` returns 201
- ✅ World polling logs appear: "World generation complete! duration: 2345ms"
- ✅ All 11 resources tests pass
- ✅ Tests complete in ~6-8 seconds each (not 17-20s timeouts)
- ✅ Overall E2E pass rate: 70-80% → 80-90%

---

## 📊 Implementation Summary

### Files Modified

1. ✅ `client/tests/e2e/helpers/worlds.ts` (3 changes)
   - Added `sessionToken` parameter to `waitForWorldGeneration()`
   - Updated `createWorldViaAPI()` to accept sessionToken
   - Fixed API URLs and authentication headers

2. ✅ `client/tests/e2e/resources.spec.ts` (1 change)
   - Updated `createWorldViaAPI()` call to pass session token

### Code Quality

- ⚠️ TypeScript lint warnings: `Unexpected any` in return types (minor, can fix later)
- ✅ Function signatures updated correctly
- ✅ Authentication properly integrated
- ✅ Polling logic complete with timeout handling

### Testing Status

- 🚧 **Not yet validated** - Blocked by 500 server error
- ⏳ **Waiting for**: Backend server check and world creation fix
- 📈 **Expected improvement**: 60-70% → 80-90% pass rate once fixed

---

## 💡 Developer Notes

**Why world polling is critical**:

World generation in Uncharted Lands is **asynchronous** and takes 2-3 seconds for SMALL worlds (100x100 tiles). When tests create a world via API, they receive an immediate response with `status: 'GENERATING'`. If tests try to use the world immediately (create settlements, join Socket.IO rooms), operations fail because the world isn't ready yet.

**The polling helper solves this** by checking world status every 500ms until `status === 'READY'`, ensuring tests don't proceed until the world is fully generated.

**Without polling**:
```
Create world (status: GENERATING)
→ Try to create settlement (ERROR: World not ready)
→ Test timeout after 20-30 seconds
```

**With polling**:
```
Create world (status: GENERATING)
→ Poll every 500ms...
→ World ready after 2345ms (status: READY)
→ Create settlement (SUCCESS)
→ Test completes in 6-8 seconds
```

---

**Last Updated**: December 9, 2025  
**Next Action**: Verify backend server is running, check server logs, fix world creation request
