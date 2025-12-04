# Client Code Update Plan - Plot to Tile Migration

> **Created**: November 28, 2025  
> **Status**: Ready to Execute  
> **Phase**: Client-Side Application Updates

---

## Overview

The server-side Plot to Tile migration is complete. The client-side code still references Plot types and expects Plot data that no longer exists. This plan details all client-side updates needed.

**Key Changes**:

```
BEFORE: Components use PlotWithRelations with plot.food, plot.water, etc.
AFTER:  Components use TileWithRelations with tile.foodQuality, tile.waterQuality, etc.

BEFORE: Settlement has plotId field
AFTER:  Settlement has tileId field

BEFORE: Structure has plotId field
AFTER:  Structure has tileId + slotPosition fields
```

---

## Critical Files to Update

### 1. 🔥 Type Definitions

#### 1.1 `client/src/lib/types/api.ts` - REMOVE Plot Types

**Lines to Remove**: 139-178

```typescript
// ❌ REMOVE THIS ENTIRE SECTION (Lines 139-178)
// ============================================================================
// Plot Types
// ============================================================================

export interface Plot {
	id: string;
	tileId: string;
	x: number;
	y: number;
	area: number;
	solar: number;
	wind: number;
	food: number;
	water: number;
	wood: number;
	stone: number;
	ore: number;
	createdAt: Date | string;
	updatedAt: Date | string;
}

export interface PlotWithRelations extends Plot {
	tile?: TileWithRelations;
	settlement?: Settlement;
	Settlement?: Settlement; // Capitalized Prisma relation
}

export interface CreatePlotRequest {
	tileId: string;
	x: number;
	y: number;
	area: number;
	solar: number;
	wind: number;
	food: number;
	water: number;
	wood: number;
	stone: number;
	ore: number;
}
```

**Also Update**:

- **Line 60**: Remove `plots?: CreatePlotRequest[];` from `CreateWorldRequest`
- **Line 122**: Remove `plots?: Plot[];` from `TileWithRelations`
- **Line 125**: Remove `Plots?: Plot[];` from `TileWithRelations`
- **Line 335**: Remove `plots: number;` from `DashboardStats.counts`

---

#### 1.2 `client/src/lib/types/game.ts` - REMOVE Plot Types

**Lines to Remove**: 27-30, 41-59, 96-102

```typescript
// ❌ REMOVE from Biome interface (Lines 27-30)
plotsMin: number;
plotsMax: number;
plotAreaMin: number;
plotAreaMax: number;

// ❌ REMOVE entire Plot Types section (Lines 41-59)
// ============================================================================
// Plot Types
// ============================================================================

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
	settlement?: Settlement | null;
}

// ❌ REMOVE Plot-related Tile interfaces (Lines 96-102)
export interface TileWithPlots extends TileBase {
	Plots: Plot[];
}

export interface TileWithRelations extends TileBase {
	biome?: Biome;
	plots?: Plot[];
}
```

**Keep TileBase** (Lines 68-90) - Already has correct fields:

```typescript
export interface TileBase {
	id: string;
	biomeId: string;
	regionId: string;
	elevation: number;
	temperature: number;
	precipitation: number;
	type: TileType;
	// ✅ Resource quality fields (0-100) - CORRECT
	foodQuality: number;
	woodQuality: number;
	stoneQuality: number;
	oreQuality: number;
	specialResource?: string | null;
	settlementId?: string | null;
	plotSlots: number; // ✅ This is correct
}
```

**Update TileWithRelations** (Replace lines 96-102):

```typescript
export interface TileWithRelations extends TileBase {
	biome?: Biome;
	settlement?: Settlement;
}
```

---

### 2. 🔥 ExtractorBuildModal Component

**File**: `client/src/lib/components/resources/ExtractorBuildModal.svelte`

**Current Issue**: Uses `PlotWithRelations` and accesses `plot.food`, `plot.water`, etc.

**Required Changes**:

