# Critical Bug Investigation Report

**Date**: December 16, 2025  
**Session**: Issue #1 Re-investigation  
**Status**: 🔴 CRITICAL - All 5 reported issues confirmed

---

## User-Reported Issues

1. ❌ **UI doesn't update when upgrading a structure**
2. ❌ **Unauthorized errors when building structures** 
3. ❌ **UI doesn't update when building extractors**
4. ❌ **Must manually refresh for buildings/extractors to appear**
5. ❌ **Resources STILL not updating client-side** (Issue #1 NOT resolved)

---

## Root Cause Analysis

### Issue #1: Missing Socket.IO Event Emission on Upgrade

**File**: `server/src/api/routes/structures.ts`  
**Lines**: 610-703 (POST /api/structures/:id/upgrade)

**Problem**: Upgrade endpoint does NOT emit Socket.IO event
- `/create` endpoint emits `structure:built` (line 441)
- `/upgrade` endpoint emits NOTHING ❌

**Impact**: 
- No client notification when structure upgrades
- Resources not deducted from UI
- Structure level not updated in UI

**Fix Required**: Add Socket.IO emission after upgrade transaction

---

### Issue #2: No Structures Store for Real-time Updates

**Missing File**: `client/src/lib/stores/game/structures.svelte.ts`

**Problem**: Structures are only loaded once on page load from server
- `client/src/routes/(protected)/game/settlements/[id]/+page.server.ts` loads structures
- No Socket.IO listener to add newly built structures to the client-side list
- Resources store listens for `structure:built` (deducts costs) ✅
- But no store to ADD the structure to the displayed list ❌

**Impact**:
- Buildings/extractors don't appear after construction
- Must manually refresh to see new structures
- Upgrades don't update displayed level

**Fix Required**: Create structures store with Socket.IO listeners

---

### Issue #3: Resource Store Listener May Not Be Working

**File**: `client/src/lib/stores/game/resources.svelte.ts`  
**Lines**: 242-285 (structure:built listener)

**Status**: Code looks correct, but needs browser debugging

**Possible Causes**:
1. Socket.IO connection not established in browser
2. Listener registered after events fire
3. Event payload mismatch
4. Svelte reactivity not triggering

**Debugging Needed**:
- Check browser DevTools for WebSocket connection
- Add console.log to verify listener registration
- Verify events are received
- Check Svelte reactivity triggers

---

### Issue #4: Authorization Error - Unknown Cause

**User Report**: "I get Unauthorized when I try to build a structure"

**Tests Pass**: All authorization tests in `structures.test.ts` pass ✅
- Line 255: Test non-owner returns 403
- All 17/17 tests passing with authentication

**Hypothesis**:
1. Session cookie not sent from browser
2. CORS blocking credentials
3. Socket.IO handshake failing
4. Different auth behavior in browser vs tests

**Debugging Needed**:
- Check browser Network tab for 401/403 responses
- Verify session cookie in request headers
- Check server logs for auth errors
- Compare browser request to test request

---

## Critical Gap: Testing Strategy

**Problem**: Integration tests provide FALSE CONFIDENCE

**What Tests Cover**:
- ✅ HTTP API endpoints work
- ✅ Authentication/authorization logic
- ✅ Database operations
- ✅ Resource validation

**What Tests DON'T Cover**:
- ❌ Socket.IO WebSocket connections
- ❌ Real-time event emission/reception
- ❌ Client-side store reactivity  
- ❌ Actual UI updates
- ❌ Browser authentication with real sessions

**Result**: 17/17 tests passing but ZERO features working in browser

---

## Required Fixes

### Fix #1: Add Socket.IO Event to Upgrade Endpoint (HIGH PRIORITY)

**File**: `server/src/api/routes/structures.ts`  
**Location**: After line 690 (after upgrade transaction)

```typescript
// Emit Socket.IO event for real-time updates
const worldId = settlementData?.tile?.region?.worldId;
if (worldId && req.app.get('io')) {
  const io = req.app.get('io');
  io.to(`world:${worldId}`).emit('structure:upgraded', {
    settlementId: settlementData.id,
    structureId: id,
    level: nextLevel,
    category: structureDef?.category,
    structureName: structureDef?.name,
    resourcesDeducted: {
      // Calculate upgrade cost
      wood: /* cost calculation */,
      stone: /* cost calculation */,
      ore: /* cost calculation */
    }
  });
}
```

### Fix #2: Create Structures Store (HIGH PRIORITY)

**New File**: `client/src/lib/stores/game/structures.svelte.ts`

**Requirements**:
1. Reactive Map/Set of structures per settlement
2. Socket.IO listeners:
   - `structure:built` - Add new structure to list
   - `structure:upgraded` - Update structure level
   - `structure:demolished` - Remove from list
3. Initialize from page data
4. Trigger UI reactivity on changes

### Fix #3: Add Upgrade Listener to Resources Store (HIGH PRIORITY)

**File**: `client/src/lib/stores/game/resources.svelte.ts`  
**Add After**: Line 290 (after structure:built listener)

```typescript
socket.on('structure:upgraded', (data) => {
  // Deduct upgrade costs from resources
  // Similar logic to structure:built listener
});
```

### Fix #4: Debug Authorization & Socket.IO Connection (CRITICAL)

**Steps**:
1. Start dev servers (already running)
2. Open browser DevTools
3. Check Network tab for:
   - WebSocket connection (should show 101 Switching Protocols)
   - Session cookie in request headers
   - 401/403 responses
4. Check Console for Socket.IO errors
5. Add debug logging to verify connection

---

## Immediate Action Plan

### Phase 1: Debug Authorization (30 minutes)
1. Open browser to game
2. DevTools Network tab
3. Attempt to build structure
4. Capture request/response
5. Identify why auth fails

### Phase 2: Verify Socket.IO Connection (15 minutes)
1. Check WebSocket connection established
2. Add debug logging to socket.ts
3. Verify handshake succeeds
4. Check for connection errors

### Phase 3: Add Missing Socket.IO Events (1 hour)
1. Add `structure:upgraded` emission to server
2. Add upgrade listener to resources store
3. Create structures store with all listeners
4. Test in browser

### Phase 4: Create E2E Tests (Future)
1. Use Playwright to test WebSocket functionality
2. Verify real-time updates in actual browser
3. Test authentication with real sessions
4. Prevent false confidence from API-only tests

---

## Lessons Learned

1. **Integration tests ≠ Feature tests**
   - HTTP API tests don't verify Socket.IO
   - Need E2E tests for real-time features

2. **Test what users experience**
   - Tests should use real browser
   - Tests should verify UI updates
   - Tests should test WebSocket connections

3. **Browser debugging is essential**
   - Tests passing doesn't mean features work
   - Must test in actual browser environment
   - DevTools reveals issues tests miss

---

**Next Step**: Start browser debugging session to investigate authorization error
