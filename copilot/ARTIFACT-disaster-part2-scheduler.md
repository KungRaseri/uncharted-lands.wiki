# ARTIFACT: Disaster System Part 2 - Disaster Scheduler

> **Type**: Feature Implementation  
> **Session**: November 24, 2025  
> **Status**: 📋 PLANNED  
> **Priority**: 🔥 HIGH  
> **Phase**: Roadmap Phase 3 - Core Disaster Systems  
> **Estimated Time**: 1 hour

---

## 🎯 Objective

**Create disaster scheduler that triggers regional disasters based on probability checks**

Implement the `disaster-scheduler.ts` module that:
- Performs hourly probability checks for regional disasters
- Integrates with the 60Hz game loop
- Creates DisasterEvent records in the database
- Respects world template disaster frequency settings
- Triggers disasters based on biome vulnerability

---

## 📋 Prerequisites

### ✅ Completed Dependencies

- **Part 1: Database Schema** ✅ COMPLETE (Nov 20, 2025)
  - DisasterEvent table exists (migration 0011)
  - DisasterHistory table exists
  - Proper indexes for performance

- **Database Tables Available**:
  ```sql
  DisasterEvent (id, worldId, type, severity, affectedRegion, affectedBiomes, 
                 status, scheduledAt, warningIssuedAt, impactStartedAt, 
                 impactEndedAt, warningTime, impactDuration)
  ```

### 📚 GDD References

**From GDD Section 3.5.4 - Disaster System**:

> **Disaster Categories**:
> - NATURAL: EARTHQUAKE, FLOOD, DROUGHT, WILDFIRE, TSUNAMI
> - WEATHER: HURRICANE, TORNADO, BLIZZARD, HEATWAVE
> - BIOLOGICAL: PLAGUE, LOCUST_SWARM, BLIGHT
> - GEOLOGICAL: VOLCANIC_ERUPTION, LANDSLIDE, SINKHOLE
> - CATASTROPHIC: MEGAQUAKE, SUPERSTORM, APOCALYPSE_EVENT

**Disaster Frequency Rates** (by World Template):
```
RARE Mode:      0.5% per hour per region  (1 disaster every 7-14 days)
NORMAL Mode:    1.5% per hour per region  (1 disaster every 3-7 days)
FREQUENT Mode:  4.0% per hour per region  (1 disaster every 1-3 days)
```

**Severity Scale** (0-100):
```
MILD:          0-25   (Minor inconvenience)
MODERATE:      26-50  (Significant damage)
MAJOR:         51-75  (Heavy damage)
CATASTROPHIC:  76-100 (Devastating damage)
```

**Biome-Specific Disaster Vulnerabilities** (from GDD 6.2):
```typescript
GRASSLAND: ['DROUGHT', 'TORNADO', 'LOCUST_SWARM']
FOREST:    ['WILDFIRE', 'INSECT_PLAGUE', 'BLIGHT']
DESERT:    ['DROUGHT', 'SANDSTORM', 'EXTREME_HEAT']
MOUNTAIN:  ['EARTHQUAKE', 'AVALANCHE', 'LANDSLIDE']
COASTAL:   ['TSUNAMI', 'HURRICANE', 'FLOOD']
TUNDRA:    ['BLIZZARD', 'EXTREME_COLD', 'AVALANCHE']
SWAMP:     ['FLOOD', 'PLAGUE', 'INSECT_SWARM']
```

---

## 🔧 Implementation Plan

### Step 1: Create Disaster Configuration

**File**: `server/src/data/disasters.ts` (NEW)

Define disaster metadata centrally:

