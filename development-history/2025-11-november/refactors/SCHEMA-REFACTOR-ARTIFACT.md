# Schema Refactor: Tile → Settlement Direct Relationship

**Date**: November 28, 2025  
**Status**: Ready for Implementation  
**Migration Approach**: TypeScript Schema First → Drizzle Generate → Manual Data Migration

---

## ⚠️ IMPORTANT: Drizzle-First Migration Workflow

**DO NOT write manual SQL migrations!** This project uses Drizzle ORM with a schema-first approach:

1. **Update TypeScript schema** in `server/src/db/schema.ts`
2. **Generate migration** with `npm run db:generate` (Drizzle Kit compares schema to database)
3. **Add data migration logic** to the generated SQL file (quality conversions, ownership transfers)
4. **Apply migration** with `npm run db:push` (staging) or `npm run db:migrate` (production)

**Why this approach?**

- ✅ Schema and migration stay in sync automatically
- ✅ Type safety ensures consistency
- ✅ No drift between TypeScript types and database schema
- ✅ Drizzle generates optimal SQL for schema changes
- ✅ Only data migrations need manual SQL

**What Drizzle generates automatically:**

- `ALTER TABLE` statements (adding/removing columns)
- Index creation/deletion
- Foreign key constraints
- Default values

**What you add manually:**

- Data transformations (e.g., 1-10 scale → 0-100 scale)
- Ownership transfers between tables
- Complex data migrations that require business logic

---

## Executive Summary

This refactor **eliminates the `Plot` table** as an intermediary between `Tile` and `Settlement`. The new design has **settlements directly claim tiles**, making the architecture cleaner and more aligned with the GDD's vision.

### Why This Change?

1. **Plot table was redundant** - It stored the same data as tiles (resource modifiers, quality ratings)
2. **GDD specifies tiles as claimable** - Section 5.5 states "Players claim tiles for settlement expansion"
3. **Simpler data model** - One fewer table, one fewer join in queries
4. **Easier to reason about** - Tile → Settlement is direct and obvious
5. **Better alignment with world generation** - Tiles already have all resource data

### What's Changing?

**OLD**: `Tile` → `Plot` (belongs to Tile) → `Settlement` (claims Plot)  
**NEW**: `Tile` → `Settlement` (claims Tile directly)

---

## Implementation Steps

### Step 1: Update TypeScript Schema First

**⚠️ CRITICAL**: Make all schema changes in TypeScript FIRST, then generate the migration file with Drizzle Kit.

**Why this order?**
- Drizzle Kit generates migration SQL by comparing the TypeScript schema to the current database
- Manual SQL migrations can drift from the schema definition
- Type-safe schema ensures consistency

### Step 2: Generate Migration with Drizzle Kit

After updating `server/src/db/schema.ts`, run:

```powershell
cd server
npm run db:generate
```

This will create a new migration file in `server/drizzle/` with auto-generated SQL.

### Step 3: Add Custom Migration Logic

The auto-generated migration will handle schema changes, but you'll need to add **data migration logic** manually to the generated file:

```sql
-- Drizzle will generate the ALTER TABLE statements automatically
-- You need to ADD these data migration statements:

-- Step 1: Migrate plot quality data to tiles (1-10 scale → 0-100 scale)
UPDATE "Tile" t
SET 
  "foodQuality" = COALESCE((
    SELECT AVG(p.food::numeric) * 10
    FROM "Plot" p 
    WHERE p."tileId" = t.id
  ), 50),
  "woodQuality" = COALESCE((
    SELECT AVG(p.wood::numeric) * 10
    FROM "Plot" p 
    WHERE p."tileId" = t.id
  ), 50),
  "stoneQuality" = COALESCE((
    SELECT AVG(p.stone::numeric) * 10
    FROM "Plot" p 
    WHERE p."tileId" = t.id
  ), 50),
  "oreQuality" = COALESCE((
    SELECT AVG(p.ore::numeric) * 10
    FROM "Plot" p 
    WHERE p."tileId" = t.id
  ), 50);

-- Step 2: Migrate settlement ownership from Plot to Tile
UPDATE "Tile" t
SET "settlementId" = (
  SELECT s.id
  FROM "Settlement" s
  INNER JOIN "Plot" p ON s."plotId" = p.id
  WHERE p."tileId" = t.id
  LIMIT 1
);

-- Step 3: Populate Settlement.tileId from existing Tile.settlementId
UPDATE "Settlement" s
SET "tileId" = t.id
FROM "Tile" t
WHERE t."settlementId" = s.id;

-- Step 4: Migrate SettlementStructure references from Plot to Tile
UPDATE "SettlementStructure" ss
SET 
  "tileId" = p."tileId",
  "slotPosition" = p.position
FROM "Plot" p
WHERE ss."plotId" = p.id;
```

### Step 4: Review Generated Migration

The generated migration file will be in `server/drizzle/NNNN_*.sql`. Review it to ensure:

- All `ALTER TABLE` statements are correct
- Indexes are created properly
- Data migration logic is added
- `DROP TABLE "Plot"` is at the end (after data migration)

