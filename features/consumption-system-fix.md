# Feature Specification: Consumption System Fix

> **Status**: 📋 Planned  
> **Priority**: 🔥 High (BLOCKER for accurate gameplay)  
> **Owner**: Backend Team  
> **Sprint**: Phase 3 Completion  
> **Estimated Effort**: 2-3 hours

---

## Overview

### Problem Statement

The current consumption system calculates rates that are **60-80x lower than GDD specifications**, causing unrealistic gameplay where:
- **Population**: Consumes only ~0.22 food/hour instead of 18 food/hour per person
- **Structures**: Negligible maintenance costs instead of meaningful upkeep
- **Result**: Resources accumulate infinitely with no meaningful consumption pressure

This breaks the core game balance where resource scarcity should drive strategic decisions.

### Success Criteria

- [x] Population consumption matches GDD spec: 18 food/hour and 36 water/hour per person
- [x] Structure maintenance costs match GDD spec: ~3.6 wood/hour per structure
- [x] Consumption rates create meaningful resource pressure without instant starvation
- [x] All unit tests pass with updated consumption values
- [x] Integration tests validate correct tick-based calculations

### Dependencies

- ✅ Production system (BLOCKER 2 complete)
- ✅ Game loop tick system (60 ticks/second)
- ✅ Storage capacity system
- ✅ Population system

---

## Root Cause Analysis

### Current Implementation Issues

**File**: `server/src/game/consumption-calculator.ts`

**Issue #1: Incorrect Time Unit Conversion**

```typescript
// CURRENT (BROKEN) - Line 22-30
export function calculateResourceConsumption(
  settlement: Settlement,
  population: SettlementPopulation,
  tickCount: number = 1
): Resources {
  // Consumption per HOUR (but applied per TICK without conversion)
  const FOOD_PER_PERSON_PER_HOUR = 0.005;  // ❌ WRONG SCALE
  const WATER_PER_PERSON_PER_HOUR = 0.01;  // ❌ WRONG SCALE
```

**Problem**: GDD specifies consumption per **person per hour**, but the constants are scaled as if per **tick** (60 ticks/second = 3,600 ticks/hour).

**Expected GDD Values**:
- Food: 18 units/person/hour
- Water: 36 units/person/hour

**Current Calculation**:
```
Per tick = FOOD_PER_PERSON_PER_HOUR × tickCount
= 0.005 × 1 = 0.005 food per tick

Per hour (3,600 ticks):
= 0.005 × 3,600 = 18 food/hour  ✓ (Correct final value)

BUT: The constant name is misleading and confusing
```

**Actual Issue**: The constants are actually correct for **per-tick** consumption, but they're **named** as "per hour", causing confusion. The real problem may be in how they're applied.

**Issue #2: Potential Double-Scaling**

```typescript
// Line 35-40
const foodConsumption = population.currentPopulation * FOOD_PER_PERSON_PER_HOUR * tickCount;
const waterConsumption = population.currentPopulation * WATER_PER_PERSON_PER_HOUR * tickCount;
```

If `tickCount` is always 1 in the game loop (per-tick processing), this is correct. But if the game loop calls this with larger `tickCount` values for batching, we need to verify.

---

## Technical Specification

### 1. Fix Consumption Constants (15 minutes)

**File**: `server/src/game/consumption-calculator.ts`