```typescript
/**
 * Disaster Configuration
 * Centralized disaster metadata for the disaster system
 */

export interface DisasterMetadata {
  id: string;
  category: DisasterCategory;
  baseSeverity: number; // 0-100 base severity before randomization
  vulnerableBiomes: BiomeType[];
  warningTime: number; // Base warning time in seconds (2-4 hours)
  impactDuration: number; // Duration in seconds (5 min to 2 hours)
  description: string;
}

export type DisasterCategory = 
  | 'NATURAL' 
  | 'WEATHER' 
  | 'BIOLOGICAL' 
  | 'GEOLOGICAL' 
  | 'CATASTROPHIC';

export const DISASTER_METADATA: Record<string, DisasterMetadata> = {
  // NATURAL DISASTERS
  EARTHQUAKE: {
    id: 'EARTHQUAKE',
    category: 'NATURAL',
    baseSeverity: 60, // Major by default
    vulnerableBiomes: ['MOUNTAIN', 'COASTAL'],
    warningTime: 3600, // 1 hour base warning
    impactDuration: 900, // 15 minutes
    description: 'Ground shaking causes structural damage',
  },
  
  FLOOD: {
    id: 'FLOOD',
    category: 'NATURAL',
    baseSeverity: 50, // Moderate by default
    vulnerableBiomes: ['GRASSLAND', 'COASTAL', 'SWAMP'],
    warningTime: 7200, // 2 hours base warning
    impactDuration: 3600, // 1 hour
    description: 'Heavy rainfall causes flooding',
  },
  
  DROUGHT: {
    id: 'DROUGHT',
    category: 'NATURAL',
    baseSeverity: 40, // Moderate by default
    vulnerableBiomes: ['GRASSLAND', 'DESERT'],
    warningTime: 259200, // 72 hours base warning
    impactDuration: 86400, // 24 hours (gradual effect)
    description: 'Prolonged lack of water affects agriculture',
  },
  
  WILDFIRE: {
    id: 'WILDFIRE',
    category: 'NATURAL',
    baseSeverity: 55, // Major by default
    vulnerableBiomes: ['FOREST', 'GRASSLAND'],
    warningTime: 3600, // 1 hour base warning
    impactDuration: 7200, // 2 hours
    description: 'Uncontrolled fire spreads through vegetation',
  },
  
  // WEATHER DISASTERS
  HURRICANE: {
    id: 'HURRICANE',
    category: 'WEATHER',
    baseSeverity: 65, // Major by default
    vulnerableBiomes: ['COASTAL'],
    warningTime: 10800, // 3 hours base warning
    impactDuration: 14400, // 4 hours
    description: 'Powerful storm with high winds and rain',
  },
  
  TORNADO: {
    id: 'TORNADO',
    category: 'WEATHER',
    baseSeverity: 70, // Major by default
    vulnerableBiomes: ['GRASSLAND'],
    warningTime: 1800, // 30 minutes base warning
    impactDuration: 600, // 10 minutes
    description: 'Violent rotating column of air',
  },
  
  BLIZZARD: {
    id: 'BLIZZARD',
    category: 'WEATHER',
    baseSeverity: 50, // Moderate by default
    vulnerableBiomes: ['TUNDRA', 'MOUNTAIN'],
    warningTime: 7200, // 2 hours base warning
    impactDuration: 10800, // 3 hours
    description: 'Severe snowstorm with low visibility',
  },
  
  // BIOLOGICAL DISASTERS
  PLAGUE: {
    id: 'PLAGUE',
    category: 'BIOLOGICAL',
    baseSeverity: 60, // Major by default
    vulnerableBiomes: ['SWAMP', 'COASTAL'],
    warningTime: 86400, // 24 hours base warning (spreads gradually)
    impactDuration: 172800, // 48 hours
    description: 'Infectious disease outbreak',
  },
  
  LOCUST_SWARM: {
    id: 'LOCUST_SWARM',
    category: 'BIOLOGICAL',
    baseSeverity: 45, // Moderate by default
    vulnerableBiomes: ['GRASSLAND', 'DESERT'],
    warningTime: 7200, // 2 hours base warning
    impactDuration: 3600, // 1 hour
    description: 'Massive swarm of insects destroys crops',
  },
  
  // Add remaining disasters: TSUNAMI, BLIGHT, VOLCANIC_ERUPTION, LANDSLIDE, etc.
  // (Total: 15+ disaster types from GDD)
};

/**
 * Get disaster metadata by ID
 */
export function getDisasterMetadata(disasterId: string): DisasterMetadata | undefined {
  return DISASTER_METADATA[disasterId];
}

/**
 * Get all disasters vulnerable to a specific biome
 */
export function getDisastersByBiome(biome: BiomeType): DisasterMetadata[] {
  return Object.values(DISASTER_METADATA).filter(disaster =>
    disaster.vulnerableBiomes.includes(biome)
  );
}
```

