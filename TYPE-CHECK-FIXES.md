# Type Check Error Fixes - Patch Documentation

This document describes the changes needed to fix all 148 TypeScript errors in test files.

## Summary

User made production types more granular (good architectural change):

- Building/Extractor: Added required `extractorType`, `category` properties
- StructureWithCategory: Removed `requirements` property  
- StructureModifier: Added required `type` property
- SettlementStructure: Removed `settlementId` property
- Tile: Removed `worldId`, `regionId`, `biomeId` (more granular)
- Region → RegionBase: Made `id`, `name`, `worldId` required

Tests use old type shapes and need updating to match new granular types.

## Strategy

**Option 1 (RECOMMENDED)**: Add missing properties to test mocks

- Pros: Simple, explicit, no utility type complexity in tests
- Cons: Slightly more verbose mocks

**Option 2**: Use TypeScript Partial<T> utility type

- Pros: Minimal test code, flexible
- Cons: Loses some type safety

**Decision**: Use Option 1 for clarity and type safety.

## Changes Required

### 1. BuildingsListPanel.test.ts (23 errors)

**Issue**: Mock buildings missing `extractorType` and `category`

**Fix**: Add to all mock buildings:

```typescript
extractorType: null,  // Buildings have null extractorType
category: 'BUILDING',
```

**Locations**: Lines 8-51 (mockBuildings array - 3 objects)
Plus 20 more inline mock objects throughout the file.

### 2. ExtractorsGridPanel.test.ts (33 errors)

**Issue**: Mock extractors missing `extractorType` and `category`

**Fix**: Add to all mock extractors:

```typescript
extractorType: 'FARM',  // Or appropriate type
category: 'EXTRACTOR',
```

**Locations**: Multiple inline mock objects throughout file (33 locations)

### 3. settlement-page.test.ts (7 errors)

**Issue 1**: Mock structures have `requirements` property (removed from interface)
**Fix**: Remove `requirements` property from structure mocks

**Issue 2**: StructureModifier missing `type` property
**Fix**: Add `type: 'LINEAR'` (or appropriate type) to modifiers

**Locations**:

- Lines 29, 75, 156, 277, 380 (requirements)
- Line 56 (modifier type)
- Line 381 (requirements access)

### 4. production-calculator.test.ts (20 errors)

**Issue 1**: SettlementStructure mocks have `settlementId` (removed)
**Fix**: Remove `settlementId` from structure mocks

**Issue 2**: Tile mocks have `worldId`, `regionId`, `biomeId` (removed)
**Fix**: Remove these properties from tile mocks

**Locations**:

- Lines 55, 119, 161, 192, 251, 310, 367, 424, 481, 495 (settlementId)
- Lines 74, 211, 270, 329, 386, 443, 514 (tile properties)

### 5. world-grid-utils.test.ts (64 errors)

**Issue 1**: Imports `type Region` (no longer exported, use `RegionBase`)
**Fix**: Change import to:

```typescript
import { type RegionBase } from '$lib/types/game';
```

**Issue 2**: Mock regions missing `id`, `name`, `worldId` (required by RegionBase)
**Fix**: Either:

- Add properties: `id: 'region-1', name: 'Test Region', worldId: 'world-1'`
- Or use Partial<RegionBase> for region arrays
- Or update calculateGridDimensions signature to accept Partial<RegionBase>[]

**Locations**:

- Line 9 (import)
- Lines 52, 67, 82, 94, 365, 377, 389, 401, 416, 429 (region mocks - 63 errors)

### 6. resource-production.test.ts (1 error)

**Issue**: GameConfig mock missing `biomeDisplay`

**Fix**: Either:

```typescript
// Option 1: Add minimal biomeDisplay
const mockConfig = {
  productionRates: [...],
  biomeDisplay: {} as Record<string, any>
};

// Option 2: Use Partial<GameConfig>
const mockConfig: Partial<GameConfig> = {
  productionRates: [...]
};
```

**Location**: Line 23

## Implementation Plan

1. Start with simple fixes (resource-production.test.ts - 1 error)
2. Fix production-calculator.test.ts (20 errors - just remove properties)
3. Fix settlement-page.test.ts (7 errors - remove + add properties)
4. Fix world-grid-utils.test.ts (64 errors - import + property additions)
5. Fix BuildingsListPanel.test.ts (23 errors - add properties)
6. Fix ExtractorsGridPanel.test.ts (33 errors - add properties)
7. Run `npm run check` to verify 0 errors

## Example Fix

**Before** (BuildingsListPanel.test.ts):

```typescript
const mockBuildings = [
  {
    id: 'building-1',
    structureId: 'HOUSE',
    name: 'House',
    level: 1,
    health: 100,
    buildingType: 'HOUSING',
    modifiers: []
  }
];
```

**After**:

```typescript
const mockBuildings = [
  {
    id: 'building-1',
    structureId: 'HOUSE',
    name: 'House',
    level: 1,
    health: 100,
    buildingType: 'HOUSING',
    extractorType: null,      // ✅ ADDED
    category: 'BUILDING',     // ✅ ADDED
    modifiers: []
  }
];
```

## Utility Types Created

Created `tests/test-types.ts` with helper types and factory functions:

- `TestBuilding`, `TestExtractor`, `TestStructure`, etc.
- Factory functions: `createTestBuilding()`, `createTestExtractor()`, etc.

These can be used in future tests to avoid similar issues.

## Verification

After all changes:

```powershell
cd client
npm run check  # Should show 0 errors
```
