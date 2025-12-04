# Plot Refactor - Completion Report

**Date**: December 3, 2025  
**Status**: ✅ COMPLETE  
**Context**: Cleaned up all obsolete plot-related code after Plot table removal (November 28, 2025)

---

## Summary

Successfully removed all references to the old plot system. Plots are now just a numerical value (`plotSlots`) on tiles, representing the number of extractor slots (default 5).

---

## Changes Made

### Phase 1: Deleted Obsolete Components ✅

**Files Deleted**:

1. ✅ `client/src/lib/components/resources/PlotCreationModal.svelte` - UI for creating individual plots (obsolete)
2. ✅ `client/src/lib/components/resources/PlotCard.svelte` - Display component for plot information (obsolete)
3. ✅ `server/tests/integration/api/plots.test.ts` - Integration tests for deleted Plot API routes

**Impact**: Removed 3 files that referenced the old Plot table system

---

### Phase 2: Updated Client Store ✅

**File**: `client/src/lib/stores/game/worldStore.ts`

**Changes**:

- ❌ Removed `PlotInfo` interface (id, tileId, area, solar, wind, food, water, wood, stone, ore)
- ❌ Removed `plots?: PlotInfo[]` from `TileInfo` interface
- ✅ Added `plotSlots?: number` to `TileInfo` interface (represents extractor capacity)
- ✅ Updated JSDoc comment: "Load detailed region data with tiles" (removed "and plots")

**Impact**: Store no longer expects or handles individual plot records

---

### Phase 3: Updated Client Utils ✅

**File 1**: `client/src/lib/utils/region-tile-utils.ts`

**Changes**:

- ❌ Removed `Plots?: Array<{ Settlement?: ... }>` from `TileData` interface
- ✅ Added `plotSlots?: number` to `TileData` interface
- ✅ Added `settlementId?: string | null` to `TileData` interface
- ✅ Added `Settlement?: { id: string; name: string } | null` for direct settlement reference
- ✅ Updated `getRegionTileTooltip()` to show "Extractor Slots: X" instead of "Plots: X"
- ✅ Updated settlement display to show settlement name when present

**Impact**: Tooltips now show correct tile-based information

**File 2**: `client/src/lib/game/resource-generator.ts`

**Changes**:

- ✅ Updated deprecation warning to clarify Plot system removed November 28, 2025
- ✅ Added notes about current tile-based system (plotSlots, structures in slots)
- ✅ Marked as TODO: Remove when admin tools updated

**Impact**: Clear documentation that this file is legacy admin-only code

---

### Phase 4: Updated Server Code ✅

**File 1**: `server/src/types/socket-events.ts`

**Changes**:

- ❌ Removed `plots?: Array<{ id, tileId, area, solar, wind, food, water, wood, stone, ore }>` from RegionDataResponse
- ✅ Added `plotSlots?: number` to tile data in RegionDataResponse
- ✅ Added `settlementId?: string | null` to tile data

**Impact**: Socket events no longer include obsolete plot data

**File 2**: `server/src/events/handlers.ts`

**Changes**:

- ❌ Removed `with: { plots: true }` from region query in `request-region` handler
- ✅ Changed to `tiles: true` (no nested relations)
- ✅ Added comment: "No plot relations - Plot table removed Nov 28, 2025"

**Impact**: Region requests no longer attempt to load non-existent Plot table

**File 3**: `server/src/utils/resource-production.ts`

**Changes**:

- ✅ Updated JSDoc: "Calculate the production rate for an extractor structure" (was "for a plot")
- ✅ Updated JSDoc: "Timestamp of last harvest (or null for new extractors)" (was "new plots")
- ✅ Updated `calculatePlotSlots()` JSDoc to clarify legacy field names
- ✅ Added note: "plotsMin/plotsMax are legacy field names from the old plot system, but still valid for determining tile extractor capacity"

**Impact**: Comments now accurately describe tile-based system