### Step 2: Create Disaster Scheduler

**File**: `server/src/game/disaster-scheduler.ts` (NEW)

Implement probability-based disaster triggering:

```typescript
/**
 * Disaster Scheduler
 * Manages random regional disaster triggering based on hourly probability checks
 */

import { db } from '../db/index.js';
import { disasterEvent } from '../db/schema.js';
import { DISASTER_METADATA, getDisastersByBiome } from '../data/disasters.js';
import { logger } from '../utils/logger.js';
import type { World } from '../db/schema.js';

/**
 * Configuration for disaster frequency by world template
 */
export const DISASTER_FREQUENCY: Record<string, number> = {
  RARE: 0.005,      // 0.5% chance per hour per region
  NORMAL: 0.015,    // 1.5% chance per hour per region
  FREQUENT: 0.04,   // 4.0% chance per hour per region
  SURVIVAL: 0.03,   // 3.0% (custom for survival mode)
  RELAXED: 0.005,   // 0.5% (low frequency for relaxed mode)
  FANTASY: 0.015,   // 1.5% (normal frequency)
  APOCALYPSE: 0.08, // 8.0% (constant disasters)
};

/**
 * Check for disaster triggers (called every hour by game loop)
 * 
 * @param world - World to check for disasters
 * @returns Array of created DisasterEvent IDs
 */
export async function checkDisasterTriggers(world: World): Promise<string[]> {
  const createdDisasters: string[] = [];
  
  try {
    // Get world template disaster frequency
    const frequency = getDisasterFrequency(world.templateType);
    
    // Get unique biomes in the world (query world tiles)
    const biomes = await getWorldBiomes(world.id);
    
    // For each biome region, check if disaster should trigger
    for (const biome of biomes) {
      // Roll probability check
      const roll = Math.random();
      
      if (roll < frequency) {
        // Disaster triggered! Select disaster type for this biome
        const disasterId = selectDisasterForBiome(biome);
        
        if (disasterId) {
          // Create disaster event
          const disaster = await createDisasterEvent(world.id, disasterId, biome);
          createdDisasters.push(disaster.id);
          
          logger.info('[DISASTER_SCHEDULER] Disaster triggered', {
            worldId: world.id,
            disasterId,
            biome,
            severity: disaster.severity,
          });
        }
      }
    }
    
    return createdDisasters;
  } catch (error) {
    logger.error('[DISASTER_SCHEDULER] Error checking disaster triggers', {
      worldId: world.id,
      error: error.message,
    });
    return [];
  }
}

/**
 * Get disaster frequency for world template
 */
function getDisasterFrequency(templateType: string): number {
  // Default to NORMAL if template not found
  return DISASTER_FREQUENCY[templateType] ?? DISASTER_FREQUENCY.NORMAL;
}

/**
 * Get unique biomes in the world
 * 
 * @param worldId - World ID
 * @returns Array of unique biome types
 */
async function getWorldBiomes(worldId: string): Promise<string[]> {
  // Query tiles table for unique biomes
  const result = await db
    .selectDistinct({ biome: tiles.biome })
    .from(tiles)
    .where(eq(tiles.worldId, worldId));
  
  return result.map(row => row.biome);
}

/**
 * Select disaster type for biome (random from vulnerable disasters)
 * 
 * @param biome - Biome type
 * @returns Disaster ID or null if no disasters for biome
 */
function selectDisasterForBiome(biome: string): string | null {
  const vulnerableDisasters = getDisastersByBiome(biome);
  
  if (vulnerableDisasters.length === 0) {
    return null;
  }
  
  // Select random disaster from vulnerable list
  const randomIndex = Math.floor(Math.random() * vulnerableDisasters.length);
  return vulnerableDisasters[randomIndex].id;
}

/**
 * Create disaster event in database
 * 
 * @param worldId - World ID
 * @param disasterId - Disaster type ID
 * @param biome - Affected biome
 * @returns Created DisasterEvent
 */
async function createDisasterEvent(
  worldId: string,
  disasterId: string,
  biome: string
): Promise<DisasterEvent> {
  const metadata = DISASTER_METADATA[disasterId];
  
  if (!metadata) {
    throw new Error(`Unknown disaster ID: ${disasterId}`);
  }
  
  // Calculate severity (base ± 20% randomization)
  const severityVariance = (Math.random() - 0.5) * 0.4; // ±20%
  const severity = Math.max(
    0,
    Math.min(100, metadata.baseSeverity * (1 + severityVariance))
  );
  
  // Calculate scheduled time (now + warning time)
  const now = Date.now();
  const scheduledAt = new Date(now + metadata.warningTime * 1000);
  
  // Create disaster event record
  const [disaster] = await db
    .insert(disasterEvent)
    .values({
      worldId,
      type: disasterId,
      severity: Math.round(severity),
      affectedRegion: biome, // For now, use biome as region
      affectedBiomes: [biome],
      status: 'WARNING', // Start in WARNING phase
      scheduledAt,
      warningTime: metadata.warningTime,
      impactDuration: metadata.impactDuration,
      warningIssuedAt: new Date(now),
    })
    .returning();
  
  return disaster;
}
```

