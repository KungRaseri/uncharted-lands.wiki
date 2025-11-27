# AGENT DIRECTIVE: Construction Time Integration

> **Artifact**: #1 - Construction Time Integration  
> **Priority**: 🔥 CRITICAL - BLOCKS EMERGENCY CONSTRUCTION  
> **Estimated Effort**: 3 hours  
> **Created**: November 27, 2025  
> **Status**: READY TO START

---

## Mission Statement

**Objective**: Implement time-based construction queue system to replace instant building and enable emergency construction during disasters.

**Why Critical**: 
- Blocks emergency construction feature (disaster system completeness)
- Required for strategic gameplay depth (planning vs. instant gratification)
- Foundation for construction-related UI components
- GDD specifies construction times from instant → 30 days

**Success Definition**: Players can queue structures that build over time, with emergency construction available during disaster warnings at 2x speed and 2.5x resource cost.

---

## Context & Background

### Current State

**What Works**:
- ✅ Instant structure building (all structures complete immediately)
- ✅ Resource validation before building
- ✅ Structure placement in database
- ✅ Socket.IO broadcast of structure-built event

**What's Missing**:
- ❌ Time-based construction (all instant currently)
- ❌ Construction queue (can't queue builds)
- ❌ Emergency construction (no 2x speed option)
- ❌ Construction progress tracking
- ❌ Construction events (started, progress, complete)

### GDD Specifications

**From GDD Section 4.2** (Construction Time System):

```typescript
// Example construction times
TENT: 0 seconds (instant)
FARM: 180 seconds (3 minutes)
HOUSE: 600 seconds (10 minutes)
TOWN_HALL: 3600 seconds (1 hour)
RESEARCH_LAB: 5400 seconds (1.5 hours)
EMERGENCY_SHELTER: 7200 seconds (2 hours)
GUILD_MONUMENT: 2592000 seconds (30 days)
```

**From GDD Section 6.3** (Construction Time Balance):

```typescript
// Construction Queue Rules
Max Simultaneous: 3 structures building at once
Max Queue Size: 10 structures waiting
Queue Management:
  - Can reorder queue anytime
  - Can cancel queued items (100% refund if not started)
  - Cannot cancel in-progress (50% refund if cancelled)
  - Emergency constructions jump queue
```

**Emergency Construction** (GDD Section 4.6):

```typescript
Emergency Mode:
  - Available: 24hr before + 72hr after disaster
  - Speed: 2x faster (0.5x time)
  - Cost: 2.5x resource cost
  - Eligible Structures: EMERGENCY_SHELTER, HOSPITAL, RELIEF_CENTER, HOUSING
  - Restriction: Cannot rush SPECIALIZATION, GUILD_STRUCTURES, RESEARCH, WATCHTOWER
```

### Related Systems

**Depends On** (Already Complete):
- ✅ Structure definitions (`client/src/lib/game/structures.ts`)
- ✅ Resource system (`server/src/game/resource-calculator.ts`)
- ✅ Game loop (60Hz tick system in `server/src/game/game-loop.ts`)
- ✅ Disaster system backend (disaster-scheduler.ts, disaster-processor.ts)

**Blocks** (Waiting on This):
- 🚧 Artifact 2: Disaster UI Components (emergency construction UI)
- 🚧 Artifact 3: E2E Testing (construction time scenarios)

---

## Technical Implementation Plan

### Phase 1: Database Schema (30 minutes)

**File**: `server/src/db/schema.ts`

**Add ConstructionQueue Table**:

```typescript
export const ConstructionQueue = pgTable('ConstructionQueue', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  settlementId: text('settlementId').notNull().references(() => Settlement.id, { onDelete: 'cascade' }),
  structureType: text('structureType').notNull(), // 'FARM', 'HOUSE', etc.
  
  // Timing
  startedAt: timestamp('startedAt'), // NULL if queued but not started
  completesAt: timestamp('completesAt'), // When construction finishes
  
  // Resources (already deducted when queued)
  resourcesCost: jsonb('resourcesCost').notNull(), // { wood: 100, stone: 50, ... }
  
  // Queue Management
  status: text('status').notNull().default('QUEUED'), // 'QUEUED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'
  position: integer('position').notNull(), // 0-2 = active, 3-9 = queued
  
  // Emergency Construction
  isEmergency: boolean('isEmergency').default(false),
  
  // Metadata
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow()
});

export const ConstructionQueueRelations = relations(ConstructionQueue, ({ one }) => ({
  settlement: one(Settlement, {
    fields: [ConstructionQueue.settlementId],
    references: [Settlement.id]
  })
}));

export type ConstructionQueue = typeof ConstructionQueue.$inferSelect;
export type NewConstructionQueue = typeof ConstructionQueue.$inferInsert;
```

**Add Indexes**:

```typescript
// In schema.ts after table definition
CREATE INDEX idx_construction_settlement ON ConstructionQueue(settlementId);
CREATE INDEX idx_construction_status ON ConstructionQueue(status);
CREATE INDEX idx_construction_active ON ConstructionQueue(settlementId, status) 
  WHERE status = 'IN_PROGRESS';
```

**Migration Steps**:
1. Run `npm run db:generate` (generates migration SQL)
2. Review generated SQL in `server/drizzle/` folder
3. Run `npm run db:push` (apply to database)
4. Verify table exists: `npm run db:studio`

**Success Criteria**:
- ✅ ConstructionQueue table exists in database
- ✅ Relations to Settlement work
- ✅ Indexes created for performance
- ✅ Type exports available for TypeScript

---

### Phase 2: Construction Queue Processor (1.5 hours)

**File**: `server/src/game/construction-queue-processor.ts` (NEW)

**Core Logic**:

```typescript
import { db } from '../db/index.js';
import { ConstructionQueue, Settlement, SettlementStructure } from '../db/schema.js';
import { eq, and, lte } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';
import { io } from '../index.js'; // Socket.IO instance

/**
 * Process construction queues for all settlements
 * Called every tick (60 times per second)
 */
export async function processConstructionQueues(worldId: string, currentTime: number) {
  // 1. Get all active constructions (IN_PROGRESS status)
  const activeConstructions = await db
    .select()
    .from(ConstructionQueue)
    .innerJoin(Settlement, eq(ConstructionQueue.settlementId, Settlement.id))
    .where(
      and(
        eq(Settlement.worldId, worldId),
        eq(ConstructionQueue.status, 'IN_PROGRESS'),
        lte(ConstructionQueue.completesAt, new Date(currentTime)) // Time's up
      )
    );

  // 2. Complete finished constructions
  for (const { ConstructionQueue: construction, Settlement: settlement } of activeConstructions) {
    await completeConstruction(settlement, construction, currentTime);
  }

  // 3. Start next queued constructions (if slots available)
  const settlements = await db
    .select()
    .from(Settlement)
    .where(eq(Settlement.worldId, worldId));

  for (const settlement of settlements) {
    await startNextQueuedConstruction(settlement.id, currentTime);
  }
}

/**
 * Complete a construction that has finished
 */
async function completeConstruction(
  settlement: Settlement,
  construction: ConstructionQueue,
  currentTime: number
) {
  // 1. Create the actual structure in database
  const newStructure = await db.insert(SettlementStructure).values({
    id: createId(),
    settlementId: settlement.id,
    name: construction.structureType, // e.g., 'Farm', 'House'
    category: getStructureCategory(construction.structureType),
    buildingType: construction.structureType,
    level: 1,
    health: 100, // Structures start at full health
    staffed: false // Population assignment (future)
  }).returning();

  // 2. Mark construction as complete
  await db
    .update(ConstructionQueue)
    .set({ 
      status: 'COMPLETE',
      updatedAt: new Date(currentTime)
    })
    .where(eq(ConstructionQueue.id, construction.id));

  // 3. Emit Socket.IO event
  io.to(`world:${settlement.worldId}`).emit('construction-complete', {
    settlementId: settlement.id,
    structureId: newStructure[0].id,
    structureType: construction.structureType,
    constructionTime: construction.completesAt.getTime() - construction.startedAt.getTime(),
    timestamp: currentTime
  });

  console.log(`[CONSTRUCTION] Completed ${construction.structureType} for settlement ${settlement.id}`);
}

/**
 * Start next queued construction if slots available
 */
async function startNextQueuedConstruction(settlementId: string, currentTime: number) {
  // 1. Count active constructions
  const activeCount = await db
    .select()
    .from(ConstructionQueue)
    .where(
      and(
        eq(ConstructionQueue.settlementId, settlementId),
        eq(ConstructionQueue.status, 'IN_PROGRESS')
      )
    );

  // 2. If slots available (max 3 simultaneous)
  if (activeCount.length < 3) {
    // 3. Get next queued construction (lowest position)
    const nextQueued = await db
      .select()
      .from(ConstructionQueue)
      .where(
        and(
          eq(ConstructionQueue.settlementId, settlementId),
          eq(ConstructionQueue.status, 'QUEUED')
        )
      )
      .orderBy(ConstructionQueue.position)
      .limit(1);

    if (nextQueued.length > 0) {
      const construction = nextQueued[0];
      
      // 4. Calculate completion time
      const baseTime = getConstructionTime(construction.structureType);
      const completionTime = construction.isEmergency 
        ? currentTime + (baseTime / 2) // 2x faster
        : currentTime + baseTime;

      // 5. Start construction
      await db
        .update(ConstructionQueue)
        .set({
          status: 'IN_PROGRESS',
          startedAt: new Date(currentTime),
          completesAt: new Date(completionTime),
          updatedAt: new Date(currentTime)
        })
        .where(eq(ConstructionQueue.id, construction.id));

      // 6. Emit Socket.IO event
      const settlement = await db.query.Settlement.findFirst({
        where: eq(Settlement.id, settlementId)
      });

      io.to(`world:${settlement.worldId}`).emit('construction-started', {
        settlementId,
        constructionId: construction.id,
        structureType: construction.structureType,
        completesAt: completionTime,
        isEmergency: construction.isEmergency,
        timestamp: currentTime
      });

      console.log(`[CONSTRUCTION] Started ${construction.structureType} for settlement ${settlementId}`);
    }
  }
}

/**
 * Get construction time for structure type (in milliseconds)
 */
function getConstructionTime(structureType: string): number {
  const times: Record<string, number> = {
    // Tier 1: Basic (0-5 minutes)
    TENT: 0,
    FARM: 180000, // 3 minutes
    LUMBER_MILL: 180000,
    QUARRY: 180000,
    MINE: 240000, // 4 minutes
    STORAGE: 300000, // 5 minutes
    
    // Tier 2: Intermediate (5-30 minutes)
    HOUSE: 600000, // 10 minutes
    WORKSHOP: 900000, // 15 minutes
    MARKETPLACE: 1800000, // 30 minutes
    
    // Tier 3: Advanced (1-4 hours)
    TOWN_HALL: 3600000, // 1 hour
    RESEARCH_LAB: 5400000, // 1.5 hours
    HOSPITAL: 7200000, // 2 hours
    
    // Tier 4: Disaster Defense (2-8 hours)
    EMERGENCY_SHELTER: 7200000, // 2 hours
    WATCHTOWER: 10800000, // 3 hours
    
    // Default: 10 minutes
  };
  
  return times[structureType] || 600000;
}

/**
 * Get structure category from type
 */
function getStructureCategory(structureType: string): string {
  const categories: Record<string, string> = {
    FARM: 'EXTRACTOR',
    LUMBER_MILL: 'EXTRACTOR',
    QUARRY: 'EXTRACTOR',
    MINE: 'EXTRACTOR',
    HOUSE: 'BUILDING',
    WORKSHOP: 'BUILDING',
    TOWN_HALL: 'BUILDING',
    MARKETPLACE: 'BUILDING',
    RESEARCH_LAB: 'BUILDING',
    HOSPITAL: 'BUILDING',
    EMERGENCY_SHELTER: 'BUILDING',
    WATCHTOWER: 'BUILDING',
    TENT: 'BUILDING',
    STORAGE: 'BUILDING'
  };
  
  return categories[structureType] || 'BUILDING';
}
```

**Game Loop Integration**:

**File**: `server/src/game/game-loop.ts`

```typescript
// Add import at top
import { processConstructionQueues } from './construction-queue-processor.js';

// In processWorld() function, add after resource processing:
async function processWorld(world: World) {
  // ... existing resource/population code ...
  
  // Process construction queues (every tick)
  await processConstructionQueues(world.id, Date.now());
  
  // ... rest of function ...
}
```

**Success Criteria**:
- ✅ Construction queue processor runs every tick
- ✅ Completed constructions create structures
- ✅ Next queued items start when slots available
- ✅ Socket.IO events emitted correctly
- ✅ Emergency construction 2x faster

---

### Phase 3: API Endpoint Modifications (1 hour)

**File**: `server/src/api/routes/structures.ts`

**Modify POST /api/structures/create**:

```typescript
// BEFORE (instant building):
router.post('/create', async (req, res) => {
  // ... validation ...
  
  // Create structure immediately
  const newStructure = await db.insert(SettlementStructure).values({
    // ... fields ...
  });
  
  // Broadcast immediately
  io.to(`world:${settlement.worldId}`).emit('structure-built', { ... });
});

// AFTER (queued building):
router.post('/create', async (req, res) => {
  const { settlementId, buildingType, isEmergency = false } = req.body;
  
  // 1. Validate settlement ownership
  const settlement = await db.query.Settlement.findFirst({
    where: eq(Settlement.id, settlementId)
  });
  
  if (!settlement || settlement.playerProfileId !== req.user.profileId) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  // 2. Get structure cost
  const cost = getStructureCost(buildingType);
  
  // 3. Emergency construction validation
  if (isEmergency) {
    // Check if disaster warning active
    const activeDisaster = await db.query.DisasterEvent.findFirst({
      where: and(
        eq(DisasterEvent.worldId, settlement.worldId),
        eq(DisasterEvent.status, 'WARNING')
      )
    });
    
    if (!activeDisaster) {
      return res.status(400).json({ 
        error: 'Emergency construction only available during disaster warnings' 
      });
    }
    
    // Check if structure is eligible for emergency construction
    const eligibleStructures = ['EMERGENCY_SHELTER', 'HOSPITAL', 'RELIEF_CENTER', 'HOUSE'];
    if (!eligibleStructures.includes(buildingType)) {
      return res.status(400).json({ 
        error: `${buildingType} cannot be rush constructed` 
      });
    }
    
    // Apply 2.5x cost multiplier
    cost.wood = Math.floor(cost.wood * 2.5);
    cost.stone = Math.floor(cost.stone * 2.5);
    cost.ore = Math.floor(cost.ore * 2.5);
  }
  
  // 4. Check resources available
  const storage = await db.query.SettlementStorage.findFirst({
    where: eq(SettlementStorage.settlementId, settlementId)
  });
  
  if (storage.wood < cost.wood || storage.stone < cost.stone || storage.ore < cost.ore) {
    return res.status(400).json({ error: 'Insufficient resources' });
  }
  
  // 5. Check queue size (max 10)
  const queueCount = await db
    .select()
    .from(ConstructionQueue)
    .where(
      and(
        eq(ConstructionQueue.settlementId, settlementId),
        eq(ConstructionQueue.status, 'QUEUED')
      )
    );
  
  if (queueCount.length >= 10) {
    return res.status(400).json({ error: 'Construction queue full (max 10)' });
  }
  
  // 6. Deduct resources immediately
  await db
    .update(SettlementStorage)
    .set({
      wood: storage.wood - cost.wood,
      stone: storage.stone - cost.stone,
      ore: storage.ore - cost.ore
    })
    .where(eq(SettlementStorage.id, storage.id));
  
  // 7. Add to construction queue
  const position = isEmergency ? 0 : queueCount.length; // Emergency jumps to front
  
  const construction = await db.insert(ConstructionQueue).values({
    id: createId(),
    settlementId,
    structureType: buildingType,
    resourcesCost: cost,
    status: 'QUEUED',
    position,
    isEmergency,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  // 8. Emit Socket.IO event
  io.to(`world:${settlement.worldId}`).emit('queue-updated', {
    settlementId,
    construction: construction[0],
    timestamp: Date.now()
  });
  
  // 9. Return success
  res.json({ 
    success: true, 
    construction: construction[0],
    message: isEmergency 
      ? 'Emergency construction started (2x speed, 2.5x cost)'
      : 'Structure added to construction queue'
  });
});
```

**Add Queue Management Endpoints**:

```typescript
// GET /api/structures/queue/:settlementId - Get construction queue
router.get('/queue/:settlementId', async (req, res) => {
  const { settlementId } = req.params;
  
  const queue = await db
    .select()
    .from(ConstructionQueue)
    .where(eq(ConstructionQueue.settlementId, settlementId))
    .orderBy(ConstructionQueue.position);
  
  res.json({ queue });
});

// DELETE /api/structures/queue/:constructionId - Cancel construction
router.delete('/queue/:constructionId', async (req, res) => {
  const { constructionId } = req.params;
  
  const construction = await db.query.ConstructionQueue.findFirst({
    where: eq(ConstructionQueue.id, constructionId)
  });
  
  if (!construction) {
    return res.status(404).json({ error: 'Construction not found' });
  }
  
  // Refund resources
  const refundPercent = construction.status === 'QUEUED' ? 1.0 : 0.5;
  const refund = {
    wood: Math.floor(construction.resourcesCost.wood * refundPercent),
    stone: Math.floor(construction.resourcesCost.stone * refundPercent),
    ore: Math.floor(construction.resourcesCost.ore * refundPercent)
  };
  
  await db
    .update(SettlementStorage)
    .set({
      wood: sql`wood + ${refund.wood}`,
      stone: sql`stone + ${refund.stone}`,
      ore: sql`ore + ${refund.ore}`
    })
    .where(eq(SettlementStorage.settlementId, construction.settlementId));
  
  // Delete construction
  await db.delete(ConstructionQueue).where(eq(ConstructionQueue.id, constructionId));
  
  res.json({ 
    success: true, 
    refund,
    message: construction.status === 'QUEUED' 
      ? '100% resources refunded'
      : '50% resources refunded (construction in progress)'
  });
});
```

**Success Criteria**:
- ✅ POST /create adds to queue instead of instant build
- ✅ Emergency construction validated and costed correctly
- ✅ Resources deducted immediately when queued
- ✅ Queue management endpoints work (get, cancel)

---

### Phase 4: Socket.IO Events (30 minutes)

**File**: `server/src/types/socket-events.ts`

**Add Construction Events**:

```typescript
// Add to ServerToClientEvents interface
export interface ServerToClientEvents {
  // ... existing events ...
  
  // Construction Events
  'construction-started': (data: ConstructionStartedEvent) => void;
  'construction-progress': (data: ConstructionProgressEvent) => void;
  'construction-complete': (data: ConstructionCompleteEvent) => void;
  'queue-updated': (data: QueueUpdatedEvent) => void;
}

export interface ConstructionStartedEvent {
  settlementId: string;
  constructionId: string;
  structureType: string;
  completesAt: number; // Timestamp
  isEmergency: boolean;
  timestamp: number;
}

export interface ConstructionProgressEvent {
  settlementId: string;
  constructionId: string;
  progress: number; // 0-100 percentage
  timeRemaining: number; // Milliseconds
  timestamp: number;
}

export interface ConstructionCompleteEvent {
  settlementId: string;
  structureId: string;
  structureType: string;
  constructionTime: number; // Total time taken (ms)
  timestamp: number;
}

export interface QueueUpdatedEvent {
  settlementId: string;
  construction: ConstructionQueue;
  timestamp: number;
}
```

**Success Criteria**:
- ✅ 4 construction events defined
- ✅ Type safety for all event payloads
- ✅ Events documented in Socket.IO docs

---

### Phase 5: Testing (30 minutes)

**File**: `server/tests/unit/game/construction-queue-processor.test.ts` (NEW)

```typescript
import { describe, test, expect, beforeEach } from 'vitest';
import { processConstructionQueues, getConstructionTime } from '../../../src/game/construction-queue-processor.js';

describe('Construction Queue Processor', () => {
  describe('getConstructionTime', () => {
    test('should return 0 for TENT (instant)', () => {
      expect(getConstructionTime('TENT')).toBe(0);
    });
    
    test('should return 3 minutes for FARM', () => {
      expect(getConstructionTime('FARM')).toBe(180000);
    });
    
    test('should return 1 hour for TOWN_HALL', () => {
      expect(getConstructionTime('TOWN_HALL')).toBe(3600000);
    });
    
    test('should return default 10 minutes for unknown structure', () => {
      expect(getConstructionTime('UNKNOWN')).toBe(600000);
    });
  });
  
  describe('processConstructionQueues', () => {
    test('should complete finished constructions', async () => {
      // TODO: Integration test with database
    });
    
    test('should start next queued construction when slot available', async () => {
      // TODO: Integration test with database
    });
    
    test('should respect max 3 simultaneous constructions', async () => {
      // TODO: Integration test with database
    });
  });
});
```

**Integration Test**: `server/tests/integration/api/construction.test.ts` (NEW)

```typescript
import { describe, test, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../../src/index.js';

describe('POST /api/structures/create', () => {
  test('should add structure to queue', async () => {
    const response = await request(app)
      .post('/api/structures/create')
      .send({
        settlementId: 'test-settlement',
        buildingType: 'FARM',
        isEmergency: false
      })
      .set('Cookie', 'session=test-session');
    
    expect(response.status).toBe(200);
    expect(response.body.construction.status).toBe('QUEUED');
  });
  
  test('should apply 2.5x cost for emergency construction', async () => {
    // TODO: Test emergency construction cost
  });
  
  test('should reject emergency construction for non-eligible structures', async () => {
    // TODO: Test WATCHTOWER emergency construction fails
  });
});
```

**Success Criteria**:
- ✅ 10+ unit tests covering construction times
- ✅ Integration tests for queue management
- ✅ Emergency construction scenarios tested

---

## Execution Checklist

**Pre-Implementation**:
- [ ] Read GDD Section 4.2 (Construction Time System)
- [ ] Read GDD Section 6.3 (Construction Time Balance)
- [ ] Review `server/src/api/routes/structures.ts` (current implementation)
- [ ] Review `server/src/game/game-loop.ts` (tick system)

**Phase 1: Database (30 min)**:
- [ ] Add ConstructionQueue table to schema.ts
- [ ] Add relations to Settlement
- [ ] Add indexes for performance
- [ ] Run db:generate
- [ ] Run db:push
- [ ] Verify in db:studio

**Phase 2: Queue Processor (1.5 hours)**:
- [ ] Create construction-queue-processor.ts
- [ ] Implement processConstructionQueues()
- [ ] Implement completeConstruction()
- [ ] Implement startNextQueuedConstruction()
- [ ] Add getConstructionTime() lookup
- [ ] Integrate with game-loop.ts

**Phase 3: API Endpoints (1 hour)**:
- [ ] Modify POST /create to add to queue
- [ ] Add emergency construction validation
- [ ] Deduct resources immediately
- [ ] Add GET /queue/:settlementId
- [ ] Add DELETE /queue/:constructionId
- [ ] Test refund logic (100% queued, 50% in-progress)

**Phase 4: Socket.IO Events (30 min)**:
- [ ] Add 4 construction events to socket-events.ts
- [ ] Update Socket.IO documentation
- [ ] Verify type safety

**Phase 5: Testing (30 min)**:
- [ ] Write 10+ unit tests
- [ ] Write integration tests for API
- [ ] Test emergency construction scenarios
- [ ] Run all tests: `npm test`

**Post-Implementation**:
- [ ] Update ARTIFACT-TRACKER-Nov27-2025.md (mark as complete)
- [ ] Update AUDIT-GDD-Implementation-Status.md
- [ ] Create PR with detailed description
- [ ] Manual testing in running game
- [ ] Documentation review

---

## Validation & Testing Strategy

### Unit Tests (10+ tests)

**File**: `construction-queue-processor.test.ts`

1. ✅ Construction time lookup (TENT, FARM, TOWN_HALL, unknown)
2. ✅ Emergency construction 2x speed calculation
3. ✅ Structure category mapping
4. ✅ Queue position assignment
5. ✅ Completion time calculation

### Integration Tests (5+ scenarios)

**File**: `construction.test.ts`

1. ✅ Add structure to queue (normal)
2. ✅ Add structure to queue (emergency)
3. ✅ Emergency construction cost multiplier (2.5x)
4. ✅ Emergency construction validation (only eligible structures)
5. ✅ Queue size limit (max 10)
6. ✅ Cancel queued construction (100% refund)
7. ✅ Cancel in-progress construction (50% refund)

### Manual Testing Scenarios

**Scenario 1: Normal Construction**:
1. Player has 1000 wood, 500 stone
2. Player builds FARM (cost: 20 wood, 10 stone)
3. Verify: Resources deducted immediately
4. Verify: Construction in queue, status QUEUED
5. Wait 3 minutes
6. Verify: Farm structure created, queue item removed

**Scenario 2: Emergency Construction**:
1. Trigger disaster warning (earthquake)
2. Player builds EMERGENCY_SHELTER
3. Select "Emergency Construction" checkbox
4. Verify: Cost 2.5x (750 wood, 500 stone instead of 300, 200)
5. Verify: Completion time 1 hour (instead of 2 hours)
6. Wait 1 hour
7. Verify: Shelter ready before earthquake hits

**Scenario 3: Queue Management**:
1. Player queues 5 structures (FARM, HOUSE, WORKSHOP, STORAGE, MARKETPLACE)
2. Verify: First 3 start immediately (IN_PROGRESS)
3. Verify: Last 2 remain queued (QUEUED)
4. Wait for FARM to complete (3 min)
5. Verify: STORAGE moves to IN_PROGRESS
6. Cancel MARKETPLACE (queued)
7. Verify: 100% resources refunded
8. Cancel HOUSE (in-progress)
9. Verify: 50% resources refunded

**Scenario 4: Simultaneous Constructions**:
1. Start 3 constructions (max simultaneous)
2. Try to start 4th
3. Verify: 4th goes to queue, not IN_PROGRESS
4. Complete 1 of the 3
5. Verify: 4th automatically starts

---

## Error Handling

**Common Errors**:

1. **Insufficient Resources**:
   - Response: 400 Bad Request
   - Message: "Insufficient resources. Need X wood, Y stone, Z ore"

2. **Queue Full**:
   - Response: 400 Bad Request
   - Message: "Construction queue full (max 10)"

3. **Emergency Construction Not Available**:
   - Response: 400 Bad Request
   - Message: "Emergency construction only available during disaster warnings"

4. **Ineligible Structure for Emergency**:
   - Response: 400 Bad Request
   - Message: "{structureType} cannot be rush constructed"

5. **Settlement Not Found**:
   - Response: 404 Not Found
   - Message: "Settlement not found"

6. **Unauthorized**:
   - Response: 403 Forbidden
   - Message: "You do not own this settlement"

---

## Performance Considerations

**Optimization Strategies**:

1. **Batch Database Queries**:
   - Process all settlements in single query
   - Use joins instead of N+1 queries

2. **Tick Rate Management**:
   - Queue processing runs every tick (60Hz)
   - Only check completions (fast timestamp comparison)
   - Full queue scan only when construction completes

3. **Index Usage**:
   - `idx_construction_settlement` for per-settlement queries
   - `idx_construction_status` for status filtering
   - `idx_construction_active` for completion checks

4. **Socket.IO Throttling**:
   - Only emit on state changes (started, progress milestones, complete)
   - Don't emit progress every tick (too spammy)
   - Emit progress every 25%, 50%, 75% completion

**Expected Load**:
- 100 settlements × 3 active constructions = 300 active items
- Database query: <1ms (with indexes)
- Acceptable impact on 60Hz game loop

---

## Documentation Updates

**Files to Update**:

1. **ARTIFACT-TRACKER-Nov27-2025.md**:
   - Mark Artifact 1 as complete
   - Add completion date and time invested

2. **AUDIT-GDD-Implementation-Status.md**:
   - Update "4. Building & Construction System" section
   - Mark "Construction time" as ✅ Implemented
   - Update metrics (Core Systems %)

3. **server/README.md**:
   - Add Construction Queue API endpoints
   - Document Socket.IO construction events

4. **Socket.IO Documentation** (`client/docs/WebSocket-API.md`):
   - Add construction events with examples
   - Document event payloads

---

## Success Metrics

**After Implementation**:

1. **Functional**:
   - ✅ All structures build over time (no instant buildings except TENT)
   - ✅ Queue system functional (3 simultaneous, 10 max)
   - ✅ Emergency construction works (2x speed, 2.5x cost)
   - ✅ Resources deducted correctly
   - ✅ Refunds work (100% queued, 50% in-progress)

2. **Testing**:
   - ✅ 10+ unit tests passing
   - ✅ 5+ integration tests passing
   - ✅ Manual scenarios validated

3. **Performance**:
   - ✅ Game loop impact <1ms per tick
   - ✅ No Socket.IO spam (only state changes)
   - ✅ Database queries optimized with indexes

4. **Documentation**:
   - ✅ All docs updated
   - ✅ API endpoints documented
   - ✅ Socket.IO events documented

---

## Blocked Work Items

**This Artifact Unblocks**:

1. **Artifact 2: Disaster UI Components**:
   - Emergency construction UI (button, modal, cost display)
   - Construction queue panel

2. **Artifact 3: E2E Testing**:
   - Disaster lifecycle tests (rush construction before impact)
   - Queue management E2E tests

---

## Risk Assessment

**Low Risk**:
- ✅ All dependencies complete (game loop, disaster system, resources)
- ✅ Well-defined in GDD (clear specifications)
- ✅ Similar patterns exist (resource production, disaster processing)

**Medium Risk**:
- ⚠️ Game loop performance (processing 300+ queue items at 60Hz)
  - **Mitigation**: Indexed queries, only check completions
- ⚠️ Socket.IO event spam (progress updates every tick)
  - **Mitigation**: Throttle to milestones (25%, 50%, 75%, 100%)

**High Risk**:
- None identified

---

## Agent Workflow

**Recommended Approach**:

1. **Start with Database Schema** (lowest risk, foundation):
   - Create ConstructionQueue table
   - Test with db:studio
   - Verify relations work

2. **Build Queue Processor** (core logic):
   - Implement in isolation (no game loop yet)
   - Unit test thoroughly
   - Mock Socket.IO for testing

3. **Integrate with Game Loop** (minimal changes):
   - Single function call in game-loop.ts
   - Test with running server

4. **Modify API Endpoints** (user-facing):
   - Change POST /create to queue
   - Add queue management endpoints
   - Integration test

5. **Add Socket.IO Events** (real-time updates):
   - Define events in types
   - Emit from queue processor
   - Test with client

6. **Comprehensive Testing** (validation):
   - Run all tests
   - Manual testing scenarios
   - Performance profiling

7. **Documentation & Cleanup** (finalize):
   - Update all docs
   - Create PR
   - Mark artifact complete

---

## Contact & Escalation

**Questions?**
- GDD Interpretation: Refer to GDD-Monolith.md sections 4.2, 6.3, 4.6
- Technical Architecture: Refer to server/README.md
- Disaster System Integration: Refer to disaster-processor.ts

**Blockers?**
- Database migration issues: Check drizzle documentation
- Game loop performance: Profile with console.time()
- Socket.IO events not firing: Check room membership

**Scope Creep?**
- Construction progress UI: DEFER to Artifact 2 (Disaster UI)
- Workshop speed bonus: DEFER (not specified in immediate scope)
- Multiple settlement queue coordination: DEFER (not specified)

---

**Document Owner**: Development Team  
**Artifact Status**: READY TO START  
**Estimated Completion**: 3 hours from start  
**Next Artifact**: #2 - Disaster UI Components (depends on this)
