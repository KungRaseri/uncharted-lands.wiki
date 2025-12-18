# Disaster E2E Investigation Results

## Issue 1: TENT Not Showing in Dashboard

### Root Cause
The TENT structure's `category` field is not being populated when returned from the API, causing it to fail the Dashboard's filtering logic.

### Investigation Steps
1. **Master Data**: TENT is correctly defined as `category: 'BUILDING'` in `server/src/data/structures.ts`
2. **API Endpoint**: `/api/structures/by-settlement/:id` correctly flattens the category from the master structure
3. **Store**: Structures store receives and stores the data as-is
4. **Dashboard Filter**: Filters by `s.category === 'BUILDING'` or `s.category === 'EXTRACTOR'`

### Evidence
From test console output:
```
[StructuresStore] Initializing structures for settlement: xxx 1
[Dashboard] Buildings.length: 0
[Dashboard] Extractors.length: 0
```

This proves:
- 1 structure exists in the store
- It's not being counted as either BUILDING or EXTRACTOR
- Therefore `category` is `undefined`, `null`, or an unexpected value

### Likely Cause
The `/api/structures/by-settlement/:settlementId` endpoint (line 768 in structures.ts) does this:
```typescript
category: structureDef?.category,
```

If `structure` (the join result) is null or the join isn't working, `structureDef` would be undefined and category would be null.

### Next Steps to Diagnose
1. Add logging to `/api/structures/by-settlement/:settlementId` to see what's actually returned
2. Check if the master "Tent" structure exists in the database
3. Verify the foreign key `structureId` in `SettlementStructure` matches the master structure ID

### Proposed Fix
Add debug logging to the API endpoint:
```typescript
const flattenedList = structureList.map((s) => {
  const structureDef = s.structure as Structure | undefined;
  console.log('[API] Structure:', {
    id: s.id,
    structureId: s.structureId,
    hasMaster: !!structureDef,
    category: structureDef?.category,
    name: structureDef?.name
  });
  return {
    ...s,
    name: structureDef?.name,
    description: structureDef?.description,
    category: structureDef?.category,
    //...
  };
});
```

---

## Issue 2: Damage Should Be Incremental

### Current Implementation
**Problem**: Damage is calculated ONCE at the end of impact phase (`transitionToAftermath`), not gradually during impact.

**Code Location**: `server/src/game/disaster-processor.ts`
- Lines 257-268: Only emit progress updates every 10 minutes
- Lines 274-400: Calculate ALL damage when transitioning to AFTERMATH

### Why This Is Wrong
1. **User Experience**: Players see "Impact Started" but no feedback until aftermath
2. **Realism**: Real disasters cause damage over time, not all at once
3. **Gameplay**: Players can't react to ongoing damage (repair, evacuate, etc.)
4. **Testing**: E2E tests can't verify damage feed during short 30s impacts

### Proposed Solution: Incremental Damage System

#### Design
1. **Damage Ticks**: Apply damage every N seconds during impact (e.g., every 10-30 seconds)
2. **Gradual Accumulation**: Total damage spread across impact duration
3. **Real-time Events**: Emit `structure-damaged` events as damage occurs
4. **Damage Formula**: 
   ```
   damagePerTick = totalExpectedDamage / numberOfTicks
   tickInterval = impactDuration / numberOfTicks
   ```

#### Implementation Plan

**Step 1**: Track damage state during impact
```typescript
// Add to disasterEvents table (or in-memory state)
interface DisasterDamageState {
  lastDamageTick: number;
  damageTicks: number;
  totalDamageDealt: number;
}
```

**Step 2**: Modify `processImpactPhase` to apply damage
```typescript
async function processImpactPhase(io: SocketIOServer, currentTime: number) {
  const DAMAGE_TICK_INTERVAL = 30 * 1000; // 30 seconds for E2E, 10 minutes for production
  
  for (const disaster of disasters) {
    const elapsedTime = currentTime - disaster.impactStartedAt;
    const lastTickTime = disaster.lastDamageTick || 0;
    
    // Apply damage every DAMAGE_TICK_INTERVAL
    if (elapsedTime - lastTickTime >= DAMAGE_TICK_INTERVAL) {
      await applyIncrementalDamage(disaster, io, currentTime);
      
      // Update last tick time in database or in-memory
      await db.update(disasterEvents)
        .set({ lastDamageTick: currentTime })
        .where(eq(disasterEvents.id, disaster.id));
    }
    
    // Check if impact complete
    if (elapsedTime >= impactDurationMs) {
      await transitionToAftermath(disaster, io, currentTime);
    }
  }
}
```