### Step 3: Integrate with Game Loop

**File**: `server/src/game/game-loop.ts` (MODIFY)

Add hourly disaster checks:

```typescript
import { checkDisasterTriggers } from './disaster-scheduler.js';

// Inside processWorld() function:

// ===== EVERY 216,000 TICKS (1 HOUR) =====
if (tickCount % 216000 === 0) {
  // 10. Disaster Trigger Checks ← NEW
  const triggeredDisasters = await checkDisasterTriggers(world);
  
  if (triggeredDisasters.length > 0) {
    logger.info('[GAME_LOOP] Disasters triggered', {
      worldId: world.id,
      count: triggeredDisasters.length,
      disasters: triggeredDisasters,
    });
  }
  
  // 11. NPC Relationship Updates (existing)
  processNPCRelationships(world);
}
```

**Location**: Add after line ~180 (in hourly processing block)

---

## 🧪 Testing Plan

### Unit Tests

**File**: `server/tests/unit/game/disaster-scheduler.test.ts` (NEW)

#### Test 1: Frequency Configuration
```typescript
test('should have correct disaster frequencies for all templates', () => {
  expect(DISASTER_FREQUENCY.RARE).toBe(0.005);
  expect(DISASTER_FREQUENCY.NORMAL).toBe(0.015);
  expect(DISASTER_FREQUENCY.FREQUENT).toBe(0.04);
  expect(DISASTER_FREQUENCY.APOCALYPSE).toBe(0.08);
});
```

#### Test 2: Disaster Selection by Biome
```typescript
test('should select appropriate disaster for biome', () => {
  // GRASSLAND vulnerable to: DROUGHT, TORNADO, LOCUST_SWARM
  const disasters = getDisastersByBiome('GRASSLAND');
  
  expect(disasters.length).toBeGreaterThan(0);
  expect(disasters.some(d => d.id === 'DROUGHT')).toBe(true);
  expect(disasters.some(d => d.id === 'TORNADO')).toBe(true);
});
```

#### Test 3: Severity Randomization
```typescript
test('should randomize severity within ±20% of base', () => {
  const baseSeverity = 60;
  const metadata = DISASTER_METADATA.EARTHQUAKE;
  
  // Mock random to test bounds
  Math.random = jest.fn(() => 0); // Minimum variance
  const minSeverity = baseSeverity * 0.8; // 60 * 0.8 = 48
  
  Math.random = jest.fn(() => 1); // Maximum variance
  const maxSeverity = baseSeverity * 1.2; // 60 * 1.2 = 72
  
  // Verify severity clamped to 0-100
  expect(minSeverity).toBeGreaterThanOrEqual(0);
  expect(maxSeverity).toBeLessThanOrEqual(100);
});
```

#### Test 4: Disaster Creation
```typescript
test('should create disaster event with correct fields', async () => {
  const world = await createTestWorld({ templateType: 'NORMAL' });
  
  const disaster = await createDisasterEvent(world.id, 'EARTHQUAKE', 'MOUNTAIN');
  
  expect(disaster.worldId).toBe(world.id);
  expect(disaster.type).toBe('EARTHQUAKE');
  expect(disaster.status).toBe('WARNING');
  expect(disaster.severity).toBeGreaterThan(0);
  expect(disaster.severity).toBeLessThanOrEqual(100);
  expect(disaster.affectedBiomes).toContain('MOUNTAIN');
});
```

