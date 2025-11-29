# Feature Specification: Performance & Optimization

> **Status**: 📋 Planned  
> **Priority**: 🔥 High (Production Readiness)  
> **Owner**: Performance + DevOps Team  
> **Sprint**: Phase 4 - Performance Tuning  
> **Estimated Effort**: 2-4 days (16-32 hours)

---

## Overview

### Problem Statement

Before production launch, we must optimize the system to handle 10,000 concurrent players with acceptable performance:

**Current Performance** (needs improvement):

- Database queries: Some N+1 queries, missing indexes
- WebSocket messages: Individual sends (no batching)
- Client bundle: 380KB (good, but can optimize further)
- Server scaling: Single instance (needs horizontal scaling)
- Caching: Minimal (only browser cache)
- Monitoring: Basic logging (needs comprehensive metrics)

**Production Requirements**:

- Support 10,000+ concurrent players
- Game loop maintains 60 TPS under load
- Page load < 3 seconds (95th percentile)
- Database queries < 100ms (95th percentile)
- WebSocket latency < 50ms (95th percentile)
- Zero bottlenecks during disaster events

### Success Criteria

- [ ] Database optimized (all N+1 queries eliminated, indexes added)
- [ ] WebSocket batching reduces messages by 70%+
- [ ] Client bundle < 300KB (gzip), lazy loading implemented
- [ ] Server horizontally scalable (stateless design)
- [ ] Redis caching for hot data (settlements, players)
- [ ] Load balancer distributes traffic across servers
- [ ] Monitoring dashboards show all key metrics
- [ ] Performance budgets enforced in CI

### Dependencies

- Load testing results (from Testing artifact)
- Production infrastructure (servers, database, Redis)
- Monitoring tools (New Relic, Datadog, or custom)

---

## Performance Targets

| Metric | Current | Target | Priority |
|--------|---------|--------|----------|
| **Frontend** |
| Initial page load (p95) | 2.1s | <2s | Medium |
| Time to Interactive (p95) | 2.8s | <2.5s | Medium |
| JS bundle (gzip) | 380KB | <300KB | Low |
| Lighthouse Performance | 94 | >95 | Low |
| **Backend** |
| Game loop TPS (10k players) | Unknown | 60 | High |
| HTTP request latency (p95) | Unknown | <200ms | High |
| Database query latency (p95) | Unknown | <100ms | High |
| WebSocket message latency (p95) | Unknown | <50ms | High |
| **Infrastructure** |
| Concurrent players | 0 | 10,000+ | High |
| Database connections | 100 | 500 | High |
| Redis hit rate | N/A | >90% | Medium |
| CPU utilization (peak) | Unknown | <70% | High |
| Memory utilization (peak) | Unknown | <80% | High |

---

## Database Optimization

### Issue 1: N+1 Query Problems

**Current Problem**:

```typescript
// BAD: N+1 query (loads settlement, then 1 query per structure)
export async function getSettlementWithStructures(settlementId: string) {
  const settlement = await db.query.Settlement.findFirst({
    where: eq(Settlement.id, settlementId)
  });
  
  // This runs N separate queries (one per structure)
  const structures = [];
  for (const structureId of settlement.structureIds) {
    const structure = await db.query.Structure.findFirst({
      where: eq(Structure.id, structureId)
    });
    structures.push(structure);
  }
  
  return { ...settlement, structures };
}
```

**Optimized Solution**:

```typescript
// GOOD: Single query with join
export async function getSettlementWithStructures(settlementId: string) {
  return await db.query.Settlement.findFirst({
    where: eq(Settlement.id, settlementId),
    with: {
      structures: true, // Drizzle automatically joins
      population: true,
      resources: true
    }
  });
}

// Or use explicit join for complex queries
export async function getSettlementsWithActiveDisasters(worldId: string) {
  return await db
    .select()
    .from(Settlement)
    .leftJoin(DisasterEvent, eq(DisasterEvent.settlementId, Settlement.id))
    .where(
      and(
        eq(Settlement.worldId, worldId),
        eq(DisasterEvent.status, 'ACTIVE')
      )
    );
}
```

### Issue 2: Missing Indexes

**Analysis** (from slow query log):

```sql
-- Slow query (6.2s on 10,000 settlements)
SELECT * FROM Settlement WHERE worldId = 'world-123' AND biome = 'GRASSLAND';

-- Missing index on (worldId, biome)
```