### Step 5: Apply Migration

```powershell
cd server
npm run db:push
```

Or for production:

```powershell
npm run db:migrate
```

### Step 6: Add Verification Queries

After the migration runs, add these verification queries to the generated migration file (as comments or in a separate verification script):

```sql
-- ============================================================
-- VERIFICATION QUERIES (Run after migration completes)
-- ============================================================

-- Check that all settlements have a tileId
SELECT COUNT(*) AS "Settlements without tile" 
FROM "Settlement" 
WHERE "tileId" IS NULL;
-- Expected: 0

-- Check that all tiles with settlements have quality ratings
SELECT COUNT(*) AS "Claimed tiles without quality" 
FROM "Tile" 
WHERE "settlementId" IS NOT NULL 
  AND ("foodQuality" = 50 AND "woodQuality" = 50 
       AND "stoneQuality" = 50 AND "oreQuality" = 50);
-- Expected: Low number (only if defaults weren't overridden)

-- Check that all structures have tileId and slotPosition
SELECT COUNT(*) AS "Structures without tile" 
FROM "SettlementStructure" 
WHERE "tileId" IS NULL;
-- Expected: 0

-- Check that plotSlots is set
SELECT COUNT(*) AS "Tiles without plotSlots" 
FROM "Tile" 
WHERE "plotSlots" IS NULL OR "plotSlots" < 1;
-- Expected: 0

-- Verify Plot table is dropped
SELECT COUNT(*) 
FROM information_schema.tables 
WHERE table_name = 'Plot';
-- Expected: 0
```

---

## Database Schema Changes (TypeScript)

The following changes will be made to `server/src/db/schema.ts`. After making these changes, run `npm run db:generate` to create the migration file.

---

## TypeScript Schema Changes

### File: `server/src/db/schema.ts`

**Changes to `Tile` table**:

```typescript
export const tiles = pgTable(
  'Tile',
  {
    id: text('id').primaryKey(),
    biomeId: text('biomeId')
      .notNull()
      .references(() => biomes.id),
    regionId: text('regionId')
      .notNull()
      .references(() => regions.id, { onDelete: 'cascade' }),
    xCoord: integer('xCoord').notNull().default(0),
    yCoord: integer('yCoord').notNull().default(0),
    elevation: doublePrecision('elevation').notNull(),
    temperature: doublePrecision('temperature').notNull(),
    precipitation: doublePrecision('precipitation').notNull(),
    type: tileTypeEnum('type').notNull(),
    
    // ✅ NEW: Resource quality ratings (0-100 scale)
    foodQuality: doublePrecision('foodQuality').notNull().default(50),
    woodQuality: doublePrecision('woodQuality').notNull().default(50),
    stoneQuality: doublePrecision('stoneQuality').notNull().default(50),
    oreQuality: doublePrecision('oreQuality').notNull().default(50),
    
    specialResource: specialResourceEnum('specialResource'),
    
    // ✅ NEW: Settlement ownership (replaces Plot.settlementId)
    settlementId: text('settlementId').references(() => settlements.id, { 
      onDelete: 'set null' 
    }),
    
    // ✅ NEW: How many extractor structures can be built on this tile
    plotSlots: integer('plotSlots').notNull().default(5),
    
    // Base production modifier for disaster impacts
    baseProductionModifier: doublePrecision('baseProductionModifier').notNull().default(1),
  },
  (table) => [
    index('Tile_regionId_idx').on(table.regionId),
    index('Tile_biomeId_idx').on(table.biomeId),
    index('Tile_type_idx').on(table.type),
    index('Tile_coords_idx').on(table.xCoord, table.yCoord),
    index('Tile_settlementId_idx').on(table.settlementId),  // ✅ NEW
  ]
);
```

**Changes to `Settlement` table**:

```typescript
export const settlements = pgTable(
  'Settlement',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    playerProfileId: text('playerProfileId')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    worldId: text('worldId')
      .notNull()
      .references(() => worlds.id, { onDelete: 'cascade' }),
    
    // ✅ CHANGED: tileId replaces plotId
    tileId: text('tileId')
      .notNull()
      .references(() => tiles.id, { onDelete: 'cascade' }),
    
    // REMOVED: plotId field (no longer exists)
    
    area: integer('area').notNull().default(100),
    solar: integer('solar').notNull().default(100),
    wind: integer('wind').notNull().default(100),
    resilience: integer('resilience').notNull().default(0),
    createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updatedAt', { mode: 'date' }).defaultNow().notNull(),
  },
  (table) => [
    index('Settlement_playerProfileId_idx').on(table.playerProfileId),
    index('Settlement_worldId_idx').on(table.worldId),
    index('Settlement_tileId_idx').on(table.tileId),  // ✅ NEW
  ]
);
```

**Changes to `SettlementStructure` table**:

```typescript
export const settlementStructures = pgTable(
  'SettlementStructure',
  {
    id: text('id').primaryKey(),
    settlementId: text('settlementId')
      .notNull()
      .references(() => settlements.id, { onDelete: 'cascade' }),
    
    // ✅ CHANGED: tileId replaces plotId (for extractor structures)
    tileId: text('tileId').references(() => tiles.id, { onDelete: 'cascade' }),
    
    // ✅ NEW: Which slot on the tile (0 to plotSlots-1)
    slotPosition: integer('slotPosition'),
    
    // REMOVED: plotId field (no longer exists)
    
    category: structureCategoryEnum('category').notNull(),
    extractorType: extractorTypeEnum('extractorType'),
    buildingType: buildingTypeEnum('buildingType'),
    name: text('name').notNull(),
    level: integer('level').notNull().default(1),
    health: doublePrecision('health').notNull().default(100),
    createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updatedAt', { mode: 'date' }).defaultNow().notNull(),
  },
  (table) => [
    index('SettlementStructure_settlementId_idx').on(table.settlementId),
    index('SettlementStructure_tileId_idx').on(table.tileId),  // ✅ NEW
    index('SettlementStructure_category_idx').on(table.category),
  ]
);
```

**REMOVE the entire `Plot` table definition** (delete ~80 lines):

```typescript
// ❌ DELETE THIS ENTIRE TABLE DEFINITION
export const plots = pgTable(
  'Plot',
  {
    // ... entire definition deleted
  }
);
```

---

## Application Code Changes

### 1. Resource Calculator (`server/src/game/resource-calculator.ts`)

**Function: `calculateProduction`**

```typescript
// OLD VERSION (uses Plot)
export function calculateProduction(
  plot: Plot,
  extractors: SettlementStructure[],
  tickCount: number = 1,
  worldTemplateMultiplier: number = 1
): Resources {
  // ... implementation
}

// ✅ NEW VERSION (uses Tile)
export function calculateProduction(
  tile: Tile,
  extractors: SettlementStructure[],
  tickCount: number = 1,
  worldTemplateMultiplier: number = 1
): Resources {
  const production: Resources = {
    food: 0,
    water: 0,
    wood: 0,
    stone: 0,
    ore: 0,
    clay: 0,
    herbs: 0,
    pelts: 0,
    gems: 0,
    exoticWood: 0,
  };

  const resourceTypes: ResourceType[] = ['food', 'wood', 'stone', 'ore'];

  for (const resourceType of resourceTypes) {
    // Calculate base passive production (20% of 1 unit/tick)
    const baseProduction = 0.2;

    // Get quality multiplier from TILE (not plot)
    const qualityKey = `${resourceType}Quality` as keyof Tile;
    const quality = (tile[qualityKey] as number) ?? 50;
    const qualityMultiplier = getQualityMultiplier(quality);

    // Calculate base with quality
    let resourceProduction = baseProduction * qualityMultiplier;

    // Find highest-level extractor for this resource type
    const relevantExtractors = extractors.filter(
      (e) => e.category === 'EXTRACTOR' && EXTRACTOR_RESOURCE_MAP[e.extractorType!] === resourceType
    );

    if (relevantExtractors.length > 0) {
      const highestLevel = Math.max(...relevantExtractors.map((e) => e.level));
      const highestExtractor = relevantExtractors.find((e) => e.level === highestLevel)!;

      // Apply tier multiplier
      const tierMultiplier = getExtractorTierMultiplier(highestLevel);

      // Apply health modifier
      const healthModifier = calculateHealthModifier(highestExtractor.health);

      // Final production = base * quality * tier * health
      resourceProduction = baseProduction * qualityMultiplier * tierMultiplier * healthModifier;
    }

    // Apply world template multiplier and tick count
    resourceProduction *= worldTemplateMultiplier * tickCount;

    production[resourceType] = resourceProduction;
  }

  return production;
}
```

**Key Changes**:
- Parameter changed from `plot: Plot` to `tile: Tile`
- Quality lookups changed from `plot.food`, `plot.wood`, etc. to `tile.foodQuality`, `tile.woodQuality`, etc.
- Scale changed from 1-10 (plot) to 0-100 (tile quality)

---

### 2. Settlement Creation (`server/src/api/routes/settlements.ts`)

**POST `/api/settlements` endpoint**:

```typescript
// OLD VERSION (creates Plot)
router.post('/', authenticate, async (req, res) => {
  // ... find suitable tile ...
  
  // Step 2: Create a plot on that tile
  const [newPlot] = await db
    .insert(plots)
    .values({
      id: createId(),
      tileId: chosenTile.id,
      area: 100,
      solar: 100,
      wind: 100,
      food: chosenTile.foodQuality / 10,  // Convert to 1-10 scale
      water: 5,
      wood: chosenTile.woodQuality / 10,
      stone: chosenTile.stoneQuality / 10,
      ore: chosenTile.oreQuality / 10,
    })
    .returning();
  
  // Step 3: Create settlement
  const [newSettlement] = await db
    .insert(settlements)
    .values({
      id: settlementId,
      name: `${username}'s Settlement`,
      playerProfileId: newProfile.id,
      worldId,
      plotId: newPlot.id,  // ❌ OLD
      // ...
    })
    .returning();
});