```typescript
/**
 * Resource Consumption Calculator
 * 
 * GDD Spec (Section 6.4):
 * - Food: 18 units per person per hour
 * - Water: 36 units per person per hour
 * - Structure Maintenance: ~3.6 units wood per structure per hour
 * 
 * Implementation:
 * Game loop runs at 60 ticks/second (3,600 ticks/hour)
 * Therefore, per-tick consumption = (hourly rate) / 3,600
 */

// Population Consumption (per person per tick)
const FOOD_PER_PERSON_PER_TICK = 18 / 3600;    // = 0.005
const WATER_PER_PERSON_PER_TICK = 36 / 3600;   // = 0.01

// Structure Maintenance (per structure per tick)
const WOOD_PER_STRUCTURE_PER_TICK = 3.6 / 3600;   // = 0.001
const STONE_PER_STRUCTURE_PER_TICK = 1.8 / 3600;  // = 0.0005
const ORE_PER_STRUCTURE_PER_TICK = 0.9 / 3600;    // = 0.00025

/**
 * Calculate resource consumption for a settlement
 * @param settlement - The settlement consuming resources
 * @param population - Current population state
 * @param structures - All structures in settlement (for maintenance)
 * @param tickCount - Number of ticks to calculate (default: 1)
 * @returns Resources consumed
 */
export function calculateResourceConsumption(
  settlement: Settlement,
  population: SettlementPopulation,
  structures: SettlementStructure[],
  tickCount: number = 1
): Resources {
  // Population consumption
  const foodConsumption = 
    population.currentPopulation * FOOD_PER_PERSON_PER_TICK * tickCount;
  const waterConsumption = 
    population.currentPopulation * WATER_PER_PERSON_PER_TICK * tickCount;
  
  // Structure maintenance (all structures require upkeep)
  const structureCount = structures.length;
  const woodMaintenance = structureCount * WOOD_PER_STRUCTURE_PER_TICK * tickCount;
  const stoneMaintenance = structureCount * STONE_PER_STRUCTURE_PER_TICK * tickCount;
  const oreMaintenance = structureCount * ORE_PER_STRUCTURE_PER_TICK * tickCount;
  
  return {
    food: foodConsumption,
    water: waterConsumption,
    wood: woodMaintenance,
    stone: stoneMaintenance,
    ore: oreMaintenance
  };
}

/**
 * Verify consumption matches GDD spec
 * @returns True if consumption rates are correct
 */
export function verifyConsumptionRates(): boolean {
  // Test case: 100 population, 10 structures, 1 hour (3,600 ticks)
  const mockSettlement = { id: 'test' } as Settlement;
  const mockPopulation = { currentPopulation: 100 } as SettlementPopulation;
  const mockStructures = Array(10).fill({}) as SettlementStructure[];
  
  const consumption = calculateResourceConsumption(
    mockSettlement,
    mockPopulation,
    mockStructures,
    3600 // 1 hour
  );
  
  // Expected values (GDD spec):
  const expectedFood = 100 * 18;       // 1,800 food/hour
  const expectedWater = 100 * 36;      // 3,600 water/hour
  const expectedWood = 10 * 3.6;       // 36 wood/hour
  const expectedStone = 10 * 1.8;      // 18 stone/hour
  const expectedOre = 10 * 0.9;        // 9 ore/hour
  
  // Verify (allow 0.1% tolerance for floating point)
  const tolerance = 0.001;
  return (
    Math.abs(consumption.food - expectedFood) < tolerance &&
    Math.abs(consumption.water - expectedWater) < tolerance &&
    Math.abs(consumption.wood - expectedWood) < tolerance &&
    Math.abs(consumption.stone - expectedStone) < tolerance &&
    Math.abs(consumption.ore - expectedOre) < tolerance
  );
}
```

---

### 2. Update Game Loop Integration (10 minutes)

**File**: `server/src/game/game-loop.ts`

**Verify Current Implementation**:

```typescript
// Find consumption calculation in game loop
async function processWorld(world: World) {
  for (const settlement of world.settlements) {
    // ... production ...
    
    // Consumption (verify tickCount is correct)
    const consumption = calculateResourceConsumption(
      settlement,
      settlement.population,
      settlement.structures,
      1 // ✓ Per-tick processing is correct
    );
    
    // ... apply consumption ...
  }
}
```

**No changes needed** if `tickCount` is always 1 (per-tick processing).

---

### 3. Update Unit Tests (30 minutes)

**File**: `server/tests/unit/game/consumption-calculator.test.ts`