```svelte
<script lang="ts">
	// ❌ REMOVE
	import type { PlotWithRelations } from '$lib/types/api';

	// ✅ ADD
	import type { TileWithRelations } from '$lib/types/game';

	let {
		// ❌ REMOVE
		plot,
		// ✅ ADD
		tile,
		isOpen = false,
		onClose,
		// ❌ CHANGE SIGNATURE
		onBuildExtractor
	}: {
		// ❌ REMOVE
		plot: PlotWithRelations;
		// ✅ ADD
		tile: TileWithRelations;
		isOpen?: boolean;
		onClose: () => void;
		// ❌ OLD: (plotId: string, extractorType: string)
		// ✅ NEW: (tileId: string, slotPosition: number, extractorType: string)
		onBuildExtractor: (
			tileId: string,
			slotPosition: number,
			extractorType: string
		) => Promise<void>;
	} = $props();

	// ✅ ADD: Track which slot position to use
	let nextAvailableSlot = $state(0); // Will be calculated from existing structures

	// ❌ CHANGE: Access tile quality fields (0-100 scale)
	let extractorOptions = $derived(() => {
		const options: Array<{
			type: string;
			resourceType: string;
			available: boolean;
			reason?: string;
		}> = [];

		// ✅ CHANGE: tile.foodQuality instead of plot.food
		if (tile.foodQuality > 0) {
			options.push({
				type: 'BASIC_FARM',
				resourceType: 'FOOD',
				available: true
			});
			// ✅ CHANGE: tile.foodQuality >= 50 (0-100 scale)
			if (tile.foodQuality >= 50) {
				options.push({
					type: 'ADVANCED_FARM',
					resourceType: 'FOOD',
					available: true
				});
			}
		} else {
			options.push({
				type: 'BASIC_FARM',
				resourceType: 'FOOD',
				available: false,
				// ✅ CHANGE: "tile" instead of "plot"
				reason: 'Insufficient food quality on this tile'
			});
		}

		// ✅ REPEAT for water, wood, stone, ore
		// if (tile.waterQuality > 0) { ... }
		// if (tile.woodQuality > 0) { ... }
		// if (tile.stoneQuality > 0) { ... }
		// if (tile.oreQuality > 0) { ... }

		return options;
	});

	async function handleBuild() {
		if (!selectedExtractor) return;

		isBuilding = true;
		error = null;

		try {
			// ❌ OLD: await onBuildExtractor(plot.id, selectedExtractor);
			// ✅ NEW: Pass tileId, slotPosition, extractorType
			await onBuildExtractor(tile.id, nextAvailableSlot, selectedExtractor);
			onClose();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to build extractor';
		} finally {
			isBuilding = false;
		}
	}
</script>

<!-- ✅ UPDATE DISPLAY -->
<div>
	<h2 class="text-2xl font-bold">Build Extractor</h2>
	<p class="text-sm text-surface-600-300-token">
		<!-- ❌ OLD: Plot at ({plot.x}, {plot.y}) - Area: {plot.area} units -->
		<!-- ✅ NEW: Show tile info and slot usage -->
		Tile ({tile.id.slice(0, 8)}...) - Slot {nextAvailableSlot} of {tile.plotSlots}
	</p>
</div>

<div class="variant-ghost-surface p-4 rounded-lg mb-6">
	<!-- ✅ CHANGE: "Tile Resources" instead of "Plot Resources" -->
	<h3 class="font-semibold mb-2">Tile Resources</h3>
	<div class="grid grid-cols-2 gap-2 text-sm">
		<!-- ✅ CHANGE: tile.foodQuality instead of plot.food -->
		{#if tile.foodQuality > 0}
			<div class="flex items-center gap-1">
				{#await getResourceIcon('FOOD') then icon}
					<span>{icon}</span>
				{/await}
				<!-- ✅ CHANGE: Show as quality (0-100) -->
				Food Quality: {tile.foodQuality}%
			</div>
		{/if}
		<!-- ✅ REPEAT for water, wood, stone, ore quality fields -->
	</div>
</div>
```

**Summary of Changes**:

- Import `TileWithRelations` instead of `PlotWithRelations`
- Rename prop `plot` → `tile`
- Change callback signature to include `slotPosition`
- Access `tile.foodQuality` instead of `plot.food` (0-100 scale)
- Update display text: "Plot" → "Tile"
- Show slot usage: "Slot X of Y"

---

### 3. 🔥 Settlement List Page

**File**: `client/src/routes/(protected)/game/settlements/+page.svelte`

**Current Issue**:

- **Line 149**: Displays `settlement.plotId`
- **Line 273**: Displays `settlement.plotId`

**Required Changes**:

```svelte
<!-- ❌ REMOVE (Line 149) -->
<span>Plot: {settlement.plotId.slice(0, 8)}...</span>

<!-- ✅ ADD -->
<span>Tile: {settlement.tileId.slice(0, 8)}...</span>

<!-- ❌ REMOVE (Line 273) -->
<span>{settlement.plotId.slice(0, 8)}...</span>

<!-- ✅ ADD -->
<span>{settlement.tileId.slice(0, 8)}...</span>
```

---

### 4. 🔥 Settlement Detail Page