// ✅ NEW VERSION (claims Tile directly)
router.post('/', authenticate, async (req, res) => {
  // ... find suitable tile ...
  
  // Step 2: Claim the tile (no Plot creation needed)
  // Update tile to mark it as claimed
  await db
    .update(tiles)
    .set({ settlementId })
    .where(eq(tiles.id, chosenTile.id));
  
  // Step 3: Create settlement
  const [newSettlement] = await db
    .insert(settlements)
    .values({
      id: settlementId,
      name: `${username}'s Settlement`,
      playerProfileId: newProfile.id,
      worldId,
      tileId: chosenTile.id,  // ✅ NEW - direct tile reference
      area: 100,
      solar: 100,
      wind: 100,
      resilience: 0,
    })
    .returning();
  
  // Step 4: Create starting TENT structure on the tile
  // Uses slot 0 (first slot out of 5 default plotSlots)
  const [tentStructure] = await db
    .insert(settlementStructures)
    .values({
      id: createId(),
      settlementId,
      tileId: chosenTile.id,  // ✅ NEW - structure on tile
      slotPosition: 0,  // ✅ NEW - first slot
      category: 'BUILDING',
      buildingType: 'HOUSE',
      name: 'Starting Tent',
      level: 1,
      health: 100,
    })
    .returning();
  
  // ... rest remains the same
});
```

**Key Changes**:
- Removed Plot creation step entirely
- Settlement now references `tileId` instead of `plotId`
- Tile is marked as claimed via `Tile.settlementId`
- Starting TENT structure references `tileId` and `slotPosition`

---

### 3. Game Loop (`server/src/game/game-loop.ts`)

**Function: `processWorld`**

```typescript
// OLD VERSION (queries Plots)
async function processWorld(worldId: string): Promise<void> {
  const settlements = await getPlayerSettlements(worldId);
  
  for (const settlement of settlements) {
    const plot = await db.query.plots.findFirst({
      where: eq(plots.id, settlement.plotId),
    });
    
    const extractors = await getSettlementStructures(settlement.id);
    const extractorsOnPlot = extractors.filter((e) => e.plotId === plot.id);
    
    const production = calculateProduction(plot, extractorsOnPlot, 1);
    // ...
  }
}

// ✅ NEW VERSION (queries Tiles)
async function processWorld(worldId: string): Promise<void> {
  const settlements = await getPlayerSettlements(worldId);
  
  for (const settlement of settlements) {
    // Get tile directly from settlement
    const tile = await db.query.tiles.findFirst({
      where: eq(tiles.id, settlement.tileId),
    });
    
    if (!tile) {
      logger.error('[GAME LOOP] Settlement has no tile', { 
        settlementId: settlement.id 
      });
      continue;
    }
    
    // Get all extractors on this tile
    const extractors = await db.query.settlementStructures.findMany({
      where: and(
        eq(settlementStructures.settlementId, settlement.id),
        eq(settlementStructures.tileId, tile.id),
        eq(settlementStructures.category, 'EXTRACTOR')
      ),
    });
    
    const production = calculateProduction(tile, extractors, 1);
    // ... rest remains the same
  }
}
```

**Key Changes**:
- Query `tiles` table instead of `plots` table
- Filter extractors by `tileId` instead of `plotId`
- Pass `tile` to `calculateProduction` instead of `plot`

---

### 4. Structure Building (`server/src/api/routes/structures.ts`)

**POST `/api/structures/create` endpoint**:

```typescript
// OLD VERSION (validates plotId)
router.post('/create', authenticate, async (req, res) => {
  const { settlementId, buildingType, plotId } = req.body;
  
  // Validate plot exists
  const plot = await db.query.plots.findFirst({
    where: eq(plots.id, plotId),
  });
  
  if (!plot) {
    return res.status(404).json({ error: 'Plot not found' });
  }
  
  // Create structure
  const [newStructure] = await db
    .insert(settlementStructures)
    .values({
      id: createId(),
      settlementId,
      plotId,  // ❌ OLD
      category: 'BUILDING',
      buildingType,
      // ...
    })
    .returning();
});