---

## Validation

### No Broken Imports ✅

- Searched for `PlotCreationModal|PlotCard` imports: **0 matches** ✅
- Searched for `PlotInfo` references: **Only in deprecated resource-generator.ts** ✅

### Remaining Plot References

**Valid References** (Keep):

- `plotSlots` field on tiles - **Current system** ✅
- `calculatePlotSlots()` function - **Still used to determine tile capacity** ✅
- `plotsMin`, `plotsMax` fields on biomes - **Used by calculatePlotSlots()** ✅

**Deprecated References** (Documented as legacy):

- `PlotResources` interface in `resource-generator.ts` - **Admin-only, marked deprecated** ✅

---

## Testing Recommendations

1. **Client Type Checking**: Run `npm run check` in client/
2. **Server Type Checking**: Run `npm run type-check` in server/
3. **Linting**: Run `npm run lint` in both client/ and server/
4. **Manual Testing**:
   - Load region in admin world view (check tooltip shows "Extractor Slots")
   - Verify no console errors about missing components
   - Test settlement creation (should still work)
   - Test structure building (should still work)

---

## Migration Notes

### What Changed

**OLD SYSTEM** (Before November 28, 2025):

```typescript
// Plot table existed
interface Plot {
	id: string;
	tileId: string;
	area: number;
	solar;
	wind;
	food;
	water;
	wood;
	stone;
	ore: number;
}

// Structures referenced plotId
interface SettlementStructure {
	plotId: string; // FK to Plot table
}

// Tiles had plots array
interface TileInfo {
	plots?: PlotInfo[];
}
```

**NEW SYSTEM** (Current):

```typescript
// No Plot table
// Tiles have plotSlots field
interface Tile {
	plotSlots: number; // Default 5, represents extractor capacity
	settlementId: string | null; // Claimed by settlement
}

// Structures reference tileId + slotPosition
interface SettlementStructure {
	tileId: string; // FK to Tile table
	slotPosition: number; // Which slot (0 to plotSlots-1)
}

// Tiles have plotSlots value
interface TileInfo {
	plotSlots?: number; // Default 5 if not specified
	settlementId?: string | null;
}
```

---

## Files Modified

- [x] Delete: `client/src/lib/components/resources/PlotCreationModal.svelte`
- [x] Delete: `client/src/lib/components/resources/PlotCard.svelte`
- [x] Delete: `server/tests/integration/api/plots.test.ts`
- [x] Refactor: `client/src/lib/stores/game/worldStore.ts`
- [x] Refactor: `client/src/lib/utils/region-tile-utils.ts`
- [x] Mark Deprecated: `client/src/lib/game/resource-generator.ts`
- [x] Refactor: `server/src/types/socket-events.ts`
- [x] Refactor: `server/src/events/handlers.ts`
- [x] Update Comments: `server/src/utils/resource-production.ts`

**Total Files Modified**: 9 files (3 deleted, 6 refactored)

---

## Next Steps

### Immediate

1. Run type checking and linting to verify no regressions
2. Test region loading in game to verify tooltips work
3. Verify settlement creation still works

### Future Cleanup

1. Remove `client/src/lib/game/resource-generator.ts` when admin tools updated
2. Consider renaming `plotsMin`/`plotsMax` biome fields to `extractorSlotsMin`/`extractorSlotsMax` for clarity
3. Consider renaming `calculatePlotSlots()` to `calculateExtractorSlots()` for clarity

---

## Success Criteria

- [x] All plot-related components deleted
- [x] All PlotInfo interface references removed
- [x] Socket events updated to not include plot data
- [x] Database queries don't attempt to load Plot table
- [x] Comments updated to reflect tile-based system
- [x] No broken imports detected
- [x] Deprecated code clearly marked

**Status**: ✅ ALL SUCCESS CRITERIA MET

---

**Completed**: December 3, 2025  
**Next Review**: After type checking and testing
