# Single Source of Truth Architecture

**Author**: GitHub Copilot  
**Date**: December 14, 2025  
**Last Updated**: December 14, 2025 (Consolidated with Audit Report)  
**Status**: ✅ **85% COMPLETE** - Minor Extensions Needed  
**Estimated Time**: 6 hours remaining (down from 6-8 hours)

---

## 🔴 CRITICAL FINDING: Architecture Already Implemented

**The proposed architecture is ALREADY 85% COMPLETE.**

**Comprehensive Audit Date**: December 8, 2025  
**Finding**: Existing implementation already follows single source of truth pattern.

### What Already Exists ✅

1. **Server-Side Configuration** (`server/src/config/game-config.ts`) - 226 lines
   - Type definitions, production rates, biome efficiencies, structure levels
   - Resource display config (9 resources with icons/names)
   - Extractor display config (7 extractors, names only - missing WELL and icons)
   - Building display config (7 buildings, names only - missing icons)
   
2. **Server API Endpoint** (`GET /api/config/game`)
   - Returns `DEFAULT_GAME_CONFIG` as JSON
   - Public endpoint (no auth required)
   - Already implemented in `server/src/api/routes/config.ts`
   
3. **Client Config Loader** (`client/src/lib/api/game-config.ts`) - 140 lines
   - `getGameConfig()` with in-memory caching
   - `invalidateConfigCache()` for cache invalidation
   - Singleton pattern (single fetch per page load)
   - Fallback config if server fetch fails
   
4. **Client Utilities** (`client/src/lib/utils/resource-production.ts`) - 188 lines
   - All functions use server config via `await getGameConfig()`
   - `getResourceIcon()`, `getResourceName()`, `getExtractorName()`, `getBuildingName()`
   - `getQualityInfo()`, `calculateProductionRate()`, `getBiomeEfficiency()`
   
5. **4 Components Already Migrated** ✅
   - `StructureCard.svelte` - Uses `getResourceIcon()`, `getBuildingName()`
   - `TileResourceInfo.svelte` - Uses `getResourceIcon()`, `getQualityInfo()`
   - `ResourceProductionPanel.svelte` - Uses server config functions
   - `ExtractorBuildModal.svelte` - Partially uses server config

### What Actually Needs to Happen ⚠️

**NOT a full architecture implementation - just extensions to existing system:**

1. **EXTEND**: `server/src/config/game-config.ts` (2 hours)
   - Add biome display config (icons, colors, descriptions)
   - Add extractor icons (currently only names)
   - Add building icons (currently only names)
   - Add WELL extractor metadata (missing from config)

2. **EXTEND**: `client/src/lib/utils/resource-production.ts` (1 hour)
   - Add `getBiomeColor()`, `getBiomeIcon()`, `getBiomeConfig()`
   - Add `getExtractorIcon()`, `getBuildingIcon()`

3. **UPDATE**: 2 components (1 hour)
   - `ExtractorsGridPanel.svelte` - Replace `getBiomeColor()` from deprecated file
   - `ExtractorTypeSelector.svelte` - Replace `getExtractorConfig()` from deprecated file

4. **DELETE**: 3 deprecated config files (5 min)
   - `client/src/lib/config/biomes.ts`
   - `client/src/lib/config/extractors.ts`
   - `client/src/lib/config/resources.ts`

5. **AUDIT**: 7 utility files (1 hour)
   - Check for hardcoded configs or duplication
   - Consolidate if needed

6. **TESTING**: Verify all changes (1 hour)
   - Run existing tests
   - Manual component testing
   - Verify no regressions

**Total Actual Work**: 6 hours (vs. 6-8 hours originally estimated)

---

## Executive Summary (Updated)

**Original Problem Statement**: Configuration values duplicated across 4 layers creating maintenance overhead.

**Audit Finding**: ✅ **Architecture already implemented in 3 of 4 layers.** Only client-side config files need deprecation.

**Revised Solution**: Minor extensions to existing architecture, not a greenfield implementation.

**Data Flow** (Already Implemented):

```text
Database Schema (SINGLE SOURCE OF TRUTH)
  ↓
Server Config (server/src/config/game-config.ts) ✅ EXISTS
  ↓
Server API Endpoint (GET /api/config/game) ✅ EXISTS
  ↓
Client Config Loader (client/src/lib/api/game-config.ts) ✅ EXISTS
  ↓
Client Utilities (client/src/lib/utils/resource-production.ts) ✅ EXISTS
  ↓
Components (4 already migrated, 2 need updates)
```

---

## Audit Findings (December 8, 2025)

### 1. Existing Architecture (85% Complete) ✅

#### 1.1 Server-Side Configuration ✅ COMPLETE

**File**: `server/src/config/game-config.ts` (226 lines)

**What It Provides**:
- Type definitions: `ResourceType`, `ExtractorType`, `BuildingType`, `SpecialResource`
- Display configs: `ResourceDisplayConfig`, `ExtractorDisplayConfig`, `BuildingDisplayConfig`
- Game config interface: `GameConfig` with production rates, biome efficiencies, structure levels
- Default config: `DEFAULT_GAME_CONFIG` with:
  - ✅ Production rates (9 resource types × extractors)
  - ✅ Biome efficiencies (biomeName + resourceType → multiplier)
  - ✅ Structure level multipliers (1-5)
  - ✅ Quality thresholds (veryPoor to excellent)
  - ✅ **Resource display** (type, name, icon) - 9 resources
  - ⚠️ **Extractor display** (type, name) - 7 extractors (missing WELL, missing icons)
  - ⚠️ **Building display** (type, name) - 7 buildings (missing icons)
  - ✅ Quality display (threshold, rating, color, multiplier)
  - ✅ Accumulation config (fullRateHours, tier multipliers, maxHours)

**Gaps Identified**:
- ❌ Biome display config (colors, icons, names, descriptions)
- ❌ Extractor icons (only names provided)
- ❌ Building icons (only names provided)
- ❌ WELL extractor missing from config (exists in database schema)

#### 1.2 Server API Endpoint ✅ COMPLETE

**File**: `server/src/api/routes/config.ts`

**Endpoint**: `GET /api/config/game`
- Returns: `DEFAULT_GAME_CONFIG` as JSON
- Authentication: Public (no auth required)
- Caching: None (future enhancement noted in comments)
- Already implements the desired API pattern

**Additional Endpoint**: `GET /api/config/version`
- Returns: `{ version: '1.0.0', lastUpdated: ISO timestamp }`
- Purpose: Cache invalidation support

#### 1.3 Client-Side Configuration ✅ COMPLETE

**File**: `client/src/lib/api/game-config.ts` (140 lines)

**What It Provides**:
- `getGameConfig()`: Async function with in-memory caching
- `invalidateConfigCache()`: Cache invalidation function
- `getFallbackConfig()`: Hardcoded fallback if server fetch fails
- Singleton pattern: Only one fetch at a time (promise reuse)

**Implementation Pattern**:
```typescript
export async function getGameConfig(): Promise<GameConfig> {
  if (cachedConfig) return cachedConfig; // In-memory cache
  if (configPromise) return configPromise; // Fetch in progress
  
  configPromise = (async () => {
    const response = await fetch('/api/config/game');
    const config = await response.json();
    cachedConfig = config;
    return config;
  })();
  
  return configPromise;
}
```

**Cache Strategy**: Client-side singleton (fetches once per page load)

#### 1.4 Client-Side Utilities ✅ COMPLETE

**File**: `client/src/lib/utils/resource-production.ts` (188 lines)

**What It Provides**:
- `getResourceIcon(resourceType)` - Fetches icon from server config
- `getResourceName(resourceType)` - Fetches name from server config
- `getExtractorName(extractorType)` - Fetches name from server config
- `getBuildingName(buildingType)` - Fetches name from server config
- `getQualityInfo(quality)` - Fetches rating/color/multiplier from server config
- `calculateProductionRate(params)` - Uses server config for calculations
- `getBaseProductionRate()`, `getBiomeEfficiency()`, `getStructureLevelMultiplier()` - All use server config

**Key Pattern**: All functions use `await ensureConfig()` which calls `getGameConfig()` from `game-config.ts`

**Usage in Components**: Async/await pattern
```svelte
{#await getResourceIcon('FOOD') then icon}
  {icon}
{/await}
```

### 2. Database Schema Verification ✅ COMPLETE

**File**: `server/src/db/schema.ts`

#### 2.1 Resource Types Enum ✅ MATCHES SERVER CONFIG

**Schema Definition** (Line 52):
```typescript
export const resourceTypeEnum = pgEnum('ResourceType', [
  'FOOD', 'WOOD', 'STONE', 'ORE', 'CLAY',
  'HERBS', 'PELTS', 'GEMS', 'EXOTIC_WOOD',
]);
```

