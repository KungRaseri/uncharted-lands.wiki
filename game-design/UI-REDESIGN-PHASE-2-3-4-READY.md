# UI Redesign: Phase 2-4 Implementation Guide

> **Status**: ✅ **COMPLETE** (Phase 2-4 Finished December 7, 2025)  
> **Created**: December 7, 2025  
> **Completed**: December 7, 2025  
> **Prerequisites**: Phase 1 Complete (✅ Real Data Integration)  
> **Actual Time**: ~4.5 hours  
> **Target**: Svelte 5 + SvelteKit + TypeScript

---

## 🎉 Implementation Complete Summary

**Phase 2**: ✅ BuildingsListPanel - Real data, health indicators, modifiers
**Phase 3**: ✅ ExtractorsGridPanel - Tile-based grid, slot management  
**Phase 4**: ✅ QuickActionsBar Removed - Build button moved to DashboardHeader

**All Tasks Complete**:
- ✅ Task 1: BuildingsListPanel component refactor
- ✅ Task 2: BuildingsListPanel tests & visual guide
- ✅ Task 3: ExtractorsGridPanel component refactor
- ✅ Task 4: ExtractorsGridPanel tests & visual guide
- ✅ Task 5: QuickActionsBar removal
- ⏳ Task 6: Documentation (this file updated)

---

## Table of Contents