**Fix**:

```sql
-- Add composite index
CREATE INDEX idx_settlement_world_biome ON Settlement(worldId, biome);

-- Add index on frequently queried columns
CREATE INDEX idx_disaster_settlement_status ON DisasterEvent(settlementId, status);
CREATE INDEX idx_structure_settlement_type ON Structure(settlementId, type);
CREATE INDEX idx_player_world ON Profile(currentWorldId);
CREATE INDEX idx_guild_world ON Guild(worldId);
CREATE INDEX idx_chat_world_created ON ChatMessage(worldId, createdAt DESC);
```

**Migration**:

```typescript
// File: server/drizzle/migrations/0042_add_performance_indexes.sql

-- Settlements
CREATE INDEX IF NOT EXISTS idx_settlement_world_biome ON Settlement(worldId, biome);
CREATE INDEX IF NOT EXISTS idx_settlement_owner ON Settlement(ownerId);

-- Structures
CREATE INDEX IF NOT EXISTS idx_structure_settlement_type ON Structure(settlementId, type);
CREATE INDEX IF NOT EXISTS idx_structure_settlement_status ON Structure(settlementId, status);

-- Disasters
CREATE INDEX IF NOT EXISTS idx_disaster_world_status ON DisasterEvent(worldId, status);
CREATE INDEX IF NOT EXISTS idx_disaster_settlement_status ON DisasterEvent(settlementId, status);
CREATE INDEX IF NOT EXISTS idx_disaster_created ON DisasterEvent(createdAt DESC);

-- Guilds
CREATE INDEX IF NOT EXISTS idx_guild_world ON Guild(worldId);
CREATE INDEX IF NOT EXISTS idx_guild_member_guild ON GuildMember(guildId);
CREATE INDEX IF NOT EXISTS idx_guild_member_player ON GuildMember(playerId);

-- Chat
CREATE INDEX IF NOT EXISTS idx_chat_world_created ON ChatMessage(worldId, createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_chat_guild_created ON ChatMessage(guildId, createdAt DESC);

-- Analyze tables for query planner
ANALYZE Settlement;
ANALYZE Structure;
ANALYZE DisasterEvent;
ANALYZE Guild;
ANALYZE ChatMessage;
```

### Issue 3: Inefficient Queries

**Problem**: Loading entire settlement object when only need counts

```typescript
// BAD: Loads all data, calculates in memory
export async function getSettlementCounts(worldId: string) {
  const settlements = await db.query.Settlement.findMany({
    where: eq(Settlement.worldId, worldId),
    with: {
      structures: true,
      population: true,
      resources: true
    }
  });
  
  return {
    total: settlements.length,
    byBiome: settlements.reduce((acc, s) => {
      acc[s.biome] = (acc[s.biome] || 0) + 1;
      return acc;
    }, {})
  };
}
```

**Fix**: Use database aggregation

```typescript
// GOOD: Database does aggregation
export async function getSettlementCounts(worldId: string) {
  const [total, byBiome] = await Promise.all([
    // Total count
    db
      .select({ count: sql<number>`count(*)` })
      .from(Settlement)
      .where(eq(Settlement.worldId, worldId)),
    
    // Count by biome
    db
      .select({
        biome: Settlement.biome,
        count: sql<number>`count(*)`
      })
      .from(Settlement)
      .where(eq(Settlement.worldId, worldId))
      .groupBy(Settlement.biome)
  ]);
  
  return {
    total: total[0].count,
    byBiome: Object.fromEntries(byBiome.map(b => [b.biome, b.count]))
  };
}
```

### Issue 4: Connection Pool Tuning

**Current**: Default pg pool settings (max 10 connections)

**Optimized**:

```typescript
// File: server/src/db/connection.ts

import { Pool } from 'pg';

export const pool = new Pool({
  host: process.env.DATABASE_HOST,
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  database: process.env.DATABASE_NAME,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  
  // Optimized pool settings for high concurrency
  max: 100,                    // Max connections (was 10)
  min: 10,                     // Min connections (always ready)
  idleTimeoutMillis: 30000,    // Close idle after 30s
  connectionTimeoutMillis: 5000, // Fail fast if can't connect
  
  // Statement timeout (prevent long-running queries)
  statement_timeout: 10000,    // 10s max per query
  
  // Enable prepared statements for performance
  allowExitOnIdle: false
});

// Monitor pool health
pool.on('error', (err) => {
  logger.error('[DB] Pool error', { error: err });
});

pool.on('connect', () => {
  logger.debug('[DB] New client connected');
});

pool.on('remove', () => {
  logger.debug('[DB] Client removed from pool');
});
```