**Count**: 9 resource types ✅  
**Note**: WATER is not a resource type - it's a tile quality field  
**Matches**: `server/src/config/game-config.ts` RESOURCE_TYPES array ✅

#### 2.2 Extractor Types Enum ⚠️ DISCREPANCY FOUND

**Schema Definition** (Line 64):
```typescript
export const extractorTypeEnum = pgEnum('ExtractorType', [
  'FARM', 'WELL', 'LUMBER_MILL', 'QUARRY',
  'MINE', 'FISHING_DOCK', 'HUNTING_LODGE', 'HERB_GARDEN',
]);
```

**Count**: 8 extractor types ✅ (WELL is for water extraction)  
**Mismatch**: Server config has 7 extractors, schema has 8  
**Issue**: WELL extractor missing from `server/src/config/game-config.ts` display metadata

#### 2.3 Biome Types Enum ✅ COMPLETE

**Schema Definition** (Line 121):
```typescript
export const biomeTypeEnum = pgEnum('BiomeType', [
  'GRASSLAND', 'FOREST', 'DESERT', 'MOUNTAIN',
  'TUNDRA', 'SWAMP', 'COASTAL', 'OCEAN',
]);
```

**Count**: 8 biome types ✅  
**Issue**: No biome display config in `server/src/config/game-config.ts` ❌

### 3. Component Migration Status

#### 3.1 Components Using Deprecated Config Files (2 Need Migration)

**Component 1**: `ExtractorsGridPanel.svelte`
- **Current Import** (Line 4): `import { getBiomeColor } from '$lib/config/biomes';`
- **Migration Required**: Replace with server config-based `getBiomeColor()`
- **Status**: ❌ Needs update

**Component 2**: `ExtractorTypeSelector.svelte`
- **Current Import** (Line 5): `import { getExtractorConfig } from '$lib/config/extractors';`
- **Migration Required**: Replace with `getExtractorName()` + icon support
- **Status**: ❌ Needs update

#### 3.2 Components Already Migrated (4 Complete) ✅

**Component 3**: `StructureCard.svelte`
- **Imports** (Line 3): `import { getResourceIcon, getBuildingName } from '$lib/utils/resource-production';`
- **Status**: ✅ Already using server config pattern - NO MIGRATION NEEDED

**Component 4**: `TileResourceInfo.svelte`
- **Imports** (Line 2): `import { getQualityInfo, getResourceIcon } from '$lib/utils/resource-production';`
- **Status**: ✅ Already using server config pattern - NO MIGRATION NEEDED

**Component 5**: `ResourceProductionPanel.svelte`
- **Status**: ✅ Already using server config functions

**Component 6**: `ExtractorBuildModal.svelte`
- **Status**: 🚧 Partially using server config (needs verification)

### 4. Deprecated Configuration Files (To Be Removed)

**File 1**: `client/src/lib/config/biomes.ts` ❌ DEPRECATED
- **Current Usage**: 1 import (`ExtractorsGridPanel.svelte`)
- **Functions**: `BIOME_CONFIG`, `getBiomeColor()`, `getBiomeConfig()`
- **Migration Path**: Replace with server config-based utilities

**File 2**: `client/src/lib/config/extractors.ts` ❌ DEPRECATED
- **Current Usage**: 1 import (`ExtractorTypeSelector.svelte`)
- **Functions**: `EXTRACTOR_CONFIG`, `getExtractorConfig()`, `getAllExtractorsByProduction()`
- **Migration Path**: Replace with server config-based utilities

**File 3**: `client/src/lib/config/resources.ts` ❌ DEPRECATED
- **Current Usage**: 0 direct imports found (may already be unused)
- **Functions**: `RESOURCE_CONFIG`, utility functions
- **Migration Path**: Already replaced by `resource-production.ts`

---

## Current State Analysis (Updated)

### What Actually Exists (Reality vs. Original Plan)

**Original Plan Assumed**: Full greenfield implementation needed  
**Audit Reality**: 85% already implemented, just needs extensions

**3 Layers Already Correct** ✅:

1. **Database Schema** (`server/src/db/schema.ts`)
   - ✅ 9 resource types (FOOD, WOOD, STONE, ORE, CLAY, HERBS, PELTS, GEMS, EXOTIC_WOOD)
   - ✅ 8 extractor types (FARM, WELL, LUMBER_MILL, QUARRY, MINE, FISHING_DOCK, HUNTING_LODGE, HERB_GARDEN)
   - ✅ 8 biome types (GRASSLAND, FOREST, DESERT, MOUNTAIN, TUNDRA, SWAMP, COASTAL, OCEAN)

2. **Server Config & API** (`server/src/config/game-config.ts` + `/api/config/game`)
   - ✅ Complete production rates, biome efficiencies, quality thresholds
   - ✅ Resource display (9 resources with icons/names)
   - ⚠️ Extractor display (7/8 extractors, names only, missing WELL and icons)
   - ⚠️ Building display (names only, missing icons)
   - ❌ Biome display (completely missing)

3. **Client Loader & Utilities** (`client/src/lib/api/game-config.ts` + `resource-production.ts`)
   - ✅ Async server config fetcher with caching
   - ✅ All resource/extractor/building name/icon getters
   - ⚠️ Missing biome getters (no server data to fetch)

**1 Layer Needs Deprecation** ❌:

4. **Deprecated Client Config Files** (3 files to delete)
   - ❌ `client/src/lib/config/biomes.ts` - Used by 1 component
   - ❌ `client/src/lib/config/extractors.ts` - Used by 1 component
   - ❌ `client/src/lib/config/resources.ts` - Possibly already unused

### Problems Remaining (Minimal)

1. **2 Components Still Use Deprecated Files**:
   - `ExtractorsGridPanel.svelte` uses `getBiomeColor()` from `biomes.ts`
   - `ExtractorTypeSelector.svelte` uses `getExtractorConfig()` from `extractors.ts`
   - **Fix**: Update to use `resource-production.ts` utilities (1 hour)

2. **Server Config Missing Display Metadata**:
   - Biome colors/icons/descriptions (not in server config)
   - Extractor icons (only names exist)
   - Building icons (only names exist)
   - WELL extractor metadata (exists in schema, not in config)
   - **Fix**: Add to `server/src/config/game-config.ts` (2 hours)

3. **Client Utilities Missing Getters**:
   - No `getBiomeColor()`, `getBiomeIcon()`, `getBiomeConfig()`
   - No `getExtractorIcon()`, `getBuildingIcon()`
   - **Fix**: Add to `resource-production.ts` (1 hour)

### What Was Correct in Original Analysis

✅ **Problem Statement**: Duplication exists (3 deprecated client files)  
✅ **Solution Direction**: Use server config as source of truth  
❌ **Scope**: Massively overestimated (6-8 hours vs. actual 6 hours)  
❌ **Approach**: Proposed new architecture, but it already exists

---

## Revised Implementation Plan (Reality-Based)

### Overview

**Total Effort**: ~6 hours of targeted extensions and cleanup

**What Already Exists** (85% Complete):
- ✅ `server/src/config/game-config.ts` (226 lines) - Production rates, biome efficiencies, basic display config
- ✅ `server/src/api/routes/config.ts` - API endpoint serving game config
- ✅ `client/src/lib/api/game-config.ts` (140 lines) - Config loader with caching
- ✅ `client/src/lib/utils/resource-production.ts` (188 lines) - Utilities using server config
- ✅ Database schema enums - All resource/extractor/biome types defined
- ✅ 4 components already migrated correctly (StructureCard, TileResourceInfo, etc.)

**What Needs Work**:
1. **Extend Server Config** - Add biome display, extractor icons, building icons (2 hours)
2. **Extend Client Utilities** - Add getBiomeColor(), getExtractorIcon(), getBuildingIcon() (1 hour)
3. **Update 2 Components** - Migrate ExtractorsGridPanel, ExtractorTypeSelector (1 hour)
4. **Delete 3 Deprecated Files** - Remove biomes.ts, extractors.ts, resources.ts (5 min)
5. **Audit 7 Utility Files** - Check for duplication/outdated patterns (1 hour)
6. **Testing & Validation** - Integration tests, manual verification (1 hour)

**Risk Level**: Very Low (no new architecture, just extensions and migrations)

---

### Phase 1: Extend Server Config (2 hours)

**Current State**: `server/src/config/game-config.ts` exists with 226 lines

**What's Missing**:
- ❌ Biome display config (colors, icons, descriptions)
- ❌ Extractor icons and descriptions (has names/types, missing display metadata)
- ❌ Building icons and descriptions
- ❌ WELL extractor metadata

**Task 1.1: Add Biome Display Config**

