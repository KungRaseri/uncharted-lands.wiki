# Game Loop Architecture Specification

> **Version**: 2.0  
> **Status**: ✅ Finalized - December 22, 2025  
> **Author**: System Architecture Team  
> **Related**: [GDD-Monolith.md Section 6.1](./GDD-Monolith.md#61-system-architecture-implemented--december-2025-specification)

---

## Overview

This document defines the **complete game loop architecture** for Uncharted Lands, including tick rates, processing intervals, time alignment strategies, and implementation requirements.

---

## Base Tick System

### Configuration

- **Tick Rate**: 60 ticks per second (60Hz)
- **Tick Interval**: 16.67ms per tick
- **Configurable**: Via `TICK_RATE` environment variable
- **Time Alignment**: Real-world UTC time (not server-start time)

### Calculated Intervals

```typescript
1 second    = 60 ticks
1 minute    = 3,600 ticks
15 minutes  = 54,000 ticks
30 minutes  = 108,000 ticks
45 minutes  = 162,000 ticks
1 hour      = 216,000 ticks
```

---

## Processing Schedule

### Every Tick (16.67ms @ 60Hz)

**Frequency**: 60 times per second

**Processes**:
1. Increment tick counter
2. **Disaster Damage Processing** (every 6 ticks = 10Hz)
   - Apply damage over time for active disasters
   - Update structure health
   - Calculate casualties
   - Emit damage events to clients

**Rationale**: 
- 10Hz disaster processing reduces CPU load while maintaining smooth damage visualization
- Allows fractional damage application without overwhelming the database

---

### Every Second (60 ticks)

**Frequency**: Once per second

**Processes**:

1. **Socket.IO Real-Time Emissions**
   ```typescript
   {
     timestamp: number,
     resources: {
       current: { food: 1234, water: 567, ... },
       production: { food: 50, ... }, // per hour
       consumption: { food: 30, ... }, // per hour
       net: { food: +20, ... }, // per hour
       projected: { food: 1254, ... } // 1 minute ahead
     },
     construction: {
       active: [
         {
           id: string,
           structureType: StructureType,
           startedAt: timestamp,
           completesAt: timestamp,
           progress: 67.5, // percentage
           timeRemaining: 99 // seconds
         }
       ],
       queued: [ ... ]
     },
     population: {
       current: number,
       capacity: number,
       happiness: number
     }
   }
   ```

2. **Construction Queue Processing**
   - Check for completed constructions
   - Start queued constructions (max 3 active)
   - Calculate and emit progress percentages
   - Emit construction events

**Rationale**:
- 1-second emissions feel real-time to players
- Progress bars update smoothly
- Minimal database load (reads only, no writes)
- Immediate feedback for player actions

---

### Every 15 Minutes (:00, :15, :30, :45)

**Frequency**: 4 times per hour, at real-world time marks

**Time Alignment**: 
```typescript
const secondsSinceEpoch = Math.floor(Date.now() / 1000);
const isDisasterCheckTime = secondsSinceEpoch % 900 === 0; // 900 seconds = 15 minutes
```

**Processes**:

1. **Disaster Checks & Spawning**
   - Roll probability for regional disasters (per region, per biome)
   - Check scheduled world-scale disaster triggers
   - Create disaster events if conditions met
   - Emit warning events to affected settlements

**Disaster Spawn Logic**:
```typescript
// Each region/biome combination rolls independently
for (const region of world.regions) {
  for (const biome of region.biomes) {
    const probability = calculateDisasterProbability(
      world.template,
      region,
      biome,
      world.ageInHours
    );
    
    const roll = Math.random();
    if (roll < probability) {
      spawnRegionalDisaster(region, biome);
    }
  }
}

// Example probabilities (per 15-minute check):
// RARE_MODE: 0.00125 (0.125% per check, ~0.5% per hour)
// NORMAL_MODE: 0.00375 (0.375% per check, ~1.5% per hour)
// FREQUENT_MODE: 0.01 (1% per check, ~4% per hour)
```

**Rationale**:
- **Multiple disasters per hour**: Allows 2-4 simultaneous disasters across different regions
- **Better gameplay variety**: More frequent checks create dynamic world state
- **Regional scope**: Single disaster affects one region, not the whole world
- **World-scale events**: Still use pre-scheduled system for epic disasters

---

### Every 30 Minutes (at :30 mark)

**Frequency**: Once per hour, at 30-minute mark (e.g., 10:30, 11:30, 12:30)

**Time Alignment**:
```typescript
const secondsSinceEpoch = Math.floor(Date.now() / 1000);
const isPopulationTime = secondsSinceEpoch % 3600 === 1800; // 1800 = 30 minutes
```

**Processes**:

1. **Population Updates** (all settlements)
   - Calculate natural growth
   - Check immigration eligibility
   - Check emigration triggers
   - Update happiness levels
   - Emit population events

**Population Flow**:
```typescript
// For each settlement:
1. Calculate current population state
   - Current population
   - Happiness level
   - Resource availability
   - Housing capacity

2. Apply natural growth
   - Base rate: 0.5% per hour
   - Happiness modifier: -2% to +2%
   - Housing capacity check

3. Check immigration
   - Requires: happiness > 60, capacity available
   - Amount: 1-5 new settlers

4. Check emigration
   - Triggers: happiness < 40, starvation, overcrowding
   - Amount: 5-20% of population

5. Update database
   - Write new population count
   - Update happiness value
   - Log events

6. Emit Socket.IO events
   - 'population-growth' (if growth occurred)
   - 'settler-arrived' (if immigration)
   - 'settler-left' (if emigration)
   - 'population-warning' (if at capacity or starving)
```

**Rationale**:
- **Hourly is sufficient**: Population changes slowly, hourly updates match pacing
- **Mid-hour timing**: Spreads database load away from resource production
- **Responsive to disasters**: Emigration from catastrophic events kicks in within 30 minutes

---

### Every 45 Minutes (at :45 mark)

**Frequency**: Once per hour, at 45-minute mark (e.g., 10:45, 11:45, 12:45)

**Time Alignment**:
```typescript
const secondsSinceEpoch = Math.floor(Date.now() / 1000);
const isRepairTime = secondsSinceEpoch % 3600 === 2700; // 2700 = 45 minutes
```

**Processes**:

1. **Passive Repairs** (settlements with Workshop)
   - Restore 1% health per hour to damaged structures
   - Only affects structures with 21-99% health
   - Requires active Workshop (>0% health)
   - Emit repair events

**Passive Repair Logic**:
```typescript
// For each settlement:
1. Check for Workshop
   if (!hasStructure('WORKSHOP') || getStructureHealth('WORKSHOP') === 0) {
     skip settlement;
   }

2. Get eligible structures
   const damaged = getStructures()
     .filter(s => s.health > 20 && s.health < 100);

3. Apply repairs
   for (const structure of damaged) {
     const newHealth = Math.min(100, structure.health + 1);
     updateStructureHealth(structure.id, newHealth);
     
     if (newHealth === 100) {
       emit('structure-fully-repaired', { settlementId, structureId });
     }
   }

4. Emit summary event
   emit('passive-repairs-complete', {
     settlementId,
     structuresRepaired: damaged.length,
     totalHealthRestored: damaged.length * 1
   });
```

**Rationale**:
- **Low priority**: Repairs are least time-critical, run in lightest traffic window
- **Strategic timing**: Structures heal 15 minutes before next resource production
- **Lightweight processing**: Simple health increment, minimal database writes

---

### Every Hour (at :00 mark)

**Frequency**: Once per hour, at top of hour (e.g., 10:00, 11:00, 12:00)

**Time Alignment**:
```typescript
const secondsSinceEpoch = Math.floor(Date.now() / 1000);
const isResourceTime = secondsSinceEpoch % 3600 === 0;
```

**Processes**:

1. **Resource Production** (all settlements) - **HEAVY OPERATION**
   - Calculate production for all structures
   - Apply consumption for population & structures
   - Update resource storage
   - Clamp to capacity, track waste
   - Check resource warnings
   - Emit resource events

**Resource Production Flow**:
```typescript
// For each settlement:
1. Calculate Production
   - Get all extractors (Farm, Lumber Mill, Mine, etc.)
   - Apply tile quality modifiers
   - Apply biome efficiency
   - Apply disaster damage modifiers
   - Apply staffing bonuses
   - Sum total production per resource type

2. Calculate Consumption
   - Population consumption (food, water)
   - Structure maintenance (wood, stone, ore)
   - Disaster effects (increased consumption)

3. Calculate Net Change
   const netResources = {
     food: production.food - consumption.food,
     water: production.water - consumption.water,
     wood: production.wood - consumption.wood,
     stone: production.stone - consumption.stone,
     ore: production.ore - consumption.ore
   };

4. Update Storage
   const newResources = addResources(currentResources, netResources);
   const { clamped, waste } = clampToCapacity(newResources, storageCapacity);

5. Check Warnings
   - If any resource < 0: Emit 'resource-shortage'
   - If any resource > 80% capacity: Emit 'storage-near-full'
   - If waste > 0: Emit 'resources-wasted'

6. Write to Database (BATCH OPERATION)
   - Update settlement.resources (single write per settlement)
   - Update settlement.lastProductionTick

7. Emit Events
   - 'resource-tick' to all players in settlement
   - Include production, consumption, net, waste details
```

**Rationale**:
- **Core mechanic**: Resource production is the foundation of gameplay
- **Hourly pacing**: Matches GDD design, encourages check-ins
- **Database optimization**: Single batch write per settlement per hour
- **Top-of-hour timing**: Predictable for players, becomes ritual

---

## Time Alignment Strategy

### Real-World UTC Alignment (Not Server-Start)

**Implementation**:
```typescript
// ✅ CORRECT: Real-world time alignment
const currentTime = Date.now();
const secondsSinceEpoch = Math.floor(currentTime / 1000);

const isResourceTime = secondsSinceEpoch % 3600 === 0; // Every hour at :00
const isPopulationTime = secondsSinceEpoch % 3600 === 1800; // Every hour at :30
const isRepairTime = secondsSinceEpoch % 3600 === 2700; // Every hour at :45
const isDisasterCheckTime = secondsSinceEpoch % 900 === 0; // Every 15 minutes

// Prevent multiple triggers within same second
// (60 ticks share same secondsSinceEpoch value)
if (isResourceTime && currentTick % TICK_RATE === 0) {
  // Only trigger on first tick of that second
  processResourceProduction();
}
```

**Why Real-World Time?**
1. **Server restart resilience**: Production happens at :00 regardless of when server started
2. **Multi-instance consistency**: All server instances aligned to same schedule
3. **Player expectations**: "Production at top of hour" is intuitive
4. **Debugging**: Easier to correlate events to real timestamps

**Why NOT Tick-Based?**
```typescript
// ❌ WRONG: Tick-based alignment
if (currentTick % (TICK_RATE * 3600) === 0) {
  // This resets to 0 on server restart
  // Production schedule drifts
}
```

---

## Collision Handling & Priority

### When Multiple Systems Trigger Simultaneously

**Scenario**: At 10:00:00 UTC, both disaster check (every 15 min) and resource production (hourly) trigger.

**Priority Order**:
1. **Disaster Damage** (10Hz, continuous)
2. **Resource Production** (hourly, heavy)
3. **Population Updates** (hourly at :30)
4. **Passive Repairs** (hourly at :45)
5. **Disaster Checks** (every 15 min)

**Implementation**:
```typescript
async function processTick(io: SocketIOServer) {
  currentTick++;
  const currentTime = Date.now();
  const secondsSinceEpoch = Math.floor(currentTime / 1000);

  // PRIORITY 1: Disaster damage (every 6 ticks)
  if (currentTick % 6 === 0) {
    await processDisasterDamage(io, currentTime);
  }

  // PRIORITY 2: Resource production (hourly at :00)
  if (secondsSinceEpoch % 3600 === 0 && currentTick % TICK_RATE === 0) {
    await processResourceProduction(io, currentTime);
  }

  // PRIORITY 3: Population updates (hourly at :30)
  if (secondsSinceEpoch % 3600 === 1800 && currentTick % TICK_RATE === 0) {
    await processPopulationUpdates(io, currentTime);
  }

  // PRIORITY 4: Passive repairs (hourly at :45)
  if (secondsSinceEpoch % 3600 === 2700 && currentTick % TICK_RATE === 0) {
    await processPassiveRepairs(io, currentTime);
  }

  // PRIORITY 5: Disaster checks (every 15 min)
  if (secondsSinceEpoch % 900 === 0 && currentTick % TICK_RATE === 0) {
    await processDisasterChecks(io, currentTime);
  }

  // ALWAYS: Real-time emissions (every second)
  if (currentTick % TICK_RATE === 0) {
    await emitRealtimeProjections(io, currentTime);
  }

  // ALWAYS: Construction queue (every second)
  if (currentTick % TICK_RATE === 0) {
    await processConstructionQueues(io, currentTime);
  }
}
```

**Rationale**:
- **Disaster damage first**: Player safety, structure integrity critical
- **Resource production second**: Core mechanic, affects downstream systems
- **Population third**: Depends on resource availability
- **Repairs fourth**: Least time-critical
- **Disaster checks last**: Detection can tolerate slight delay

---

## Performance Considerations

### Database Load Distribution

**Before (All Hourly at :00)**:
```
:00 → HEAVY (resources + population + disasters + repairs)
:15 → IDLE
:30 → IDLE
:45 → IDLE
```

**After (Staggered)**:
```
:00 → HEAVY (resources)
:15 → LIGHT (disaster checks)
:30 → MEDIUM (population)
:45 → LIGHT (repairs)
```

**Impact**:
- **Reduced peak CPU usage**: 60-70% reduction in peak load
- **Improved database throughput**: Writes spread over hour
- **Better player experience**: Fewer lag spikes at top of hour

### Scaling Estimates

**At 60Hz with 1000 settlements**:
- **Every tick**: 60,000 ticks/sec → disaster damage only (10Hz)
- **Every second**: 1000 emissions/sec → reads only, no writes
- **Every 15 min**: 4 disaster checks/hour → minimal overhead
- **Every 30 min**: 1000 population updates/hour → ~17/minute
- **Every 45 min**: 500-800 repair operations/hour → ~10/minute
- **Every hour**: 1000 resource calculations → ~17/minute

**Estimated database writes per hour**:
- Resource production: 1000 settlements × 1 write = 1000 writes
- Population updates: 1000 settlements × 1 write = 1000 writes
- Passive repairs: 500 settlements × 2-5 structures = 2500 writes
- Disaster damage: 5 active disasters × 20 structures × 6 ticks = 600 writes
- Construction completions: 50 constructions/hour = 50 writes
- **Total: ~5150 writes/hour** = ~1.4 writes/second (very manageable)

---

## Configuration Reference

### Environment Variables

```bash
# Base tick rate (default: 60)
TICK_RATE=60

# Resource production interval (default: 3600 seconds = 1 hour)
RESOURCE_INTERVAL_SEC=3600

# Population update interval (default: 3600 seconds = 1 hour)
# NOTE: Always runs at :30 offset (1800 seconds into hour)
POPULATION_INTERVAL_SEC=3600

# Disaster check interval (default: 900 seconds = 15 minutes)
DISASTER_INTERVAL_SEC=900

# Passive repair interval (default: 3600 seconds = 1 hour)
# NOTE: Always runs at :45 offset (2700 seconds into hour)
REPAIR_INTERVAL_SEC=3600

# Real-time emission interval (default: 1 second)
SOCKET_EMIT_INTERVAL_SEC=1

# Status log interval (default: 300 seconds = 5 minutes)
STATUS_LOG_INTERVAL_SEC=300
```

### Offset Configuration

**Hardcoded offsets** (not configurable to ensure consistency):
```typescript
const RESOURCE_OFFSET_SEC = 0; // Top of hour (:00)
const POPULATION_OFFSET_SEC = 1800; // Half hour (:30)
const REPAIR_OFFSET_SEC = 2700; // 45 minutes (:45)
const DISASTER_CHECK_INTERVAL_SEC = 900; // Every 15 minutes (:00, :15, :30, :45)
```

---

## Testing & Validation

### Time Alignment Tests

```typescript
describe('Game Loop Time Alignment', () => {
  it('should trigger resource production at :00 marks', () => {
    const times = [
      new Date('2025-12-22T10:00:00Z').getTime(),
      new Date('2025-12-22T11:00:00Z').getTime(),
      new Date('2025-12-22T12:00:00Z').getTime()
    ];
    
    for (const time of times) {
      const secondsSinceEpoch = Math.floor(time / 1000);
      expect(secondsSinceEpoch % 3600).toBe(0);
    }
  });

  it('should trigger population at :30 marks', () => {
    const times = [
      new Date('2025-12-22T10:30:00Z').getTime(),
      new Date('2025-12-22T11:30:00Z').getTime(),
      new Date('2025-12-22T12:30:00Z').getTime()
    ];
    
    for (const time of times) {
      const secondsSinceEpoch = Math.floor(time / 1000);
      expect(secondsSinceEpoch % 3600).toBe(1800);
    }
  });

  it('should trigger disasters at 15-min marks', () => {
    const times = [
      new Date('2025-12-22T10:00:00Z').getTime(),
      new Date('2025-12-22T10:15:00Z').getTime(),
      new Date('2025-12-22T10:30:00Z').getTime(),
      new Date('2025-12-22T10:45:00Z').getTime()
    ];
    
    for (const time of times) {
      const secondsSinceEpoch = Math.floor(time / 1000);
      expect(secondsSinceEpoch % 900).toBe(0);
    }
  });
});
```

### Load Tests

```typescript
describe('Game Loop Performance', () => {
  it('should process 1000 settlements in < 5 seconds', async () => {
    const start = Date.now();
    await processResourceProduction(io, Date.now());
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(5000);
  });

  it('should maintain 60Hz tick rate under load', async () => {
    const tickTimes: number[] = [];
    for (let i = 0; i < 600; i++) { // 10 seconds at 60Hz
      const start = Date.now();
      await processTick(io);
      tickTimes.push(Date.now() - start);
    }
    
    const avgTickTime = tickTimes.reduce((a, b) => a + b) / tickTimes.length;
    expect(avgTickTime).toBeLessThan(16.67); // Should be under 16.67ms
  });
});
```

---

## Migration Plan

### Phase 1: Update Configuration (Immediate)

1. Add new environment variables for offsets
2. Update `game-loop.ts` time alignment logic
3. Add tests for real-world time alignment

### Phase 2: Implement Staggered Processing (Week 1)

1. Refactor resource production to check for :00 mark
2. Refactor population updates to check for :30 mark
3. Refactor passive repairs to check for :45 mark
4. Update disaster checks to 15-minute interval

### Phase 3: Testing & Validation (Week 2)

1. Deploy to staging environment
2. Monitor database load distribution
3. Validate time alignment accuracy
4. Load test with 100+ settlements

### Phase 4: Production Rollout (Week 3)

1. Deploy to production during low-traffic window
2. Monitor performance metrics
3. Collect player feedback
4. Adjust if needed

---

## Future Enhancements

### Potential Optimizations

1. **Dynamic Tick Rate**: Scale down to 30Hz or 10Hz during low activity
2. **Regional Processing**: Only process settlements with active players
3. **Predictive Caching**: Pre-calculate production rates, cache results
4. **Event Compression**: Batch multiple events into single emission

### Monitoring & Metrics

**Key Performance Indicators**:
- Average tick processing time (target: <10ms)
- Peak tick processing time (target: <50ms)
- Database writes per hour (target: <10,000)
- Socket.IO emission rate (target: <1000/sec)
- Disaster damage processing time (target: <5ms per event)

---

## Conclusion

This specification defines a **robust, performant, and player-friendly** game loop architecture that:

✅ Maintains 60Hz responsiveness for real-time feedback  
✅ Distributes heavy processing across the hour to prevent spikes  
✅ Aligns to real-world time for consistency and predictability  
✅ Allows multiple disasters per hour for dynamic gameplay  
✅ Scales to 1000+ settlements without performance degradation  
✅ Provides clear priorities for system collision handling

**Implementation Status**: Ready for development  
**Approval Required**: Technical lead sign-off before implementation  
**Next Steps**: Begin Phase 1 migration (see Migration Plan)

---

**Document Version History**:
- **v2.0** (Dec 22, 2025): Finalized architecture with 15-minute disaster checks, staggered hourly processing
- **v1.0** (Nov 2025): Initial draft with hourly-only processing