---

## WebSocket Message Batching

### Current Problem

Every game state change sends individual message:

```typescript
// BAD: 100 settlements = 100 WebSocket messages
gameLoop.on('tick', () => {
  settlements.forEach(settlement => {
    const update = calculateSettlementUpdate(settlement);
    
    // Individual send for each settlement
    io.to(settlement.worldId).emit('settlement-update', {
      settlementId: settlement.id,
      resources: update.resources,
      population: update.population
    });
  });
});
```

**Problem**: With 10,000 players and 100 settlements each = 1,000,000 messages per tick = 60M messages/minute!

### Solution: Batch Updates

```typescript
// GOOD: Batch all updates into single message per world
interface BatchedUpdate {
  tick: number;
  timestamp: number;
  settlements: Map<string, SettlementUpdate>;
  disasters: Map<string, DisasterUpdate>;
  players: Map<string, PlayerUpdate>;
}

const updateBatches = new Map<string, BatchedUpdate>();

gameLoop.on('tick', (tickNumber) => {
  // Collect all updates
  settlements.forEach(settlement => {
    const worldId = settlement.worldId;
    
    if (!updateBatches.has(worldId)) {
      updateBatches.set(worldId, {
        tick: tickNumber,
        timestamp: Date.now(),
        settlements: new Map(),
        disasters: new Map(),
        players: new Map()
      });
    }
    
    const batch = updateBatches.get(worldId)!;
    const update = calculateSettlementUpdate(settlement);
    batch.settlements.set(settlement.id, update);
  });
  
  // Send batched updates every 100ms (instead of every tick)
  if (tickNumber % 6 === 0) { // 60 TPS / 6 = 10 updates/sec
    updateBatches.forEach((batch, worldId) => {
      io.to(worldId).emit('batched-update', {
        tick: batch.tick,
        timestamp: batch.timestamp,
        settlements: Array.from(batch.settlements.entries()),
        disasters: Array.from(batch.disasters.entries()),
        players: Array.from(batch.players.entries())
      });
    });
    
    updateBatches.clear();
  }
});
```

**Result**: 1,000,000 messages → 10,000 messages (100x reduction!)

### Priority Queue for Critical Updates

```typescript
// Critical updates bypass batching (immediate send)
const CRITICAL_EVENTS = [
  'disaster-warning',
  'disaster-impact',
  'structure-destroyed',
  'population-danger'
];

export function emitUpdate(worldId: string, event: string, data: any) {
  if (CRITICAL_EVENTS.includes(event)) {
    // Immediate send for critical events
    io.to(worldId).emit(event, data);
  } else {
    // Batch non-critical updates
    addToBatch(worldId, event, data);
  }
}
```

---

## Client-Side Optimization

### Issue 1: Bundle Size Reduction

**Current Bundle** (380KB gzip):

- Svelte runtime: 45KB
- SvelteKit: 120KB
- Game logic: 150KB
- Dependencies: 65KB

**Optimizations**:

#### Code Splitting (Route-based)

```typescript
// File: client/src/routes/+layout.ts

export const load = async () => {
  // Lazy load heavy dependencies
  const [settlementUtils, disasterUtils] = await Promise.all([
    import('$lib/utils/settlement'),
    import('$lib/utils/disaster')
  ]);
  
  return {
    settlementUtils,
    disasterUtils
  };
};
```

#### Tree Shaking Verification

```javascript
// File: client/vite.config.js

export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunk (rarely changes, good for caching)
          vendor: ['svelte', '@sveltejs/kit'],
          
          // Game logic chunk (changes frequently)
          game: [
            './src/lib/stores/game/settlement.svelte.ts',
            './src/lib/stores/game/disaster.svelte.ts',
            './src/lib/stores/game/guild.svelte.ts'
          ],
          
          // UI components chunk
          ui: [
            './src/lib/components/game/SettlementDashboard.svelte',
            './src/lib/components/game/DisasterWarning.svelte'
          ]
        }
      }
    },
    
    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true
      }
    }
  }
};
```

