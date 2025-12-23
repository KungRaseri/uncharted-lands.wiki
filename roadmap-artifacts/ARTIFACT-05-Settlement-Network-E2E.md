# ARTIFACT-05: Settlement Network & Advanced Multiplayer E2E Tests

> **Status**: 📋 PLANNED (Future Work)  
> **Priority**: 🔵 LOW (after Artifacts 1-4 complete)  
> **Estimated Effort**: 8-10 hours implementation + backend work  
> **Dependencies**: ARTIFACT-01 ✅, ARTIFACT-03 ✅, ARTIFACT-04 (in progress)  
> **Files Created**: TBD  
> **Created**: December 23, 2025

---

## Overview

### Problem Statement

Advanced settlement network features and multiplayer cooperation mechanics are **planned but not yet implemented** in the backend. This artifact captures E2E tests for:

**Settlement Network Features** (from ARTIFACT-03):
- Resource transfers between settlements with transport time/loss
- Settlement network map visualization
- Aggregate resource views across settlements
- Trade routes and caravans

**Advanced Multiplayer Features** (from ARTIFACT-04):
- Player-to-player resource sharing/trading
- Multi-player settlement viewing (guild/alliance features)
- Player online/offline status tracking
- Action queuing during offline mode
- Optimistic UI for concurrent actions

**Backend Work Required**:
- Resource transfer API with distance calculations
- Transport queue system (similar to construction queue)
- Trade route management
- Guild/alliance infrastructure
- Player presence tracking
- Action queue persistence

### Success Criteria

Artifact 5 complete when:

- [ ] Backend APIs implemented for all features (13-17 hours estimated)
- [ ] Settlement network tests un-skipped (4 tests in network.spec.ts)
- [ ] Advanced multiplayer tests un-skipped (5 tests in multiplayer.spec.ts)
- [ ] Advanced error tests un-skipped (5 tests in errors.spec.ts)
- [ ] All tests use helpers from Artifacts 1 & 3 ✅ (already using)
- [ ] Tests validate real-time Socket.IO updates
- [ ] Tests cover both happy path and error cases
- [ ] Tests can run in parallel across 3 browsers
- [ ] All 14 tests passing (4 network + 5 multiplayer + 5 errors)
- [ ] Documentation updated with completion status

---

## Test Files & Status

### Test File 1: network.spec.ts (Settlement Network)

**Location**: `client/tests/e2e/network.spec.ts`  
**Status**: ✅ **6 core tests complete** (from ARTIFACT-03)  
**Future Tests**: 4 tests requiring backend work (moved from ARTIFACT-03)

**Tests Requiring Backend**:
1. `should transfer resources between settlements` - Needs transfer API + transport queue
2. `should show transport time based on distance` - Needs distance calculation API
3. `should show settlement network map` - Needs network visualization API
4. `should aggregate resources across all settlements` - Needs aggregation API

---

### Test File 2: multiplayer.spec.ts (Advanced Multiplayer)

**Location**: `client/tests/e2e/multiplayer.spec.ts`  
**Status**: 🚧 **3 tests active, 5 tests skipped** (from ARTIFACT-04)  
**Future Tests**: 5 tests requiring backend work

**Skipped Tests (moved to ARTIFACT-05)**:
1. `should show player count in world` - Needs presence tracking
2. `should disconnect and reconnect gracefully` - Needs reconnection handling
3. `should queue actions during disconnect and sync on reconnect` - Needs action queue system
4. `should show online/offline status for other players` - Needs presence system
5. `should prevent duplicate actions via optimistic UI updates` - Needs idempotency keys

---

### Test File 3: errors.spec.ts (Advanced Error Handling)

**Location**: `client/tests/e2e/errors.spec.ts`  
**Status**: 🚧 **5 tests active, 5 tests skipped** (from ARTIFACT-04)  
**Future Tests**: 5 tests requiring backend work

**Skipped Tests (moved to ARTIFACT-05)**:
1. `should show retry option on network failure` - Needs retry mechanism
2. `should handle concurrent modification conflicts` - Needs conflict resolution
3. `should show loading state for slow API responses` - Needs UI components
4. `should handle request timeout after 30 seconds` - Needs timeout handling
5. `should recover from Socket.IO disconnection mid-action` - Needs reconnection logic