// ✅ NEW VERSION (validates tileId and slotPosition)
router.post('/create', authenticate, async (req, res) => {
  const { settlementId, buildingType, tileId, slotPosition } = req.body;
  
  // Get settlement to verify ownership
  const settlement = await db.query.settlements.findFirst({
    where: eq(settlements.id, settlementId),
  });
  
  if (!settlement) {
    return res.status(404).json({ error: 'Settlement not found' });
  }
  
  // If building an EXTRACTOR, validate tile and slot
  if (category === 'EXTRACTOR') {
    // Validate tile exists and is claimed by this settlement
    const tile = await db.query.tiles.findFirst({
      where: eq(tiles.id, tileId),
    });
    
    if (!tile) {
      return res.status(404).json({ error: 'Tile not found' });
    }
    
    if (tile.settlementId !== settlementId) {
      return res.status(403).json({ 
        error: 'Tile not owned by this settlement' 
      });
    }
    
    // Validate slotPosition is within bounds
    if (slotPosition < 0 || slotPosition >= tile.plotSlots) {
      return res.status(400).json({ 
        error: `Invalid slot position. Must be 0-${tile.plotSlots - 1}` 
      });
    }
    
    // Check if slot is already occupied
    const existingStructure = await db.query.settlementStructures.findFirst({
      where: and(
        eq(settlementStructures.tileId, tileId),
        eq(settlementStructures.slotPosition, slotPosition)
      ),
    });
    
    if (existingStructure) {
      return res.status(409).json({ 
        error: `Slot ${slotPosition} already occupied` 
      });
    }
  }
  
  // Create structure
  const [newStructure] = await db
    .insert(settlementStructures)
    .values({
      id: createId(),
      settlementId,
      tileId: category === 'EXTRACTOR' ? tileId : null,  // ✅ NEW
      slotPosition: category === 'EXTRACTOR' ? slotPosition : null,  // ✅ NEW
      category,
      buildingType: category === 'BUILDING' ? buildingType : undefined,
      extractorType: category === 'EXTRACTOR' ? extractorType : undefined,
      name,
      level: 1,
      health: 100,
    })
    .returning();
  
  res.status(201).json(newStructure);
});
```

**Key Changes**:
- Validate `tileId` instead of `plotId`
- Validate `slotPosition` is within `tile.plotSlots` range
- Check for slot conflicts (same tile + same slot)
- Store `tileId` and `slotPosition` in structure record

---

### 5. World Generator (`server/src/game/world-generator.ts`)

**No longer needs to create Plots**:

```typescript
// OLD VERSION (creates Plots after Tiles)
async function generateRegionTiles(region: Region): Promise<void> {
  const tiles = await createTiles(region);
  
  // Create plots for each tile
  for (const tile of tiles) {
    await createPlotsForTile(tile);
  }
}

// ✅ NEW VERSION (only creates Tiles with quality ratings)
async function generateRegionTiles(region: Region): Promise<void> {
  const tiles = await createTiles(region);
  
  // Tiles are ready to use immediately
  // Quality ratings are set during tile creation:
  // - foodQuality, woodQuality, stoneQuality, oreQuality (0-100 scale)
  // - plotSlots (default 5, can vary by biome)
  // No Plot creation needed!
}

function createTileData(/* ... */): TileInsertData {
  return {
    id: createId(),
    biomeId: biome.id,
    regionId: region.id,
    xCoord,
    yCoord,
    elevation,
    temperature,
    precipitation,
    type: elevation > 0 ? 'LAND' : 'OCEAN',
    
    // ✅ NEW: Resource quality ratings (0-100 scale)
    foodQuality: calculateQuality(biome, 'food', precipitation, temperature),
    woodQuality: calculateQuality(biome, 'wood', precipitation, temperature),
    stoneQuality: calculateQuality(biome, 'stone', elevation),
    oreQuality: calculateQuality(biome, 'ore', elevation),
    
    specialResource: rollSpecialResource(biome),
    settlementId: null,  // Unclaimed
    plotSlots: calculatePlotSlots(biome),  // 3-7 based on biome
    baseProductionModifier: 1.0,
  };
}

function calculateQuality(
  biome: Biome,
  resourceType: string,
  ...factors: number[]
): number {
  // Calculate quality 0-100 based on biome modifiers and environmental factors
  // Example: Forest has +50% wood quality
  const baseQuality = 50;
  const biomeModifier = biome[`${resourceType}Modifier`] ?? 1;
  const environmentalBonus = factors.reduce((sum, f) => sum + f, 0) / factors.length;
  
  const quality = Math.round(
    baseQuality * biomeModifier + environmentalBonus
  );
  
  return Math.max(0, Math.min(100, quality));  // Clamp to 0-100
}

function calculatePlotSlots(biome: Biome): number {
  // Different biomes have different extractor capacity
  const slotsByBiome = {
    GRASSLAND: 7,  // Flat, easy to build
    FOREST: 5,     // Trees block space
    DESERT: 6,     // Open but harsh
    MOUNTAIN: 3,   // Very limited space
    TUNDRA: 4,     // Cold limits construction
    SWAMP: 4,      // Unstable ground
    COASTAL: 6,    // Good access
    OCEAN: 0,      // Can't build extractors
  };
  
  return slotsByBiome[biome.name] ?? 5;
}
```

**Key Changes**:
- Removed `createPlotsForTile` function entirely
- Tiles now have quality ratings directly (`foodQuality`, etc.)
- Tiles have `plotSlots` to control extractor capacity
- World generation is faster (one fewer database operation per tile)

---

### 6. Database Queries (`server/src/db/queries.ts`)

**Remove Plot-related queries**:

```typescript
// ❌ DELETE THESE FUNCTIONS
export async function getPlotById(plotId: string) { /* ... */ }
export async function getPlotsForTile(tileId: string) { /* ... */ }
export async function createPlot(plotData: PlotInsert) { /* ... */ }
export async function updatePlot(plotId: string, updates: Partial<PlotInsert>) { /* ... */ }
export async function deletePlot(plotId: string) { /* ... */ }
```

**Update Settlement queries**:

```typescript
// OLD VERSION
export async function getSettlementWithDetails(settlementId: string) {
  return db.query.settlements.findFirst({
    where: eq(settlements.id, settlementId),
    with: {
      plot: {  // ❌ OLD
        with: {
          tile: true,
        },
      },
      structures: true,
      storage: true,
    },
  });
}

