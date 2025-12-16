# Component Refactoring Summary

## ✅ Completed Changes

### 1. Created Centralized Configuration Utilities

#### `client/src/lib/config/biomes.ts`

- **Purpose**: Centralize biome configuration (colors, icons, names)
- **Exports**:
  - `BIOME_CONFIG` constant with all 8 biome types
  - `getBiomeColor(biome)` - Returns Skeleton UI variant class
  - `getBiomeIcon(biome)` - Returns emoji icon
  - `getBiomeName(biome)` - Returns human-readable name
  - `getBiomeConfig(biome)` - Returns full config object
- **Status**: ✅ Complete

#### `client/src/lib/config/extractors.ts`
- **Purpose**: Centralize extractor type configuration
- **Exports**:
  - `EXTRACTOR_CONFIG` constant mapping types to resource, icon, name
  - `getExtractorConfig(type)` - Returns full config
  - `getExtractorResourceType(type)` - What resource it produces
  - `getExtractorIcon(type)` - Emoji icon
  - `getExtractorProduces(type)` - Human-readable resource name
  - `getExtractorName(type)` - Display name
  - `getExtractorsForResource(resourceType)` - Filter by resource
- **Status**: ✅ Complete

#### `client/src/lib/config/resources.ts`
- **Purpose**: Centralize resource type configuration
- **Exports**:
  - `RESOURCE_CONFIG` constant with all 9 resource types (matches server schema)
  - `getResourceConfig(type)` - Returns full config
  - `getResourceIcon(type)` - Emoji icon
  - `getResourceName(type)` - Human-readable name
  - `getResourceDescription(type)` - Description text
  - `getBasicResources()` - Filter to basic resources only
  - `getSpecialResources()` - Filter to special resources only
  - `isBasicResource(type)` - Check if basic
  - `isSpecialResource(type)` - Check if special
- **Status**: ✅ Complete

### 2. Updated Components to Use Utilities

#### `client/src/lib/components/game/panels/ExtractorsGridPanel.svelte`
- **Change**: Replaced hardcoded `getBiomeColor()` function with import
- **Before**: Lines 121-132 contained switch/object mapping biomes to variants
- **After**: Import `getBiomeColor` from `$lib/config/biomes`
- **Status**: ✅ Complete

#### `client/src/lib/components/game/modals/ExtractorTypeSelector.svelte`
- **Change**: Replaced hardcoded `EXTRACTOR_CONFIG` object with centralized utility
- **Before**: Lines 25-42 contained manual config object
- **After**: Import `getExtractorConfig` from `$lib/config/extractors`
- **Status**: ✅ Complete

---

## 🚧 Remaining Work

### 3. Update Resource Type Definitions

**Issue**: Resource types are hardcoded in multiple places and don't match server schema.

#### Server Schema (Authoritative)
```typescript
// server/src/db/schema.ts
resourceTypeEnum: 'FOOD' | 'WATER' | 'WOOD' | 'STONE' | 'ORE' | 'CLAY' | 'HERBS' | 'PELTS' | 'GEMS' | 'EXOTIC_WOOD'
// 9 types total
```

#### Client Store (Current - INCORRECT)
```typescript
// client/src/lib/stores/game/resources.svelte.ts (line 10)
export type ResourceType = 'food' | 'water' | 'wood' | 'stone' | 'ore';
// Only 5 types - missing CLAY, HERBS, PELTS, GEMS, EXOTIC_WOOD
```

**Fix Required**:
1. Update `ResourceType` in `resources.svelte.ts` to use uppercase enum matching server
2. Update `ResourceData` interface to handle all 9 resource types
3. Update `ResourcesState` interface to include all resources
4. Alternatively, import `ResourceType` from `$lib/config/resources.ts`

**Files to Update**:
- `client/src/lib/stores/game/resources.svelte.ts`
- `client/src/lib/components/game/panels/ResourcePanel.svelte`
- Any other components using the old 5-type ResourceType

---

### 4. Fix Production/Consumption Rate Display Issue

**Issue**: "The main issue is that the production / hour is +0/hr till the tick occurs and then it's updated."

**Root Cause**:
In `client/src/lib/stores/game/resources.svelte.ts` (lines 111-127), production rates are calculated from Socket.IO `resource-update` events:

```typescript
// Line 111: Hardcoded RESOURCE_INTERVAL_SEC
const RESOURCE_INTERVAL_SEC = 10; // Should come from environment or config!

// Lines 115-127: Calculate hourly rates
const intervalsPerHour = 3600 / RESOURCE_INTERVAL_SEC;
existing.food.productionRate = data.production.food * intervalsPerHour;
// ... etc for all resources
```

**Problems**:
1. **Hardcoded interval**: Should use actual `RESOURCE_INTERVAL_SEC` from server config (could be 3600 in prod, 10 in dev)
2. **No initial rates**: Rates are only updated when `resource-update` event fires (every tick)
3. **Zero until first tick**: On page load, `resources-data` event doesn't include production/consumption rates

**Solutions**:

**Option A: Send interval config to client**
```typescript
// Server: Send RESOURCE_INTERVAL_SEC with initial data
socket.emit('resources-data', {
  ...resourcesState,
  config: {
    intervalSeconds: process.env.RESOURCE_INTERVAL_SEC || 3600
  }
});

// Client: Use received config for calculations
socket.on('resources-data', (data) => {
  state.resourceIntervalSeconds = data.config.intervalSeconds;
  // ...
});
```

**Option B: Calculate rates from structures on mount**
```typescript
// Client: Calculate expected production from structures
import { calculateProductionRate } from '$lib/utils/resource-production';

function calculateInitialRates(structures: Structure[]): ResourceRates {
  // Use existing production calculation utilities
  // This gives immediate feedback without waiting for tick
}
```

**Option C: Server sends rates with initial data**
```typescript
// Server: Include production/consumption in resources-data event
socket.emit('resources-data', {
  ...resourcesState,
  production: calculateProduction(settlement),
  consumption: calculateConsumption(settlement)
});

// Client: Use rates immediately
socket.on('resources-data', (data) => {
  state.resources.set(data.settlementId, {
    food: {
      current: data.food.current,
      capacity: data.food.capacity,
      productionRate: data.production.food * intervalsPerHour,
      consumptionRate: data.consumption.food * intervalsPerHour
    },
    // ... etc
  });
});
```

**Recommended Approach**: **Option C** (server sends rates with initial data)
- Simplest to implement
- Most accurate (uses server-authoritative calculations)
- No guessing about intervals or client-side calculation mismatches

**Files to Update**:
1. **Server**: `server/src/events/handlers.ts` - Update `resources-data` event payload
2. **Client**: `client/src/lib/stores/game/resources.svelte.ts` - Handle rates in `resources-data` listener
3. **Server**: Ensure RESOURCE_INTERVAL_SEC is accessible (currently in game-loop.ts)

---

### 5. Update ExtractorBuildModal (If Still Used)

**Status**: Component exists but doesn't appear to be used anywhere in the codebase.

**If Revived**: Replace hardcoded `extractorOptions` $derived (lines 36-104) with:
```typescript
import { getExtractorConfig, type ExtractorType } from '$lib/config/extractors';
import type { StructureMetadata } from '$lib/api/structures';

// Filter structures by category and tile resource qualities
const extractorOptions = $derived(() => {
  return structures
    .filter((s) => s.category === 'EXTRACTOR' && s.extractorType)
    .map((structure) => {
      const config = getExtractorConfig(structure.extractorType);
      if (!config) return null;
      
      // Map resource type to tile quality field
      const resourceKey = config.resourceType.toLowerCase() as keyof TileQualities;
      const quality = tile[`${resourceKey}Quality`] || 0;
      
      return {
        ...structure,
        ...config,
        available: quality > 0,
        reason: quality === 0 ? `Insufficient ${config.produces.toLowerCase()} quality on this tile` : undefined
      };
    })
    .filter(Boolean);
});
```

---

## 📝 Priority Order

### High Priority (Blocking)
1. ✅ **DONE**: Create biome, extractor, resource utilities
2. ✅ **DONE**: Update ExtractorsGridPanel to use biome utility
3. ✅ **DONE**: Update ExtractorTypeSelector to use extractor utility
4. 🚧 **TODO**: Fix production/consumption rate display (Option C recommended)
5. 🚧 **TODO**: Update ResourceType to match server schema (9 types not 5)

### Medium Priority
6. Update ResourcePanel to use `$lib/config/resources.ts` for icons/labels
7. Update resource store to handle all 9 resource types
8. Add special resources to UI components

### Low Priority (Nice to Have)
9. Refactor ExtractorBuildModal if it gets re-used
10. Add validation tests for config utilities
11. Document configuration system in wiki

---

## 🎯 Next Steps

### Immediate Actions:
1. **Fix production rates** (Option C):
   - Update `server/src/events/handlers.ts` to include production/consumption in `resources-data` event
   - Update `client/src/lib/stores/game/resources.svelte.ts` to use rates from initial data
   - Test with `RESOURCE_INTERVAL_SEC=10` (dev) and `3600` (prod)

2. **Update ResourceType**:
   - Change `ResourceType` in stores to uppercase enum matching server
   - Add missing resource types (CLAY, HERBS, PELTS, GEMS, EXOTIC_WOOD)
   - Update components to handle new types

### Testing Checklist:
- [ ] Biome colors display correctly in ExtractorsGridPanel
- [ ] Extractor icons match configured values in ExtractorTypeSelector
- [ ] Production/consumption rates show immediately on page load
- [ ] Rates update correctly with each tick
- [ ] All 9 resource types supported in UI
- [ ] No TypeScript errors
- [ ] No console warnings about unknown types

---

## 📚 Documentation Updates Needed

1. Add entry to `client/docs/Home.md` about centralized config utilities
2. Update component README files to reference utilities
3. Document RESOURCE_INTERVAL_SEC environment variable behavior
4. Add migration guide for ResourceType breaking change

---

**Last Updated**: December 8, 2025  
**Author**: GitHub Copilot  
**Status**: 3/5 steps complete (60%)