---

### Test File 2: multiplayer.spec.ts (Advanced Multiplayer)

**Location**: `client/tests/e2e/multiplayer.spec.ts`  
**Status**: 🚧 **3 tests active, 5 tests skipped** (from ARTIFACT-04)  
**Future Tests**: 5 tests requiring backend work

**Skipped Tests (moved to ARTIFACT-05)**:
1. `should show player count in world` - Needs presence tracking
2. `should disconnect and reconnect gracefully` - Needs reconnection handling
3. `should queue actions during disconnect and sync on reconnect` - Needs action queue system
4. `should show online/offline status for other players` - Needs presence system
5. `should prevent duplicate actions via optimistic UI updates` - Needs idempotency keys

---

### Test File 3: errors.spec.ts (Advanced Error Handling)

**Location**: `client/tests/e2e/errors.spec.ts`  
**Status**: 🚧 **5 tests active, 5 tests skipped** (from ARTIFACT-04)  
**Future Tests**: 5 tests requiring backend work

**Skipped Tests (moved to ARTIFACT-05)**:
1. `should show retry option on network failure` - Needs retry mechanism
2. `should handle concurrent modification conflicts` - Needs conflict resolution
3. `should show loading state for slow API responses` - Needs UI components
4. `should handle request timeout after 30 seconds` - Needs timeout handling
5. `should recover from Socket.IO disconnection mid-action` - Needs reconnection logic

---

## Features to Implement

### Category 1: Settlement Network (from ARTIFACT-03)

#### 1.1 Resource Transfer Between Settlements
**Backend Required**:
- `POST /api/settlements/:id/transfer` - Initiate resource transfer
- Distance calculation based on settlement coordinates
- Transport time calculation (10 minutes per 100 tiles)
- **Dynamic loss calculation**:
  - No loss by default
  - Disaster zones: +5-20% loss based on disaster severity
  - Long distance: +5% per 500 tiles beyond threshold
- Transport queue system (similar to construction queue)
- Route disaster detection

**E2E Test**: `network.spec.ts - should transfer resources between settlements`
```typescript
// Transfer 500 food from Settlement A to Settlement B (close, no disasters)
// Verify no loss (500 food received)
// Transfer through disaster zone: verify loss applied
// Transfer long distance: verify distance penalty
// Verify transport time displayed based on distance
```

#### 1.2 Transport Time Display
**Backend Required**:
- Distance API: `GET /api/settlements/:id1/distance/:id2`
- Real-time transport progress updates via Socket.IO

**E2E Test**: `network.spec.ts - should show transport time based on distance`

#### 1.3 Settlement Network Map
**Backend Required**:
- `GET /api/settlements/network` - Get all player settlements with coordinates
- Trade route data (active transfers, caravans)

**E2E Test**: `network.spec.ts - should show settlement network map`

#### 1.4 Aggregate Resources
**UI Scope**: Dashboard only (+ expanded resource details view)
- **NOT** a separate page or network map feature
- Display total resources across all settlements in existing dashboard
- Optional: Expand resource details to show per-settlement breakdown

**Backend Required**:
- `GET /api/settlements/aggregate` - Sum resources across all settlements
- Aggregate population, capacity, structures
- Per-settlement breakdown for expanded view

**E2E Test**: `network.spec.ts - should aggregate resources across all settlements`
```typescript
// Navigate to dashboard
// Verify aggregate resources displayed (sum of all settlements)
// Click "expand" to see per-settlement breakdown
// Verify each settlement's contribution shown
```

---

### Category 2: Advanced Multiplayer (from ARTIFACT-04)