// ✅ NEW VERSION
export async function getSettlementWithDetails(settlementId: string) {
  return db.query.settlements.findFirst({
    where: eq(settlements.id, settlementId),
    with: {
      tile: {  // ✅ NEW - direct relationship
        with: {
          biome: true,
          region: true,
        },
      },
      structures: true,
      storage: true,
    },
  });
}
```

---

### 7. Frontend Components (Client)

#### `client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

**OLD VERSION** (displays Plot data):

```svelte
<div class="grid grid-cols-5 gap-2">
  <div class="stat">
    <span class="stat-label">🌾</span>
    <span class="stat-value">{data.settlement.plot.food}/10</span>
  </div>
  <div class="stat">
    <span class="stat-label">🪵</span>
    <span class="stat-value">{data.settlement.plot.wood}/10</span>
  </div>
  <!-- ... -->
</div>
```

**✅ NEW VERSION** (displays Tile quality):

```svelte
<div class="grid grid-cols-5 gap-2">
  <div class="stat">
    <span class="stat-label">🌾 Food Quality</span>
    <span class="stat-value">{Math.round(data.settlement.tile.foodQuality)}/100</span>
    <span class="stat-sublabel">{getQualityRating(data.settlement.tile.foodQuality)}</span>
  </div>
  <div class="stat">
    <span class="stat-label">🪵 Wood Quality</span>
    <span class="stat-value">{Math.round(data.settlement.tile.woodQuality)}/100</span>
    <span class="stat-sublabel">{getQualityRating(data.settlement.tile.woodQuality)}</span>
  </div>
  <!-- ... stone, ore ... -->
</div>

<script>
  function getQualityRating(quality: number): string {
    if (quality >= 81) return 'Excellent';
    if (quality >= 61) return 'Good';
    if (quality >= 41) return 'Average';
    if (quality >= 21) return 'Poor';
    return 'Very Poor';
  }
</script>
```

**Key Changes**:
- Access `data.settlement.tile` instead of `data.settlement.plot`
- Display quality as 0-100 scale instead of 1-10
- Add quality rating labels (Excellent, Good, Average, Poor, Very Poor)

---

#### `client/src/routes/(protected)/game/settlements/+page.svelte`

**OLD VERSION**:

```svelte
{#each settlements as settlement}
  <div class="settlement-card">
    <h3>{settlement.name}</h3>
    <p>Plot: {settlement.plotId.slice(0, 8)}...</p>
    <!-- ... -->
  </div>
{/each}
```

**✅ NEW VERSION**:

```svelte
{#each settlements as settlement}
  <div class="settlement-card">
    <h3>{settlement.name}</h3>
    <p>Tile: {settlement.tileId.slice(0, 8)}...</p>
    <p>Biome: {settlement.tile?.biome?.name ?? 'Unknown'}</p>
    <p>Quality: {getAverageQuality(settlement.tile)}/100</p>
    <!-- ... -->
  </div>
{/each}

<script>
  function getAverageQuality(tile: Tile | undefined): number {
    if (!tile) return 0;
    const avg = (
      (tile.foodQuality ?? 0) +
      (tile.woodQuality ?? 0) +
      (tile.stoneQuality ?? 0) +
      (tile.oreQuality ?? 0)
    ) / 4;
    return Math.round(avg);
  }
</script>
```

---

### 8. TypeScript Types

**File: `client/src/lib/types/database.ts`** (if exists):

```typescript
// ❌ REMOVE Plot type
export interface Plot {
  id: string;
  tileId: string;
  area: number;
  solar: number;
  wind: number;
  food: number;
  water: number;
  wood: number;
  stone: number;
  ore: number;
  // ...
}

// ✅ UPDATE Tile type
export interface Tile {
  id: string;
  biomeId: string;
  regionId: string;
  xCoord: number;
  yCoord: number;
  elevation: number;
  temperature: number;
  precipitation: number;
  type: 'OCEAN' | 'LAND';
  
  // ✅ NEW: Resource quality ratings
  foodQuality: number;
  woodQuality: number;
  stoneQuality: number;
  oreQuality: number;
  
  specialResource?: string;
  
  // ✅ NEW: Settlement ownership
  settlementId: string | null;
  
  // ✅ NEW: Extractor capacity
  plotSlots: number;
  
  baseProductionModifier: number;
}

// ✅ UPDATE Settlement type
export interface Settlement {
  id: string;
  name: string;
  playerProfileId: string;
  worldId: string;
  
  // ✅ CHANGED: tileId replaces plotId
  tileId: string;
  
  area: number;
  solar: number;
  wind: number;
  resilience: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  tile?: Tile;
  structures?: SettlementStructure[];
  storage?: SettlementStorage;
}

// ✅ UPDATE SettlementStructure type
export interface SettlementStructure {
  id: string;
  settlementId: string;
  
  // ✅ CHANGED: tileId and slotPosition replace plotId
  tileId: string | null;
  slotPosition: number | null;
  
  category: 'EXTRACTOR' | 'BUILDING';
  extractorType?: string;
  buildingType?: string;
  name: string;
  level: number;
  health: number;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Testing Updates

### Unit Tests

**File: `server/tests/unit/game/resource-calculator.test.ts`**

```typescript
// OLD VERSION (uses Plot)
describe('calculateProduction', () => {
  it('should calculate production from plot quality', () => {
    const plot: Plot = {
      id: 'plot-1',
      tileId: 'tile-1',
      food: 8,  // 1-10 scale
      wood: 6,
      stone: 5,
      ore: 3,
      // ...
    };
    
    const production = calculateProduction(plot, [], 1);
    // ...
  });
});