**File**: `client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

**Current Issue**:

- **Lines 299-376**: "Plot Resources" section accesses `data.settlement.plot.*`

**Required Changes**:

```svelte
<!-- ❌ CHANGE Section Title (Line 305) -->
<h3>Plot Resources</h3>
<p>Available resources from this plot's natural properties</p>

<!-- ✅ NEW -->
<h3>Tile Resources</h3>
<p>Natural resource quality on this tile (0-100 scale)</p>

<!-- ❌ REMOVE (Lines 321-376) -->
<span>{data.settlement.plot.food}/10</span>
<span>{data.settlement.plot.water}/10</span>
<span>{data.settlement.plot.wood}/10</span>
<span>{data.settlement.plot.stone}/10</span>
<span>{data.settlement.plot.ore}/10</span>

<!-- ✅ ADD -->
<span>{data.settlement.tile.foodQuality}%</span>
<span>{data.settlement.tile.waterQuality}%</span>
<span>{data.settlement.tile.woodQuality}%</span>
<span>{data.settlement.tile.stoneQuality}%</span>
<span>{data.settlement.tile.oreQuality}%</span>

<!-- ✅ ADD: Display slot usage -->
<div class="mt-4">
	<h4>Tile Structure Capacity</h4>
	<p>
		Slots Used: {data.settlement.structures?.length || 0} / {data.settlement.tile.plotSlots}
	</p>
</div>
```

**Also Update Server Load Function** (`+page.server.ts`):

```typescript
// Ensure the load function fetches tile data with settlement
export const load: PageServerLoad = async ({ params, locals, cookies }) => {
	// ... existing auth checks ...

	const response = await fetch(`${API_URL}/settlements/${params.id}`, {
		headers: {
			Cookie: `session=${sessionToken}`
		}
	});

	const settlement = await response.json();

	// ✅ Verify settlement.tile exists (not settlement.plot)
	if (!settlement.tile) {
		throw error(500, 'Settlement tile data missing');
	}

	return { settlement };
};
```

---

### 5. 🔥 World Map Page

**File**: `client/src/routes/(protected)/game/map/+page.svelte`

**Current Issue**:

- **Line 5**: Imports `Plot` type
- **Lines 137-145**: Calculates "settled plots" count

**Required Changes**:

```svelte
<script lang="ts">
	// ❌ REMOVE Plot import (Line 5)
	import type { RegionWithTiles, TileWithRelations, Plot } from '$lib/types/game';

	// ✅ CHANGE TO
	import type { RegionWithTiles, TileWithRelations } from '$lib/types/game';

	// ❌ REMOVE (Lines 137-145)
	const settledPlots = $derived(
		regionsData.reduce(
			(sum, region) =>
				sum +
				region.tiles.reduce(
					(tileSum, tile) =>
						tileSum + (tile.plots?.filter((plot: Plot) => plot.settlement !== null).length || 0),
					0
				),
			0
		)
	);

	// ✅ ADD (Settled tiles instead of settled plots)
	const settledTiles = $derived(
		regionsData.reduce(
			(sum, region) =>
				sum +
				region.tiles.filter((tile) => tile.settlementId !== null).length,
			0
		)
	);

	// ❌ CHANGE Display (Line 194)
	<span class="text-warning-500 font-semibold">{settledPlots} Settled Plots</span>

	// ✅ NEW
	<span class="text-warning-500 font-semibold">{settledTiles} Settled Tiles</span>
</script>
```

---

### 6. ⚠️ Introduction Page (Cosmetic)

**File**: `client/src/routes/introduction/+page.svelte`

**Current Issue**:

- **Line 108**: Marketing text mentions "plot's energy"

**Optional Change** (Low priority - just text):

```svelte
<!-- ❌ OLD (Line 108) -->
Harness solar and wind energy to power advanced structures. Manage your plot's energy