1. [Phase 1 Completion Verification](#phase-1-completion-verification)
2. [Phase 2: BuildingsListPanel (2 hours)](#phase-2-buildingslistpanel) ✅ **COMPLETE**
3. [Phase 3: ExtractorsGridPanel (3 hours)](#phase-3-extractorsgridpanel) ✅ **COMPLETE**
4. [Phase 4: QuickActionsBar Removal (15 minutes)](#phase-4-quickactionsbar-removal) ✅ **COMPLETE**
5. [Testing & Validation](#testing--validation)
6. [Troubleshooting](#troubleshooting)

---

## Phase 1 Completion Verification

**✅ Phase 1 Status**: COMPLETE (User Confirmed)

**Implemented in Phase 1**:

- ✅ Real data integration from `/api/structures/by-settlement/:settlementId`
- ✅ Mock data removed from `SettlementDashboard.svelte`
- ✅ `SettlementStructure` TypeScript interface added (lines 38-58)
- ✅ `settlementStructures` prop passed from `+page.server.ts` (lines 52-61)
- ✅ Buildings/extractors split with `$derived` (lines 230-245)

**Verified Implementation**:

```typescript
// +page.server.ts (lines 52-61)
const structuresResponse = await fetch(`${API_URL}/structures/by-settlement/${params.id}`, {
	headers: {
		Cookie: `session=${sessionToken}`
	}
});

const settlementStructures = structuresResponse.ok ? await structuresResponse.json() : [];

return {
	settlement,
	structures,
	settlementStructures, // ✅ NEW in Phase 1
	lastUpdate: new Date().toISOString()
};
```

```typescript
// SettlementDashboard.svelte (lines 230-245)
const buildings = $derived(settlementStructures.filter((s) => s.category === 'BUILDING'));

const extractors = $derived(settlementStructures.filter((s) => s.category === 'EXTRACTOR'));

const extractorsByTile = $derived(
	extractors.reduce((acc, extractor) => {
		if (!extractor.tileId) return acc;
		if (!acc[extractor.tileId]) {
			acc[extractor.tileId] = [];
		}
		acc[extractor.tileId].push(extractor);
		return acc;
	}, {} as Record<string, SettlementStructure[]>)
);
```

**Still Present (Targets for Phase 2-4)**:

- ⏳ `import QuickActionsBar from './QuickActionsBar.svelte';` (line 13) - **Phase 4 target**
- ⏳ `import StructureGridPanel from './panels/StructureGridPanel.svelte';` (line 30) - **Phase 2-3 target**
- ⏳ Mock suggestions data (lines 187-227) - Can be removed in Phase 2

---

## Phase 2: BuildingsListPanel

**Goal**: Replace building portion of `StructureGridPanel` with a clean vertical list

**Estimated Time**: 2 hours

**Prerequisites**:

- ✅ Phase 1 complete (real data integration)
- ✅ `buildings` derived variable exists in `SettlementDashboard.svelte`

### Step 1: Create BuildingsListPanel.svelte

**File**: `client/src/lib/components/game/panels/BuildingsListPanel.svelte`

```svelte
<script lang="ts">
	import { fade, slide } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	/**
	 * BuildingsListPanel Component
	 * 
	 * Displays settlement buildings in a vertical list with:
	 * - Structure name, level, health
	 * - Action buttons (upgrade, repair, demolish)
	 * - Modifiers tooltip
	 * - Accessibility features (keyboard navigation, ARIA)
	 */

	interface StructureModifier {
		id: string;
		name: string;
		description: string;
		value: number;
	}

	interface Building {
		id: string;
		structureId: string;
		name: string;
		description: string;
		level: number;
		maxLevel: number;
		health: number;
		buildingType: string | null;
		modifiers: StructureModifier[];
	}

	interface Props {
		buildings: Building[];
		settlementId: string;
		onUpgrade?: (buildingId: string) => void;
		onRepair?: (buildingId: string) => void;
		onDemolish?: (buildingId: string) => void;
	}

	let {
		buildings = [],
		settlementId,
		onUpgrade,
		onRepair,
		onDemolish
	}: Props = $props();

	// Expanded building IDs for showing modifiers
	let expandedBuildings = $state<Set<string>>(new Set());

	function toggleExpanded(buildingId: string) {
		if (expandedBuildings.has(buildingId)) {
			expandedBuildings.delete(buildingId);
		} else {
			expandedBuildings.add(buildingId);
		}
		expandedBuildings = new Set(expandedBuildings); // Trigger reactivity
	}

	function getHealthColor(health: number): string {
		if (health >= 80) return 'text-success-500';
		if (health >= 60) return 'text-warning-500';
		if (health >= 40) return 'text-warning-700';
		return 'text-error-500';
	}

	function getHealthLabel(health: number): string {
		if (health >= 95) return 'Pristine';
		if (health >= 80) return 'Excellent';
		if (health >= 60) return 'Good';
		if (health >= 40) return 'Damaged';
		if (health >= 20) return 'Poor';
		if (health > 0) return 'Critical';
		return 'Destroyed';
	}

	function canUpgrade(building: Building): boolean {
		return building.level < building.maxLevel && building.health > 0;
	}

	function needsRepair(building: Building): boolean {
		return building.health < 100;
	}

	function handleKeydown(event: KeyboardEvent, action: () => void) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			action();
		}
	}
</script>

<section
	class="card variant-glass-surface p-4 space-y-4"
	aria-labelledby="buildings-heading"
>
	<header class="flex items-center justify-between">
		<h3 id="buildings-heading" class="h4">
			Buildings ({buildings.length})
		</h3>
		<p class="text-sm text-surface-600-300-token">
			Settlement infrastructure
		</p>
	</header>

	{#if buildings.length === 0}
		<div
			class="text-center py-8 text-surface-500-400-token"
			role="status"
			aria-live="polite"
		>
			<p class="text-lg">No buildings yet</p>
			<p class="text-sm">Click Build to add your first building</p>
		</div>
	{:else}
		<ul class="space-y-3" role="list">
			{#each buildings as building (building.id)}
				<li
					class="card variant-soft p-4 space-y-2"
					transition:slide={{ duration: 300, easing: quintOut }}
				>
					<!-- Building Header -->
					<div class="flex items-start justify-between gap-4">
						<div class="flex-1 min-w-0">
							<h4 class="font-semibold text-lg truncate">
								{building.name}
								<span class="text-sm text-surface-600-300-token ml-2">
									Level {building.level}/{building.maxLevel}
								</span>
							</h4>
							<p class="text-sm text-surface-600-300-token mt-1">
								{building.description}
							</p>
						</div>

						<!-- Health Badge -->
						<div
							class="flex items-center gap-2 shrink-0"
							title="Structure health: {building.health}%"
						>
							<span class={getHealthColor(building.health)}>
								{building.health}%
							</span>
							<span class="text-xs text-surface-500-400-token">
								{getHealthLabel(building.health)}
							</span>
						</div>
					</div>

					<!-- Progress Bar (Health) -->
					<div class="w-full bg-surface-300-600-token rounded-full h-2">
						<div
							class="h-2 rounded-full transition-all duration-300 {getHealthColor(building.health).replace(
								'text-',
								'bg-'
							)}"
							style="width: {building.health}%"
							role="progressbar"
							aria-valuenow={building.health}
							aria-valuemin={0}
							aria-valuemax={100}
							aria-label="Structure health: {building.health}%"
						></div>
					</div>

					<!-- Modifiers Toggle -->
					{#if building.modifiers.length > 0}
						<button
							type="button"
							class="btn btn-sm variant-ghost-surface w-full justify-between"
							onclick={() => toggleExpanded(building.id)}
							onkeydown={(e) => handleKeydown(e, () => toggleExpanded(building.id))}
							aria-expanded={expandedBuildings.has(building.id)}
							aria-controls="modifiers-{building.id}"
						>
							<span>Modifiers ({building.modifiers.length})</span>
							<span class="transition-transform duration-200 {expandedBuildings.has(building.id) ? 'rotate-180' : ''}">
								▼
							</span>
						</button>

						{#if expandedBuildings.has(building.id)}
							<div
								id="modifiers-{building.id}"
								class="card variant-filled-surface p-3 space-y-2"
								transition:slide={{ duration: 200 }}
								role="region"
								aria-label="Building modifiers"
							>
								{#each building.modifiers as modifier (modifier.id)}
									<div class="flex items-start justify-between gap-2">
										<div class="flex-1 min-w-0">
											<p class="font-medium text-sm">{modifier.name}</p>
											<p class="text-xs text-surface-600-300-token">
												{modifier.description}
											</p>
										</div>
										<span class="text-sm font-semibold shrink-0">
											{modifier.value > 0 ? '+' : ''}{modifier.value}
										</span>
									</div>
								{/each}
							</div>
						{/if}
					{/if}

					<!-- Action Buttons -->
					<div class="flex flex-wrap gap-2 pt-2">
						{#if canUpgrade(building)}
							<button
								type="button"
								class="btn btn-sm variant-filled-primary"
								onclick={() => onUpgrade?.(building.id)}
								aria-label="Upgrade {building.name} to level {building.level + 1}"
							>
								Upgrade to Level {building.level + 1}
							</button>
						{:else if building.level === building.maxLevel}
							<span class="text-sm text-surface-500-400-token">
								Max level reached
							</span>
						{/if}

						{#if needsRepair(building)}
							<button
								type="button"
								class="btn btn-sm variant-filled-warning"
								onclick={() => onRepair?.(building.id)}
								aria-label="Repair {building.name} ({100 - building.health}% damage)"
							>
								Repair ({100 - building.health}% damage)
							</button>
						{/if}

						<button
							type="button"
							class="btn btn-sm variant-ghost-error"
							onclick={() => onDemolish?.(building.id)}
							aria-label="Demolish {building.name}"
						>
							Demolish
						</button>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	/* Ensure text colors work in both light and dark modes */
	:global(.dark) .text-success-500 {
		color: rgb(var(--color-success-500));
	}

	:global(.dark) .text-warning-500,
	:global(.dark) .text-warning-700 {
		color: rgb(var(--color-warning-500));
	}

	:global(.dark) .text-error-500 {
		color: rgb(var(--color-error-500));
	}
</style>
```

### Step 2: Add Action Handlers in SettlementDashboard.svelte

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Add after line 245** (after extractorsByTile definition):

```typescript
// Building action handlers
async function handleUpgradeBuilding(buildingId: string) {
	try {
		const response = await fetch(`${API_URL}/structures/${buildingId}/upgrade`, {
			method: 'POST',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[BUILDING UPGRADE] Failed', { buildingId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[BUILDING UPGRADE] Success', { buildingId });
		// TODO: Show success toast
		// Real-time update will come via Socket.IO
	} catch (error) {
		logger.error('[BUILDING UPGRADE] Network error', { buildingId, error });
		// TODO: Show error toast
	}
}

async function handleRepairBuilding(buildingId: string) {
	try {
		const response = await fetch(`${API_URL}/structures/${buildingId}/repair`, {
			method: 'POST',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[BUILDING REPAIR] Failed', { buildingId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[BUILDING REPAIR] Success', { buildingId });
		// TODO: Show success toast
	} catch (error) {
		logger.error('[BUILDING REPAIR] Network error', { buildingId, error });
		// TODO: Show error toast
	}
}

async function handleDemolishBuilding(buildingId: string) {
	// TODO: Add confirmation modal
	const confirmed = confirm('Are you sure you want to demolish this building?');
	if (!confirmed) return;

	try {
		const response = await fetch(`${API_URL}/structures/${buildingId}`, {
			method: 'DELETE',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[BUILDING DEMOLISH] Failed', { buildingId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[BUILDING DEMOLISH] Success', { buildingId });
		// TODO: Show success toast
	} catch (error) {
		logger.error('[BUILDING DEMOLISH] Network error', { buildingId, error });
		// TODO: Show error toast
	}
}
```

### Step 3: Import and Use BuildingsListPanel

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Add import** (after line 30):

```typescript
import BuildingsListPanel from './panels/BuildingsListPanel.svelte';
```

**Replace StructureGridPanel usage** (find the `<StructureGridPanel>` component, likely around line 400-450):

**Old**:

```svelte
<StructureGridPanel {settlementId} structures={mockStructures} />
```

**New**:

```svelte
<!-- Buildings List -->
<BuildingsListPanel
	{buildings}
	{settlementId}
	onUpgrade={handleUpgradeBuilding}
	onRepair={handleRepairBuilding}
	onDemolish={handleDemolishBuilding}
/>

<!-- Keep StructureGridPanel for now (Phase 3 will replace with ExtractorsGridPanel) -->
<StructureGridPanel {settlementId} structures={mockStructures} />
```

### Step 4: Add API_URL Import

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Add import** (at top with other imports):

```typescript
import { API_URL } from '$lib/config';
```

### Step 5: Test Phase 2

**Testing Checklist**:

- [ ] Buildings list renders with real data
- [ ] Empty state shows when no buildings
- [ ] Health color coding works (green → yellow → orange → red)
- [ ] Level display shows current/max correctly
- [ ] Upgrade button appears when level < maxLevel
- [ ] Upgrade button disabled when health = 0
- [ ] Repair button appears when health < 100
- [ ] Demolish button always present
- [ ] Modifiers toggle expands/collapses
- [ ] Keyboard navigation works (Tab, Enter, Space)
- [ ] Screen reader announces building info
- [ ] Action buttons call correct handlers
- [ ] Error handling works for failed API calls

**Manual Test Scenario**:

1. Navigate to settlement detail page
2. Verify buildings list shows real buildings (not extractors)
3. Click "Modifiers" toggle and verify expansion
4. Click "Upgrade" button and verify API call
5. Click "Repair" button and verify API call
6. Click "Demolish" button and verify confirmation + API call
7. Test keyboard navigation (Tab through buttons, Enter to activate)
8. Test with screen reader (NVDA/JAWS) for accessibility

---

## Phase 3: ExtractorsGridPanel

**Goal**: Replace extractor portion of `StructureGridPanel` with a tile-based grid with dynamic slots

**Estimated Time**: 3 hours

**Prerequisites**:

- ✅ Phase 1 complete (real data integration)
- ✅ `extractors` and `extractorsByTile` derived variables exist

**CRITICAL DECISION REQUIRED**: Tile Data Fetching Approach

The current endpoint `/api/structures/by-settlement/:settlementId` **does NOT include tile data** (specifically `tile.plotSlots`), which is needed to render the correct number of slots per tile.

**Three Options**:

### Option A: Modify Backend Endpoint (RECOMMENDED)

**Pros**:

- Single API call
- Optimal performance
- Long-term maintainability
- Proper data relationships

**Cons**:

- Requires backend code change
- Slightly more complex query

**Implementation** (server/src/api/routes/structures.ts, line 323):

```typescript
// Current query (lines 326-336)
const structures = await db
	.select()
	.from(settlementStructures)
	.where(eq(settlementStructures.settlementId, settlementId))
	.orderBy(desc(settlementStructures.createdAt));

// ✅ NEW: Add tile relation
const structures = await db
	.select({
		// SettlementStructure fields
		id: settlementStructures.id,
		structureId: settlementStructures.structureId,
		settlementId: settlementStructures.settlementId,
		tileId: settlementStructures.tileId,
		slotPosition: settlementStructures.slotPosition,
		level: settlementStructures.level,
		health: settlementStructures.health,
		createdAt: settlementStructures.createdAt,
		updatedAt: settlementStructures.updatedAt,

		// Structure master definition fields (already present)
		name: structure.name,
		description: structure.description,
		category: structure.category,
		buildingType: structure.buildingType,
		extractorType: structure.extractorType,
		maxLevel: structure.maxLevel,

		// ✅ NEW: Tile fields (for plotSlots)
		tilePlotSlots: tiles.plotSlots
	})
	.from(settlementStructures)
	.leftJoin(structure, eq(settlementStructures.structureId, structure.id))
	.leftJoin(tiles, eq(settlementStructures.tileId, tiles.id)) // ✅ NEW: Join tiles table
	.where(eq(settlementStructures.settlementId, settlementId))
	.orderBy(desc(settlementStructures.createdAt));
```

**Then update TypeScript interface** (SettlementDashboard.svelte):

```typescript
interface SettlementStructure {
	// ... existing fields ...
	tilePlotSlots?: number; // ✅ NEW: Number of slots on tile (default 5)
}
```

### Option B: Fetch Tiles Separately

**Pros**:

- No backend changes needed
- Can be done entirely in frontend

**Cons**:

- Two API calls instead of one
- More complex frontend logic
- Potential race conditions

**Implementation** (+page.server.ts):

```typescript
// Fetch tiles for settlement
const tilesResponse = await fetch(`${API_URL}/tiles?settlementId=${params.id}`, {
	headers: {
		Cookie: `session=${sessionToken}`
	}
});

const tiles = tilesResponse.ok ? await tilesResponse.json() : [];

return {
	settlement,
	structures,
	settlementStructures,
	tiles, // ✅ NEW: Add tiles data
	lastUpdate: new Date().toISOString()
};
```

**Then join in component**:

```typescript
// SettlementDashboard.svelte
interface Props {
	// ... existing props ...
	tiles?: Array<{ id: string; plotSlots: number }>; // ✅ NEW
}

const extractorsWithTileData = $derived(
	extractors.map((extractor) => {
		const tile = tiles?.find((t) => t.id === extractor.tileId);
		return {
			...extractor,
			tilePlotSlots: tile?.plotSlots ?? 5 // Default to 5 if not found
		};
	})
);
```

### Option C: Assume Default 5 Slots (QUICK FIX)

**Pros**:

- Zero code changes needed
- Fastest to implement

**Cons**:

- Incorrect for tiles with non-default slot counts
- Not future-proof
- User explicitly stated slots are dynamic

**Implementation**:

```typescript
// ExtractorsGridPanel.svelte
const ASSUMED_SLOTS = 5; // ⚠️ TEMPORARY: Should be tile.plotSlots
```

**RECOMMENDATION**: Use **Option A** (modify endpoint) for production-ready implementation. Use **Option C** for quick proof-of-concept.

---

### Step 1: Create ExtractorsGridPanel.svelte

**File**: `client/src/lib/components/game/panels/ExtractorsGridPanel.svelte`

**Note**: This implementation assumes **Option A** (endpoint includes tilePlotSlots). Adjust if using Option B or C.

```svelte
<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	/**
	 * ExtractorsGridPanel Component
	 * 
	 * Displays extractors organized by tile in a grid layout with:
	 * - Dynamic slot count per tile (via tile.plotSlots)
	 * - Empty slots clickable to add extractor
	 * - Filled slots show extractor info
	 * - Actions menu for upgrade/repair/demolish
	 * - Accessibility features
	 */

	interface StructureModifier {
		id: string;
		name: string;
		description: string;
		value: number;
	}

	interface Extractor {
		id: string;
		structureId: string;
		tileId: string;
		slotPosition: number;
		name: string;
		description: string;
		level: number;
		maxLevel: number;
		health: number;
		extractorType: string | null;
		modifiers: StructureModifier[];
		tilePlotSlots?: number; // ✅ Dynamic slot count from tile
	}

	interface Props {
		extractorsByTile: Record<string, Extractor[]>;
		settlementId: string;
		onAddExtractor?: (tileId: string, slotPosition: number) => void;
		onUpgrade?: (extractorId: string) => void;
		onRepair?: (extractorId: string) => void;
		onDemolish?: (extractorId: string) => void;
	}

	let {
		extractorsByTile = {},
		settlementId,
		onAddExtractor,
		onUpgrade,
		onRepair,
		onDemolish
	}: Props = $props();

	// Active actions menu
	let activeActionsMenu = $state<string | null>(null);

	function toggleActionsMenu(extractorId: string) {
		activeActionsMenu = activeActionsMenu === extractorId ? null : extractorId;
	}

	function closeActionsMenu() {
		activeActionsMenu = null;
	}

	function getHealthColor(health: number): string {
		if (health >= 80) return 'bg-success-500';
		if (health >= 60) return 'bg-warning-500';
		if (health >= 40) return 'bg-warning-700';
		return 'bg-error-500';
	}

	function getSlotCount(tileExtractors: Extractor[]): number {
		// Get slot count from first extractor in tile (they all have same tilePlotSlots)
		return tileExtractors[0]?.tilePlotSlots ?? 5; // Default to 5 if not available
	}

	function getExtractorInSlot(tileExtractors: Extractor[], slotPosition: number): Extractor | null {
		return tileExtractors.find(e => e.slotPosition === slotPosition) ?? null;
	}

	function handleKeydown(event: KeyboardEvent, action: () => void) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			action();
		}
	}

	// Close actions menu when clicking outside
	function handleClickOutside(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (!target.closest('[data-actions-menu]')) {
			closeActionsMenu();
		}
	}
</script>

<svelte:window onclick={handleClickOutside} />

<section
	class="card variant-glass-surface p-4 space-y-4"
	aria-labelledby="extractors-heading"
>
	<header class="flex items-center justify-between">
		<h3 id="extractors-heading" class="h4">
			Extractors ({Object.values(extractorsByTile).flat().length})
		</h3>
		<p class="text-sm text-surface-600-300-token">
			Resource production by tile
		</p>
	</header>

	{#if Object.keys(extractorsByTile).length === 0}
		<div
			class="text-center py-8 text-surface-500-400-token"
			role="status"
			aria-live="polite"
		>
			<p class="text-lg">No extractors yet</p>
			<p class="text-sm">Claim tiles and build extractors to produce resources</p>
		</div>
	{:else}
		<div class="space-y-6" role="list">
			{#each Object.entries(extractorsByTile) as [tileId, tileExtractors] (tileId)}
				{@const slotCount = getSlotCount(tileExtractors)}
				{@const filledSlots = tileExtractors.length}
				
				<div
					class="card variant-soft p-4 space-y-3"
					role="listitem"
					aria-label="Tile {tileId.slice(0, 8)}"
				>
					<!-- Tile Header -->
					<div class="flex items-center justify-between">
						<h4 class="font-semibold">
							Tile {tileId.slice(0, 8)}...
						</h4>
						<span class="text-sm text-surface-600-300-token">
							{filledSlots}/{slotCount} slots used
						</span>
					</div>

					<!-- Extractor Grid -->
					<div
						class="grid gap-2"
						style="grid-template-columns: repeat({Math.min(slotCount, 5)}, minmax(0, 1fr));"
						role="grid"
						aria-label="Extractor slots for tile {tileId.slice(0, 8)}"
					>
						{#each Array(slotCount) as _, slotPosition (slotPosition)}
							{@const extractor = getExtractorInSlot(tileExtractors, slotPosition)}
							
							{#if extractor}
								<!-- Filled Slot -->
								<div
									class="relative card variant-filled-surface p-3 space-y-2 hover:variant-filled-primary transition-colors cursor-pointer"
									role="gridcell"
									tabindex={0}
									onclick={() => toggleActionsMenu(extractor.id)}
									onkeydown={(e) => handleKeydown(e, () => toggleActionsMenu(extractor.id))}
									aria-label="{extractor.name} level {extractor.level}, health {extractor.health}%"
									transition:scale={{ duration: 200, easing: quintOut }}
								>
									<!-- Health Indicator -->
									<div
										class="absolute top-1 right-1 w-2 h-2 rounded-full {getHealthColor(extractor.health)}"
										title="Health: {extractor.health}%"
										aria-hidden="true"
									></div>

									<!-- Extractor Info -->
									<div class="text-sm font-semibold truncate" title={extractor.name}>
										{extractor.name}
									</div>
									<div class="text-xs text-surface-600-300-token">
										Level {extractor.level}/{extractor.maxLevel}
									</div>
									<div class="text-xs text-surface-600-300-token">
										{extractor.health}% HP
									</div>

									<!-- Actions Menu -->
									{#if activeActionsMenu === extractor.id}
										<div
											data-actions-menu
											class="absolute z-10 top-full left-0 mt-2 card variant-filled-surface p-2 space-y-1 min-w-[160px] shadow-xl"
											transition:fade={{ duration: 150 }}
											role="menu"
											aria-label="Extractor actions"
										>
											{#if extractor.level < extractor.maxLevel && extractor.health > 0}
												<button
													type="button"
													class="btn btn-sm variant-ghost w-full justify-start"
													onclick={() => {
														onUpgrade?.(extractor.id);
														closeActionsMenu();
													}}
													role="menuitem"
												>
													Upgrade
												</button>
											{/if}
											
											{#if extractor.health < 100}
												<button
													type="button"
													class="btn btn-sm variant-ghost w-full justify-start"
													onclick={() => {
														onRepair?.(extractor.id);
														closeActionsMenu();
													}}
													role="menuitem"
												>
													Repair
												</button>
											{/if}
											
											<button
												type="button"
												class="btn btn-sm variant-ghost-error w-full justify-start"
												onclick={() => {
													onDemolish?.(extractor.id);
													closeActionsMenu();
												}}
												role="menuitem"
											>
												Demolish
											</button>
										</div>
									{/if}
								</div>
							{:else}
								<!-- Empty Slot -->
								<button
									type="button"
									class="card variant-ghost-surface p-3 space-y-2 hover:variant-ghost-primary transition-colors border-2 border-dashed border-surface-400-500-token"
									role="gridcell"
									onclick={() => onAddExtractor?.(tileId, slotPosition)}
									aria-label="Add extractor to slot {slotPosition + 1}"
									transition:scale={{ duration: 200, easing: quintOut }}
								>
									<div class="text-4xl text-surface-400-500-token">+</div>
									<div class="text-xs text-surface-500-400-token">
										Add Extractor
									</div>
								</button>
							{/if}
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>

<style>
	/* Ensure z-index stacking for actions menu */
	[data-actions-menu] {
		z-index: 50;
	}

	/* Smooth transitions for health colors */
	.bg-success-500,
	.bg-warning-500,
	.bg-warning-700,
	.bg-error-500 {
		transition: background-color 0.3s ease;
	}
</style>
```

### Step 2: Add Extractor Action Handlers

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Add after building handlers** (after line ~285):

```typescript
// Extractor action handlers
async function handleAddExtractor(tileId: string, slotPosition: number) {
	// TODO: Open build menu modal with tileId and slotPosition pre-filled
	logger.info('[ADD EXTRACTOR] Opening build menu', { tileId, slotPosition });
	onOpenBuildMenu?.(); // Trigger existing build menu if available
}

async function handleUpgradeExtractor(extractorId: string) {
	try {
		const response = await fetch(`${API_URL}/structures/${extractorId}/upgrade`, {
			method: 'POST',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[EXTRACTOR UPGRADE] Failed', { extractorId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[EXTRACTOR UPGRADE] Success', { extractorId });
		// TODO: Show success toast
	} catch (error) {
		logger.error('[EXTRACTOR UPGRADE] Network error', { extractorId, error });
		// TODO: Show error toast
	}
}

async function handleRepairExtractor(extractorId: string) {
	try {
		const response = await fetch(`${API_URL}/structures/${extractorId}/repair`, {
			method: 'POST',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[EXTRACTOR REPAIR] Failed', { extractorId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[EXTRACTOR REPAIR] Success', { extractorId });
		// TODO: Show success toast
	} catch (error) {
		logger.error('[EXTRACTOR REPAIR] Network error', { extractorId, error });
		// TODO: Show error toast
	}
}

async function handleDemolishExtractor(extractorId: string) {
	const confirmed = confirm('Are you sure you want to demolish this extractor?');
	if (!confirmed) return;

	try {
		const response = await fetch(`${API_URL}/structures/${extractorId}`, {
			method: 'DELETE',
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.text();
			logger.error('[EXTRACTOR DEMOLISH] Failed', { extractorId, error });
			// TODO: Show error toast
			return;
		}

		logger.info('[EXTRACTOR DEMOLISH] Success', { extractorId });
		// TODO: Show success toast
	} catch (error) {
		logger.error('[EXTRACTOR DEMOLISH] Network error', { extractorId, error });
		// TODO: Show error toast
	}
}
```

### Step 3: Import and Use ExtractorsGridPanel

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Add import** (after BuildingsListPanel import):

```typescript
import ExtractorsGridPanel from './panels/ExtractorsGridPanel.svelte';
```

**Replace remaining StructureGridPanel usage**:

**Old**:

```svelte
<StructureGridPanel {settlementId} structures={mockStructures} />
```

**New**:

```svelte
<!-- Extractors Grid -->
<ExtractorsGridPanel
	{extractorsByTile}
	{settlementId}
	onAddExtractor={handleAddExtractor}
	onUpgrade={handleUpgradeExtractor}
	onRepair={handleRepairExtractor}
	onDemolish={handleDemolishExtractor}
/>
```

**Remove StructureGridPanel import** (line 30):

```typescript
// ❌ DELETE THIS LINE
import StructureGridPanel from './panels/StructureGridPanel.svelte';
```

### Step 4: Backend Change (Option A Only)

If using **Option A** (recommended), modify the endpoint:

**File**: `server/src/api/routes/structures.ts`

**Find the query** (around line 326):

```typescript
const structures = await db
	.select()
	.from(settlementStructures)
	.where(eq(settlementStructures.settlementId, settlementId))
	.orderBy(desc(settlementStructures.createdAt));
```

**Replace with**:

```typescript
const structures = await db
	.select({
		// SettlementStructure fields
		id: settlementStructures.id,
		structureId: settlementStructures.structureId,
		settlementId: settlementStructures.settlementId,
		tileId: settlementStructures.tileId,
		slotPosition: settlementStructures.slotPosition,
		level: settlementStructures.level,
		health: settlementStructures.health,
		createdAt: settlementStructures.createdAt,
		updatedAt: settlementStructures.updatedAt,

		// Structure master definition fields
		name: structure.name,
		description: structure.description,
		category: structure.category,
		buildingType: structure.buildingType,
		extractorType: structure.extractorType,
		maxLevel: structure.maxLevel,

		// ✅ NEW: Tile fields
		tilePlotSlots: tiles.plotSlots
	})
	.from(settlementStructures)
	.leftJoin(structure, eq(settlementStructures.structureId, structure.id))
	.leftJoin(tiles, eq(settlementStructures.tileId, tiles.id)) // ✅ NEW
	.where(eq(settlementStructures.settlementId, settlementId))
	.orderBy(desc(settlementStructures.createdAt));
```

**Add tiles import** (at top of file):

```typescript
import { settlementStructures, structure, tiles } from '../../db/schema.js';
```

### Step 5: Test Phase 3

**Testing Checklist**:

- [ ] Extractors grouped by tile correctly
- [ ] Tile headers show correct tile ID (first 8 chars)
- [ ] Slot count matches tile.plotSlots (not hardcoded 5)
- [ ] Empty slots show "+" icon and "Add Extractor" text
- [ ] Empty slot click triggers add extractor handler
- [ ] Filled slots show extractor name, level, health
- [ ] Health indicator color correct (green/yellow/orange/red)
- [ ] Filled slot click opens actions menu
- [ ] Actions menu closes when clicking outside
- [ ] Upgrade button appears when level < maxLevel
- [ ] Repair button appears when health < 100
- [ ] Demolish button always present
- [ ] Keyboard navigation works (Tab, Enter, Space)
- [ ] Screen reader announces grid structure
- [ ] Grid layout adjusts to slot count (3, 5, 7 columns)
- [ ] Multiple tiles render correctly

**Manual Test Scenario**:

1. Navigate to settlement with extractors on multiple tiles
2. Verify each tile shows correct number of slots
3. Verify extractors appear in correct slot positions
4. Click empty slot and verify add handler is called
5. Click filled slot and verify actions menu opens
6. Click Upgrade/Repair/Demolish and verify API calls
7. Test with tiles having different slot counts (3, 5, 7)
8. Test keyboard navigation through slots
9. Test with screen reader for grid structure

---

## Phase 4: QuickActionsBar Removal

**Goal**: Remove QuickActionsBar component and relocate Build button

**Estimated Time**: 15 minutes

**Prerequisites**:

- ✅ Phase 2 or 3 complete (new panels in place)

### Step 1: Remove QuickActionsBar Import

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Delete line 13**:

```typescript
// ❌ DELETE THIS LINE
import QuickActionsBar from './QuickActionsBar.svelte';
```

### Step 2: Remove QuickActionsBar Usage

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Find and delete** (likely around line 350-360):

```svelte
<!-- ❌ DELETE THIS ENTIRE BLOCK -->
<QuickActionsBar
	{settlementId}
	onBuild={onOpenBuildMenu}
	onTrade={() => {}}
	onResearch={() => {}}
	onDiplomacy={() => {}}
	onSettings={() => (settingsOpen = true)}
/>
```

### Step 3: Add Build Button to Header

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Find the dashboard header** (likely around line 300-320):

**Add Build button**:

```svelte
<header class="flex items-center justify-between mb-6">
	<div class="flex items-center gap-4">
		<h2 class="h2">{settlementName}</h2>
		<!-- Settings button (already exists) -->
		<button
			type="button"
			class="btn btn-sm variant-ghost-surface"
			onclick={() => (settingsOpen = true)}
			aria-label="Settlement settings"
		>
			⚙️ Settings
		</button>
	</div>

	<!-- ✅ NEW: Build button in header -->
	<button
		type="button"
		class="btn variant-filled-primary"
		onclick={onOpenBuildMenu}
		aria-label="Open build menu"
	>
		🏗️ Build
	</button>
</header>
```

### Step 4: Delete QuickActionsBar.svelte File

**File**: `client/src/lib/components/game/QuickActionsBar.svelte`

**Action**: Delete entire file (184 lines)

```powershell
# PowerShell command
Remove-Item "c:\code\uncharted-lands\client\src\lib\components\game\QuickActionsBar.svelte"
```

### Step 5: Test Phase 4

**Testing Checklist**:

- [ ] QuickActionsBar no longer visible
- [ ] Build button appears in dashboard header
- [ ] Build button opens build menu correctly
- [ ] Settings button still works
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Layout looks clean without QuickActionsBar
- [ ] Keyboard navigation works (Tab to Build button, Enter to activate)

**Manual Test Scenario**:

1. Navigate to settlement detail page
2. Verify QuickActionsBar is gone
3. Verify Build button in header
4. Click Build button and verify menu opens
5. Click Settings button and verify modal opens
6. Test keyboard navigation

---

## Testing & Validation

### Full Integration Test (All Phases)

**Prerequisites**:

- ✅ All phases complete
- ✅ Development server running (`npm run dev`)

**Test Scenario 1: New Settlement**

1. Create new settlement
2. Verify empty states for buildings and extractors
3. Click "Add Extractor" on empty slot
4. Build first extractor
5. Verify extractor appears in correct slot
6. Build first building
7. Verify building appears in list

**Test Scenario 2: Existing Settlement**

1. Navigate to settlement with multiple buildings and extractors
2. Verify buildings list shows all buildings
3. Verify extractors grid groups by tile
4. Verify slot counts match tile.plotSlots
5. Click Upgrade on building
6. Verify API call succeeds
7. Verify real-time update (Socket.IO)
8. Click Repair on damaged structure
9. Verify API call succeeds
10. Click Demolish on structure
11. Confirm and verify deletion

**Test Scenario 3: Accessibility**

1. Navigate with keyboard only (Tab, Enter, Space)
2. Verify all interactive elements reachable
3. Verify focus indicators visible
4. Use screen reader (NVDA/JAWS)
5. Verify announcements for building/extractor info
6. Verify grid structure announced correctly
7. Verify action buttons have proper labels

**Test Scenario 4: Performance**

1. Create settlement with 50+ buildings
2. Verify list renders without lag
3. Create settlement with 20+ tiles (100+ extractors)
4. Verify grid renders without lag
5. Check browser DevTools Performance tab
6. Verify no memory leaks

### Automated Tests (Recommended)

**E2E Tests** (Playwright):

```typescript
// tests/e2e/settlement-structures.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Settlement Structures UI', () => {
	test.beforeEach(async ({ page }) => {
		// Login and navigate to settlement
		await page.goto('/game/settlements/test-settlement-id');
	});

	test('should display buildings list', async ({ page }) => {
		const buildingsList = page.locator('[aria-labelledby="buildings-heading"]');
		await expect(buildingsList).toBeVisible();

		const buildings = buildingsList.locator('li');
		await expect(buildings).toHaveCount(5); // Adjust expected count
	});

	test('should display extractors grid', async ({ page }) => {
		const extractorsGrid = page.locator('[aria-labelledby="extractors-heading"]');
		await expect(extractorsGrid).toBeVisible();

		const tiles = extractorsGrid.locator('[role="listitem"]');
		await expect(tiles).toHaveCount(3); // Adjust expected count
	});

	test('should upgrade building', async ({ page }) => {
		const upgradeButton = page.locator('button:has-text("Upgrade to Level")').first();
		await upgradeButton.click();

		// Verify API call
		const response = await page.waitForResponse(
			(resp) => resp.url().includes('/structures/') && resp.url().includes('/upgrade')
		);
		expect(response.ok()).toBeTruthy();
	});

	test('should add extractor to empty slot', async ({ page }) => {
		const emptySlot = page.locator('button:has-text("Add Extractor")').first();
		await emptySlot.click();

		// Verify build menu opens
		const buildMenu = page.locator('[aria-label="Build menu"]');
		await expect(buildMenu).toBeVisible();
	});

	test('should be keyboard navigable', async ({ page }) => {
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');

		const focusedElement = page.locator(':focus');
		await expect(focusedElement).toHaveAttribute('type', 'button');
	});
});
```

---

## Troubleshooting

### Issue 1: "structures is not defined"

**Symptom**: TypeScript error in SettlementDashboard.svelte

**Solution**: Ensure `settlementStructures` prop is passed from +page.server.ts:

```typescript
// +page.server.ts
return {
	settlement,
	structures,
	settlementStructures, // ✅ Must be present
	lastUpdate: new Date().toISOString()
};
```

### Issue 2: "tilePlotSlots is undefined"

**Symptom**: All tiles showing 5 slots (default) instead of actual count

**Solution**: Verify backend endpoint includes tile relation (Option A) or fetch tiles separately (Option B):

```typescript
// Check endpoint response
const structures = await fetch(`${API_URL}/structures/by-settlement/${settlementId}`);
const data = await structures.json();
console.log('First extractor:', data[0]); // Should have tilePlotSlots field
```

### Issue 3: "Actions menu doesn't close"

**Symptom**: Actions menu stays open when clicking outside

**Solution**: Ensure `svelte:window` click handler is present:

```svelte
<!-- ExtractorsGridPanel.svelte -->
<svelte:window onclick={handleClickOutside} />
```

### Issue 4: "Grid layout broken"

**Symptom**: Slots not aligning correctly or overlapping

**Solution**: Verify CSS grid template:

```svelte
<div
	class="grid gap-2"
	style="grid-template-columns: repeat({Math.min(slotCount, 5)}, minmax(0, 1fr));"
>
```

**Note**: `Math.min(slotCount, 5)` ensures max 5 columns. Adjust if allowing more.

### Issue 5: "API calls fail with 401 Unauthorized"

**Symptom**: Upgrade/Repair/Demolish buttons fail

**Solution**: Ensure `credentials: 'include'` in fetch calls:

```typescript
const response = await fetch(`${API_URL}/structures/${id}/upgrade`, {
	method: 'POST',
	credentials: 'include' // ✅ Required for session cookies
});
```

### Issue 6: "Buildings list empty but extractors show"

**Symptom**: Buildings list shows "No buildings yet" but extractors are visible

**Solution**: Check category filtering:

```typescript
// SettlementDashboard.svelte
const buildings = $derived(settlementStructures.filter((s) => s.category === 'BUILDING'));

const extractors = $derived(settlementStructures.filter((s) => s.category === 'EXTRACTOR'));
```

**Verify API response**:

```javascript
console.log('Structures:', settlementStructures);
console.log('Categories:', settlementStructures.map((s) => s.category));
```

### Issue 7: "Keyboard navigation not working"

**Symptom**: Tab key doesn't move focus, Enter doesn't activate

**Solution**: Ensure `tabindex` and `onkeydown` handlers present:

```svelte
<button
	type="button"
	tabindex={0}
	onkeydown={(e) => handleKeydown(e, () => action())}
>
	Action
</button>
```

### Issue 8: "Screen reader not announcing grid"

**Symptom**: NVDA/JAWS doesn't read grid structure

**Solution**: Verify ARIA attributes:

```svelte
<div
	role="grid"
	aria-label="Extractor slots for tile {tileId}"
>
	{#each slots as slot}
		<div role="gridcell" aria-label="{slot.name}">
			<!-- Content -->
		</div>
	{/each}
</div>
```

---

## Completion Checklist

### Phase 2 Complete ✅

- [ ] `BuildingsListPanel.svelte` created
- [ ] Component imported in `SettlementDashboard.svelte`
- [ ] Action handlers added (upgrade, repair, demolish)
- [ ] `API_URL` imported
- [ ] Buildings list renders with real data
- [ ] Empty state works
- [ ] Health color coding works
- [ ] Modifiers toggle works
- [ ] Action buttons call handlers
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Manual tests pass

### Phase 3 Complete ✅

- [ ] `ExtractorsGridPanel.svelte` created
- [ ] Component imported in `SettlementDashboard.svelte`
- [ ] Action handlers added (add, upgrade, repair, demolish)
- [ ] Backend endpoint modified (if Option A) OR tiles fetched separately (if Option B)
- [ ] `SettlementStructure` interface updated with `tilePlotSlots`
- [ ] Extractors grouped by tile correctly
- [ ] Dynamic slot count works (not hardcoded 5)
- [ ] Empty slots clickable
- [ ] Filled slots show actions menu
- [ ] Actions menu closes on outside click
- [ ] Grid layout responsive to slot count
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Manual tests pass
- [ ] `StructureGridPanel` import removed
- [ ] Old mock structures data removed

### Phase 4 Complete ✅

- [ ] `QuickActionsBar` import removed from `SettlementDashboard.svelte`
- [ ] `<QuickActionsBar>` usage removed
- [ ] Build button added to dashboard header
- [ ] `QuickActionsBar.svelte` file deleted
- [ ] Build button works correctly
- [ ] Settings button still works
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Manual tests pass

### All Phases Complete ✅

- [ ] Full integration test passed
- [ ] Accessibility test passed
- [ ] Performance test passed
- [ ] E2E tests written (optional but recommended)
- [ ] Documentation updated
- [ ] Code reviewed
- [ ] Git committed with clear message
- [ ] Deployed to development/staging
- [ ] User acceptance testing complete

---

## Next Steps After Phase 2-4

**Optional Enhancements**:

1. **Toast Notifications**: Replace `// TODO: Show toast` with actual toast component
2. **Confirmation Modals**: Replace `confirm()` with custom modal component
3. **Loading States**: Add loading spinners during API calls
4. **Error Boundaries**: Wrap panels in error boundaries for graceful failures
5. **Optimistic Updates**: Update UI immediately, rollback on error
6. **Animations**: Add enter/exit animations for list items
7. **Filtering/Sorting**: Add filters for building/extractor types
8. **Search**: Add search bar for large structure lists
9. **Bulk Actions**: Select multiple structures for batch operations
10. **Drag & Drop**: Reorder buildings in list (cosmetic only)

**Phase 5 (Alerts System)**:

- Create `AlertsMarquee.svelte` component
- Create `AlertsDrawer.svelte` component
- Remove standalone `AlertsPanel.svelte`
- Integrate with header/layout

**Future Considerations**:

- Mobile optimization (touch gestures, responsive grids)
- Dark mode refinements
- Internationalization (i18n)
- Unit tests for derived variables and handlers
- Storybook documentation for components

---

**Good luck with implementation! 🚀**

**Estimated Total Time**: 5.25 hours (2h + 3h + 15min)  
**Recommended Order**: Phase 2 → Phase 3 → Phase 4 (or Phase 4 first as quick win)

**Questions?** Refer to:

- Phase 1 implementation in `SettlementDashboard.svelte`
- Existing panel components in `client/src/lib/components/game/panels/`
- Skeleton UI documentation: https://skeleton.dev
- Svelte 5 runes: https://svelte.dev/docs/svelte/what-are-runes