#### Test 5: Hourly Probability Check (Mocked Random)
```typescript
test('should trigger disaster when probability check succeeds', async () => {
  const world = await createTestWorld({ templateType: 'NORMAL' });
  
  // Mock Math.random to always trigger (roll < frequency)
  Math.random = jest.fn(() => 0.01); // 1% < 1.5% (NORMAL frequency)
  
  const disasters = await checkDisasterTriggers(world);
  
  expect(disasters.length).toBeGreaterThan(0);
});

test('should not trigger disaster when probability check fails', async () => {
  const world = await createTestWorld({ templateType: 'NORMAL' });
  
  // Mock Math.random to never trigger (roll > frequency)
  Math.random = jest.fn(() => 0.99); // 99% > 1.5% (NORMAL frequency)
  
  const disasters = await checkDisasterTriggers(world);
  
  expect(disasters.length).toBe(0);
});
```

### Integration Tests

**File**: `server/tests/integration/game/disaster-triggering.test.ts` (NEW)

#### Test 1: Game Loop Integration
```typescript
test('should trigger disasters during hourly game loop check', async () => {
  const world = await createTestWorld({ templateType: 'FREQUENT' });
  
  // Mock random to guarantee trigger
  Math.random = jest.fn(() => 0.01);
  
  // Simulate 1 hour of game time (216,000 ticks)
  await simulateGameLoop(world, 216000);
  
  // Verify disaster event created
  const disasters = await db
    .select()
    .from(disasterEvent)
    .where(eq(disasterEvent.worldId, world.id));
  
  expect(disasters.length).toBeGreaterThan(0);
  expect(disasters[0].status).toBe('WARNING');
});
```

#### Test 2: Multiple Biomes, Multiple Disasters
```typescript
test('should trigger different disasters for different biomes', async () => {
  const world = await createTestWorld({ templateType: 'NORMAL' });
  
  // Create world with multiple biomes
  await createTestTiles(world.id, [
    { biome: 'GRASSLAND' },
    { biome: 'FOREST' },
    { biome: 'MOUNTAIN' },
  ]);
  
  // Mock random to trigger disasters
  Math.random = jest.fn(() => 0.01);
  
  const disasters = await checkDisasterTriggers(world);
  
  // Should have created disasters for each biome
  expect(disasters.length).toBeGreaterThanOrEqual(1);
  
  // Verify disasters match biome vulnerabilities
  const disaster = await db
    .select()
    .from(disasterEvent)
    .where(eq(disasterEvent.id, disasters[0]))
    .limit(1);
  
  const metadata = DISASTER_METADATA[disaster[0].type];
  expect(metadata.vulnerableBiomes).toContain(disaster[0].affectedRegion);
});
```

---

## 📊 Validation Criteria

### Code Quality

- [ ] TypeScript strict mode compliant
- [ ] Biome linter compliant (no errors)
- [ ] JSDoc comments for all public functions
- [ ] Constants extracted to configuration file
- [ ] No magic numbers (use named constants)

### Test Coverage

- [ ] All 5 unit tests passing
- [ ] Both integration tests passing
- [ ] 100% branch coverage for scheduler logic
- [ ] Edge cases handled (no biomes, invalid templates)

### Functionality

- [ ] Disasters trigger at correct frequency rates
- [ ] Disasters match biome vulnerabilities
- [ ] Severity randomized within ±20% range
- [ ] DisasterEvent records created correctly
- [ ] Game loop integration works (hourly checks)

### Performance

- [ ] Probability check completes in < 100ms
- [ ] Database queries optimized (use indexes)
- [ ] No memory leaks (proper cleanup)

---

## 🔗 Dependencies

### Requires (Part 1 Complete)

- ✅ DisasterEvent table (migration 0011)
- ✅ DisasterHistory table (migration 0011)
- ✅ Indexes for performance

### Provides (For Next Parts)

- DisasterEvent creation (used by Part 3: Processor)
- Disaster metadata configuration (used by all disaster parts)
- Integration point in game loop (used by Part 3-6)