// ✅ NEW VERSION (uses Tile)
describe('calculateProduction', () => {
  it('should calculate production from tile quality', () => {
    const tile: Tile = {
      id: 'tile-1',
      biomeId: 'biome-1',
      regionId: 'region-1',
      xCoord: 0,
      yCoord: 0,
      elevation: 50,
      temperature: 20,
      precipitation: 60,
      type: 'LAND',
      foodQuality: 80,  // 0-100 scale
      woodQuality: 60,
      stoneQuality: 50,
      oreQuality: 30,
      settlementId: null,
      plotSlots: 5,
      baseProductionModifier: 1,
    };
    
    const production = calculateProduction(tile, [], 1);
    
    // With 80 quality food → 1.5× quality multiplier
    // Base 0.2 × 1.5 = 0.3 food/tick
    expect(production.food).toBeCloseTo(0.3, 2);
  });
});
```

### Integration Tests

**File: `server/tests/integration/api/settlements.test.ts`**

```typescript
// OLD VERSION
describe('POST /api/settlements', () => {
  it('should create settlement with plot', async () => {
    const res = await request(app)
      .post('/api/settlements')
      .send({ /* ... */ });
    
    expect(res.body).toHaveProperty('plotId');
    
    // Verify plot exists
    const plot = await db.query.plots.findFirst({
      where: eq(plots.id, res.body.plotId),
    });
    expect(plot).toBeDefined();
  });
});

// ✅ NEW VERSION
describe('POST /api/settlements', () => {
  it('should create settlement and claim tile', async () => {
    const res = await request(app)
      .post('/api/settlements')
      .send({ /* ... */ });
    
    expect(res.body).toHaveProperty('tileId');
    
    // Verify tile is claimed
    const tile = await db.query.tiles.findFirst({
      where: eq(tiles.id, res.body.tileId),
    });
    expect(tile).toBeDefined();
    expect(tile.settlementId).toBe(res.body.id);
  });
});
```

---

## Migration Checklist

### Phase 1: Schema Changes (TypeScript)

- [ ] Review this artifact completely
- [ ] Update `server/src/db/schema.ts` (Tile table changes)
- [ ] Update `server/src/db/schema.ts` (Settlement table changes)
- [ ] Update `server/src/db/schema.ts` (SettlementStructure table changes)
- [ ] Remove `Plot` table definition from schema
- [ ] Verify TypeScript compilation (`npm run build`)
- [ ] Update TypeScript types in client

### Phase 2: Generate Migration

- [ ] Run `npm run db:generate` to create migration file
- [ ] Review generated migration in `server/drizzle/NNNN_*.sql`
- [ ] Add data migration logic to generated file:
  - [ ] Plot quality → Tile quality conversion
  - [ ] Settlement ownership migration
  - [ ] Settlement.tileId population
  - [ ] SettlementStructure migration
- [ ] Add `DROP TABLE "Plot"` at the end
- [ ] Verify migration syntax

### Phase 3: Test on Staging

- [ ] Backup staging database (`pg_dump`)
- [ ] Run `npm run db:push` on staging
- [ ] Run verification queries
- [ ] Update application code (resource calculator, etc.)
- [ ] Deploy updated code to staging
- [ ] Test all functionality:
  - [ ] Settlement creation
  - [ ] Resource production
  - [ ] Structure building
  - [ ] Settlement viewing
- [ ] Fix any issues found

### Phase 4: Production Deployment

- [ ] Backup production database (`pg_dump`)
- [ ] Put application in maintenance mode
- [ ] Run `npm run db:migrate` in production
- [ ] Run verification queries
- [ ] Deploy updated application code
- [ ] Restart server processes
- [ ] Remove maintenance mode
- [ ] Run smoke tests

### Phase 5: Post-Migration

- [ ] Verify settlements load correctly
- [ ] Verify resource production works
- [ ] Verify structure building works
- [ ] Test new settlement creation
- [ ] Monitor error logs for 24 hours
- [ ] Update documentation
- [ ] Mark as complete in Implementation Tracker

---

## Rollback Plan

If issues are found after migration:

```sql
-- Rollback SQL (ONLY USE IF MIGRATION FAILS)
BEGIN;