#### Dynamic Imports for Heavy Features

```svelte
<!-- File: client/src/routes/game/guild/+page.svelte -->

<script lang="ts">
  import { onMount } from 'svelte';
  
  let GuildPanel: any;
  
  onMount(async () => {
    // Lazy load guild panel (only when user visits /game/guild)
    const module = await import('$lib/components/game/GuildPanel.svelte');
    GuildPanel = module.default;
  });
</script>

{#if GuildPanel}
  <svelte:component this={GuildPanel} />
{:else}
  <div>Loading guild panel...</div>
{/if}
```

**Expected Result**: 380KB → 280KB (26% reduction)

### Issue 2: Client-Side Caching

**Strategy**: Cache game state in IndexedDB for offline support

```typescript
// File: client/src/lib/utils/cache.ts

import { openDB, DBSchema } from 'idb';

interface GameCacheDB extends DBSchema {
  settlements: {
    key: string;
    value: Settlement;
    indexes: { 'by-world': string };
  };
  structures: {
    key: string;
    value: Structure;
    indexes: { 'by-settlement': string };
  };
  players: {
    key: string;
    value: Profile;
  };
}

const db = await openDB<GameCacheDB>('uncharted-lands-cache', 1, {
  upgrade(db) {
    // Settlements store
    const settlementStore = db.createObjectStore('settlements', { keyPath: 'id' });
    settlementStore.createIndex('by-world', 'worldId');
    
    // Structures store
    const structureStore = db.createObjectStore('structures', { keyPath: 'id' });
    structureStore.createIndex('by-settlement', 'settlementId');
    
    // Players store
    db.createObjectStore('players', { keyPath: 'id' });
  }
});

export const gameCache = {
  // Settlements
  async saveSettlement(settlement: Settlement) {
    await db.put('settlements', settlement);
  },
  
  async getSettlement(id: string): Promise<Settlement | undefined> {
    return await db.get('settlements', id);
  },
  
  async getSettlementsByWorld(worldId: string): Promise<Settlement[]> {
    return await db.getAllFromIndex('settlements', 'by-world', worldId);
  },
  
  // Clear cache (on logout)
  async clearAll() {
    await db.clear('settlements');
    await db.clear('structures');
    await db.clear('players');
  }
};
```

**Usage**:

```typescript
// Check cache first, then fetch from API if needed
export async function loadSettlement(id: string): Promise<Settlement> {
  // Try cache first
  const cached = await gameCache.getSettlement(id);
  if (cached && isRecentEnough(cached.updatedAt)) {
    return cached;
  }
  
  // Fetch from API
  const response = await fetch(`/api/settlements/${id}`);
  const settlement = await response.json();
  
  // Update cache
  await gameCache.saveSettlement(settlement);
  
  return settlement;
}

function isRecentEnough(timestamp: string): boolean {
  const age = Date.now() - new Date(timestamp).getTime();
  return age < 60 * 1000; // Cache valid for 1 minute
}
```

### Issue 3: Image Optimization

```typescript
// File: client/vite.config.js

import imagemin from 'vite-plugin-imagemin';

export default {
  plugins: [
    imagemin({
      gifsicle: { optimizationLevel: 7 },
      mozjpeg: { quality: 80 },
      pngquant: { quality: [0.8, 0.9] },
      svgo: {
        plugins: [
          { name: 'removeViewBox', active: false },
          { name: 'removeEmptyAttrs', active: true }
        ]
      }
    })
  ]
};
```

---

## Server Horizontal Scaling

### Issue: Stateful Game Loop

**Problem**: Game loop runs on single server with in-memory state

**Solution**: Distribute game loop across multiple servers