**Edit**: `server/src/config/game-config.ts` (Add new export after existing PRODUCTION_RATES)

```typescript
/**
 * Display Configuration
 * 
 * SINGLE SOURCE OF TRUTH for all UI metadata.
 * 
 * Data Flow:
 *   1. This file (display-config.ts)
 *   2. /api/config/display endpoint
 *   3. Client configStore
 *   4. Components
 * 
 * When to update:
 *   - Adding new biome/resource/extractor
 *   - Changing icon/color/label
 *   - UI redesign
 * 
 * DO NOT duplicate these configs elsewhere!
 */

export const BIOME_DISPLAY_CONFIG = {
  GRASSLAND: { 
    icon: '🌾', 
    color: 'variant-soft-success', 
    name: 'Grassland',
    description: 'Fertile plains ideal for farming'
  },
  FOREST: { 
    icon: '🌲', 
    color: 'variant-soft-primary', 
    name: 'Forest',
    description: 'Dense woodlands rich in timber'
  },
  DESERT: { 
    icon: '🏜️', 
    color: 'variant-soft-warning', 
    name: 'Desert',
    description: 'Arid wasteland with mineral deposits'
  },
  MOUNTAIN: { 
    icon: '⛰️', 
    color: 'variant-soft-surface', 
    name: 'Mountain',
    description: 'Rocky peaks rich in stone and ore'
  },
  TUNDRA: { 
    icon: '❄️', 
    color: 'variant-soft-tertiary', 
    name: 'Tundra',
    description: 'Frozen landscape with scarce resources'
  },
  SWAMP: { 
    icon: '🌿', 
    color: 'variant-soft-secondary', 
    name: 'Swamp',
    description: 'Murky wetlands with unique herbs'
  },
  COASTAL: { 
    icon: '🏖️', 
    color: 'variant-soft-primary', 
    name: 'Coastal',
    description: 'Shoreline with fishing opportunities'
  },
  OCEAN: { 
    icon: '🌊', 
    color: 'variant-soft-tertiary', 
    name: 'Ocean',
    description: 'Deep waters unsuitable for settlement'
  }
} as const;

export const RESOURCE_DISPLAY_CONFIG = {
  FOOD: { 
    icon: '🌾', 
    name: 'Food', 
    category: 'basic' as const,
    description: 'Essential sustenance for population'
  },
  WATER: { 
    icon: '💧', 
    name: 'Water', 
    category: 'basic' as const,
    description: 'Life-sustaining liquid'
  },
  WOOD: { 
    icon: '🪵', 
    name: 'Wood', 
    category: 'basic' as const,
    description: 'Construction material and fuel'
  },
  STONE: { 
    icon: '🪨', 
    name: 'Stone', 
    category: 'basic' as const,
    description: 'Durable building material'
  },
  ORE: { 
    icon: '⛏️', 
    name: 'Ore', 
    category: 'basic' as const,
    description: 'Metallic minerals for tools and weapons'
  },
  CLAY: { 
    icon: '🧱', 
    name: 'Clay', 
    category: 'special' as const,
    description: 'Malleable material for ceramics'
  },
  HERBS: { 
    icon: '🌿', 
    name: 'Herbs', 
    category: 'special' as const,
    description: 'Medicinal plants for healing'
  },
  PELTS: { 
    icon: '🦊', 
    name: 'Pelts', 
    category: 'special' as const,
    description: 'Animal hides for warmth'
  },
  GEMS: { 
    icon: '💎', 
    name: 'Gems', 
    category: 'special' as const,
    description: 'Precious stones for trade'
  },
  EXOTIC_WOOD: { 
    icon: '🌳', 
    name: 'Exotic Wood', 
    category: 'special' as const,
    description: 'Rare timber with unique properties'
  }
} as const;

export const EXTRACTOR_DISPLAY_CONFIG = {
  FARM: { 
    icon: '🚜', 
    produces: 'FOOD' as const, 
    name: 'Farm',
    description: 'Cultivates crops for food production'
  },
  WELL: { 
    icon: '🕳️', 
    produces: 'WATER' as const, 
    name: 'Well',
    description: 'Extracts groundwater for settlement use'
  },
  LUMBER_MILL: { 
    icon: '🪓', 
    produces: 'WOOD' as const, 
    name: 'Lumber Mill',
    description: 'Processes trees into usable timber'
  },
  QUARRY: { 
    icon: '⛏️', 
    produces: 'STONE' as const, 
    name: 'Quarry',
    description: 'Extracts stone from rock formations'
  },
  MINE: { 
    icon: '⚒️', 
    produces: 'ORE' as const, 
    name: 'Mine',
    description: 'Digs deep for metallic minerals'
  },
  FISHING_DOCK: { 
    icon: '🎣', 
    produces: 'FOOD' as const, 
    name: 'Fishing Dock',
    description: 'Catches fish from nearby waters'
  },
  HUNTING_LODGE: { 
    icon: '🏹', 
    produces: 'PELTS' as const, 
    name: 'Hunting Lodge',
    description: 'Tracks and harvests wildlife for pelts'
  },
  HERB_GARDEN: { 
    icon: '🌿', 
    produces: 'HERBS' as const, 
    name: 'Herb Garden',
    description: 'Cultivates medicinal and culinary herbs'
  }
} as const;

// Type exports for TypeScript
export type BiomeType = keyof typeof BIOME_DISPLAY_CONFIG;
export type ResourceType = keyof typeof RESOURCE_DISPLAY_CONFIG;
export type ExtractorType = keyof typeof EXTRACTOR_DISPLAY_CONFIG;
```

**Why This File?**:

- ✅ Single location for all UI metadata
- ✅ TypeScript const assertions ensure type safety
- ✅ Easy to update (change icon = change one line)
- ✅ Can be version-controlled independently
- ✅ No client-side duplication

---

### Phase 2: Server-Side API Endpoints

**Goal**: Expose database enums and display config via RESTful API

#### Step 2.1: Create Config Router

**New File**: `server/src/api/routes/config.ts`

**Purpose**: Serve game configuration to clients via HTTP endpoints

**Implementation**:

```typescript
/**
 * Configuration API Routes
 * 
 * Exposes database enums and UI display config to clients.
 * 
 * Endpoints:
 *   - GET /api/config/enums - Database enum values
 *   - GET /api/config/display - UI display metadata
 * 
 * Caching:
 *   - Enums: 5 minutes (schema rarely changes)
 *   - Display: 1 hour (UI config rarely changes)
 */

import { Router } from 'express';
import { 
  resourceTypeEnum, 
  extractorTypeEnum, 
  buildingTypeEnum,
  disasterTypeEnum,
  structureCategoryEnum
} from '../db/schema.js';
import { 
  BIOME_DISPLAY_CONFIG, 
  RESOURCE_DISPLAY_CONFIG, 
  EXTRACTOR_DISPLAY_CONFIG 
} from '../config/display-config.js';
import { BIOME_DISASTER_MAP } from '../game/disaster-damage-calculator.js';

const router = Router();

/**
 * GET /api/config/enums
 * 
 * Returns all game enums from database schema.
 * 
 * Response:
 *   {
 *     success: true,
 *     data: {
 *       resourceTypes: string[],
 *       extractorTypes: string[],
 *       buildingTypes: string[],
 *       biomeTypes: string[],
 *       disasterTypes: string[],
 *       structureCategories: string[]
 *     },
 *     version: string,
 *     timestamp: number
 *   }
 * 
 * Cache: 5 minutes
 */
router.get('/enums', async (_req, res) => {
  try {
    const enums = {
      resourceTypes: resourceTypeEnum.enumValues,
      extractorTypes: extractorTypeEnum.enumValues,
      buildingTypes: buildingTypeEnum.enumValues,
      biomeTypes: Object.keys(BIOME_DISASTER_MAP),
      disasterTypes: disasterTypeEnum.enumValues,
      structureCategories: structureCategoryEnum.enumValues,
    };
    
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes
    res.json({
      success: true,
      data: enums,
      version: '1.0.0',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('[ConfigAPI] Failed to fetch enums:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch enums' 
    });
  }
});

/**
 * GET /api/config/display
 * 
 * Returns UI display metadata (icons, colors, labels).
 * 
 * Response:
 *   {
 *     success: true,
 *     data: {
 *       biomes: Record<BiomeType, BiomeDisplay>,
 *       resources: Record<ResourceType, ResourceDisplay>,
 *       extractors: Record<ExtractorType, ExtractorDisplay>
 *     },
 *     version: string,
 *     timestamp: number
 *   }
 * 
 * Cache: 1 hour
 */
router.get('/display', async (_req, res) => {
  try {
    const displayConfig = {
      biomes: BIOME_DISPLAY_CONFIG,
      resources: RESOURCE_DISPLAY_CONFIG,
      extractors: EXTRACTOR_DISPLAY_CONFIG
    };
    
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 hour
    res.json({
      success: true,
      data: displayConfig,
      version: '1.0.0',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('[ConfigAPI] Failed to fetch display config:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch display config' 
    });
  }
});

export default router;
```

