# Plot Refactor Plan

**Date**: December 3, 2025  
**Status**: In Progress  
**Context**: Plots were removed from the schema (November 28, 2025). Plots are now just a numerical value (`plotSlots`) on tiles. Need to clean up all obsolete plot-related code.

---

## Summary of Changes

**Plot System Architecture Change**:

- **OLD**: Separate Plot table with individual resource generation per plot
- **NEW**: Tiles have `plotSlots` (integer, default 5) representing extractor capacity
- **Reality**: Structures are built on tiles in specific slots (0 to plotSlots-1)

**Database Changes**:

- ✅ Plot table removed (November 28, 2025)
- ✅ Tiles now have `plotSlots` field
- ✅ Structures reference `tileId` + `slotPosition` instead of `plotId`

---

## Files to Refactor/Remove

### 🗑️ Files to DELETE (Completely Obsolete)

1. **Client Components**:
   - `client/src/lib/components/resources/PlotCreationModal.svelte` - No longer creates plots
   - `client/src/lib/components/resources/PlotCard.svelte` - Displays individual plots (obsolete)

2. **Client Utilities**:
   - `client/src/lib/game/resource-generator.ts` - Plot resource generation (deprecated, admin-only if needed)
3. **Server Tests**:
   - `server/tests/integration/api/plots.test.ts` - Tests for deleted Plot API routes

4. **Server API Routes**:
   - Need to check if `server/src/api/routes/plots.ts` exists (likely removed already)

### ✏️ Files to REFACTOR (Update to Remove Plot References)

1. **Client Stores**:
   - `client/src/lib/stores/game/worldStore.ts`
     - Remove `PlotInfo` interface
     - Remove `plots?: PlotInfo[]` from `TileInfo`
     - Update `loadRegion()` to not expect plots data

2. **Client Utilities**:
   - `client/src/lib/utils/region-tile-utils.ts`
     - Remove `Plots` field from `TileData` interface
     - Update `getRegionTileTooltip()` to not show plot count
     - Update to show `plotSlots` instead

3. **Client Types**:
   - `client/src/lib/types/game.ts`
     - Verify `plotSlots` exists on Tile type
     - Remove any plot-related types if present

4. **Server Utilities**:
   - `server/src/utils/resource-production.ts`
     - Update JSDoc comments that mention "plots"
     - `calculatePlotSlots()` function - **KEEP** (still used for tiles)

5. **Server Types**:
   - `server/src/types/socket-events.ts`
     - Remove `plots` field from tile data in socket events
     - Update RegionDataResponse to not include plots

6. **Server Event Handlers**:
   - `server/src/events/handlers.ts`
     - Update `request-region` handler to not load plots

---

## Refactoring Steps

### Phase 1: Delete Obsolete Components ✅

1. Delete PlotCreationModal.svelte
2. Delete PlotCard.svelte
3. Delete plots.test.ts

### Phase 2: Update Client Store

1. Remove PlotInfo interface from worldStore.ts
2. Remove plots field from TileInfo
3. Update any store methods that reference plots

### Phase 3: Update Client Utils

1. Update region-tile-utils.ts to remove plot references
2. Update tile-tooltips.ts to show plotSlots instead of plot count
3. Mark resource-generator.ts as deprecated (admin-only)

### Phase 4: Update Server Code

1. Update socket-events.ts to remove plots from tile data
2. Update handlers.ts to not load plots in region requests
3. Update JSDoc comments in resource-production.ts

### Phase 5: Verify & Test

1. Run linting: `npm run lint`
2. Run type checking: `npm run check`
3. Run tests: `npm run test:unit`
4. Manual verification in game

---

## Migration Notes

### What Remains

**Tile Slots System** (KEEP):

- `plotSlots` field on Tile table - represents extractor capacity
- `calculatePlotSlots()` function - calculates slots based on biome
- `slotPosition` field on SettlementStructure - which slot (0-4) extractor is in

### What Was Removed

**Plot Table** (DELETED):

- Individual plot records
- Plot-specific resource generation
- Plot harvesting system
- Plot creation UI

### New System

**Direct Tile → Structure Relationship**:

- Settlements claim tiles directly (`settlement.tileId`)
- Structures built on tiles in slots (`structure.tileId` + `structure.slotPosition`)
- Resource quality comes from tile properties (foodQuality, woodQuality, etc.)
- Production calculated at structure level, not plot level

---

## Validation Checklist

After refactoring:

- [ ] No TypeScript errors in client
- [ ] No TypeScript errors in server
- [ ] No ESLint errors mentioning "plot" or "Plot"
- [ ] All tests pass
- [ ] Game UI loads without console errors
- [ ] Settlement creation works
- [ ] Structure building works
- [ ] Resource production works
- [ ] No broken imports

---

## Files Modified (Track Progress)

- [ ] Delete: client/src/lib/components/resources/PlotCreationModal.svelte
- [ ] Delete: client/src/lib/components/resources/PlotCard.svelte
- [ ] Delete: server/tests/integration/api/plots.test.ts
- [ ] Refactor: client/src/lib/stores/game/worldStore.ts
- [ ] Refactor: client/src/lib/utils/region-tile-utils.ts
- [ ] Refactor: client/src/lib/utils/tile-tooltips.ts
- [ ] Mark Deprecated: client/src/lib/game/resource-generator.ts
- [ ] Refactor: server/src/types/socket-events.ts
- [ ] Refactor: server/src/events/handlers.ts
- [ ] Update Comments: server/src/utils/resource-production.ts

---

**Next Action**: Execute Phase 1 (Delete Obsolete Components)