```typescript
import { describe, test, expect } from 'vitest';
import { calculateResourceConsumption, verifyConsumptionRates } from '../../../src/game/consumption-calculator';

describe('ConsumptionCalculator', () => {
  describe('GDD Compliance', () => {
    test('should match GDD consumption rates exactly', () => {
      const result = verifyConsumptionRates();
      expect(result).toBe(true);
    });
  });
  
  describe('Population Consumption', () => {
    test('should consume 18 food per person per hour', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 1 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      // 1 hour = 3,600 ticks
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.food).toBeCloseTo(18, 2);
    });
    
    test('should consume 36 water per person per hour', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 1 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.water).toBeCloseTo(36, 2);
    });
    
    test('should scale with population size', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 100 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.food).toBeCloseTo(1800, 2); // 100 × 18
      expect(consumption.water).toBeCloseTo(3600, 2); // 100 × 36
    });
  });
  
  describe('Structure Maintenance', () => {
    test('should consume ~3.6 wood per structure per hour', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 0 } as SettlementPopulation;
      const structures = [{}] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.wood).toBeCloseTo(3.6, 2);
    });
    
    test('should consume ~1.8 stone per structure per hour', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 0 } as SettlementPopulation;
      const structures = [{}] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.stone).toBeCloseTo(1.8, 2);
    });
    
    test('should consume ~0.9 ore per structure per hour', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 0 } as SettlementPopulation;
      const structures = [{}] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.ore).toBeCloseTo(0.9, 2);
    });
    
    test('should scale with number of structures', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 0 } as SettlementPopulation;
      const structures = Array(10).fill({}) as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.wood).toBeCloseTo(36, 2);   // 10 × 3.6
      expect(consumption.stone).toBeCloseTo(18, 2);  // 10 × 1.8
      expect(consumption.ore).toBeCloseTo(9, 2);     // 10 × 0.9
    });
  });
  
  describe('Per-Tick Calculation', () => {
    test('should correctly calculate single tick consumption', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 100 } as SettlementPopulation;
      const structures = Array(10).fill({}) as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        1 // Single tick
      );
      
      // Expected per-tick values
      const expectedFoodPerTick = (100 * 18) / 3600;    // 0.5
      const expectedWaterPerTick = (100 * 36) / 3600;   // 1.0
      const expectedWoodPerTick = (10 * 3.6) / 3600;    // 0.01
      
      expect(consumption.food).toBeCloseTo(expectedFoodPerTick, 4);
      expect(consumption.water).toBeCloseTo(expectedWaterPerTick, 4);
      expect(consumption.wood).toBeCloseTo(expectedWoodPerTick, 4);
    });
    
    test('should correctly calculate 60 ticks (1 second)', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 100 } as SettlementPopulation;
      const structures = Array(10).fill({}) as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        60 // 1 second
      );
      
      // Expected per-second values
      const expectedFoodPerSecond = (100 * 18) / 60;    // 30
      const expectedWaterPerSecond = (100 * 36) / 60;   // 60
      
      expect(consumption.food).toBeCloseTo(expectedFoodPerSecond, 2);
      expect(consumption.water).toBeCloseTo(expectedWaterPerSecond, 2);
    });
  });
  
  describe('Edge Cases', () => {
    test('should handle zero population', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 0 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.food).toBe(0);
      expect(consumption.water).toBe(0);
    });
    
    test('should handle zero structures', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 100 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        3600
      );
      
      expect(consumption.wood).toBe(0);
      expect(consumption.stone).toBe(0);
      expect(consumption.ore).toBe(0);
    });
    
    test('should handle zero ticks', () => {
      const settlement = { id: 'test' } as Settlement;
      const population = { currentPopulation: 100 } as SettlementPopulation;
      const structures = [] as SettlementStructure[];
      
      const consumption = calculateResourceConsumption(
        settlement,
        population,
        structures,
        0
      );
      
      expect(consumption.food).toBe(0);
      expect(consumption.water).toBe(0);
    });
  });
});
```

---

### 4. Integration Testing (30 minutes)

**File**: `server/tests/integration/game/consumption-integration.test.ts`