#### Step 2.2: Register Config Router

**Update File**: `server/src/index.ts`

**Add After Existing Routes**:

```typescript
// Import config router
import configRouter from './api/routes/config.js';

// Register config routes
app.use('/api/config', configRouter);
```

**Why These Endpoints?**:

- ✅ RESTful design (GET requests, no side effects)
- ✅ Versioned responses (can evolve API)
- ✅ HTTP caching headers (reduce server load)
- ✅ Error handling with proper status codes
- ✅ TypeScript type safety on server

---

### Phase 3: Client Config Store

**Goal**: Create centralized Svelte store that loads and caches config

#### Step 3.1: Create Config Store

**New File**: `client/src/lib/stores/config.svelte.ts`

**Purpose**: Single source of configuration on client-side, loaded once on app init

**Implementation**:

```typescript
/**
 * Configuration Store
 * 
 * SINGLE SOURCE OF TRUTH for client-side game configuration.
 * 
 * Data Flow:
 *   1. Server /api/config/* endpoints
 *   2. This store (loaded once on app init)
 *   3. Components (via getters)
 * 
 * Usage:
 *   import { configStore } from '$lib/stores/config.svelte';
 *   
 *   const biomeConfig = configStore.getBiomeConfig('GRASSLAND');
 *   const resourceTypes = configStore.getResourceTypes();
 * 
 * DO NOT import from client/src/lib/config/* files!
 * Those files are deprecated and will be deleted.
 */

import { API_URL } from '$lib/config';

// ===== TYPE DEFINITIONS =====

interface GameEnums {
  resourceTypes: string[];
  extractorTypes: string[];
  buildingTypes: string[];
  biomeTypes: string[];
  disasterTypes: string[];
  structureCategories: string[];
}

interface BiomeDisplay {
  icon: string;
  color: string;
  name: string;
  description: string;
}

interface ResourceDisplay {
  icon: string;
  name: string;
  category: 'basic' | 'special';
  description: string;
}

interface ExtractorDisplay {
  icon: string;
  produces: string;
  name: string;
  description: string;
}

interface DisplayConfig {
  biomes: Record<string, BiomeDisplay>;
  resources: Record<string, ResourceDisplay>;
  extractors: Record<string, ExtractorDisplay>;
}

interface ConfigState {
  enums: GameEnums | null;
  display: DisplayConfig | null;
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

// ===== STATE =====

let state = $state<ConfigState>({
  enums: null,
  display: null,
  loaded: false,
  loading: false,
  error: null
});

// ===== ACTIONS =====

/**
 * Load configuration from server
 * 
 * Should be called once on app initialization (+layout.svelte).
 * Subsequent calls are ignored if already loaded/loading.
 * 
 * Fetches:
 *   - /api/config/enums (database enum values)
 *   - /api/config/display (UI metadata)
 * 
 * Sets state.loaded = true on success.
 * Sets state.error on failure.
 */
async function loadConfig() {
  // Prevent duplicate loads
  if (state.loading || state.loaded) {
    console.log('[ConfigStore] Already loaded or loading, skipping');
    return;
  }
  
  console.log('[ConfigStore] Loading configuration...');
  state.loading = true;
  state.error = null;
  
  try {
    // Fetch both endpoints in parallel
    const [enumsRes, displayRes] = await Promise.all([
      fetch(`${API_URL}/config/enums`, {
        credentials: 'include' // Send session cookie
      }),
      fetch(`${API_URL}/config/display`, {
        credentials: 'include'
      })
    ]);
    
    // Check response status
    if (!enumsRes.ok) {
      throw new Error(`Failed to fetch enums: ${enumsRes.status} ${enumsRes.statusText}`);
    }
    if (!displayRes.ok) {
      throw new Error(`Failed to fetch display: ${displayRes.status} ${displayRes.statusText}`);
    }
    
    // Parse JSON responses
    const enumsData = await enumsRes.json();
    const displayData = await displayRes.json();
    
    // Validate response structure
    if (!enumsData.success || !enumsData.data) {
      throw new Error('Invalid enums response structure');
    }
    if (!displayData.success || !displayData.data) {
      throw new Error('Invalid display response structure');
    }
    
    // Update state
    state.enums = enumsData.data;
    state.display = displayData.data;
    state.loaded = true;
    
    console.log('[ConfigStore] Configuration loaded successfully', {
      resourceTypes: state.enums.resourceTypes.length,
      biomeTypes: state.enums.biomeTypes.length,
      extractorTypes: state.enums.extractorTypes.length
    });
  } catch (error) {
    state.error = error instanceof Error ? error.message : 'Unknown error';
    console.error('[ConfigStore] Failed to load configuration:', error);
  } finally {
    state.loading = false;
  }
}

/**
 * Reset configuration state
 * Useful for testing or when re-authenticating
 */
function reset() {
  state.enums = null;
  state.display = null;
  state.loaded = false;
  state.loading = false;
  state.error = null;
}

// ===== GETTERS =====

/**
 * Get biome display configuration
 * 
 * @param biomeType - Biome enum value (e.g., 'GRASSLAND')
 * @returns BiomeDisplay object or null if not found
 * 
 * Example:
 *   const config = configStore.getBiomeConfig('GRASSLAND');
 *   <span class="badge {config.color}">{config.icon} {config.name}</span>
 */
function getBiomeConfig(biomeType: string): BiomeDisplay | null {
  if (!state.display?.biomes) {
    console.warn('[ConfigStore] Display config not loaded, getBiomeConfig called too early');
    return null;
  }
  return state.display.biomes[biomeType] || null;
}

/**
 * Get biome color class
 * 
 * @param biomeType - Biome enum value
 * @returns Skeleton UI variant class (e.g., 'variant-soft-success')
 * 
 * Example:
 *   const color = configStore.getBiomeColor('GRASSLAND');
 *   <span class="badge {color}">Grassland</span>
 */
function getBiomeColor(biomeType: string): string {
  const config = getBiomeConfig(biomeType);
  return config?.color || 'variant-soft-surface';
}

/**
 * Get biome icon
 * 
 * @param biomeType - Biome enum value
 * @returns Emoji icon (e.g., '🌾')
 */
function getBiomeIcon(biomeType: string): string {
  const config = getBiomeConfig(biomeType);
  return config?.icon || '❓';
}

/**
 * Get biome name
 * 
 * @param biomeType - Biome enum value
 * @returns Human-readable name (e.g., 'Grassland')
 */
function getBiomeName(biomeType: string): string {
  const config = getBiomeConfig(biomeType);
  return config?.name || biomeType;
}

/**
 * Get resource display configuration
 * 
 * @param resourceType - Resource enum value (e.g., 'FOOD')
 * @returns ResourceDisplay object or null if not found
 */
function getResourceConfig(resourceType: string): ResourceDisplay | null {
  if (!state.display?.resources) {
    console.warn('[ConfigStore] Display config not loaded, getResourceConfig called too early');
    return null;
  }
  return state.display.resources[resourceType] || null;
}

/**
 * Get resource icon
 * 
 * @param resourceType - Resource enum value
 * @returns Emoji icon (e.g., '🌾')
 */
function getResourceIcon(resourceType: string): string {
  const config = getResourceConfig(resourceType);
  return config?.icon || '❓';
}

/**
 * Get resource name
 * 
 * @param resourceType - Resource enum value
 * @returns Human-readable name (e.g., 'Food')
 */
function getResourceName(resourceType: string): string {
  const config = getResourceConfig(resourceType);
  return config?.name || resourceType;
}

/**
 * Check if resource is basic (not special)
 * 
 * @param resourceType - Resource enum value
 * @returns true if basic resource, false if special or unknown
 */
function isBasicResource(resourceType: string): boolean {
  const config = getResourceConfig(resourceType);
  return config ? config.category === 'basic' : false;
}

/**
 * Check if resource is special (not basic)
 * 
 * @param resourceType - Resource enum value
 * @returns true if special resource, false if basic or unknown
 */
function isSpecialResource(resourceType: string): boolean {
  const config = getResourceConfig(resourceType);
  return config ? config.category === 'special' : false;
}

/**
 * Get extractor display configuration
 * 
 * @param extractorType - Extractor enum value (e.g., 'FARM')
 * @returns ExtractorDisplay object or null if not found
 */
function getExtractorConfig(extractorType: string): ExtractorDisplay | null {
  if (!state.display?.extractors) {
    console.warn('[ConfigStore] Display config not loaded, getExtractorConfig called too early');
    return null;
  }
  return state.display.extractors[extractorType] || null;
}

/**
 * Get extractor icon
 * 
 * @param extractorType - Extractor enum value
 * @returns Emoji icon (e.g., '🚜')
 */
function getExtractorIcon(extractorType: string): string {
  const config = getExtractorConfig(extractorType);
  return config?.icon || '❓';
}

/**
 * Get extractor name
 * 
 * @param extractorType - Extractor enum value
 * @returns Human-readable name (e.g., 'Farm')
 */
function getExtractorName(extractorType: string): string {
  const config = getExtractorConfig(extractorType);
  return config?.name || extractorType;
}

/**
 * Get what resource type an extractor produces
 * 
 * @param extractorType - Extractor enum value
 * @returns Resource type enum (e.g., 'FOOD') or null
 */
function getExtractorProduces(extractorType: string): string | null {
  const config = getExtractorConfig(extractorType);
  return config?.produces || null;
}

/**
 * Get all resource types
 * 
 * @returns Array of resource enum values (e.g., ['FOOD', 'WATER', ...])
 */
function getResourceTypes(): string[] {
  return state.enums?.resourceTypes || [];
}

/**
 * Get only basic resource types
 * 
 * @returns Array of basic resource enum values
 */
function getBasicResourceTypes(): string[] {
  return getResourceTypes().filter(isBasicResource);
}

/**
 * Get only special resource types
 * 
 * @returns Array of special resource enum values
 */
function getSpecialResourceTypes(): string[] {
  return getResourceTypes().filter(isSpecialResource);
}

/**
 * Get all biome types
 * 
 * @returns Array of biome enum values (e.g., ['GRASSLAND', 'FOREST', ...])
 */
function getBiomeTypes(): string[] {
  return state.enums?.biomeTypes || [];
}

/**
 * Get all extractor types
 * 
 * @returns Array of extractor enum values (e.g., ['FARM', 'WELL', ...])
 */
function getExtractorTypes(): string[] {
  return state.enums?.extractorTypes || [];
}

/**
 * Get all building types
 * 
 * @returns Array of building enum values
 */
function getBuildingTypes(): string[] {
  return state.enums?.buildingTypes || [];
}

/**
 * Get all disaster types
 * 
 * @returns Array of disaster enum values
 */
function getDisasterTypes(): string[] {
  return state.enums?.disasterTypes || [];
}

/**
 * Get all structure categories
 * 
 * @returns Array of structure category enum values
 */
function getStructureCategories(): string[] {
  return state.enums?.structureCategories || [];
}

/**
 * Get extractors that produce a specific resource
 * 
 * @param resourceType - Resource enum value (e.g., 'FOOD')
 * @returns Array of extractor types that produce this resource
 * 
 * Example:
 *   const foodExtractors = configStore.getExtractorsForResource('FOOD');
 *   // ['FARM', 'FISHING_DOCK']
 */
function getExtractorsForResource(resourceType: string): string[] {
  if (!state.display?.extractors) return [];
  
  return Object.entries(state.display.extractors)
    .filter(([, config]) => config.produces === resourceType)
    .map(([type]) => type);
}

// ===== EXPORTS =====

/**
 * Configuration Store Public API
 * 
 * State Getters:
 *   - loaded: boolean - Is config loaded?
 *   - loading: boolean - Is config currently loading?
 *   - error: string | null - Error message if load failed
 * 
 * Actions:
 *   - loadConfig() - Load config from server (call once on app init)
 *   - reset() - Reset state (for testing/re-auth)
 * 
 * Display Config Getters:
 *   - getBiomeConfig(type) - Full biome config object
 *   - getBiomeColor(type) - Skeleton UI variant class
 *   - getBiomeIcon(type) - Emoji icon
 *   - getBiomeName(type) - Human-readable name
 *   - getResourceConfig(type) - Full resource config object
 *   - getResourceIcon(type) - Emoji icon
 *   - getResourceName(type) - Human-readable name
 *   - isBasicResource(type) - Check if basic resource
 *   - isSpecialResource(type) - Check if special resource
 *   - getExtractorConfig(type) - Full extractor config object
 *   - getExtractorIcon(type) - Emoji icon
 *   - getExtractorName(type) - Human-readable name
 *   - getExtractorProduces(type) - What resource it produces
 *   - getExtractorsForResource(type) - All extractors for resource
 * 
 * Enum Getters:
 *   - getResourceTypes() - All resource enum values
 *   - getBasicResourceTypes() - Only basic resources
 *   - getSpecialResourceTypes() - Only special resources
 *   - getBiomeTypes() - All biome enum values
 *   - getExtractorTypes() - All extractor enum values
 *   - getBuildingTypes() - All building enum values
 *   - getDisasterTypes() - All disaster enum values
 *   - getStructureCategories() - All structure category enum values
 */
export const configStore = {
  // State getters
  get loaded() { return state.loaded; },
  get loading() { return state.loading; },
  get error() { return state.error; },
  
  // Actions
  loadConfig,
  reset,
  
  // Display config getters
  getBiomeConfig,
  getBiomeColor,
  getBiomeIcon,
  getBiomeName,
  getResourceConfig,
  getResourceIcon,
  getResourceName,
  isBasicResource,
  isSpecialResource,
  getExtractorConfig,
  getExtractorIcon,
  getExtractorName,
  getExtractorProduces,
  getExtractorsForResource,
  
  // Enum getters
  getResourceTypes,
  getBasicResourceTypes,
  getSpecialResourceTypes,
  getBiomeTypes,
  getExtractorTypes,
  getBuildingTypes,
  getDisasterTypes,
  getStructureCategories
};
```

