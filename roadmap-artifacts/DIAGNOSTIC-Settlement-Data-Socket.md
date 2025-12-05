# Diagnostic Report: Settlement Data Loading & Socket.IO Connection

> **Date**: December 5, 2025  
> **Issue**: E2E tests showing 0 values for resources/population, Socket.IO not working  
> **Priority**: 🔥 CRITICAL BLOCKER

---

## Problem Summary

1. **Settlement Data Not Loading**: Components show 0 values despite backend API working
2. **Socket.IO Not Connected**: Real-time game loop updates not reaching frontend
3. **Store Initialization**: Stores not being populated with initial server data

---

## Root Cause Analysis

### Issue #1: Socket.IO Never Connects Automatically ❌

**Location**: `client/src/lib/components/game/SocketStatus.svelte`

**Problem**:
```svelte
<!-- Socket only connects when user manually clicks "Connect" button -->
<button onclick={() => socketStore.connect(undefined, sessionToken || undefined)}>
  Connect
</button>
```

**Why This Breaks E2E Tests**:
- Tests navigate to settlement page
- Socket never auto-connects
- No `resource-tick` events received
- Stores remain empty (Map with 0 entries)
- Components show fallback mock data (all zeros)

**Fix Required**: Auto-connect on mount in game layout

---

### Issue #2: Resources Store Never Gets Initial Data ❌

**Location**: `client/src/lib/stores/game/resources.svelte.ts`

**Problem**:
```typescript
// Store listens for Socket.IO events but NEVER fetches initial data from REST API
socket.on('resources-data', (data: ResourcesState) => {
  // This event is NEVER emitted by backend on initial load
  state.resources.set(data.settlementId, data);
});
```

**Backend Reality** (`server/src/game/game-loop.ts`):
```typescript
// Backend only emits 'resource-update' for CHANGES, not initial state
io.to(`world:${settlement.worldId}`).emit('resource-update', {
  settlementId: settlement.id,
  type: resourceType,
  current: newAmount,
});
```

**Why This Breaks**:
1. Page loads settlement data via `+page.server.ts` (REST API) ✅
2. Settlement data has `storage` with resources ✅
3. But data is passed to `<SettlementDashboard>` component
4. Component calls `resourcesStore.getResources(settlementId)` 
5. Store returns `undefined` (Map is empty, never initialized)
6. Component falls back to `mockResources` (all zeros)

**Fix Required**: Initialize store from page data OR fetch initial state

---

### Issue #3: Store Initialization Pattern Missing ❌

**Current Flow**:
```
1. +page.server.ts fetches settlement (has storage.food: 50) ✅
2. Data passed to +page.svelte ✅
3. +page.svelte passes to <SettlementDashboard> ✅
4. Dashboard passes settlementId to panels ✅
5. ResourcePanel calls resourcesStore.getResources(settlementId) ❌
6. Store returns undefined (never saw this settlement) ❌
7. Component uses mockResources (zeros) ❌
```

**Expected Flow**:
```
1. +page.server.ts fetches settlement ✅
2. +page.svelte initializes stores with server data ✅
3. Socket.IO connects and keeps data in sync ✅
4. Components read from stores (real data) ✅
```

---

## Solution Design

### Fix #1: Auto-Connect Socket.IO on Game Layout Mount

**File**: `client/src/routes/(protected)/game/+layout.svelte`

**Add**:
```svelte
<script lang="ts">
  import { socketStore } from '$lib/stores/game/socket';
  import { onMount } from 'svelte';
  
  let { data, children } = $props();
  
  onMount(() => {
    // Auto-connect Socket.IO when entering game section
    if (data.sessionToken) {
      console.log('[GAME LAYOUT] Auto-connecting Socket.IO...');
      socketStore.connect(undefined, data.sessionToken);
    }
    
    return () => {
      // Cleanup on unmount
      socketStore.disconnect();
    };
  });
</script>
```

---

### Fix #2: Initialize Stores from Server Data

**Option A**: Add initialization helper to settlement page

**File**: `client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

**Add**:
```svelte
<script lang="ts">
  import { resourcesStore } from '$lib/stores/game/resources.svelte';
  import { populationStore } from '$lib/stores/game/population.svelte';
  import { onMount } from 'svelte';
  
  let { data } = $props();
  
  onMount(() => {
    if (data.settlement && data.settlement.storage) {
      // Initialize resources store from server data
      resourcesStore.initializeFromServerData(data.settlement.id, {
        food: { 
          current: data.settlement.storage.food, 
          capacity: data.settlement.storage.capacity || 1000,
          productionRate: 0, // Will be updated by Socket.IO
          consumptionRate: 0 
        },
        water: { 
          current: data.settlement.storage.water, 
          capacity: data.settlement.storage.capacity || 1000,
          productionRate: 0,
          consumptionRate: 0 
        },
        // ... etc
      });
    }
  });