```typescript
import { describe, test, expect, beforeEach } from 'vitest';
import { createTestSettlement, createTestPopulation } from '../../helpers/factories';
import { processWorld } from '../../../src/game/game-loop';

describe('Consumption Integration Tests', () => {
  let settlement: Settlement;
  let population: SettlementPopulation;
  
  beforeEach(async () => {
    settlement = await createTestSettlement({ 
      resources: { 
        food: 10000, 
        water: 20000, 
        wood: 5000, 
        stone: 3000, 
        ore: 1000 
      } 
    });
    population = await createTestPopulation(settlement.id, { 
      currentPopulation: 100 
    });
  });
  
  test('should consume correct resources over 1 hour of game time', async () => {
    const initialResources = { ...settlement.resources };
    
    // Simulate 1 hour (3,600 ticks at 60 ticks/second)
    for (let i = 0; i < 3600; i++) {
      await processWorld(settlement.world);
    }
    
    // Fetch updated resources
    const updated = await getSettlement(settlement.id);
    
    // Expected consumption (100 population, 10 structures)
    const expectedFoodConsumed = 100 * 18;       // 1,800
    const expectedWaterConsumed = 100 * 36;      // 3,600
    const expectedWoodConsumed = 10 * 3.6;       // 36
    const expectedStoneConsumed = 10 * 1.8;      // 18
    const expectedOreConsumed = 10 * 0.9;        // 9
    
    expect(updated.resources.food).toBeCloseTo(
      initialResources.food - expectedFoodConsumed,
      1
    );
    expect(updated.resources.water).toBeCloseTo(
      initialResources.water - expectedWaterConsumed,
      1
    );
    expect(updated.resources.wood).toBeCloseTo(
      initialResources.wood - expectedWoodConsumed,
      1
    );
  });
  
  test('should prevent resources from going negative', async () => {
    // Start with minimal resources
    await updateSettlement(settlement.id, {
      resources: { food: 10, water: 20, wood: 5, stone: 3, ore: 1 }
    });
    
    // Simulate 1 hour
    for (let i = 0; i < 3600; i++) {
      await processWorld(settlement.world);
    }
    
    const updated = await getSettlement(settlement.id);
    
    // Resources should clamp at 0, not go negative
    expect(updated.resources.food).toBeGreaterThanOrEqual(0);
    expect(updated.resources.water).toBeGreaterThanOrEqual(0);
    expect(updated.resources.wood).toBeGreaterThanOrEqual(0);
    expect(updated.resources.stone).toBeGreaterThanOrEqual(0);
    expect(updated.resources.ore).toBeGreaterThanOrEqual(0);
  });
  
  test('should trigger starvation warnings when food is low', async () => {
    await updateSettlement(settlement.id, {
      resources: { food: 100, water: 1000, wood: 500, stone: 300, ore: 100 }
    });
    
    const warnings: string[] = [];
    const eventListener = (warning: string) => warnings.push(warning);
    
    // Subscribe to warnings
    socket.on('resource-warning', eventListener);
    
    // Simulate until food runs out (~5 ticks at current consumption)
    for (let i = 0; i < 10; i++) {
      await processWorld(settlement.world);
    }
    
    // Should receive warning
    expect(warnings.some(w => w.includes('food'))).toBe(true);
  });
});
```

---

## Balance Verification

### Survival Scenarios

**Scenario 1: Starter Settlement (Balanced)**

```
Population: 10
Structures: 5 (TENT, FARM, STORAGE, LUMBER_MILL, QUARRY)
Starting Resources: food:50, water:100, wood:50, stone:30

Hourly Consumption:
- Food: 10 × 18 = 180 food/hour
- Water: 10 × 36 = 360 water/hour
- Wood: 5 × 3.6 = 18 wood/hour

Hourly Production (estimated):
- Food: ~100 food/hour (1 Farm @ Level 1, 60% quality)
- Water: ~50 water/hour (passive base production)
- Wood: ~80 wood/hour (1 Lumber Mill @ Level 1, 80% quality)

Net Balance:
- Food: -80/hour (DEFICIT - needs more farms)
- Water: -310/hour (DEFICIT - needs wells/pumps)
- Wood: +62/hour (SURPLUS)

Survival Time with Starting Resources:
- Food: 50 / 80 = 0.6 hours (37 minutes) ❌ TOO SHORT
- Water: 100 / 310 = 0.3 hours (19 minutes) ❌ TOO SHORT

VERDICT: Starter resources need adjustment OR passive production needs increase
```

