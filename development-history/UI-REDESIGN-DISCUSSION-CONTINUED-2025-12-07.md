# UI/UX Redesign Discussion (Continued) - December 7, 2025

> **Purpose**: Continued discussion with clarified design decisions
> **Status**: Planning Phase - Ready for Implementation
> **Priority**: High - User feedback incorporated

---

## User Feedback Summary

1. ✅ **Backend Endpoint**: Structures endpoint does **NOT exist yet**
   - Need to create: `GET /api/settlements/:id/structures`
   - Returns: Array of placed structures (buildings + extractors with tileId/slotPosition)

2. ✅ **Structure Display Decision**: Buildings (list) vs Extractors (grid)
   - **Buildings** (non-extractors) → Detailed vertical list
   - **Extractors** → Tile-based grid (5 slots per tile, click to add/manage)

3. ✅ **Quick Actions Bar**: Remove entirely
   - Not necessary for current UI
   - Actions moved to context-appropriate locations

4. ✅ **Alerts Panel**: Redesign completely
   - Replace current standalone panel with new design

---

## 1. Backend: Create Structures Endpoint

### API Specification

**Endpoint**: `GET /api/settlements/:id/structures`

**Location**: `server/src/api/routes/structures.ts` (add new route)

**Response**:

```typescript
{
  buildings: Array<{
    id: string;
    structureId: string; // FK to master structure definition
    settlementId: string;
    level: number;
    health: number; // 0-100 (disaster damage)
    
    // From master structure definition
    name: string; // "House", "Workshop", "Town Hall", etc.
    category: "BUILDING";
    tier: number; // 1, 2, 3
    description: string;
    
    // Modifiers
    modifiers: Array<{
      id: string;
      name: string; // "Housing Capacity", "Production Bonus", etc.
      description: string;
      value: number;
    }>;
  }>;
  
  extractors: Array<{
    id: string;
    structureId: string;
    settlementId: string;
    tileId: string; // Which tile it's on
    slotPosition: number; // 0-4 (which slot on the tile)
    level: number;
    health: number;
    
    // From master structure definition
    name: string; // "Farm", "Mine", "Lumber Mill", etc.
    category: "EXTRACTOR";
    tier: number;
    extractorType: "FARM" | "LUMBER_MILL" | "QUARRY" | "MINE" | "FISHING_DOCK";
    
    // Tile info (for display)
    tile: {
      id: string;
      x: number;
      y: number;
      biome: string;
      // Resource qualities (for production calculation)
      foodQuality: number;
      waterQuality: number;
      woodQuality: number;
      stoneQuality: number;
      oreQuality: number;
    };
  }>;
  
  // Grouped by tile for easy rendering
  extractorsByTile: Map<string, Array<{
    slotPosition: number;
    extractor: Extractor | null; // null if slot empty
  }>>;
}
```

**Implementation**:

```typescript
// Add to server/src/api/routes/structures.ts

/**
 * GET /api/settlements/:settlementId/structures
 * Get all structures in a settlement, categorized by type
 */
router.get('/settlements/:settlementId/structures', authenticate, async (req, res) => {
  try {
    const { settlementId } = req.params;
    
    // Verify settlement exists and user owns it
    const settlement = await db.query.settlements.findFirst({
      where: eq(settlements.id, settlementId),
    });
    
    if (!settlement) {
      return res.status(404).json({ error: 'Settlement not found' });
    }
    
    if (!req.user || settlement.playerProfileId !== req.user.profileId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    // Fetch all structures with master definitions
    const allStructures = await db.query.settlementStructures.findMany({
      where: eq(settlementStructures.settlementId, settlementId),
      with: {
        structure: true, // Master structure definition
        modifiers: true,
        tile: true, // For extractors
      },
    });
    
    // Categorize structures
    const buildings = [];
    const extractors = [];
    const extractorsByTile = new Map();
    
    for (const structure of allStructures) {
      const masterDef = structure.structure;
      
      const baseStructure = {
        id: structure.id,
        structureId: structure.structureId,
        settlementId: structure.settlementId,
        level: structure.level,
        health: structure.health,
        name: masterDef.name,
        category: masterDef.category,
        tier: masterDef.tier,
        description: masterDef.description,
        modifiers: structure.modifiers || [],
      };
      
      if (masterDef.category === 'BUILDING') {
        buildings.push(baseStructure);
      } else if (masterDef.category === 'EXTRACTOR') {
        const extractor = {
          ...baseStructure,
          tileId: structure.tileId,
          slotPosition: structure.slotPosition,
          extractorType: masterDef.extractorType,
          tile: structure.tile ? {
            id: structure.tile.id,
            x: structure.tile.x,
            y: structure.tile.y,
            biome: structure.tile.biome,
            foodQuality: structure.tile.foodQuality,
            waterQuality: structure.tile.waterQuality,
            woodQuality: structure.tile.woodQuality,
            stoneQuality: structure.tile.stoneQuality,
            oreQuality: structure.tile.oreQuality,
          } : null,
        };
        
        extractors.push(extractor);
        
        // Group by tile
        if (structure.tileId) {
          if (!extractorsByTile.has(structure.tileId)) {
            extractorsByTile.set(structure.tileId, []);
          }
          extractorsByTile.get(structure.tileId).push({
            slotPosition: structure.slotPosition,
            extractor,
          });
        }
      }
    }
    
    return res.json({
      buildings,
      extractors,
      extractorsByTile: Object.fromEntries(extractorsByTile),
    });
  } catch (error) {
    logger.error('[API] Failed to fetch settlement structures', { error, settlementId: req.params.settlementId });
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});
```

**Effort**: 30 minutes

---

## 2. Buildings List Panel (Redesign)

### Component: `BuildingsListPanel.svelte`

**Purpose**: Display all non-extractor structures in a detailed vertical list

**Visual Design**:

```
┌─────────────────────────────────────────────────────────────┐
│ 🏘️ Buildings (12)                                  [+ Build] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 🏠 House #1                   Level 3     HP: 100%    │ │
│  │ Tier 1 • Provides housing for 15 people               │ │
│  │                                                        │ │
│  │ Modifiers:                                             │ │
│  │  • Housing Capacity: +15                               │ │
│  │  • Happiness Bonus: +5                                 │ │
│  │                                                        │ │
│  │ [Upgrade to Level 4] [Repair] [Demolish]              │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 🏗️ Workshop                  Level 2     HP: 85%     │ │
│  │ Tier 2 • Enables structure upgrades and repairs       │ │
│  │                                                        │ │
│  │ Modifiers:                                             │ │
│  │  • Construction Speed: +10%                            │ │
│  │  • Upgrade Cost Reduction: -5%                         │ │
│  │                                                        │ │
│  │ [Upgrade to Level 3] [Repair (120 🪵, 80 🪨)]         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 🏛️ Town Hall                Level 1     HP: 100%     │ │
│  │ Tier 3 • Unlocks advanced features and governance     │ │
│  │                                                        │ │
│  │ Modifiers:                                             │ │
│  │  • Settlement Tier: Village                            │ │
│  │  • Max Population: +100                                │ │
│  │                                                        │ │
│  │ [Upgrade to Level 2 (🪵 500, 🪨 400, ⛏️ 200)]        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ... (9 more buildings)                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Code Implementation**:

```svelte
<script lang="ts">
  /**
   * Buildings List Panel
   * Displays all non-extractor structures in detailed list view
   */
  
  interface Building {
    id: string;
    name: string;
    tier: number;
    level: number;
    health: number; // 0-100
    description: string;
    modifiers: Array<{
      name: string;
      description: string;
      value: number;
    }>;
  }
  
  interface Props {
    settlementId: string;
    buildings: Building[];
    onBuild?: () => void;
    onUpgrade?: (buildingId: string) => void;
    onRepair?: (buildingId: string) => void;
    onDemolish?: (buildingId: string) => void;
  }
  
  let { 
    settlementId, 
    buildings = [],
    onBuild,
    onUpgrade,
    onRepair,
    onDemolish
  }: Props = $props();
  
  // Health status
  function getHealthStatus(health: number) {
    if (health >= 95) return { label: 'Pristine', color: 'text-success-600 dark:text-success-400' };
    if (health >= 80) return { label: 'Excellent', color: 'text-success-600 dark:text-success-400' };
    if (health >= 60) return { label: 'Good', color: 'text-warning-600 dark:text-warning-400' };
    if (health >= 40) return { label: 'Damaged', color: 'text-error-600 dark:text-error-400' };
    if (health >= 20) return { label: 'Poor', color: 'text-error-600 dark:text-error-400' };
    if (health > 0) return { label: 'Critical', color: 'text-error-600 dark:text-error-400 font-bold' };
    return { label: 'Destroyed', color: 'text-surface-400 dark:text-surface-500' };
  }
  
  // Building icons
  function getBuildingIcon(name: string): string {
    const icons: Record<string, string> = {
      'House': '🏠',
      'Workshop': '🏗️',
      'Town Hall': '🏛️',
      'Warehouse': '📦',
      'Marketplace': '🏪',
      'Research Lab': '🔬',
      'Hospital': '🏥',
      'Library': '📚',
    };
    return icons[name] || '🏘️';
  }
  
  // Tier label
  function getTierLabel(tier: number): string {
    return `Tier ${tier}`;
  }
  
  // Needs repair?
  function needsRepair(health: number): boolean {
    return health < 100;
  }
