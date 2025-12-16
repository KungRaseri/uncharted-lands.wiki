# Population System Audit - December 15, 2025

## 🔴 CRITICAL ISSUES FOUND

### Issue #1: EVENT SCHEMA MISMATCH ❌

**Frontend expects:**
```typescript
'population-state', (data: {
  settlementId: string;
  current: number;              // ← EXPECTS "current"
  capacity: number;
  happiness: number;
  happinessDescription: string;
  growthRate: number;
  status: 'Growing' | 'Stable' | 'Declining';
  timestamp: number;
})
```

**Backend sends (from handlers.ts):**
```typescript
socket.emit('population-state', {
  settlementId: data.settlementId,
  currentPopulation: popData.currentPopulation,  // ← SENDS "currentPopulation"
  capacity: popState.capacity,
  happiness: popState.happiness,
  growthRate: popState.growthRate,
  immigrationChance: popState.immigrationChance,
  emigrationChance: popState.emigrationChance,
  timestamp: Date.now(),
});
```

**Backend sends (from game-loop.ts):**
```typescript
io.to(`world:${worldId}`).emit('population-state', {
  settlementId,
  current: finalPopulation,              // ✅ CORRECT
  capacity: popState.capacity,           // ✅ CORRECT
  happiness: summary.happiness,          // ✅ CORRECT
  happinessDescription: summary.happinessDescription,  // ✅ CORRECT
  growthRate: popState.growthRate,       // ✅ CORRECT
  status: summary.status,                // ✅ CORRECT
  timestamp: Date.now(),
});
```

**RESULT:** Two different event schemas! handlers.ts is WRONG.

---

### Issue #2: MISSING FIELDS ❌

**handlers.ts emits:**
- ❌ Missing `happinessDescription`
- ❌ Missing `status`
- ❌ Uses wrong field name `currentPopulation` instead of `current`
- ❌ Sends unnecessary `immigrationChance` and `emigrationChance`

**game-loop.ts emits:**
- ✅ All fields correct
- ✅ Uses proper field name `current`
- ✅ Includes `happinessDescription` and `status`

---

### Issue #3: DUPLICATE EVENT LISTENERS ⚠️

Frontend listens to:
1. ✅ `population-state` - Primary state updates
2. ✅ `population-growth` - Growth events (natural increase/decrease)
3. ✅ `settler-arrived` - Immigration events
4. ✅ `population-warning` - Low happiness, emigration, etc.

Backend emits:
1. ✅ `population-state` - From game-loop.ts (every 10 sec) + handlers.ts (after build)
2. ✅ `population-growth` - From game-loop.ts (when population changes)
3. ✅ `settler-arrived` - From game-loop.ts (immigration events)
4. ✅ `population-warning` - From game-loop.ts (emigration, low happiness)

**Analysis:** Event types are correct, but handlers.ts sends WRONG SCHEMA.

---

### Issue #4: UNNECESSARY SETTLER EVENTS? 🤔

**Question:** Do we need separate `settler-arrived` events?

**Current behavior:**
- `population-state` - Contains current population count
- `settler-arrived` - Notifies "+3 settlers arrived!"
- `population-warning` - Notifies "2 settlers left"

**User's concern:** "Not sure if this is necessary"

**Recommendation:** Keep them! They provide:
1. **User feedback** - Players see WHY population changed
2. **Event history** - Track immigration/emigration over time
3. **Engagement** - Fun notifications ("🎉 5 new settlers arrived!")

Without these, players only see numbers change with no explanation.

---

## ✅ WHAT'S WORKING

### Game Loop Population Processing
- ✅ Runs every 10 seconds (POPULATION_INTERVAL_SEC=10)
- ✅ Calculates growth based on happiness
- ✅ Handles immigration when happiness > 75
- ✅ Handles emigration when happiness < 35
- ✅ Emits correct `population-state` event schema
- ✅ Updates database when population changes

### Population Calculator
- ✅ `calculatePopulationState()` - Returns correct state
- ✅ `getPopulationSummary()` - Generates `happinessDescription` and `status`
- ✅ Happiness calculation uses GDD-specified weights
- ✅ Capacity calculation from structure modifiers

### Frontend Store
- ✅ Listens to all correct events
- ✅ Stores state in reactive Map
- ✅ Provides `initializeFromServerData()` for SSR
- ✅ Auto-initializes listeners on socket connect

---

## 🔧 FIXES REQUIRED

### Fix #1: Correct handlers.ts Event Schema

**File:** `server/src/events/handlers.ts`  
**Lines:** 586-611  

**Current (WRONG):**
```typescript
socket.emit('population-state', {
  settlementId: data.settlementId,
  currentPopulation: popData.currentPopulation,  // ❌ WRONG FIELD NAME
  capacity: popState.capacity,
  happiness: popState.happiness,
  growthRate: popState.growthRate,
  immigrationChance: popState.immigrationChance,  // ❌ UNNECESSARY
  emigrationChance: popState.emigrationChance,    // ❌ UNNECESSARY
  timestamp: Date.now(),
});
```