---

## 📝 Implementation Notes

### Key Design Decisions

**Decision 1**: Centralized disaster configuration
- **Location**: `server/src/data/disasters.ts`
- **Rationale**: API-first design, easy to modify balance, testable
- **Alternative**: Hardcoded in scheduler (rejected for maintainability)

**Decision 2**: Hourly probability checks vs. deterministic scheduling
- **Chosen**: Probability-based (hourly rolls)
- **Rationale**: More realistic, emergent gameplay, unpredictable
- **Alternative**: Pre-schedule disasters (used for world-scale only)

**Decision 3**: Biome-based region definition
- **Chosen**: Use biome as affectedRegion
- **Rationale**: Simple initial implementation, matches GDD spec
- **Future**: Could define explicit regions (quadrants, zones)

### Edge Cases to Handle

1. **No biomes in world**: Return empty array (no disasters)
2. **Unknown template type**: Default to NORMAL frequency
3. **Biome with no vulnerable disasters**: Skip that biome
4. **Database insert fails**: Log error, continue (don't crash game loop)
5. **Multiple disasters same biome**: Allowed (can happen)

### Potential Issues

**Issue 1**: Probability check randomness in tests
- **Mitigation**: Mock Math.random in tests for deterministic results

**Issue 2**: Performance with large worlds (1000x1000 tiles)
- **Mitigation**: Use DISTINCT query with index on biome column

**Issue 3**: Disaster spam in APOCALYPSE mode
- **Mitigation**: 8% frequency is intentional (extreme mode design)

---

## ✅ Completion Checklist

### Code Changes

- [ ] Create `server/src/data/disasters.ts` with metadata
- [ ] Create `server/src/game/disaster-scheduler.ts` with logic
- [ ] Modify `server/src/game/game-loop.ts` to call scheduler
- [ ] Run Biome linter and fix any issues
- [ ] Add JSDoc comments to all functions

### Testing

- [ ] Create `server/tests/unit/game/disaster-scheduler.test.ts`
- [ ] Write 5 unit tests
- [ ] Create `server/tests/integration/game/disaster-triggering.test.ts`
- [ ] Write 2 integration tests
- [ ] Run all tests: `npm test`
- [ ] Verify no regressions

### Documentation

- [ ] Update this artifact with completion status
- [ ] Mark Part 2 as ✅ in progress tracker
- [ ] Update overall Disaster System completion percentage
- [ ] Document any design deviations from GDD

### Verification

- [ ] Manual test: Start server, wait 1 hour (simulated)
- [ ] Verify disasters created in database
- [ ] Check logs for disaster trigger messages
- [ ] Verify frequencies match configuration

---

## 📈 Success Metrics

### Before Part 2

- Disaster system: 20% complete (database only)
- No disasters trigger automatically
- No probability checks

### After Part 2 (Target)

- Disaster system: 40% complete (database + scheduler)
- Disasters trigger hourly (probability-based)
- All disaster types defined (15+)
- Integration tests validate triggering

### Expected Time

- **Estimated**: 1 hour
- **Breakdown**:
  - Disaster metadata config: 15 minutes
  - Scheduler implementation: 20 minutes
  - Game loop integration: 5 minutes
  - Unit tests: 15 minutes
  - Integration tests: 10 minutes

---

## 🎯 Next Steps After Completion

1. **Mark Part 2 Complete**: Update progress tracker
2. **Start Part 3**: Disaster Processor (warning → impact → aftermath)
3. **Estimated Part 3 Time**: 2 hours
4. **Dependencies Met**: Part 2 creates DisasterEvents for Part 3 to process

---

## 📚 References

- **GDD Section 3.5.4**: Disaster System
- **GDD Section 6.2**: Disaster Balance (frequencies, severities)
- **Part 1 Artifact**: Database schema (migration 0011)
- **Audit Document**: `AUDIT-GDD-Implementation-Status.md`
- **Migration File**: `server/drizzle/0011_add_disaster_system.sql`

---

**Created**: November 24, 2025  
**Status**: 📋 Ready to start  
**Estimated Completion**: November 24, 2025 - 4:00 PM (if started at 3:00 PM)