</script>

<section
  class="rounded-lg bg-surface-50 dark:bg-surface-900 shadow-md border border-surface-200 dark:border-surface-700 p-4"
  aria-labelledby="buildings-heading"
>
  <header class="mb-4 border-b border-surface-200 dark:border-surface-700 pb-3 flex items-center justify-between">
    <h2 id="buildings-heading" class="text-lg font-semibold text-surface-900 dark:text-surface-50">
      🏘️ Buildings ({buildings.length})
    </h2>
    {#if onBuild}
      <button
        onclick={onBuild}
        class="px-4 py-2 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        + Build
      </button>
    {/if}
  </header>
  
  <div class="flex flex-col gap-4">
    {#if buildings.length === 0}
      <div class="text-center py-8">
        <p class="text-surface-600 dark:text-surface-400">
          No buildings yet. Click "+ Build" to get started!
        </p>
      </div>
    {:else}
      {#each buildings as building (building.id)}
        {@const healthStatus = getHealthStatus(building.health)}
        <div 
          class="rounded-lg bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 p-4 hover:border-primary-300 dark:hover:border-primary-600 transition-colors"
        >
          <!-- Header -->
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
              <span class="text-2xl" aria-hidden="true">{getBuildingIcon(building.name)}</span>
              <div>
                <h3 class="text-base font-semibold text-surface-900 dark:text-surface-50">
                  {building.name}
                </h3>
                <p class="text-xs text-surface-600 dark:text-surface-400">
                  {getTierLabel(building.tier)} • {building.description}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-3 text-sm">
              <span class="text-surface-700 dark:text-surface-300">
                Level {building.level}
              </span>
              <span class={healthStatus.color}>
                HP: {building.health}% {healthStatus.label}
              </span>
            </div>
          </div>
          
          <!-- Modifiers -->
          {#if building.modifiers.length > 0}
            <div class="mb-3">
              <h4 class="text-xs font-semibold text-surface-700 dark:text-surface-300 mb-2">
                Modifiers:
              </h4>
              <ul class="space-y-1">
                {#each building.modifiers as modifier}
                  <li class="text-sm text-surface-600 dark:text-surface-400">
                    • {modifier.name}: 
                    <span class="font-medium text-surface-900 dark:text-surface-50">
                      {modifier.value > 0 ? '+' : ''}{modifier.value}
                    </span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
          
          <!-- Actions -->
          <div class="flex gap-2 flex-wrap">
            {#if onUpgrade}
              <button
                onclick={() => onUpgrade?.(building.id)}
                class="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded text-sm font-medium transition-colors"
              >
                Upgrade to Level {building.level + 1}
              </button>
            {/if}
            
            {#if needsRepair(building.health) && onRepair}
              <button
                onclick={() => onRepair?.(building.id)}
                class="px-3 py-1.5 bg-warning-500 hover:bg-warning-600 dark:bg-warning-600 dark:hover:bg-warning-700 text-white rounded text-sm font-medium transition-colors"
              >
                Repair
              </button>
            {/if}
            
            {#if onDemolish}
              <button
                onclick={() => onDemolish?.(building.id)}
                class="px-3 py-1.5 bg-error-500 hover:bg-error-600 dark:bg-error-600 dark:hover:bg-error-700 text-white rounded text-sm font-medium transition-colors"
              >
                Demolish
              </button>
            {/if}
          </div>
        </div>
      {/each}
    {/if}
  </div>
</section>
```

---

## 3. Extractors Grid Panel (Redesign)

### Component: `ExtractorsGridPanel.svelte`

**Purpose**: Display all tiles with their 5 extractor slots, allowing click-to-build/manage

**Visual Design**:

```
┌──────────────────────────────────────────────────────────────┐
│ ⛏️ Extractors by Tile                              [Claim Tile]│
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Tile (10, 15) • Grassland • Food: 85, Wood: 60             │
│  ┌──────┬──────┬──────┬──────┬──────┐                       │
│  │ 🌾   │ 🌾   │ +    │ +    │ +    │  [Slot 0-4]           │
│  │ L2   │ L1   │      │      │      │                       │
│  │ 95%  │ 100% │      │      │      │                       │
│  └──────┴──────┴──────┴──────┴──────┘                       │
│                                                              │
│  Tile (12, 16) • Forest • Wood: 95, Stone: 40               │
│  ┌──────┬──────┬──────┬──────┬──────┐                       │
│  │ 🪵   │ 🪵   │ 🪵   │ +    │ +    │                       │
│  │ L3   │ L2   │ L1   │      │      │                       │
│  │ 88%  │ 100% │ 100% │      │      │                       │
│  └──────┴──────┴──────┴──────┴──────┘                       │
│                                                              │
│  Tile (8, 12) • Mountain • Stone: 90, Ore: 80               │
│  ┌──────┬──────┬──────┬──────┬──────┐                       │
│  │ 🪨   │ ⛏️   │ +    │ +    │ +    │                       │
│  │ L1   │ L1   │      │      │      │                       │
│  │ 100% │ 100% │      │      │      │                       │
│  └──────┴──────┴──────┴──────┴──────┘                       │
│                                                              │
│  ... (more tiles)                                            │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

**Interaction Flow**:

1. **Click empty slot (+)**: Opens build menu (filtered to extractors only)
2. **Click filled slot**: Opens extractor details modal with:
   - Structure name, level, health
   - Production rate (calculated from tile quality)
   - Actions: Upgrade, Repair, Demolish

**Code Implementation**:

```svelte
<script lang="ts">
  /**
   * Extractors Grid Panel
   * Displays tiles with 5-slot grids for extractor placement
   */
  
  interface Tile {
    id: string;
    x: number;
    y: number;
    biome: string;
    foodQuality: number;
    waterQuality: number;
    woodQuality: number;
    stoneQuality: number;
    oreQuality: number;
  }
  
  interface Extractor {
    id: string;
    name: string;
    extractorType: string;
    level: number;
    health: number;
    slotPosition: number;
    tile: Tile;
  }
  
  interface TileWithSlots {
    tile: Tile;
    slots: Array<Extractor | null>; // 5 slots, null if empty
  }
  
  interface Props {
    settlementId: string;
    extractorsByTile: TileWithSlots[];
    onBuildExtractor?: (tileId: string, slotPosition: number) => void;
    onManageExtractor?: (extractorId: string) => void;
    onClaimTile?: () => void;
  }
  
  let { 
    settlementId, 
    extractorsByTile = [],
    onBuildExtractor,
    onManageExtractor,
    onClaimTile
  }: Props = $props();
  
  // Extractor icons
  function getExtractorIcon(type: string): string {
    const icons: Record<string, string> = {
      'FARM': '🌾',
      'LUMBER_MILL': '🪵',
      'QUARRY': '🪨',
      'MINE': '⛏️',
      'FISHING_DOCK': '🎣',
    };
    return icons[type] || '⚙️';
  }
  
  // Health color
  function getHealthColor(health: number): string {
    if (health >= 80) return 'text-success-600 dark:text-success-400';
    if (health >= 40) return 'text-warning-600 dark:text-warning-400';
    return 'text-error-600 dark:text-error-400';
  }
  
  // Tile quality display
  function getTileQualities(tile: Tile): string {
    const qualities = [];
    if (tile.foodQuality > 0) qualities.push(`Food: ${tile.foodQuality}`);
    if (tile.waterQuality > 0) qualities.push(`Water: ${tile.waterQuality}`);
    if (tile.woodQuality > 0) qualities.push(`Wood: ${tile.woodQuality}`);
    if (tile.stoneQuality > 0) qualities.push(`Stone: ${tile.stoneQuality}`);
    if (tile.oreQuality > 0) qualities.push(`Ore: ${tile.oreQuality}`);
    return qualities.join(', ');
  }
</script>

<section
  class="rounded-lg bg-surface-50 dark:bg-surface-900 shadow-md border border-surface-200 dark:border-surface-700 p-4"
  aria-labelledby="extractors-heading"
>
  <header class="mb-4 border-b border-surface-200 dark:border-surface-700 pb-3 flex items-center justify-between">
    <h2 id="extractors-heading" class="text-lg font-semibold text-surface-900 dark:text-surface-50">
      ⛏️ Extractors by Tile
    </h2>
    {#if onClaimTile}
      <button
        onclick={onClaimTile}
        class="px-4 py-2 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        Claim Tile
      </button>
    {/if}
  </header>
  
  <div class="flex flex-col gap-6">
    {#if extractorsByTile.length === 0}
      <div class="text-center py-8">
        <p class="text-surface-600 dark:text-surface-400">
          No tiles claimed yet. Click "Claim Tile" to expand your settlement!
        </p>
      </div>
    {:else}
      {#each extractorsByTile as { tile, slots } (tile.id)}
        <div class="rounded-lg bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 p-4">
          <!-- Tile Info -->
          <div class="mb-3">
            <h3 class="text-sm font-semibold text-surface-900 dark:text-surface-50 mb-1">
              Tile ({tile.x}, {tile.y}) • {tile.biome}
            </h3>
            <p class="text-xs text-surface-600 dark:text-surface-400">
              {getTileQualities(tile)}
            </p>
          </div>
          
          <!-- 5-Slot Grid -->
          <div class="grid grid-cols-5 gap-2">
            {#each slots as extractor, slotIndex}
              {#if extractor}
                <!-- Filled Slot -->
                <button
                  onclick={() => onManageExtractor?.(extractor.id)}
                  class="aspect-square rounded-lg border-2 border-surface-300 dark:border-surface-600 bg-surface-100 dark:bg-surface-700 hover:border-primary-500 dark:hover:border-primary-400 transition-colors flex flex-col items-center justify-center p-2"
                  aria-label="Manage {extractor.name} Level {extractor.level}"
                >
                  <span class="text-2xl mb-1" aria-hidden="true">
                    {getExtractorIcon(extractor.extractorType)}
                  </span>
                  <span class="text-xs font-medium text-surface-900 dark:text-surface-50">
                    L{extractor.level}
                  </span>
                  <span class="text-xs {getHealthColor(extractor.health)}">
                    {extractor.health}%
                  </span>
                </button>
              {:else}
                <!-- Empty Slot -->
                <button
                  onclick={() => onBuildExtractor?.(tile.id, slotIndex)}
                  class="aspect-square rounded-lg border-2 border-dashed border-surface-300 dark:border-surface-600 bg-surface-50 dark:bg-surface-800 hover:border-primary-500 dark:hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950 transition-colors flex items-center justify-center"
                  aria-label="Build extractor in slot {slotIndex}"
                >
                  <span class="text-3xl text-surface-400 dark:text-surface-500">+</span>
                </button>
              {/if}
            {/each}
          </div>
        </div>
      {/each}
    {/if}
  </div>
</section>
```

---

## 4. Remove Quick Actions Bar

### Changes Required

**File**: `SettlementDashboard.svelte`

**Remove**:

```svelte
<!-- DELETE THIS SECTION -->
<QuickActionsBar 
  settlementId={settlement.id} 
  onOpenBuildMenu={handleOpenBuildMenu}
/>
```

**Reasoning**: Actions moved to context-appropriate locations:

- **Build** button → Buildings list header, Extractors grid header
- **Alerts** → New alerts marquee (see next section)
- **Collect** → Not needed (resources auto-collect via game loop)
- **Upgrade/Repair** → Individual structure cards in Buildings list and Extractor modals

---

## 5. New Alerts System (Redesign)

### Component: `AlertsMarquee.svelte`

**Purpose**: Scrolling critical alerts in header (visible site-wide)

**Visual Design**:

```
┌─────────────────────────────────────────────────────────────┐
│ UNCHARTED LANDS                                    [Profile]│
├─────────────────────────────────────────────────────────────┤
│ 🔴 CRITICAL: Food storage at 5% • Earthquake in 2h...      │
└─────────────────────────────────────────────────────────────┘
```

**Code Implementation**:

```svelte
<script lang="ts">
  /**
   * Alerts Marquee
   * Auto-scrolling critical alerts in site header
   * Only shows critical-severity alerts
   */
  
  import { alertsStore } from '$lib/stores/game/alerts.svelte';
  
  interface Props {
    settlementId: string;
  }
  
  let { settlementId }: Props = $props();
  
  // Only critical alerts
  const criticalAlerts = $derived(
    alertsStore.getAlerts(settlementId)
      .filter(alert => alert.severity === 'critical' && !alert.dismissed)
  );
  
  const hasAlerts = $derived(criticalAlerts.length > 0);
  
  // Auto-scroll state
  let isPaused = $state(false);
  
  function handleMouseEnter() {
    isPaused = true;
  }
  
  function handleMouseLeave() {
    isPaused = false;
  }
</script>

{#if hasAlerts}
  <div
    class="bg-error-600 dark:bg-error-700 text-white overflow-hidden"
    role="alert"
    aria-live="assertive"
    onmouseenter={handleMouseEnter}
    onmouseleave={handleMouseLeave}
  >
    <div class="marquee-container">
      <div class="marquee-content {isPaused ? 'paused' : ''}">
        {#each criticalAlerts as alert}
          <span class="marquee-item px-8">
            <span class="text-xl mr-2" aria-hidden="true">🔴</span>
            <span class="font-semibold">CRITICAL:</span>
            {alert.title} • {alert.message}
          </span>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
  .marquee-container {
    height: 2.5rem;
    display: flex;
    align-items: center;
  }
  
  .marquee-content {
    display: flex;
    white-space: nowrap;
    animation: scroll 20s linear infinite;
  }
  
  .marquee-content.paused {
    animation-play-state: paused;
  }
  
  .marquee-item {
    display: inline-flex;
    align-items: center;
  }
  
  @keyframes scroll {
    0% {
      transform: translateX(100%);
    }
    100% {
      transform: translateX(-100%);
    }
  }
</style>
```

### Component: `AlertsDrawer.svelte`

**Purpose**: Slide-in panel showing ALL alerts (click icon to open)

**Visual Design**:

```
┌─────────────────────────────────────────────────────────────┐
│                                                      [⚠️ (3)]│ ← Click icon
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  (Drawer slides in from right)                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Alerts (3)                                      [✕]  │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │                                                      │  │
│  │ 🔴 CRITICAL (1h ago)                                 │  │
│  │ Food storage at 5%                                   │  │
│  │ Your settlement is running out of food!             │  │
│  │ [View Storage] [Dismiss]                            │  │
│  │                                                      │  │
│  │ ⚠️ WARNING (2h ago)                                 │  │
│  │ Earthquake warning                                   │  │
│  │ Earthquake detected in 2 hours                       │  │
│  │ [Prepare] [Dismiss]                                 │  │
│  │                                                      │  │
│  │ ℹ️ INFO (3h ago)                                    │  │
│  │ Construction complete                                │  │
│  │ Your Farm has finished building                      │  │
│  │ [Dismiss]                                            │  │
│  │                                                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Code Implementation**:

```svelte
<script lang="ts">
  /**
   * Alerts Drawer
   * Slide-in panel showing all alerts (critical, warning, info)
   * Triggered by clicking alerts icon in header
   */
  
  import { alertsStore } from '$lib/stores/game/alerts.svelte';
  
  interface Props {
    settlementId: string;
    isOpen: boolean;
    onClose: () => void;
  }
  
  let { settlementId, isOpen = false, onClose }: Props = $props();
  
  // All alerts (sorted by severity)
  const alerts = $derived(
    alertsStore.getAlerts(settlementId)
      .filter(alert => !alert.dismissed)
      .sort((a, b) => {
        const severityOrder = { critical: 0, warning: 1, info: 2 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      })
  );
  
  const alertCount = $derived(alerts.length);
  
  // Severity icons
  function getSeverityIcon(severity: string): string {
    return severity === 'critical' ? '🔴' : severity === 'warning' ? '⚠️' : 'ℹ️';
  }
  
  // Severity label
  function getSeverityLabel(severity: string): string {
    return severity.toUpperCase();
  }
  
  // Time formatting
  function formatTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }
  
  // Dismiss alert
  function dismissAlert(alertId: string) {
    alertsStore.dismissAlert(settlementId, alertId);
  }
  
  // Close on Escape key
  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && isOpen) {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- Backdrop -->
{#if isOpen}
  <div
    class="fixed inset-0 bg-black/50 dark:bg-black/70 z-40 transition-opacity duration-300"
    onclick={onClose}
    aria-hidden="true"
  ></div>
{/if}

<!-- Drawer -->
<aside
  class="fixed top-0 right-0 h-full w-full sm:w-96 bg-surface-50 dark:bg-surface-900 shadow-2xl z-50 transform transition-transform duration-300 {isOpen ? 'translate-x-0' : 'translate-x-full'}"
  aria-labelledby="alerts-drawer-heading"
  aria-hidden={!isOpen}
>
  <header class="p-4 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
    <h2 id="alerts-drawer-heading" class="text-lg font-semibold text-surface-900 dark:text-surface-50">
      Alerts ({alertCount})
    </h2>
    <button
      onclick={onClose}
      aria-label="Close alerts"
      class="p-2 rounded-lg hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
    >
      ✕
    </button>
  </header>
  
  <div class="overflow-y-auto h-[calc(100%-4rem)] p-4">
    {#if alerts.length === 0}
      <div class="text-center py-12">
        <p class="text-surface-600 dark:text-surface-400">
          ✅ All clear! No active alerts.
        </p>
      </div>
    {:else}
      <div class="space-y-4">
        {#each alerts as alert (alert.id)}
          <div
            class="rounded-lg p-4 {alert.severity === 'critical'
              ? 'bg-error-50 dark:bg-error-950 border-l-4 border-error-500'
              : alert.severity === 'warning'
                ? 'bg-warning-50 dark:bg-warning-950 border-l-4 border-warning-500'
                : 'bg-primary-50 dark:bg-primary-950 border-l-4 border-primary-500'}"
          >
            <div class="flex items-start gap-3 mb-2">
              <span class="text-2xl shrink-0" aria-hidden="true">
                {getSeverityIcon(alert.severity)}
              </span>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2 mb-1">
                  <h3 class="text-sm font-semibold {alert.severity === 'critical'
                    ? 'text-error-900 dark:text-error-100'
                    : alert.severity === 'warning'
                      ? 'text-warning-900 dark:text-warning-100'
                      : 'text-primary-900 dark:text-primary-100'}">
                    {getSeverityLabel(alert.severity)}
                  </h3>
                  <time class="text-xs text-surface-600 dark:text-surface-400 shrink-0">
                    {formatTime(alert.timestamp)}
                  </time>
                </div>
                <p class="text-sm font-medium {alert.severity === 'critical'
                  ? 'text-error-900 dark:text-error-100'
                  : alert.severity === 'warning'
                    ? 'text-warning-900 dark:text-warning-100'
                    : 'text-primary-900 dark:text-primary-100'} mb-1">
                  {alert.title}
                </p>
                <p class="text-sm {alert.severity === 'critical'
                  ? 'text-error-800 dark:text-error-200'
                  : alert.severity === 'warning'
                    ? 'text-warning-800 dark:text-warning-200'
                    : 'text-primary-800 dark:text-primary-200'}">
                  {alert.message}
                </p>
              </div>
            </div>
            
            <div class="flex gap-2 mt-3">
              {#if alert.actionLabel && alert.actionHref}
                <a
                  href={alert.actionHref}
                  class="px-3 py-1.5 rounded text-sm font-medium {alert.severity === 'critical'
                    ? 'bg-error-600 hover:bg-error-700 text-white'
                    : alert.severity === 'warning'
                      ? 'bg-warning-600 hover:bg-warning-700 text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'} transition-colors"
                >
                  {alert.actionLabel}
                </a>
              {/if}
              <button
                onclick={() => dismissAlert(alert.id)}
                class="px-3 py-1.5 rounded text-sm font-medium bg-surface-200 hover:bg-surface-300 dark:bg-surface-700 dark:hover:bg-surface-600 text-surface-900 dark:text-surface-50 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</aside>
```

---

## Implementation Plan

### Phase 1: Backend (Day 1 - 30 min)

1. ✅ Create `GET /api/settlements/:id/structures` endpoint
2. ✅ Test endpoint returns correct data structure
3. ✅ Update `+page.server.ts` to fetch structures data

### Phase 2: Buildings List (Day 1 - 2 hours)

1. ✅ Create `BuildingsListPanel.svelte`
2. ✅ Integrate with buildings data from API
3. ✅ Wire up action handlers (upgrade, repair, demolish)
4. ✅ Test accessibility (keyboard navigation, screen readers)

### Phase 3: Extractors Grid (Day 2 - 3 hours)

1. ✅ Create `ExtractorsGridPanel.svelte`
2. ✅ Implement tile-based 5-slot grid layout
3. ✅ Wire up click handlers (build, manage)
4. ✅ Create extractor details modal
5. ✅ Test responsive layout (mobile vs desktop)

### Phase 4: Remove Quick Actions Bar (Day 2 - 15 min)

1. ✅ Remove `<QuickActionsBar>` from `SettlementDashboard.svelte`
2. ✅ Verify no regressions

### Phase 5: Alerts System (Day 3 - 3 hours)

1. ✅ Create `AlertsMarquee.svelte` for header
2. ✅ Create `AlertsDrawer.svelte` for detailed view
3. ✅ Add alerts icon to header with badge
4. ✅ Wire up open/close state management
5. ✅ Test auto-scroll, pause on hover, keyboard shortcuts

### Phase 6: Integration & Testing (Day 3 - 1 hour)

1. ✅ Update `SettlementDashboard.svelte` with new panels
2. ✅ Remove mock data completely
3. ✅ End-to-end testing (create settlement, build structures, view alerts)
4. ✅ Accessibility audit
5. ✅ Performance testing (60+ structures)

---

## Questions Resolved

1. ✅ **Backend endpoint exists?** No - need to create it (30 min task)
2. ✅ **Structure display split?** Yes - Buildings (list) vs Extractors (grid)
3. ✅ **Quick actions bar?** Remove completely
4. ✅ **Alerts design?** Marquee (critical) + Drawer (all alerts)

---

## Next Steps

**Ready to implement?** All design decisions made. Estimated time: **3 days total**.

**Start with**: Backend endpoint → Buildings list → Extractors grid → Alerts system

**Questions?** Let me know if you want to adjust any designs before I start coding!