**Should be:**
```typescript
const summary = getPopulationSummary(popState);

socket.emit('population-state', {
  settlementId: data.settlementId,
  current: popData.currentPopulation,           // ✅ CORRECT FIELD NAME
  capacity: popState.capacity,
  happiness: summary.happiness,                 // ✅ FROM SUMMARY
  happinessDescription: summary.happinessDescription,  // ✅ ADDED
  growthRate: popState.growthRate,
  status: summary.status,                       // ✅ ADDED
  timestamp: Date.now(),
});
```

**Apply same fix to `socket.to()` broadcast at line 599.**

---

### Fix #2: Import getPopulationSummary

**File:** `server/src/events/handlers.ts`  
**Line:** Add to imports

```typescript
import {
  calculatePopulationState,
  getPopulationSummary,  // ✅ ADD THIS
} from '../game/population-calculator.js';
```

---

## 📊 EVENT FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│ POPULATION EVENT FLOW                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 1. GAME LOOP (Every 10 seconds)                            │
│    ├─ Calculate population state                           │
│    ├─ Check for immigration (happiness > 75)               │
│    │  └─ Emit: settler-arrived                             │
│    ├─ Check for emigration (happiness < 35)                │
│    │  └─ Emit: population-warning (emigration)             │
│    ├─ Update database if changed                           │
│    │  └─ Emit: population-growth                           │
│    └─ ALWAYS emit: population-state ← MAIN STATE UPDATE    │
│                                                             │
│ 2. STRUCTURE BUILD (Immediate)                             │
│    ├─ Build structure                                      │
│    ├─ Aggregate settlement modifiers                       │
│    ├─ Calculate NEW population state                       │
│    └─ Emit: population-state ← IMMEDIATE CAPACITY UPDATE   │
│                                                             │
│ 3. FRONTEND LISTENERS                                      │
│    ├─ population-state → Update settlements Map            │
│    ├─ population-growth → Add event to history             │
│    ├─ settler-arrived → Add event to history               │
│    └─ population-warning → Add event to history            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 TEST EXPECTATIONS vs REALITY

### Test #5: "should increase capacity when building houses"

**What test expects:**
1. ✅ Wait for initial `population-state` (verify starting capacity 12)
2. ✅ Build house structure
3. ✅ Wait for `structure:built` event
4. ✅ Wait for ONE `population-state` event after building
5. ❌ **FAILS:** Capacity shows 12 instead of 17

**Why it fails:**
- handlers.ts emits `population-state` with WRONG SCHEMA
- Frontend listener receives `currentPopulation` (undefined) instead of `current`
- Frontend doesn't update `state.settlements` because data is malformed
- UI shows old capacity (12) instead of new capacity (17)

**After fix:**
1. ✅ handlers.ts emits correct schema with `current`, `happinessDescription`, `status`
2. ✅ Frontend listener receives correct data
3. ✅ `state.settlements.set()` updates with new capacity (17)
4. ✅ UI reactivity triggers and shows capacity 17
5. ✅ Test passes

---

## 🔍 VERIFICATION CHECKLIST

After applying fixes:

- [ ] handlers.ts uses `current` not `currentPopulation`
- [ ] handlers.ts includes `happinessDescription` and `status`
- [ ] handlers.ts imports `getPopulationSummary`
- [ ] Run E2E test #5 - should pass
- [ ] Check browser console - should see correct capacity in logs
- [ ] Check server logs - should see "Emitted population-state with updated capacity"
- [ ] Verify structure count selector issue (separate bug)

---

## 💡 RECOMMENDATIONS

### Keep Settler Events ✅
- Provides user feedback
- Explains WHY population changed
- Enhances gameplay experience
- No performance impact

### Simplify Event Schema ⚠️
Consider removing internal fields from public events:
- ❌ Remove `immigrationChance` (internal calculation)
- ❌ Remove `emigrationChance` (internal calculation)
- ✅ Keep `current`, `capacity`, `happiness`, `growthRate`, `status`

### Add Type Safety 🔒
Create shared TypeScript interfaces for Socket.IO events:
```typescript
// Shared: server/src/types/socket-events.ts
export interface PopulationStateEvent {
  settlementId: string;
  current: number;
  capacity: number;
  happiness: number;
  happinessDescription: string;
  growthRate: number;
  status: 'Growing' | 'Stable' | 'Declining';
  timestamp: number;
}
```

Use in both client and server to prevent schema drift.

---

## 📝 SUMMARY

**Root Cause:** handlers.ts emits `population-state` with incorrect schema (wrong field names, missing fields)

**Impact:** Frontend doesn't receive capacity updates after building structures

**Solution:** Fix handlers.ts to match game-loop.ts event schema

**Time to Fix:** 5-10 minutes

**Confidence:** 100% - This is definitely the bug