</script>
```

**Option B**: Add initialization method to stores

**File**: `client/src/lib/stores/game/resources.svelte.ts`

**Add**:
```typescript
export const resourcesStore = {
  // ... existing methods
  
  /**
   * Initialize store from server-side loaded data
   * Call this in +page.svelte onMount with data from +page.server.ts
   */
  initializeFromServerData(settlementId: string, serverData: {
    storage: { food: number; water: number; wood: number; stone: number; ore: number };
    capacity?: number;
  }) {
    const capacity = serverData.capacity || 1000;
    
    state.resources.set(settlementId, {
      settlementId,
      food: { current: serverData.storage.food, capacity, productionRate: 0, consumptionRate: 0 },
      water: { current: serverData.storage.water, capacity, productionRate: 0, consumptionRate: 0 },
      wood: { current: serverData.storage.wood, capacity, productionRate: 0, consumptionRate: 0 },
      stone: { current: serverData.storage.stone, capacity, productionRate: 0, consumptionRate: 0 },
      ore: { current: serverData.storage.ore, capacity, productionRate: 0, consumptionRate: 0 },
      lastUpdate: Date.now()
    });
    
    // Trigger reactivity
    state.resources = new Map(state.resources);
  }
};
```

---

### Fix #3: Backend - Emit Initial Game State on Socket Join

**File**: `server/src/events/handlers.ts`

**Add to `join-world` event**:
```typescript
socket.on('join-world', async ({ worldId, playerId }) => {
  // ... existing join logic
  
  // Emit initial game state for all player settlements in this world
  const settlements = await getPlayerSettlements(playerId, worldId);
  
  for (const settlement of settlements) {
    // Emit initial resources
    socket.emit('resources-data', {
      settlementId: settlement.id,
      food: { current: settlement.storage.food, capacity: 1000, ... },
      water: { current: settlement.storage.water, capacity: 1000, ... },
      // ... etc
    });
    
    // Emit initial population
    socket.emit('population-data', {
      settlementId: settlement.id,
      current: settlement.population?.currentPopulation || 0,
      capacity: 100, // Calculate from houses
      happiness: settlement.population?.happiness || 50,
      // ... etc
    });
  }
});
```

---

## Implementation Order

### Phase 1: Quick Wins (30 minutes)

1. ✅ **Auto-connect Socket.IO** (5 min)
   - Edit `game/+layout.svelte`
   - Add `onMount` with `socketStore.connect`

2. ✅ **Add store initialization method** (10 min)
   - Edit `resources.svelte.ts`
   - Add `initializeFromServerData` method

3. ✅ **Initialize from page data** (10 min)
   - Edit `settlements/[id]/+page.svelte`
   - Call initialization in `onMount`

4. ✅ **Test in browser** (5 min)
   - Navigate to settlement page
   - Check browser console for Socket.IO connection
   - Verify resources show real values (not zeros)

### Phase 2: Backend Enhancement (30 minutes)

5. ⏳ **Emit initial state on join** (20 min)
   - Edit `server/src/events/handlers.ts`
   - Add initial state emission to `join-world`

6. ⏳ **Test E2E** (10 min)
   - Run `npm run test:e2e -- resources.spec.ts`
   - Verify test passes

---

## Expected Outcomes

After fixes:

✅ Socket.IO connects automatically on game page load  
✅ Resources show real values from database (not zeros)  
✅ Real-time updates work (`resource-tick` events)  
✅ E2E tests can verify game state  
✅ Population shows real values  
✅ All stores initialized with server data

---

## Testing Checklist

- [ ] Manual: Navigate to settlement page, resources show real values
- [ ] Manual: Socket.IO shows "Connected" (not "Connect" button)
- [ ] Manual: Resources update in real-time (watch tick)
- [ ] E2E: `resources.spec.ts` passes
- [ ] E2E: Can trigger disasters (if API exists)
- [ ] E2E: Can build structures
- [ ] E2E: Population data loads correctly

---

## Next Steps After Fixes

Once settlement data loads correctly:

1. **Add Disaster Trigger API** (`POST /api/disasters/trigger`)
2. **Complete remaining E2E test helpers** (settlements.ts, disasters.ts)
3. **Write disaster E2E tests** (Artifact 2)
4. **Add remaining Socket.IO event listeners** (casualties, structure-damaged)

---

**Status**: ⏳ Ready to implement  
**Estimated Time**: 1 hour total  
**Blockers**: None