<!-- ✅ NEW -->
Harness solar and wind energy to power advanced structures. Manage your tile's energy
```

---

## Component Usage Audit

### Components Using Plot Data

Based on grep search, only **1 component** directly uses Plot types:

1. ✅ **ExtractorBuildModal.svelte** - Detailed changes above

### Pages Using Plot Data

**3 pages** reference plots:

1. ✅ **settlements/+page.svelte** - Display plotId → tileId
2. ✅ **settlements/[id]/+page.svelte** - Display plot resources → tile quality
3. ✅ **map/+page.svelte** - Count settled plots → settled tiles

---

## API Client Changes

### Check for Plot API Calls

**Search Result**: No `/api/plots` endpoint calls found in client code ✅

This is good - client wasn't calling the plot endpoints that were removed from server.

### Settlement Creation

**No changes needed** - Settlement creation already handled server-side. Client just needs to ensure it sends `tileId` (not `plotId`).

**Verify** in `settlements/+page.svelte` or wherever settlement creation happens:

```typescript
// ✅ Should already be like this
const response = await fetch('/api/settlements', {
	method: 'POST',
	body: JSON.stringify({
		name: settlementName,
		tileId: selectedTile.id // ✅ Correct
	})
});
```

---

## Testing Checklist

After all client changes:

### Type Safety

- [ ] TypeScript compiles (`npm run build` in client/)
- [ ] No `Plot` type references remain (except in comments/docs)
- [ ] All `TileWithRelations` uses have correct property access

### UI Display

- [ ] Settlement list shows `tileId` (not `plotId`)
- [ ] Settlement detail shows tile quality percentages (not plot values 0-10)
- [ ] Map shows "Settled Tiles" count (not "Settled Plots")
- [ ] Tile quality displayed as 0-100% (not 0-10)

### Extractor Building

- [ ] ExtractorBuildModal opens without errors
- [ ] Shows tile quality fields correctly
- [ ] Build button calls API with `tileId` + `slotPosition`
- [ ] Slot usage displayed (e.g., "Slot 2 of 5")

### E2E Tests

- [ ] Settlement creation flow works
- [ ] Settlement detail page loads
- [ ] Extractor building flow works
- [ ] Map displays settlements

---

## Execution Order

### Step 1: Update Type Definitions (15 min)

```powershell
# 1. Update client/src/lib/types/api.ts
#    - Remove Plot types (lines 139-178)
#    - Remove plots from CreateWorldRequest (line 60)
#    - Remove plots from TileWithRelations (lines 122, 125)
#    - Remove plots from DashboardStats (line 335)

# 2. Update client/src/lib/types/game.ts
#    - Remove plotsMin/Max from Biome (lines 27-30)
#    - Remove Plot interface (lines 41-59)
#    - Update TileWithRelations (lines 96-102)
```

### Step 2: Update ExtractorBuildModal (30 min)

```powershell
# 1. Update imports (TileWithRelations)
# 2. Rename plot → tile
# 3. Update callback signature (add slotPosition)
# 4. Change plot.food → tile.foodQuality (all resources)
# 5. Update display text
# 6. Test compilation
```

### Step 3: Update Settlement Pages (15 min)

```powershell
# 1. Update settlements/+page.svelte (plotId → tileId)
# 2. Update settlements/[id]/+page.svelte (plot → tile)
# 3. Update map/+page.svelte (settled plots → settled tiles)
```

### Step 4: Update Introduction Page (5 min)

```powershell
# Optional cosmetic change
```

### Step 5: Test & Validate (30 min)

```powershell
cd client
npm run build  # TypeScript compilation
npm run dev    # Manual testing

# Test in browser:
# - Settlement list
# - Settlement detail
# - Extractor building modal
# - World map
```

---

## Total Estimated Time

- **Minimum** (core changes): 1-1.5 hours
- **With testing**: 2 hours

---

## Risk Assessment

**Low Risk**:

- Client changes are isolated (no database impact)
- Type system will catch errors
- Easy to rollback (git revert)

**Potential Issues**:

- ExtractorBuildModal callback signature change may affect parent components
- Settlement detail page may need server-side load function update
- Tile quality fields (0-100) display differently than plot values (0-10)

**Mitigation**:

- Test compilation after each file change
- Verify parent components calling ExtractorBuildModal
- Update server load functions to return tile data
- Use progressive testing (one component at a time)

---

## Rollback Plan

If issues encountered:

```powershell
git checkout client/src/lib/types/api.ts
git checkout client/src/lib/types/game.ts
git checkout client/src/lib/components/resources/ExtractorBuildModal.svelte
git checkout client/src/routes/(protected)/game/settlements/
git checkout client/src/routes/(protected)/game/map/+page.svelte
```

---

## Summary

**Client Changes Required**:

- ✅ Remove Plot type definitions (2 files)
- ✅ Update 1 component (ExtractorBuildModal)
- ✅ Update 3 pages (settlements list, detail, map)
- ✅ Update display text (plot → tile, show quality %)

**No API Changes Needed**:

- ✅ Client doesn't call `/api/plots` endpoints
- ✅ Settlement creation already uses tileId

**Testing Focus**:

- ✅ Type safety (compilation)
- ✅ UI display (tile quality, slot usage)
- ✅ Extractor building flow
- ✅ Settlement creation flow

---

**Ready to execute client-side migration when server-side is stable!**