```typescript
// File: server/src/services/distributed-game-loop.ts

import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);
const pubsub = new Redis(process.env.REDIS_URL); // Separate connection for pub/sub

// Each server instance handles subset of worlds
export class DistributedGameLoop {
  private assignedWorlds: Set<string> = new Set();
  private serverId: string;
  
  constructor() {
    this.serverId = process.env.SERVER_ID || `server-${Date.now()}`;
    this.registerServer();
    this.claimWorlds();
  }
  
  private async registerServer() {
    // Register this server in Redis
    await redis.sadd('active-servers', this.serverId);
    await redis.setex(`server:${this.serverId}:heartbeat`, 10, Date.now().toString());
    
    // Send heartbeat every 5 seconds
    setInterval(async () => {
      await redis.setex(`server:${this.serverId}:heartbeat`, 10, Date.now().toString());
    }, 5000);
  }
  
  private async claimWorlds() {
    // Get all worlds
    const worlds = await db.query.World.findMany();
    
    // Get active servers
    const servers = await redis.smembers('active-servers');
    
    // Distribute worlds evenly across servers
    const worldsPerServer = Math.ceil(worlds.length / servers.length);
    const serverIndex = servers.indexOf(this.serverId);
    const startIndex = serverIndex * worldsPerServer;
    const endIndex = startIndex + worldsPerServer;
    
    this.assignedWorlds = new Set(
      worlds.slice(startIndex, endIndex).map(w => w.id)
    );
    
    logger.info(`[GameLoop] Server ${this.serverId} claimed ${this.assignedWorlds.size} worlds`);
  }
  
  async tick() {
    // Only process assigned worlds
    for (const worldId of this.assignedWorlds) {
      await this.processWorld(worldId);
    }
  }
  
  private async processWorld(worldId: string) {
    // Lock world for this tick (prevent race conditions)
    const lockKey = `world:${worldId}:lock`;
    const lockAcquired = await redis.set(lockKey, this.serverId, 'NX', 'EX', 1);
    
    if (!lockAcquired) {
      // Another server is processing this world
      return;
    }
    
    try {
      // Load world state from Redis (fast)
      const worldState = await this.loadWorldState(worldId);
      
      // Process settlements, disasters, etc.
      const updates = await this.calculateWorldUpdates(worldState);
      
      // Save state back to Redis
      await this.saveWorldState(worldId, updates);
      
      // Publish updates to all servers (for WebSocket broadcasting)
      await pubsub.publish(`world:${worldId}:updates`, JSON.stringify(updates));
      
    } finally {
      // Release lock
      await redis.del(lockKey);
    }
  }
  
  private async loadWorldState(worldId: string): Promise<WorldState> {
    const cached = await redis.get(`world:${worldId}:state`);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    // Load from database if not cached
    const state = await db.query.World.findFirst({
      where: eq(World.id, worldId),
      with: {
        settlements: { with: { structures: true } },
        disasters: true,
        players: true
      }
    });
    
    // Cache for 1 second (game loop frequency)
    await redis.setex(`world:${worldId}:state`, 1, JSON.stringify(state));
    
    return state as WorldState;
  }
  
  private async saveWorldState(worldId: string, updates: WorldUpdates) {
    // Update Redis cache
    await redis.setex(`world:${worldId}:state`, 1, JSON.stringify(updates.newState));
    
    // Batch write to database (every 10 ticks = 10 seconds)
    const tickCount = await redis.incr(`world:${worldId}:tick-count`);
    
    if (tickCount % 10 === 0) {
      // Persist to database
      await db.transaction(async (tx) => {
        for (const settlement of updates.settlements) {
          await tx.update(Settlement)
            .set(settlement)
            .where(eq(Settlement.id, settlement.id));
        }
      });
    }
  }
}
```

### Load Balancer Configuration

```nginx
# File: nginx.conf

upstream game_servers {
  # Least connections algorithm (best for WebSocket)
  least_conn;
  
  server game-server-1:3000 max_fails=3 fail_timeout=30s;
  server game-server-2:3000 max_fails=3 fail_timeout=30s;
  server game-server-3:3000 max_fails=3 fail_timeout=30s;
  server game-server-4:3000 max_fails=3 fail_timeout=30s;
  
  # Health check
  check interval=5000 rise=2 fall=3 timeout=1000 type=http;
  check_http_send "GET /health HTTP/1.0\r\n\r\n";
  check_http_expect_alive http_2xx;
}

server {
  listen 80;
  server_name uncharted-lands.com;
  
  # WebSocket upgrade
  location /ws {
    proxy_pass http://game_servers;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    
    # Timeouts (long for WebSocket)
    proxy_connect_timeout 60s;
    proxy_send_timeout 3600s;
    proxy_read_timeout 3600s;
  }
  
  # API requests
  location /api {
    proxy_pass http://game_servers;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    
    # Timeouts (short for API)
    proxy_connect_timeout 5s;
    proxy_send_timeout 30s;
    proxy_read_timeout 30s;
  }
  
  # Static files (served by CDN)
  location / {
    proxy_pass https://cdn.uncharted-lands.com;
    proxy_cache static_cache;
    proxy_cache_valid 200 1h;
    add_header X-Cache-Status $upstream_cache_status;
  }
}
```