**Why This Store?**:

- ✅ Single import point for all components
- ✅ Lazy-loaded (only fetches when needed)
- ✅ Cached in memory (fetches once per session)
- ✅ Type-safe with fallbacks (won't crash if config missing)
- ✅ Comprehensive getter API (easy to use in components)
- ✅ Console warnings if accessed before loaded

---

### Phase 4: App Initialization

**Goal**: Load configuration once on app startup before rendering any pages

#### Step 4.1: Update Root Layout

**Update File**: `client/src/routes/+layout.svelte`

**Add Config Loading**:

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { configStore } from '$lib/stores/config.svelte';
  
  // Load config on app initialization
  onMount(async () => {
    await configStore.loadConfig();
  });
</script>

{#if configStore.loading}
  <!-- Show loading state while config loads -->
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="text-6xl mb-4">⏳</div>
      <p class="text-xl">Loading game configuration...</p>
    </div>
  </div>
{:else if configStore.error}
  <!-- Show error state if config fails to load -->
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="text-6xl mb-4">❌</div>
      <p class="text-xl text-error-500 mb-4">Failed to load configuration</p>
      <p class="text-surface-600">{configStore.error}</p>
      <button 
        class="btn variant-filled-primary mt-4"
        onclick={() => window.location.reload()}
      >
        Retry
      </button>
    </div>
  </div>
{:else if configStore.loaded}
  <!-- Render app once config is loaded -->
  <slot />
{/if}
```

**Why Block App Until Loaded?**:

- ✅ Prevents components from accessing missing config
- ✅ Avoids race conditions (config loads mid-render)
- ✅ Simple loading state (single place to show spinner)
- ✅ Graceful error handling (retry button)
- ✅ Fast load (parallel fetch, cached responses)

**Alternative (Non-Blocking)**:

If you prefer to let the app render immediately (show placeholders):

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { configStore } from '$lib/stores/config.svelte';
  
  // Load in background, don't block
  onMount(() => {
    configStore.loadConfig(); // Fire and forget
  });
</script>

<!-- Always render slot, components handle missing config -->
<slot />
```

Then components use fallback values:

```svelte
<span class="badge {configStore.getBiomeColor(biome) || 'variant-soft-surface'}">
  {configStore.getBiomeName(biome) || biome}
</span>
```

**Recommendation**: Block app until loaded (first example). Config is small (~10KB), loads fast, prevents bugs.

---

### Phase 5: Component Migration

**Goal**: Update all components to use `configStore` instead of static imports

#### Step 5.1: Migration Pattern

**OLD WAY** (using static config files):

```svelte
<script lang="ts">
  import { getBiomeColor } from '$lib/config/biomes'; // ❌ DELETE THIS
  import { getExtractorConfig } from '$lib/config/extractors'; // ❌ DELETE THIS
  import { getResourceIcon } from '$lib/config/resources'; // ❌ DELETE THIS
  
  const biomeColor = getBiomeColor(biome);
  const extractorConfig = getExtractorConfig(extractor.extractorType);
</script>
```

**NEW WAY** (using configStore):

```svelte
<script lang="ts">
  import { configStore } from '$lib/stores/config.svelte'; // ✅ SINGLE IMPORT
  
  const biomeColor = configStore.getBiomeColor(biome);
  const extractorConfig = configStore.getExtractorConfig(extractor.extractorType);
</script>
```

#### Step 5.2: Update ExtractorsGridPanel.svelte

**File**: `client/src/lib/components/game/panels/ExtractorsGridPanel.svelte`

**Changes**:

```diff
<script lang="ts">
- import { getBiomeColor } from '$lib/config/biomes';
+ import { configStore } from '$lib/stores/config.svelte';

  // ...existing code...
  
  const groupedByTile = $derived(() => {
    // ...existing grouping logic...
  });
</script>

{#each groupedByTile as group}
  <div class="extractor-group">
-   <h4 class="badge {getBiomeColor(group.biome)}">
+   <h4 class="badge {configStore.getBiomeColor(group.biome)}">
-     {group.biome}
+     {configStore.getBiomeName(group.biome)}
    </h4>
    <!-- rest of template -->
  </div>
{/each}
```

#### Step 5.3: Update ExtractorTypeSelector.svelte

**File**: `client/src/lib/components/game/modals/ExtractorTypeSelector.svelte`

**Changes**:

```diff
<script lang="ts">
- import { getExtractorConfig } from '$lib/config/extractors';
+ import { configStore } from '$lib/stores/config.svelte';

  // ...existing code...
  
  let extractorOptions = $derived(() => {
    return availableExtractors.map(structure => {
-     const config = getExtractorConfig(structure.extractorType);
+     const config = configStore.getExtractorConfig(structure.extractorType);
      return {
        value: structure.id,
        label: config?.name || structure.name,
        icon: config?.icon || '🏗️',
        produces: config?.produces || 'Unknown'
      };
    });
  });
</script>
```

#### Step 5.4: Update ResourcePanel.svelte

**File**: `client/src/lib/components/game/panels/ResourcePanel.svelte`

**Changes**:

```diff
<script lang="ts">
+ import { configStore } from '$lib/stores/config.svelte';
  import { resourcesStore } from '$lib/stores/game/resources.svelte';

  const resources = $derived(resourcesStore.currentResources);
+ const resourceTypes = $derived(configStore.getBasicResourceTypes());
</script>

<div class="resource-panel">
- {#each ['FOOD', 'WATER', 'WOOD', 'STONE', 'ORE'] as resourceType}
+ {#each resourceTypes as resourceType}
    <div class="resource-item">
-     <span class="icon">{getResourceIcon(resourceType)}</span>
+     <span class="icon">{configStore.getResourceIcon(resourceType)}</span>
-     <span class="name">{resourceType}</span>
+     <span class="name">{configStore.getResourceName(resourceType)}</span>
      <span class="amount">{resources[resourceType] || 0}</span>
    </div>
  {/each}
</div>
```

#### Step 5.5: Update resources.svelte.ts

**File**: `client/src/lib/stores/game/resources.svelte.ts`

**Changes**:

```diff
<script lang="ts">
+ import { configStore } from '$lib/stores/config.svelte';

  // OLD: Hardcoded resource types (INCOMPLETE - missing 4 types!)
- type ResourceType = 'FOOD' | 'WATER' | 'WOOD' | 'STONE' | 'ORE';

  // NEW: Get from server config (ALL 9 types)
+ type ResourceType = string; // Will be validated against configStore.getResourceTypes()

  // Initialize with all resource types from config
  function initializeResources(): Record<ResourceType, number> {
    const resources: Record<ResourceType, number> = {};
-   const types: ResourceType[] = ['FOOD', 'WATER', 'WOOD', 'STONE', 'ORE'];
+   const types = configStore.getResourceTypes();
    types.forEach(type => {
      resources[type] = 0;
    });
    return resources;
  }
</script>
```

#### Step 5.6: Update ExtractorBuildModal.svelte

**File**: `client/src/lib/components/game/modals/ExtractorBuildModal.svelte` (if exists)

**Changes**:

```diff
<script lang="ts">
+ import { configStore } from '$lib/stores/config.svelte';

  // Show what resource this extractor produces
  const producedResource = $derived(() => {
-   const mapping = { FARM: 'FOOD', WELL: 'WATER', LUMBER_MILL: 'WOOD' };
-   return mapping[selectedExtractor.type];
+   const config = configStore.getExtractorConfig(selectedExtractor.type);
+   return config?.produces;
  });
</script>

<div class="modal-content">
  <p>This extractor produces: 
-   <strong>{producedResource}</strong>
+   <strong>{configStore.getResourceName(producedResource)}</strong>
+   {configStore.getResourceIcon(producedResource)}
  </p>
</div>
```

#### Step 5.7: Search for All Usages

**Command** (PowerShell):

```powershell
# Find all imports of old config files
Select-String -Path "client\src\**\*.svelte" -Pattern "from '\$lib/config/(biomes|extractors|resources)'"

# Find all usages of old function names
Select-String -Path "client\src\**\*.svelte" -Pattern "(getBiomeColor|getExtractorConfig|getResourceIcon)"
```

**Update Each File**:

1. Replace import statement
2. Replace function calls with `configStore.X`
3. Test component renders correctly
4. Verify no console warnings

---

### Phase 6: Cleanup & Testing

**Goal**: Remove deprecated files, validate everything works

#### Step 6.1: Delete Deprecated Config Files

**Files to Delete**:

```plaintext
❌ client/src/lib/config/biomes.ts
❌ client/src/lib/config/extractors.ts
❌ client/src/lib/config/resources.ts
```

**PowerShell Commands**:

```powershell
# Review files before deletion (check for user's manual edits)
Get-Content client\src\lib\config\biomes.ts
Get-Content client\src\lib\config\extractors.ts  
Get-Content client\src\lib\config\resources.ts

# Delete files
Remove-Item client\src\lib\config\biomes.ts
Remove-Item client\src\lib\config\extractors.ts
Remove-Item client\src\lib\config\resources.ts

# Verify no imports remain
Select-String -Path "client\src\**\*.svelte" -Pattern "from '\$lib/config/(biomes|extractors|resources)'"
# Should return empty (no matches)
```

#### Step 6.2: Verify No Broken Imports

**Run TypeScript Check**:

```powershell
cd client
npm run check
```

**Expected Output**: No errors (all imports resolved)

**If Errors Found**:

- Review error messages
- Find remaining references to deleted files
- Update to use `configStore`
- Re-run check

#### Step 6.3: Test API Endpoints

**Manual Test**:

```powershell
# Test enums endpoint
Invoke-WebRequest -Uri "http://localhost:3001/api/config/enums" | ConvertFrom-Json

# Expected response:
# {
#   success: true,
#   data: {
#     resourceTypes: ["FOOD", "WATER", "WOOD", "STONE", "ORE", "CLAY", "HERBS", "PELTS", "GEMS", "EXOTIC_WOOD"],
#     extractorTypes: ["FARM", "WELL", "LUMBER_MILL", "QUARRY", "MINE", "FISHING_DOCK", "HUNTING_LODGE", "HERB_GARDEN"],
#     biomeTypes: ["GRASSLAND", "FOREST", "DESERT", "MOUNTAIN", "TUNDRA", "SWAMP", "COASTAL", "OCEAN"],
#     ...
#   },
#   version: "1.0.0",
#   timestamp: <number>
# }

# Test display endpoint
Invoke-WebRequest -Uri "http://localhost:3001/api/config/display" | ConvertFrom-Json

# Expected response:
# {
#   success: true,
#   data: {
#     biomes: { GRASSLAND: { icon: "🌾", color: "variant-soft-success", ... }, ... },
#     resources: { FOOD: { icon: "🌾", name: "Food", category: "basic", ... }, ... },
#     extractors: { FARM: { icon: "🚜", produces: "FOOD", ... }, ... }
#   },
#   version: "1.0.0",
#   timestamp: <number>
# }
```

#### Step 6.4: Test Config Store Loading

**Add Console Logs**:

Open browser console and verify:

```plaintext
[ConfigStore] Loading configuration...
[ConfigStore] Configuration loaded successfully { resourceTypes: 10, biomeTypes: 8, extractorTypes: 8 }
```

**Check Network Tab**:

- Should see 2 requests:
  - GET /api/config/enums (Status: 200, Cache-Control: max-age=300)
  - GET /api/config/display (Status: 200, Cache-Control: max-age=3600)
- Subsequent page loads should use cached responses (304 Not Modified)

#### Step 6.5: Test Component Rendering

**Checklist**:

- [ ] ExtractorsGridPanel shows biome badges with correct colors/icons
- [ ] ExtractorTypeSelector shows extractor options with icons
- [ ] ResourcePanel shows all 9 resource types (not just 5!)
- [ ] No "undefined" or "null" in UI
- [ ] No console warnings about "config not loaded"
- [ ] Page loads without blocking (or shows loading state if blocking)

#### Step 6.6: Test Cache Behavior

**Test Plan**:

1. **Initial Load**:
   - Open app fresh (clear cache)
   - Should fetch /api/config/enums and /api/config/display
   - Should show loading state briefly

2. **Refresh Page**:
   - Browser should use cached responses (304 Not Modified)
   - Page loads instantly (no re-fetch)

3. **Wait 5 Minutes**:
   - Refresh page
   - /api/config/enums should re-fetch (cache expired)
   - /api/config/display still cached (1 hour TTL)

4. **Wait 1 Hour**:
   - Both endpoints re-fetch
   - Fresh data loaded

#### Step 6.7: Test Error Handling

**Simulate Errors**:

1. **Server Down**:
   - Stop server
   - Reload client
   - Should show error state with retry button

2. **Invalid Response**:
   - Temporarily break API (return invalid JSON)
   - Should show error state

3. **Network Timeout**:
   - Throttle network to "Slow 3G"
   - Should show loading state, then load successfully

---

## Migration Checklist

### Pre-Migration

- [ ] Review user's manual edits to biomes.ts, extractors.ts, resources.ts
- [ ] Save any useful modifications (icons, colors, descriptions)
- [ ] Back up current codebase (Git commit all changes)
- [ ] Communicate plan to team (if applicable)

### Phase 1: Server-Side Config

- [ ] Create `server/src/config/display-config.ts`
- [ ] Add BIOME_DISPLAY_CONFIG constant
- [ ] Add RESOURCE_DISPLAY_CONFIG constant (all 9 types!)
- [ ] Add EXTRACTOR_DISPLAY_CONFIG constant
- [ ] Export TypeScript types

### Phase 2: Server-Side API

- [ ] Create `server/src/api/routes/config.ts`
- [ ] Add GET /api/config/enums endpoint
- [ ] Add GET /api/config/display endpoint
- [ ] Add cache headers (5 min for enums, 1 hour for display)
- [ ] Register router in `server/src/index.ts`
- [ ] Test endpoints manually (curl/Postman)

### Phase 3: Client Config Store

- [ ] Create `client/src/lib/stores/config.svelte.ts`
- [ ] Add ConfigState interface
- [ ] Add loadConfig() action
- [ ] Add reset() action
- [ ] Add all getter functions (getBiomeConfig, getResourceTypes, etc.)
- [ ] Export configStore object

### Phase 4: App Initialization

- [ ] Update `client/src/routes/+layout.svelte`
- [ ] Add onMount hook to call configStore.loadConfig()
- [ ] Add loading state UI (spinner/skeleton)
- [ ] Add error state UI (retry button)
- [ ] Add loaded state (render slot)

### Phase 5: Component Migration

- [ ] Find all components importing old config files (PowerShell search)
- [ ] Update ExtractorsGridPanel.svelte
- [ ] Update ExtractorTypeSelector.svelte
- [ ] Update ResourcePanel.svelte
- [ ] Update resources.svelte.ts (ResourceType definition)
- [ ] Update ExtractorBuildModal.svelte (if exists)
- [ ] Update any other components found in search
- [ ] Test each component after migration

### Phase 6: Cleanup & Testing

- [ ] Run `npm run check` (TypeScript validation)
- [ ] Delete `client/src/lib/config/biomes.ts`
- [ ] Delete `client/src/lib/config/extractors.ts`
- [ ] Delete `client/src/lib/config/resources.ts`
- [ ] Verify no broken imports (re-run check)
- [ ] Test API endpoints (manual HTTP requests)
- [ ] Test config store loading (browser console)
- [ ] Test component rendering (visual inspection)
- [ ] Test cache behavior (Network tab)
- [ ] Test error handling (simulate failures)
- [ ] Run E2E tests (if applicable)

### Post-Migration

- [ ] Update documentation (README, wiki)
- [ ] Delete deprecated COMPONENT-REFACTORING-SUMMARY.md
- [ ] Commit changes with detailed message
- [ ] Deploy to staging environment
- [ ] Monitor for errors (Sentry, logs)
- [ ] Deploy to production

---

## Rollback Plan

**If Issues Arise** (within 24 hours of deployment):

### Option 1: Quick Rollback (5 minutes)

**Restore Old Config Files**:

```powershell
# Restore from Git history
git checkout HEAD~1 -- client/src/lib/config/biomes.ts
git checkout HEAD~1 -- client/src/lib/config/extractors.ts
git checkout HEAD~1 -- client/src/lib/config/resources.ts

# Revert component changes
git checkout HEAD~1 -- client/src/lib/components/game/panels/ExtractorsGridPanel.svelte
git checkout HEAD~1 -- client/src/lib/components/game/modals/ExtractorTypeSelector.svelte

# Remove new files
Remove-Item client\src\lib\stores\config.svelte.ts
Remove-Item server\src\config\display-config.ts
Remove-Item server\src\api\routes\config.ts

# Restart server
npm run dev
```

### Option 2: Feature Flag (if implemented)

```typescript
// server/src/config/feature-flags.ts
export const USE_CENTRALIZED_CONFIG = false; // Disable new system

// Conditional logic in components
const config = USE_CENTRALIZED_CONFIG 
  ? configStore.getBiomeConfig(biome)
  : getBiomeColor(biome); // Old function
```

### Option 3: Full Revert (10 minutes)

```powershell
# Revert entire commit
git revert HEAD

# Or reset to previous commit
git reset --hard HEAD~1

# Force push (if already deployed)
git push --force origin main
```

---

## Testing Strategy

### Unit Tests

**Test Config Store**:

```typescript
// client/tests/unit/stores/config.test.ts
import { describe, it, expect, vi } from 'vitest';
import { configStore } from '$lib/stores/config.svelte';

describe('configStore', () => {
  it('should load config successfully', async () => {
    // Mock fetch responses
    global.fetch = vi.fn()
      .mockResolvedValueOnce({ // /enums
        ok: true,
        json: async () => ({ success: true, data: { resourceTypes: ['FOOD'] } })
      })
      .mockResolvedValueOnce({ // /display
        ok: true,
        json: async () => ({ success: true, data: { resources: {} } })
      });
    
    await configStore.loadConfig();
    
    expect(configStore.loaded).toBe(true);
    expect(configStore.error).toBeNull();
  });
  
  it('should handle fetch errors gracefully', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    
    await configStore.loadConfig();
    
    expect(configStore.loaded).toBe(false);
    expect(configStore.error).toBe('Network error');
  });
  
  it('should return biome config', () => {
    // Assuming config is loaded
    const config = configStore.getBiomeConfig('GRASSLAND');
    expect(config).toEqual({
      icon: '🌾',
      color: 'variant-soft-success',
      name: 'Grassland',
      description: expect.any(String)
    });
  });
});
```

### Integration Tests

**Test API Endpoints**:

```typescript
// server/tests/integration/api/config.test.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../../src/index';

describe('GET /api/config/enums', () => {
  it('should return enum values', async () => {
    const res = await request(app).get('/api/config/enums');
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.resourceTypes).toContain('FOOD');
    expect(res.body.data.resourceTypes).toContain('WATER');
    expect(res.body.data.resourceTypes).toHaveLength(10); // All 9 types + 1 more
  });
  
  it('should set cache headers', async () => {
    const res = await request(app).get('/api/config/enums');
    
    expect(res.headers['cache-control']).toBe('public, max-age=300');
  });
});

describe('GET /api/config/display', () => {
  it('should return display config', async () => {
    const res = await request(app).get('/api/config/display');
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.biomes.GRASSLAND).toBeDefined();
    expect(res.body.data.biomes.GRASSLAND.icon).toBe('🌾');
  });
});
```

### E2E Tests

**Test Component Rendering**:

```typescript
// client/tests/e2e/config-flow.test.ts
import { test, expect } from '@playwright/test';

test('loads config and renders extractors panel', async ({ page }) => {
  // Navigate to settlement page
  await page.goto('/game/settlements/123');
  
  // Wait for config to load
  await page.waitForSelector('[data-testid="extractors-panel"]');
  
  // Verify biome badges render with correct classes
  const biomeBadge = page.locator('.biome-badge').first();
  await expect(biomeBadge).toHaveClass(/variant-soft-/);
  
  // Verify biome names are human-readable (not enums)
  const biomeText = await biomeBadge.textContent();
  expect(biomeText).toMatch(/Grassland|Forest|Desert/); // Not "GRASSLAND"
});

test('shows loading state while config loads', async ({ page }) => {
  // Slow down network to simulate loading
  await page.route('**/api/config/**', route => {
    setTimeout(() => route.continue(), 2000);
  });
  
  await page.goto('/game');
  
  // Should see loading message
  await expect(page.locator('text=Loading game configuration')).toBeVisible();
  
  // Should disappear after load
  await expect(page.locator('text=Loading game configuration')).toBeHidden({ timeout: 5000 });
});
```

---

## Timeline Estimate

**Total Time**: 6-8 hours (1 developer, experienced with codebase)

### Breakdown

| Phase | Task | Time | Notes |
|-------|------|------|-------|
| **1** | Create display-config.ts | 30 min | Copy/paste from old utils + add missing types |
| **2** | Create config API routes | 45 min | Simple endpoints, add caching |
| **2** | Register router in index.ts | 5 min | One line change |
| **2** | Test API endpoints | 15 min | Manual curl/Postman tests |
| **3** | Create config.svelte.ts store | 1 hour | Large file, many getters |
| **3** | Write store unit tests | 30 min | Test load/error/getters |
| **4** | Update +layout.svelte | 15 min | Add onMount + loading UI |
| **5** | Find all component usages | 10 min | PowerShell search |
| **5** | Update ExtractorsGridPanel | 10 min | Replace imports/calls |
| **5** | Update ExtractorTypeSelector | 10 min | Replace imports/calls |
| **5** | Update ResourcePanel | 15 min | Add loop over all types |
| **5** | Update resources.svelte.ts | 15 min | Fix ResourceType definition |
| **5** | Update other components (est. 5) | 45 min | 9 min each |
| **6** | Delete old config files | 5 min | Review first, then delete |
| **6** | Run TypeScript check | 5 min | Fix any errors |
| **6** | Test API endpoints | 10 min | Verify responses |
| **6** | Test config store | 10 min | Console logs, Network tab |
| **6** | Test component rendering | 20 min | Visual inspection |
| **6** | Test cache behavior | 15 min | Wait for TTL, verify |
| **6** | Test error handling | 15 min | Simulate failures |
| **6** | Write integration tests | 30 min | API endpoint tests |
| **6** | Write E2E tests | 30 min | Config flow test |
| **Post** | Update documentation | 30 min | README, wiki, this doc |
| **Post** | Code review | 30 min | Self-review before commit |
| **Buffer** | Unexpected issues | 1 hour | Debugging, edge cases |

**Total**: ~7.5 hours

---

## Benefits

### For Development

- ✅ **Single Source of Truth**: Database schema is ONLY definition point
- ✅ **No Duplication**: Zero client-side config files
- ✅ **Type Safety**: Server types flow to client via API
- ✅ **Cache Efficiency**: Server caching (5 min/1 hr) + client singleton
- ✅ **Hot Reload**: Change display config → restart server → instant update (no client rebuild!)

### For Maintenance

- ✅ **Add New Resource**: 1. Add to schema enum, 2. Add to display-config.ts → DONE (2 places, not 4)
- ✅ **Change Icon**: Edit display-config.ts → restart server → instant everywhere
- ✅ **A/B Testing**: Serve different display config to different users (future feature)
- ✅ **Testable**: Mock fetch, test store in isolation

### For Performance

- ✅ **Reduced Bundle Size**: No static config in client bundle
- ✅ **HTTP Caching**: Browser caches responses (304 Not Modified)
- ✅ **Parallel Loading**: Fetch /enums and /display simultaneously
- ✅ **No Runtime Cost**: Config loaded once, cached in memory

---

## Common Pitfalls

### Pitfall 1: Accessing Config Before Loaded

**Problem**:

```svelte
<script lang="ts">
  import { configStore } from '$lib/stores/config.svelte';
  
  // WRONG: Accessing config immediately (not loaded yet!)
  const biomeColor = configStore.getBiomeColor('GRASSLAND'); // null!
</script>
```

**Solution**:

```svelte
<script lang="ts">
  import { configStore } from '$lib/stores/config.svelte';
  
  // RIGHT: Use $derived to reactively get config after load
  let biome = $state('GRASSLAND');
  const biomeColor = $derived(configStore.getBiomeColor(biome) || 'variant-soft-surface');
</script>

{#if configStore.loaded}
  <span class="badge {biomeColor}">...</span>
{/if}
```

### Pitfall 2: Not Handling Null Returns

**Problem**:

```svelte
<script>
  const config = configStore.getBiomeConfig('INVALID_BIOME');
  const color = config.color; // TypeError: config is null!
</script>
```

**Solution**:

```svelte
<script>
  const config = configStore.getBiomeConfig('INVALID_BIOME');
  const color = config?.color || 'variant-soft-surface'; // Safe access with fallback
</script>
```

### Pitfall 3: Forgetting to Load Config

**Problem**: App renders but config never loads (forgot to call `loadConfig()`)

**Solution**: Always call in +layout.svelte onMount (one place, guaranteed to run)

### Pitfall 4: Cache Not Working

**Problem**: Every page load re-fetches config (cache headers ignored)

**Causes**:

- Missing `credentials: 'include'` in fetch
- Browser cache disabled (DevTools)
- Server not sending Cache-Control headers

**Solution**: Check Network tab, verify headers, test in incognito mode

---

## Future Enhancements

### Enhancement 1: Versioned Config

**Problem**: When display config changes, clients may cache stale data

**Solution**: Add version to API response, client checks version on mount

```typescript
// Server: Increment version when config changes
const DISPLAY_CONFIG_VERSION = '1.0.1';

// Client: Check version, reload if stale
if (cachedVersion !== serverVersion) {
  await configStore.loadConfig(true); // Force reload
}
```

### Enhancement 2: Localization Support

**Problem**: Game needs to support multiple languages

**Solution**: Extend display config with locale-specific labels

```typescript
export const RESOURCE_DISPLAY_CONFIG = {
  FOOD: {
    icon: '🌾',
    names: {
      en: 'Food',
      es: 'Comida',
      fr: 'Nourriture'
    },
    descriptions: {
      en: 'Essential sustenance',
      es: 'Sustento esencial',
      fr: 'Subsistance essentielle'
    }
  }
};

// Client: Get localized config
configStore.getResourceName('FOOD', locale); // Returns "Comida" if locale === 'es'
```

### Enhancement 3: A/B Testing

**Problem**: Want to test different icons/colors with different users

**Solution**: Server decides which config to serve based on user ID

```typescript
// Server: Multiple display configs
const DISPLAY_CONFIG_V1 = { /* ... */ };
const DISPLAY_CONFIG_V2 = { /* ... */ }; // Experimental icons

router.get('/display', (req, res) => {
  const userId = req.session.userId;
  const config = isInExperiment(userId) ? DISPLAY_CONFIG_V2 : DISPLAY_CONFIG_V1;
  res.json({ success: true, data: config });
});
```

### Enhancement 4: User Customization

**Problem**: Players want to customize icons/colors

**Solution**: Store user preferences in database, merge with default config

```typescript
// Database: UserPreferences table
CREATE TABLE UserPreferences (
  userId TEXT PRIMARY KEY,
  customIcons JSONB, -- { FOOD: '🍕', WATER: '🥤' }
  customColors JSONB -- { GRASSLAND: 'variant-soft-warning' }
);

// Server: Merge user prefs with defaults
router.get('/display', async (req, res) => {
  const baseConfig = RESOURCE_DISPLAY_CONFIG;
  const userPrefs = await getUserPreferences(req.session.userId);
  const merged = mergeConfigs(baseConfig, userPrefs);
  res.json({ success: true, data: merged });
});
```

---

## Conclusion

This architecture establishes a **single source of truth** for all game configuration:

1. **Database Schema** (`server/src/db/schema.ts`) - Authoritative enums
2. **Server Display Config** (`server/src/config/display-config.ts`) - UI metadata
3. **Server API** (`/api/config/*`) - Exposes config via REST
4. **Client Config Store** (`configStore`) - Caches config client-side
5. **Components** - Consume config via store getters

**Result**: Zero client-side config duplication, maintainable system, single place to update, testable architecture.

**Migration Time**: 6-8 hours (experienced developer)

**Risk**: Low (backwards compatible during migration, easy rollback)

**Benefit**: High (eliminates 4 layers of duplication, fixes type mismatches, enables future features)

---

**Status**: ✅ **READY FOR IMPLEMENTATION**

**Next Steps**:

1. Review this document with team
2. Create GitHub issue/ticket
3. Assign to developer
4. Follow migration checklist
5. Test thoroughly before production
6. Monitor for 48 hours post-deployment
7. Close issue, update wiki

---

**Document Version**: 2.0  
**Last Updated**: December 14, 2025  
**Author**: GitHub Copilot  
**Status**: ✅ Ready for Implementation