**Step 3**: Create `applyIncrementalDamage` function
```typescript
async function applyIncrementalDamage(
  disaster: DisasterEvent,
  io: SocketIOServer,
  currentTime: number
): Promise<void> {
  const settlements = await db.query.settlements.findMany({
    where: eq(settlements.worldId, disaster.worldId)
  });
  
  for (const settlement of settlements) {
    // Calculate damage for THIS tick (not total damage)
    const tickDamage = calculateTickDamage(disaster, settlement);
    
    // Apply damage to structures
    const affectedStructures = await getSettlementStructures(settlement.id);
    for (const structure of affectedStructures) {
      const damage = calculateStructureDamage(structure, disaster.type, tickDamage);
      
      if (damage > 0) {
        const newHealth = Math.max(0, structure.health - damage);
        
        // Update database
        await db.update(settlementStructures)
          .set({ health: newHealth })
          .where(eq(settlementStructures.id, structure.id));
        
        // Emit real-time event
        io.to(`settlement:${settlement.id}`).emit('structure-damaged', {
          worldId: disaster.worldId,
          settlementId: settlement.id,
          disasterId: disaster.id,
          structureId: structure.id,
          structureName: structure.name,
          oldHealth: structure.health,
          newHealth: newHealth,
          timestamp: currentTime
        });
        
        // If destroyed, emit different event
        if (newHealth === 0) {
          io.to(`settlement:${settlement.id}`).emit('structure-destroyed', {
            //...
          });
        }
      }
    }
    
    // Calculate casualties for THIS tick
    const casualties = calculateTickCasualties(disaster, settlement, tickDamage);
    if (casualties > 0) {
      io.to(`settlement:${settlement.id}`).emit('casualties-report', {
        worldId: disaster.worldId,
        settlementId: settlement.id,
        disasterId: disaster.id,
        casualties: casualties,
        cause: disaster.type,
        timestamp: currentTime
      });
    }
  }
}

function calculateTickDamage(disaster: DisasterEvent, settlement: Settlement): number {
  const TICKS_PER_IMPACT = disaster.impactDuration / (DAMAGE_TICK_INTERVAL / 1000);
  const totalDamage = calculateTotalExpectedDamage(disaster, settlement);
  return totalDamage / TICKS_PER_IMPACT;
}
```

**Step 4**: Environment configuration
```typescript
// In disaster-processor.ts or config
const DAMAGE_TICK_INTERVAL = process.env.E2E_MODE 
  ? 10 * 1000  // 10 seconds for E2E tests
  : 10 * 60 * 1000; // 10 minutes for production
```

#### Benefits
1. **UX**: Players see damage happen in real-time
2. **Damage Feed**: Populated during impact, not just at end
3. **E2E Tests**: Can verify damage feed with short 30s disasters
4. **Gameplay**: Opens door for mid-disaster actions (future feature)
5. **Realism**: More realistic disaster simulation

#### Migration Path
1. **Phase 1**: Add incremental damage (keep aftermath calculation as-is for safety)
2. **Phase 2**: Test both systems in parallel
3. **Phase 3**: Remove duplicate calculations from aftermath once confident

---

## Recommendations

### Priority 1: Fix TENT Category Issue (Blocking)
- Add logging to `/api/structures/by-settlement/:settlementId`
- Verify master Tent structure exists and has correct category
- Check if join is working correctly
- Validate in E2E test environment

### Priority 2: Implement Incremental Damage (High Value)
- Adds significant UX improvement
- Unblocks E2E test validation
- Aligns with game design (disasters feel more dynamic)
- Can be done incrementally (low risk)

### Testing Plan
1. **Manual Test**: Create settlement, trigger disaster, observe console logs
2. **API Test**: Call `/api/structures/by-settlement/:id` directly, inspect response
3. **Database Query**: Check master structures table for TENT record
4. **E2E Test**: Once fixed, test 5 should pass (TENT health visible)

### Time Estimates
- **TENT Fix**: 1-2 hours (investigation + fix + validation)
- **Incremental Damage**: 4-6 hours (implementation + testing)
- **Total**: ~1 day of work