---

## Redis Caching Layer

### Hot Data Caching

```typescript
// File: server/src/services/cache-service.ts

import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const cacheService = {
  // Settlements (hot data, 1 minute TTL)
  async getSettlement(id: string): Promise<Settlement | null> {
    const cached = await redis.get(`settlement:${id}`);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    // Load from database
    const settlement = await db.query.Settlement.findFirst({
      where: eq(Settlement.id, id)
    });
    
    if (settlement) {
      // Cache for 1 minute
      await redis.setex(`settlement:${id}`, 60, JSON.stringify(settlement));
    }
    
    return settlement;
  },
  
  async invalidateSettlement(id: string) {
    await redis.del(`settlement:${id}`);
  },
  
  // Player online status (30 second TTL)
  async setPlayerOnline(playerId: string, worldId: string) {
    await redis.setex(`player:${playerId}:online`, 30, worldId);
    await redis.sadd(`world:${worldId}:players`, playerId);
  },
  
  async isPlayerOnline(playerId: string): Promise<boolean> {
    const exists = await redis.exists(`player:${playerId}:online`);
    return exists === 1;
  },
  
  async getOnlinePlayers(worldId: string): Promise<string[]> {
    return await redis.smembers(`world:${worldId}:players`);
  },
  
  // Leaderboards (10 minute TTL, updated hourly)
  async getLeaderboard(category: string, worldId?: string): Promise<LeaderboardEntry[]> {
    const key = worldId 
      ? `leaderboard:${category}:${worldId}` 
      : `leaderboard:${category}:global`;
    
    const cached = await redis.get(key);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    // Compute leaderboard from database
    const entries = await computeLeaderboard(category, worldId);
    
    // Cache for 10 minutes
    await redis.setex(key, 600, JSON.stringify(entries));
    
    return entries;
  }
};
```

### Cache Warming (on server start)

```typescript
// File: server/src/services/cache-warmer.ts

export async function warmCache() {
  logger.info('[Cache] Warming cache...');
  
  // Preload all active settlements
  const activeSettlements = await db.query.Settlement.findMany({
    where: gt(Settlement.lastActiveAt, sql`NOW() - INTERVAL '24 hours'`)
  });
  
  for (const settlement of activeSettlements) {
    await cacheService.getSettlement(settlement.id); // Loads into Redis
  }
  
  logger.info(`[Cache] Warmed ${activeSettlements.length} settlements`);
  
  // Preload leaderboards
  const categories = ['RESOURCES_PRODUCED', 'POPULATION', 'DISASTERS_SURVIVED'];
  for (const category of categories) {
    await cacheService.getLeaderboard(category);
  }
  
  logger.info('[Cache] Warming complete');
}
```

---

## Monitoring Dashboards

### New Relic Dashboard Configuration

```json
{
  "name": "Uncharted Lands - Production",
  "widgets": [
    {
      "title": "Game Loop Performance",
      "metrics": [
        "Custom/GameLoop/TPS",
        "Custom/GameLoop/TickDuration",
        "Custom/GameLoop/WorldCount"
      ],
      "thresholds": {
        "TPS": { "warning": 55, "critical": 50 },
        "TickDuration": { "warning": 15, "critical": 20 }
      }
    },
    {
      "title": "WebSocket",
      "metrics": [
        "WebSocket/Connections/Active",
        "WebSocket/Messages/Sent",
        "WebSocket/Messages/Latency"
      ],
      "thresholds": {
        "Active": { "info": 10000 },
        "Latency": { "warning": 50, "critical": 100 }
      }
    },
    {
      "title": "Database",
      "metrics": [
        "Database/Query/Duration",
        "Database/Connections/Active",
        "Database/Connections/Waiting"
      ],
      "thresholds": {
        "Duration": { "warning": 100, "critical": 200 },
        "Waiting": { "warning": 10, "critical": 20 }
      }
    },
    {
      "title": "Redis",
      "metrics": [
        "Redis/Operations/Duration",
        "Redis/HitRate",
        "Redis/Memory/Used"
      ],
      "thresholds": {
        "HitRate": { "warning": 0.85, "critical": 0.70 },
        "Memory": { "warning": "80%", "critical": "90%" }
      }
    }
  ]
}
```