-- Restore Plot table structure
CREATE TABLE "Plot" (
  id text PRIMARY KEY,
  "tileId" text NOT NULL REFERENCES "Tile"(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  area integer NOT NULL DEFAULT 30,
  solar integer NOT NULL DEFAULT 1,
  wind integer NOT NULL DEFAULT 1,
  food integer NOT NULL DEFAULT 1,
  water integer NOT NULL DEFAULT 1,
  wood integer NOT NULL DEFAULT 1,
  stone integer NOT NULL DEFAULT 1,
  ore integer NOT NULL DEFAULT 1,
  "settlementId" text REFERENCES "Settlement"(id) ON DELETE CASCADE,
  "createdAt" timestamp DEFAULT NOW() NOT NULL,
  "updatedAt" timestamp DEFAULT NOW() NOT NULL
);

-- Restore Settlement.plotId column
ALTER TABLE "Settlement"
ADD COLUMN "plotId" text REFERENCES "Plot"(id) ON DELETE CASCADE;

-- Restore SettlementStructure.plotId column
ALTER TABLE "SettlementStructure"
ADD COLUMN "plotId" text REFERENCES "Plot"(id) ON DELETE CASCADE;

-- Recreate plots from tiles
INSERT INTO "Plot" (id, "tileId", food, wood, stone, ore, "settlementId")
SELECT 
  'plot-' || id AS id,
  id AS "tileId",
  CAST("foodQuality" / 10 AS integer) AS food,
  CAST("woodQuality" / 10 AS integer) AS wood,
  CAST("stoneQuality" / 10 AS integer) AS stone,
  CAST("oreQuality" / 10 AS integer) AS ore,
  "settlementId"
FROM "Tile"
WHERE "settlementId" IS NOT NULL;

-- Restore Settlement.plotId references
UPDATE "Settlement" s
SET "plotId" = p.id
FROM "Plot" p
WHERE p."tileId" = s."tileId";

-- Remove new columns from Tile
ALTER TABLE "Tile"
DROP COLUMN "foodQuality",
DROP COLUMN "woodQuality",
DROP COLUMN "stoneQuality",
DROP COLUMN "oreQuality",
DROP COLUMN "settlementId",
DROP COLUMN "plotSlots";

-- Remove new columns from Settlement
ALTER TABLE "Settlement"
DROP COLUMN "tileId";

-- Remove new columns from SettlementStructure
ALTER TABLE "SettlementStructure"
DROP COLUMN "tileId",
DROP COLUMN "slotPosition";

COMMIT;
```

**WARNING**: Rollback should only be used if critical bugs are found. Data loss may occur if new settlements were created after migration.

---

## Summary

This refactor **simplifies the data model** by eliminating the redundant `Plot` table. The new design is:

1. **Cleaner** - Fewer tables, fewer joins
2. **More intuitive** - Tiles are directly claimable
3. **Better aligned with GDD** - Matches the design vision
4. **Easier to maintain** - Less code, less complexity
5. **More performant** - One fewer database table to query

### Migration Workflow (Schema-First)

```
┌─────────────────────────────────────────────────────────┐
│ 1. UPDATE TYPESCRIPT SCHEMA                             │
│    server/src/db/schema.ts                              │
│    - Modify Tile table (add quality columns)           │
│    - Modify Settlement table (add tileId)              │
│    - Modify SettlementStructure table (add tileId)     │
│    - Remove Plot table definition                      │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 2. GENERATE MIGRATION                                   │
│    cd server && npm run db:generate                     │
│    - Drizzle Kit creates NNNN_*.sql file               │
│    - Auto-generates ALTER TABLE statements             │
│    - Creates indexes automatically                     │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 3. ADD DATA MIGRATION LOGIC                             │
│    Edit generated NNNN_*.sql file:                      │
│    - Add Plot → Tile quality conversion                │
│    - Add settlement ownership migration                │
│    - Add structure migration                           │
│    - Add DROP TABLE "Plot" CASCADE                     │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 4. TEST ON STAGING                                      │
│    npm run db:push (or db:migrate)                     │
│    - Verify migration runs successfully                │
│    - Run verification queries                          │
│    - Test application functionality                    │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│ 5. DEPLOY TO PRODUCTION                                 │
│    - Backup database first!                            │
│    - Run migration during maintenance window           │
│    - Deploy updated application code                   │
│    - Monitor for 24 hours                              │
└─────────────────────────────────────────────────────────┘
```

### Key Points

- ✅ **Schema-driven**: TypeScript schema is the source of truth
- ✅ **Type-safe**: Schema changes automatically update TypeScript types
- ✅ **No manual SQL for schema**: Drizzle generates ALTER TABLE statements
- ✅ **Manual SQL for data**: Only data transformations need custom SQL
- ✅ **Testable**: Can generate and test migrations before applying

**Estimated migration time**: 2-4 hours (including testing)  
**Risk level**: Medium (requires careful coordination)  
**Recommended approach**: Test on staging first, then production during low-traffic window

---

**Last Updated**: November 28, 2025  
**Version**: 1.1 (Updated for Drizzle-first workflow)  
**Status**: Ready for Implementation