#### 2.1 Player-to-Player Resource Sharing
**Backend Required**:
- `POST /api/players/:id/share` - Share resources with another player
- Gift history tracking
- Anti-abuse limits (max 1000 resources perOWNER, ADMIN, MODERATOR, VIEWER)
- `POST /api/settlements/:id/permissions` - Grant access with role
- `GET /api/settlements/:id/permissions` - List access grants
- `DELETE /api/settlements/:id/permissions/:accountId` - Revoke access
- Socket.IO room per settlement for real-time updates
- Permission middleware to filter data by role:
  - **VIEWER**: basic stats only (name, population count, structure count, coordinates)
  - **MODERATOR**: + resource counts, can build/upgrade
  - **ADMIN**: + full access, can manage members
  - **OWNER**: + can delete settlement, transfer ownershipources between players`

#### 2.2 Multi-Player Settlement Viewing
**Backend Required**:
- Permission system for settlement access (owner, viewer, editor)
- `POST /api/settlements/:id/permissions` - Grant view/edit access
- Socket.IO room per settlement for real-time updates

**E2E Test**: `multiplayer.spec.ts - should show other player actions in real-time (same settlement view)`
- Status: Currently in ARTIFACT-04 but requires backend permission system

#### 2.3 Player Online/Offline Status
**Backend Required**:
- Socket.IO presence tracking
- `last_seen` timestamp in accounts table
- Real-time status upschema:
  ```sql
  action_queue (
    id, account_id, settlement_id, 
    action_type, action_data, 
    status (pending|failed|expired|completed),
    failure_reason, created_at, expires_at, processed_at
  )
  ```
- Queue processing on reconnect:
  1. Validate action still possible (resources, permissions, state)
  2. If valid: execute and mark completed
  3. If invalid: mark failed, store reason, emit `action-failed` event
- Expiry: 24 hours from creation
- Notification UI: Show failed actions with retry option

**E2E Test**: `multiplayer.spec.ts - should queue actions during disconnect and sync on reconnect`
- Status: Currently in ARTIFACT-04 but requires backend queue system
- Test scenarios: successful queue replay, failed validation, expired action
**Backend Required**:
- Action queue table (player_id, action_type, action_data, created_at)
- Queue processing on reconnect
- Validation that queued actions still valid (resources available, etc.)

**E2E Test**: `multiplayer.spec.ts - should queue actions during disconnect and sync on reconnect`
- Status: Currently in ARTIFACT-04 but requires backend queue system

#### 2.5 Optimistic UI for Concurrent Actions
**Backend Required**:
- Request deduplication (idempotency keys)
- Conflict resolution (last-write-wins or first-write-wins)

**E2E Test**: `multiplayer.spec.ts - should prevent duplicate actions via optimistic UI updates`
- Status: Currently in ARTIFACT-04 but requires backend idempotency

---

## Detailed Implementation Specifications

### Phase 1: Aggregate Resources (Simplest - Start Here)

**Estimated Time**: 2-3 hours (1 hour backend, 1-2 hours frontend)

#### Backend Implementation
**File**: `server/src/api/routes/settlements.ts`

1. **New Endpoint**: `GET /api/settlements/aggregate`
   ```typescript
   // Auth: Requires authenticated account
   // Returns: { totalResources: {...}, totalPopulation: number, totalCapacity: number, settlements: [...] }
   router.get('/aggregate', authenticateMiddleware, async (req, res) => {
     const accountId = req.account!.id;
     
     // Query all settlements for account with resources
     const settlements = await db.query.settlements.findMany({
       where: eq(settlements.accountId, accountId),
       with: { resources: true }
     });
     
     // Aggregate totals
     const aggregate = {
       totalResources: {
         food: settlements.reduce((sum, s) => sum + s.resources.food, 0),
         wood: settlements.reduce((sum, s) => sum + s.resources.wood, 0),
         stone: settlements.reduce((sum, s) => sum + s.resources.stone, 0),
         iron: settlements.reduce((sum, s) => sum + s.resources.iron, 0),
         gold: settlements.reduce((sum, s) => sum + s.resources.gold, 0)
       },
       totalPopulation: settlements.reduce((sum, s) => sum + s.population, 0),
       totalCapacity: settlements.reduce((sum, s) => sum + s.housingCapacity, 0),
       settlementCount: settlements.length,
       settlements: settlements.map(s => ({
         id: s.id,
         name: s.name,
         resources: s.resources,
         population: s.population,
         capacity: s.housingCapacity
       }))
     };
     
     return res.json(aggregate);
   });
   ```

2. **Performance Consideration**: Add caching (optional for Phase 1)
   - Cache aggregates in Redis with 30-second TTL
   - Invalidate on resource changes (Socket.IO events)

#### Frontend Implementation
**Files**: 
- `client/src/routes/game/+page.svelte` (dashboard)
- `client/src/lib/components/game/ResourceDisplay.svelte` (expanded view)

1. **Fetch Aggregate Data**:
   ```typescript
   // In +page.server.ts load function
   const aggregateResponse = await fetch(`${API_URL}/settlements/aggregate`, {
     headers: { Cookie: `session=${sessionToken}` }
   });
   const aggregateData = await aggregateResponse.json();
   ```

2. **Dashboard Display**:
   ```svelte
   <div class="aggregate-resources">
     <h3>Total Resources (All Settlements)</h3>
     <div class="resource-grid">
       {#each Object.entries(aggregateData.totalResources) as [type, amount]}
         <ResourceIcon {type} {amount} />
       {/each}
     </div>
     <button on:click={() => showExpanded = !showExpanded}>
       {showExpanded ? 'Hide' : 'Show'} Per-Settlement Breakdown
     </button>
   </div>
   
   {#if showExpanded}
     <div class="settlement-breakdown">
       {#each aggregateData.settlements as settlement}
         <div class="settlement-resources">
           <h4>{settlement.name}</h4>
           <!-- Show individual resources -->
         </div>
       {/each}
     </div>
   {/if}
   ```

#### E2E Test Update
**File**: `client/tests/e2e/network.spec.ts`

Un-skip test and verify:
- Aggregate totals displayed on dashboard
- Expanded view shows per-settlement breakdown
- Totals match sum of individual settlements

---

### Phase 2: Player Presence Tracking

**Estimated Time**: 3-4 hours (2-3 hours backend, 1 hour frontend)

#### Database Schema
**File**: `server/src/db/schema.ts`

1. **Add Column to Accounts Table**:
   ```typescript
   export const accounts = pgTable('accounts', {
     // ... existing columns ...
     lastSeen: timestamp('last_seen', { mode: 'date' }).notNull().defaultNow(),
     isOnline: boolean('is_online').notNull().default(false)
   });
   ```

2. **Run Migration**:
   ```powershell
   cd server
   npm run db:generate
   npm run db:push
   ```

#### Backend Implementation
**File**: `server/src/events/presence.ts` (new file)

1. **Track Socket.IO Connections**:
   ```typescript
   import { Server } from 'socket.io';
   import { db } from '../db';
   import { accounts } from '../db/schema';
   import { eq } from 'drizzle-orm';
   
   const OFFLINE_TIMEOUT = 5 * 60 * 1000; // 5 minutes
   const presenceTimers = new Map<string, NodeJS.Timeout>();
   
   export function setupPresenceTracking(io: Server) {
     io.on('connection', async (socket) => {
       const accountId = socket.data.accountId;
       if (!accountId) return;
       
       // Mark online immediately
       await db.update(accounts)
         .set({ isOnline: true, lastSeen: new Date() })
         .where(eq(accounts.id, accountId));
       
       // Broadcast to world
       const worldId = socket.data.worldId;
       if (worldId) {
         io.to(`world:${worldId}`).emit('player-status-change', {
           accountId,
           isOnline: true,
           lastSeen: new Date()
         });
       }
       
       // Clear offline timer if exists
       const timer = presenceTimers.get(accountId);
       if (timer) {
         clearTimeout(timer);
         presenceTimers.delete(accountId);
       }
       
       // Handle disconnect
       socket.on('disconnect', async () => {
         // Set offline timer (5 minutes)
         const offlineTimer = setTimeout(async () => {
           await db.update(accounts)
             .set({ isOnline: false, lastSeen: new Date() })
             .where(eq(accounts.id, accountId));
           
           if (worldId) {
             io.to(`world:${worldId}`).emit('player-status-change', {
               accountId,
               isOnline: false,
               lastSeen: new Date()
             });
           }
           
           presenceTimers.delete(accountId);
         }, OFFLINE_TIMEOUT);
         
         presenceTimers.set(accountId, offlineTimer);
       });
       
       // Heartbeat to update last_seen
       socket.on('heartbeat', async () => {
         await db.update(accounts)
           .set({ lastSeen: new Date() })
           .where(eq(accounts.id, accountId));
       });
     });
   }
   ```

2. **Register Presence System**:
   **File**: `server/src/index.ts`
   ```typescript
   import { setupPresenceTracking } from './events/presence';
   
   // After Socket.IO setup
   setupPresenceTracking(io);
   ```

#### Frontend Implementation
**File**: `client/src/lib/stores/game/presence.svelte.ts` (new file)

1. **Create Presence Store**:
   ```typescript
   import { writable } from 'svelte/store';
   
   type PlayerStatus = {
     accountId: string;
     isOnline: boolean;
     lastSeen: Date;
   };
   
   export const playerPresence = writable<Map<string, PlayerStatus>>(new Map());
   
   // Listen to Socket.IO events
   export function initializePresence(socket: Socket) {
     socket.on('player-status-change', (data: PlayerStatus) => {
       playerPresence.update(map => {
         map.set(data.accountId, data);
         return map;
       });
     });
     
     // Send heartbeat every 60 seconds
     setInterval(() => {
       socket.emit('heartbeat');
     }, 60000);
   }
   ```

2. **Display Player Status**:
   **File**: `client/src/lib/components/game/PlayerList.svelte` (new)
   ```svelte
   <script>
     import { playerPresence } from '$lib/stores/game/presence.svelte';
     
     let players = $derived(Array.from($playerPresence.values()));
   </script>
   
   <div class="player-list">
     <h3>Players in World</h3>
     {#each players as player}
       <div class="player-item">
         <span class="status-dot" class:online={player.isOnline}></span>
         <span>{player.accountId}</span>
         {#if !player.isOnline}
           <span class="last-seen">Last seen: {formatLastSeen(player.lastSeen)}</span>
         {/if}
       </div>
     {/each}
   </div>
   
   <style>
     .status-dot {
       width: 10px;
       height: 10px;
       border-radius: 50%;
       background: gray;
     }
     .status-dot.online {
       background: green;
     }
   </style>
   ```

#### E2E Test Update
**File**: `client/tests/e2e/multiplayer.spec.ts`

Un-skip tests:
- `should show player count in world` - Verify player list shows online players
- `should show online/offline status for other players` - Verify status dots update
- `should disconnect and reconnect gracefully` - Verify offline timer works

---

### Phase 3: Resource Transfer System

**Estimated Time**: 5-7 hours (4-5 hours backend, 1-2 hours frontend)

#### Database Schema
**File**: `server/src/db/schema.ts`

1. **Create Transfer Table**:
   ```typescript
   export const settlementTransfers = pgTable('settlement_transfers', {
     id: uuid('id').defaultRandom().primaryKey(),
     fromSettlementId: uuid('from_settlement_id').notNull().references(() => settlements.id, { onDelete: 'cascade' }),
     toSettlementId: uuid('to_settlement_id').notNull().references(() => settlements.id, { onDelete: 'cascade' }),
     resourceType: text('resource_type').notNull(), // 'food', 'wood', 'stone', 'iron', 'gold'
     amountSent: integer('amount_sent').notNull(),
     amountReceived: integer('amount_received').notNull(),
     lossPercentage: integer('loss_percentage').notNull().default(0),
     distance: integer('distance').notNull(),
     transportTime: integer('transport_time').notNull(), // milliseconds
     status: text('status').notNull().default('in_transit'), // 'in_transit', 'completed', 'failed'
     startedAt: timestamp('started_at', { mode: 'date' }).notNull().defaultNow(),
     completedAt: timestamp('completed_at', { mode: 'date' }),
     createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow()
   });
   
   export const settlementTransfersRelations = relations(settlementTransfers, ({ one }) => ({
     fromSettlement: one(settlements, {
       fields: [settlementTransfers.fromSettlementId],
       references: [settlements.id],
       relationName: 'transfersFrom'
     }),
     toSettlement: one(settlements, {
       fields: [settlementTransfers.toSettlementId],
       references: [settlements.id],
       relationName: 'transfersTo'
     })
   }));
   ```

2. **Run Migration**:
   ```powershell
   cd server
   npm run db:generate
   npm run db:push
   ```

#### Backend Implementation
**File**: `server/src/game/transfers.ts` (new file)

1. **Distance Calculation**:
   ```typescript
   import { Settlement } from '../db/schema';
   
   export function calculateDistance(from: Settlement, to: Settlement): number {
     const dx = to.x - from.x;
     const dy = to.y - from.y;
     return Math.floor(Math.sqrt(dx * dx + dy * dy));
   }
   
   export function calculateTransportTime(distance: number): number {
     // 10 minutes per 100 tiles
     const minutes = (distance / 100) * 10;
     return minutes * 60 * 1000; // Convert to milliseconds
   }
   
   export function calculateLossPercentage(distance: number, hasDisaster: boolean): number {
     let loss = 0;
     
     // Distance penalty: +5% per 500 tiles beyond threshold
     if (distance > 500) {
       const excessDistance = distance - 500;
       loss += Math.floor(excessDistance / 500) * 5;
     }
     
     // Disaster penalty: +10% if disaster zone
     if (hasDisaster) {
       loss += 10;
     }
     
     return Math.min(loss, 50); // Cap at 50% max loss
   }
   ```

2. **Transfer API Endpoint**:
   **File**: `server/src/api/routes/settlements.ts`
   ```typescript
   import { calculateDistance, calculateTransportTime, calculateLossPercentage } from '../../game/transfers';
   
   router.post('/:id/transfer', authenticateMiddleware, async (req, res) => {
     const { toSettlementId, resourceType, amount } = req.body;
     const fromSettlementId = req.params.id;
     const accountId = req.account!.id;
     
     // Validate ownership of source settlement
     const fromSettlement = await db.query.settlements.findFirst({
       where: and(
         eq(settlements.id, fromSettlementId),
         eq(settlements.accountId, accountId)
       ),
       with: { resources: true }
     });
     
     if (!fromSettlement) {
       return res.status(404).json({ error: 'Settlement not found' });
     }
     
     // Validate destination settlement exists and belongs to same account
     const toSettlement = await db.query.settlements.findFirst({
       where: and(
         eq(settlements.id, toSettlementId),
         eq(settlements.accountId, accountId)
       )
     });
     
     if (!toSettlement) {
       return res.status(404).json({ error: 'Destination settlement not found' });
     }
     
     // Check sufficient resources
     if (fromSettlement.resources[resourceType] < amount) {
       return res.status(400).json({ error: 'Insufficient resources' });
     }
     
     // Calculate distance and loss
     const distance = calculateDistance(fromSettlement, toSettlement);
     const transportTime = calculateTransportTime(distance);
     const hasDisaster = false; // TODO: Check for disasters on route
     const lossPercentage = calculateLossPercentage(distance, hasDisaster);
     const amountReceived = Math.floor(amount * (1 - lossPercentage / 100));
     
     // Deduct resources immediately
     await db.update(settlements)
       .set({
         resources: {
           ...fromSettlement.resources,
           [resourceType]: fromSettlement.resources[resourceType] - amount
         }
       })
       .where(eq(settlements.id, fromSettlementId));
     
     // Create transfer record
     const transfer = await db.insert(settlementTransfers).values({
       fromSettlementId,
       toSettlementId,
       resourceType,
       amountSent: amount,
       amountReceived,
       lossPercentage,
       distance,
       transportTime,
       status: 'in_transit'
     }).returning();
     
     // Schedule completion
     setTimeout(async () => {
       await completeTransfer(transfer[0].id);
     }, transportTime);
     
     // Emit Socket.IO event
     req.io.to(`world:${fromSettlement.worldId}`).emit('transfer-started', transfer[0]);
     
     return res.json(transfer[0]);
   });
   
   async function completeTransfer(transferId: string) {
     const transfer = await db.query.settlementTransfers.findFirst({
       where: eq(settlementTransfers.id, transferId),
       with: { toSettlement: { with: { resources: true } } }
     });
     
     if (!transfer || transfer.status !== 'in_transit') return;
     
     // Add resources to destination
     await db.update(settlements)
       .set({
         resources: {
           ...transfer.toSettlement.resources,
           [transfer.resourceType]: transfer.toSettlement.resources[transfer.resourceType] + transfer.amountReceived
         }
       })
       .where(eq(settlements.id, transfer.toSettlementId));
     
     // Update transfer status
     await db.update(settlementTransfers)
       .set({ status: 'completed', completedAt: new Date() })
       .where(eq(settlementTransfers.id, transferId));
     
     // Emit Socket.IO event
     // TODO: Get io instance and emit to world
   }
   ```

3. **Persistent Transfer Queue** (important for server restarts):
   **File**: `server/src/game/transfer-queue.ts` (new file)
   ```typescript
   import { db } from '../db';
   import { settlementTransfers } from '../db/schema';
   import { eq } from 'drizzle-orm';
   
   export async function resumePendingTransfers() {
     // On server startup, find all in-transit transfers
     const pending = await db.query.settlementTransfers.findMany({
       where: eq(settlementTransfers.status, 'in_transit')
     });
     
     for (const transfer of pending) {
       const elapsed = Date.now() - transfer.startedAt.getTime();
       const remaining = transfer.transportTime - elapsed;
       
       if (remaining <= 0) {
         // Already should be complete, complete immediately
         await completeTransfer(transfer.id);
       } else {
         // Schedule completion for remaining time
         setTimeout(() => completeTransfer(transfer.id), remaining);
       }
     }
   }
   ```

4. **Call on Server Startup**:
   **File**: `server/src/index.ts`
   ```typescript
   import { resumePendingTransfers } from './game/transfer-queue';
   
   // After database connection
   await resumePendingTransfers();
   ```

#### Frontend Implementation
**File**: `client/src/lib/components/game/TransferDialog.svelte` (new)

1. **Transfer Dialog UI**:
   ```svelte
   <script>
     import { settlements } from '$lib/stores/game/settlements.svelte';
     
     let fromSettlement = $state('');
     let toSettlement = $state('');
     let resourceType = $state('food');
     let amount = $state(0);
     
     async function initiateTransfer() {
       const response = await fetch(`/api/settlements/${fromSettlement}/transfer`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ toSettlementId: toSettlement, resourceType, amount })
       });
       
       if (response.ok) {
         // Show success toast
         // Update UI with transfer in progress
       }
     }
   </script>
   
   <dialog open={open}>
     <h2>Transfer Resources</h2>
     <form on:submit|preventDefault={initiateTransfer}>
       <label>
         From Settlement:
         <select bind:value={fromSettlement}>
           {#each $settlements as settlement}
             <option value={settlement.id}>{settlement.name}</option>
           {/each}
         </select>
       </label>
       
       <label>
         To Settlement:
         <select bind:value={toSettlement}>
           {#each $settlements as settlement}
             <option value={settlement.id}>{settlement.name}</option>
           {/each}
         </select>
       </label>
       
       <label>
         Resource:
         <select bind:value={resourceType}>
           <option value="food">Food</option>
           <option value="wood">Wood</option>
           <option value="stone">Stone</option>
           <option value="iron">Iron</option>
           <option value="gold">Gold</option>
         </select>
       </label>
       
       <label>
         Amount:
         <input type="number" bind:value={amount} min="1" />
       </label>
       
       <button type="submit">Start Transfer</button>
     </form>
   </dialog>
   ```

2. **Transfer Progress Display**:
   **File**: `client/src/lib/components/game/TransferList.svelte` (new)
   ```svelte
   <script>
     import { onMount } from 'svelte';
     import { socket } from '$lib/stores/game/socket';
     
     let transfers = $state([]);
     
     onMount(() => {
       $socket.on('transfer-started', (transfer) => {
         transfers = [...transfers, transfer];
       });
       
       $socket.on('transfer-completed', (transfer) => {
         transfers = transfers.filter(t => t.id !== transfer.id);
       });
     });
   </script>
   
   <div class="transfer-list">
     <h3>Active Transfers</h3>
     {#each transfers as transfer}
       <div class="transfer-item">
         <span>{transfer.amountSent} {transfer.resourceType}</span>
         <span>→ {transfer.toSettlement.name}</span>
         <progress value={elapsed} max={transfer.transportTime}></progress>
         <span>{formatTimeRemaining(transfer)}</span>
       </div>
     {/each}
   </div>
   ```

#### E2E Test Update
**File**: `client/tests/e2e/network.spec.ts`

Un-skip tests:
- `should transfer resources between settlements` - Verify transfer initiated, resources deducted, timer shown
- `should show transport time based on distance` - Verify time calculation correct
- Verify transfer completes and resources added to destination

---

## Implementation Priority

### High Priority (Implement First)
1. **Resource Transfer** - Core network feature, high user value
2. **Aggregate Resources** - Simple to implement, useful for players
3. **Player Presence Tracking** - Foundation for social features

### Medium Priority
4. **Settlement Network Map** - Visual feature, requires frontend work
5. **Multi-Player Settlement Viewing** - Guild/alliance foundation
6. **Action Queueing** - Nice-to-have for offline play

### Low Priority (Future)
7. **Player-to-Player Sharing** - Can be abused, needs careful design
8. **Optimistic UI** - Performance optimization, not critical

---

## Backend Work Estimates

### Resource Transfer System (3-4 hours)
- Create `settlement_transfers` table
- Implement distance calculation
- Add transfer API endpoint
- Add Socket.IO events for transfer progress
- Add transfer queue processing

### Aggregate Resources API (1 hour)
- Add SQL query to sum resources across settlements
- Add API endpoint
- Cache results for performance

### Player Presence System (2-3 hours)
- Add `last_seen` to accounts table
- Track Socket.IO connections
- Emit presence events
- Add offline detection (5 minute timeout)

### Settlement Permissions System (3-4 hours)
- Create `settlement_permissions` table
- Add permission checking middleware
- Add permission management APIs
- Update Socket.IO rooms for shared settlements

### Action Queue System (4-5 hours)
- Create `action_queue` table
- Add queue processing logic
- Add validation for queued actions
- Add retry mechanism for failed actions

**Total Backend Work**: 13-17 hours

---

## Testing Strategy

### Expected Test Count
- Settlement Network: 4 tests (currently skipped in network.spec.ts)
- Advanced Multiplayer: 5 tests (currently skipped in multiplayer.spec.ts)
- Advanced Error Handling: 5 tests (currently skipped in errors.spec.ts)
- **Total**: 14 tests to activate

### Current Test Status
- **Created**: All test files exist with skipped tests ✅
- **Blocked By**: Backend infrastructure not implemented
- **Ready to Activate**: Once backend APIs complete

### Browser Coverage
All tests run in parallel across:
- ✅ Chromium
- ✅ Firefox
- ✅ WebKit

**Expected**: 42 total test runs (14 tests × 3 browsers)

---

## Testing Strategy

### Expected Test Count
- Settlement Network: 4 tests (currently skipped in network.spec.ts)
- Advanced Multiplayer: 5 tests (currently skipped in multiplayer.spec.ts)
- Advanced Error Handling: 5 tests (currently skipped in errors.spec.ts)
- **Total**: 14 tests to activate

### Current Test Status
- **Created**: All test files exist with skipped tests
- **Blocked By**: Backend infrastructure not implemented
- **Ready to Activate**: Once backend APIs complete

### Browser Coverage
All tests run in parallel across:
- ✅ Chromium
- ✅ Firefox
- ✅ WebKit

**Expected**: 42 total test runs (14 tests × 3 browsers)

---

## Dependencies

### Requires (Must Be Complete First)
- ✅ ARTIFACT-01: E2E Test Foundation
- ✅ ARTIFACT-03: Core Game Loop E2E
- ✅ ARTIFACT-04: Advanced Features E2E (basic multiplayer working) ✅ **COMPLETE**
- ❌ Backend: Resource transfer system
- ❌ Backend: Player presence tracking
- ❌ Backend: Settlement permissions
- ❌ Backend: Action queue system
- ❌ Backend: Aggregate resources API

### Blocks
- Guild/alliance features (multiplayer foundation)
- Trade system (uses resource transfer)
- Social features (uses presence tracking)

---

## Open Questions for Discussion

1. **Resource Transfer Loss**: Should 10% loss be fixed or based on distance/terrain?
2. **Transport Time**: Should caravans be instant in early game, or always have delay?
3. **Player Sharing**: Should we allow resource gifts between players? Anti-abuse concerns?
4. **Settlement Permissions**: What roles do we need? (Owner, Admin, Member, Viewer)
5. **Action Queue**: Should queued actions expire after 24 hours? What happens to failed actions?
6. **Network Map**: Should it show all settlements or just connected ones (via trade routes)?

---

**Next Steps**:
1. Complete ARTIFACT-04 (basic multiplayer tests)
2. Review this document and prioritize features
3. Implement backend systems (13-17 hours)
4. Implement E2E tests (8-10 hours)
5. Mark ARTIFACT-05 complete

**Total Estimated Effort**: 21-27 hours (backend + frontend + testing)