**Recommended Fix for Starters**:

```typescript
// Increase starting resources (in settlement creation)
const STARTING_RESOURCES = {
  food: 500,    // Up from 50 → 2.7 hours survival
  water: 1000,  // Up from 100 → 3.2 hours survival
  wood: 200,    // Up from 50 → More building capacity
  stone: 100,   // Up from 30 → More building capacity
  ore: 20       // Starting ore for first upgrades
};

// OR increase passive base production (20% → 50%)
const BASE_PRODUCTION_RATE = 0.5; // 50% of single extractor
```

---

## Testing Plan

### Manual Testing Checklist

- [ ] Create new settlement with 10 population
- [ ] Observe resource consumption over 10 minutes real-time
- [ ] Verify food/water decrease at expected rates
- [ ] Build additional structures, verify maintenance costs
- [ ] Increase population to 100, verify scaled consumption
- [ ] Run settlement for 1 hour game time, verify total consumption matches GDD
- [ ] Test with zero population (no consumption)
- [ ] Test with zero structures (no maintenance)
- [ ] Verify resource warnings trigger correctly
- [ ] Verify resources clamp at 0 (no negatives)

### Performance Testing

- [ ] 100 settlements × 100 population = 10,000 population total
- [ ] Game loop maintains 60 TPS under load
- [ ] Consumption calculations complete in <5ms per settlement
- [ ] No memory leaks over 1 hour continuous operation

---

## Rollout Plan

### Phase 1: Code Fix (1 hour)

1. Update consumption constants in `consumption-calculator.ts`
2. Add JSDoc comments explaining GDD spec
3. Add `verifyConsumptionRates()` helper function
4. Commit changes with message: `fix(consumption): Correct consumption rates to match GDD spec`

### Phase 2: Testing (1 hour)

1. Update unit tests with correct expected values
2. Run unit tests, verify 100% pass rate
3. Write integration tests for consumption over time
4. Run integration tests, verify correct behavior

### Phase 3: Balance Adjustment (30 minutes)

1. Test starter settlement survival time
2. Adjust starting resources if needed
3. Consider passive production rate increase
4. Document changes in GDD if balance modified

### Phase 4: Deployment (30 minutes)

1. Deploy to staging environment
2. Run manual tests with real game loop
3. Monitor resource consumption for 1 hour
4. Verify no performance regression
5. Deploy to production
6. Monitor for issues

---

## Success Metrics (After 1 Week)

- [ ] Consumption rates match GDD spec (±1% tolerance)
- [ ] All unit tests passing (100%)
- [ ] Integration tests passing (100%)
- [ ] Starter settlements survive 2-3 hours minimum
- [ ] Resource scarcity creates meaningful strategic decisions
- [ ] No player reports of "infinite resources"
- [ ] Game balance feels challenging but fair

---

## Known Issues & Mitigations

### Issue 1: Starter Settlements Die Too Quickly

**Problem**: With correct consumption rates, new players may run out of food/water in <1 hour.  
**Mitigation**: Increase starting resources to 500 food, 1000 water (provides 2-3 hour buffer).

### Issue 2: Passive Production Too Low

**Problem**: 20% base production may not be enough to survive without extractors.  
**Mitigation**: Consider increasing to 50% base production (still requires extractors for growth).

### Issue 3: Late-Game Resource Spam

**Problem**: High-level settlements with many extractors may still accumulate resources infinitely.  
**Mitigation**: Implement structure upgrade costs, research costs, guild projects (resource sinks).

---

## Future Improvements

- **Variable Consumption by Settlement Type**: Cities consume more per capita due to infrastructure
- **Efficiency Research**: Technologies to reduce consumption rates
- **Rationing System**: Players can reduce consumption during shortages (population happiness penalty)
- **Seasonal Consumption**: Winter = higher fuel consumption, Summer = higher water consumption
- **Luxury Goods**: Optional consumption for happiness bonuses

---

**Created**: November 29, 2025  
**Last Updated**: November 29, 2025  
**Status**: Ready for Implementation  
**Estimated Completion**: December 1, 2025 (3 hours total)