### Custom Metrics

```typescript
// File: server/src/monitoring/metrics.ts

import * as prometheus from 'prom-client';

// Create metrics
export const metrics = {
  gameLoopTPS: new prometheus.Gauge({
    name: 'game_loop_tps',
    help: 'Current game loop ticks per second'
  }),
  
  activeConnections: new prometheus.Gauge({
    name: 'websocket_connections_active',
    help: 'Number of active WebSocket connections'
  }),
  
  httpRequestDuration: new prometheus.Histogram({
    name: 'http_request_duration_ms',
    help: 'HTTP request duration in milliseconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [10, 50, 100, 200, 500, 1000, 2000]
  }),
  
  dbQueryDuration: new prometheus.Histogram({
    name: 'db_query_duration_ms',
    help: 'Database query duration in milliseconds',
    labelNames: ['table', 'operation'],
    buckets: [1, 5, 10, 25, 50, 100, 250, 500]
  }),
  
  redisHitRate: new prometheus.Gauge({
    name: 'redis_hit_rate',
    help: 'Redis cache hit rate (0-1)'
  })
};

// Middleware to track HTTP requests
export function trackHttpMetrics(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    metrics.httpRequestDuration.observe(
      { method: req.method, route: req.route?.path || 'unknown', status: res.statusCode },
      duration
    );
  });
  
  next();
}

// Update game loop TPS
gameLoop.on('tick', (tps: number) => {
  metrics.gameLoopTPS.set(tps);
});

// Expose metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.send(await prometheus.register.metrics());
});
```

---

## Performance Testing

### Benchmark Critical Paths

```typescript
// File: server/tests/performance/benchmarks.test.ts

import { performance } from 'perf_hooks';

describe('Performance Benchmarks', () => {
  test('Settlement update completes in <10ms', async () => {
    const settlement = await createTestSettlement();
    
    const start = performance.now();
    await settlementService.update(settlement.id);
    const duration = performance.now() - start;
    
    expect(duration).toBeLessThan(10);
  });
  
  test('Disaster processing completes in <50ms', async () => {
    const disaster = await createTestDisaster({ severity: 75 });
    
    const start = performance.now();
    await disasterService.processDisaster(disaster.id);
    const duration = performance.now() - start;
    
    expect(duration).toBeLessThan(50);
  });
  
  test('Database query with join completes in <20ms', async () => {
    const start = performance.now();
    const result = await db.query.Settlement.findFirst({
      with: { structures: true, population: true }
    });
    const duration = performance.now() - start;
    
    expect(duration).toBeLessThan(20);
  });
});
```

### Load Test Report Analysis

After running k6 load tests, analyze bottlenecks:

```bash
# Generate flamegraph for CPU profiling
node --prof server/src/index.ts
node --prof-process isolate-*.log > processed.txt

# Analyze slow queries
psql -d uncharted_lands -c "SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"

# Check Redis performance
redis-cli --latency-history

# Review load test results
cat load-test-results.json | jq '.metrics.http_req_duration.values'
```

---

## Rollout Plan

**Phase 1: Database Optimization** (1 day)

- Add missing indexes
- Fix N+1 queries
- Tune connection pool
- Test query performance

**Phase 2: WebSocket Batching** (0.5 days)

- Implement message batching
- Add priority queue
- Test with load tests

**Phase 3: Client Optimization** (0.5 days)

- Code splitting
- IndexedDB caching
- Image optimization
- Verify bundle size

**Phase 4: Horizontal Scaling** (1 day)

- Implement distributed game loop
- Set up Redis cluster
- Configure load balancer
- Test failover

**Phase 5: Monitoring** (0.5 days)

- Set up dashboards
- Configure alerts
- Document runbooks

**Total**: 3.5 days (28 hours)

---

## Success Metrics (After 1 Month)

- [ ] Game loop maintains 60 TPS with 10,000 players
- [ ] HTTP p95 latency < 200ms
- [ ] Database p95 latency < 100ms
- [ ] WebSocket p95 latency < 50ms
- [ ] Redis hit rate > 90%
- [ ] Zero performance-related incidents
- [ ] CPU utilization < 70% during peak

---

**Created**: November 29, 2025  
**Last Updated**: November 29, 2025  
**Status**: Ready for Phase 4 implementation (final optimization phase)
