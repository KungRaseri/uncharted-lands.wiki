# Consolidated Phase Implementation (Reality-Based)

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
 * Biome Display Configuration
 * Icons, colors, and descriptions for UI rendering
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
```

**Task 1.2: Extend EXTRACTOR_TYPES with Icons/Descriptions**

**Edit**: `server/src/config/game-config.ts` (Extend existing EXTRACTOR_TYPES)

```typescript
/**
 * Extractor Types Configuration
 * EXTENDED: Added icon and description fields
 */
export const EXTRACTOR_TYPES = {
  FARM: { 
    type: 'FARM' as const, 
    producedResource: 'FOOD' as const,
    icon: '🚜',
    name: 'Farm',
    description: 'Cultivates crops for food production'
  },
  WELL: {  // ← NEW: Add missing WELL extractor
    type: 'WELL' as const,
    producedResource: 'WATER' as const,
    icon: '🕳️',
    name: 'Well',
    description: 'Extracts groundwater for settlement use'
  },
  LUMBER_MILL: { 
    type: 'LUMBER_MILL' as const, 
    producedResource: 'WOOD' as const,
    icon: '🪓',
    name: 'Lumber Mill',
    description: 'Processes trees into usable timber'
  },
  QUARRY: { 
    type: 'QUARRY' as const, 
    producedResource: 'STONE' as const,
    icon: '⛏️',
    name: 'Quarry',
    description: 'Extracts stone from rock formations'
  },
  MINE: { 
    type: 'MINE' as const, 
    producedResource: 'ORE' as const,
    icon: '⚒️',
    name: 'Mine',
    description: 'Digs deep for metallic minerals'
  },
  FISHING_DOCK: { 
    type: 'FISHING_DOCK' as const, 
    producedResource: 'FOOD' as const,
    icon: '🎣',
    name: 'Fishing Dock',
    description: 'Catches fish from nearby waters'
  },
  HUNTING_LODGE: { 
    type: 'HUNTING_LODGE' as const, 
    producedResource: 'PELTS' as const,
    icon: '🏹',
    name: 'Hunting Lodge',
    description: 'Tracks and harvests wildlife for pelts'
  },
  HERB_GARDEN: { 
    type: 'HERB_GARDEN' as const, 
    producedResource: 'HERBS' as const,
    icon: '🌿',
    name: 'Herb Garden',
    description: 'Cultivates medicinal and culinary herbs'
  }
} as const;
```

**Task 1.3: Add Building Display Config**

**Edit**: `server/src/config/game-config.ts` (Add new export)

```typescript
/**
 * Building Display Configuration
 * Icons and descriptions for non-extractor structures
 */
export const BUILDING_DISPLAY_CONFIG = {
  TENT: { icon: '⛺', name: 'Tent', description: 'Temporary shelter' },
  HOUSE: { icon: '🏠', name: 'House', description: 'Permanent housing' },
  WAREHOUSE: { icon: '🏚️', name: 'Warehouse', description: 'Resource storage' },
  TOWN_HALL: { icon: '🏛️', name: 'Town Hall', description: 'Administrative center' },
  WORKSHOP: { icon: '🛠️', name: 'Workshop', description: 'Crafting facility' },
  MARKETPLACE: { icon: '🏪', name: 'Marketplace', description: 'Trade hub' }
  // ... add more as needed
} as const;
```

**Task 1.4: Update API Endpoint**

**Edit**: `server/src/api/routes/config.ts` (Extend existing GET /game endpoint response)

```typescript
// Existing endpoint already returns game-config.ts exports
// Just verify it includes new BIOME_DISPLAY_CONFIG and BUILDING_DISPLAY_CONFIG
export default router.get('/game', (_req, res) => {
  try {
    res.json({
      success: true,
      data: {
        production: PRODUCTION_RATES,
        biomes: BIOME_EFFICIENCY,
        resources: RESOURCE_TYPES,
        extractors: EXTRACTOR_TYPES,  // ← Now includes icons/descriptions
        biomeDisplay: BIOME_DISPLAY_CONFIG,  // ← NEW
        buildingDisplay: BUILDING_DISPLAY_CONFIG  // ← NEW
      },
      version: '1.0.0',
      timestamp: Date.now()
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch config' });
  }
});
```

**Outcome**: Server config extended with missing display metadata, API already serves it

---

### Phase 2: Extend Client Utilities (1 hour)

**Current State**: `client/src/lib/utils/resource-production.ts` exists with 188 lines, provides:

- ✅ `getResourceIcon(type)`
- ✅ `getResourceName(type)`
- ✅ `getExtractorName(type)`

**What's Missing**:

- ❌ `getBiomeColor(type)`
- ❌ `getBiomeIcon(type)`
- ❌ `getExtractorIcon(type)`
- ❌ `getBuildingIcon(type)`

**Task 2.1: Add Biome Utilities**

**Edit**: `client/src/lib/utils/resource-production.ts` (Add after existing functions)

```typescript
/**
 * Get biome color class for Skeleton UI
 */
export function getBiomeColor(biomeType: string): string {
  if (!gameConfig.biomeDisplay) {
    return 'variant-soft-surface'; // Fallback
  }
  const biome = gameConfig.biomeDisplay[biomeType];
  return biome?.color || 'variant-soft-surface';
}

/**
 * Get biome icon emoji
 */
export function getBiomeIcon(biomeType: string): string {
  if (!gameConfig.biomeDisplay) {
    return '❓';
  }
  const biome = gameConfig.biomeDisplay[biomeType];
  return biome?.icon || '❓';
}

/**
 * Get biome human-readable name
 */
export function getBiomeName(biomeType: string): string {
  if (!gameConfig.biomeDisplay) {
    return biomeType;
  }
  const biome = gameConfig.biomeDisplay[biomeType];
  return biome?.name || biomeType;
}
```

**Task 2.2: Add Extractor Icon Utility**

**Edit**: `client/src/lib/utils/resource-production.ts`

```typescript
/**
 * Get extractor icon emoji
 */
export function getExtractorIcon(extractorType: string): string {
  if (!gameConfig.extractors) {
    return '🏗️'; // Fallback
  }
  const extractor = gameConfig.extractors[extractorType];
  return extractor?.icon || '🏗️';
}
```

**Task 2.3: Add Building Icon Utility**

**Edit**: `client/src/lib/utils/resource-production.ts`

```typescript
/**
 * Get building icon emoji
 */
export function getBuildingIcon(buildingType: string): string {
  if (!gameConfig.buildingDisplay) {
    return '🏗️'; // Fallback
  }
  const building = gameConfig.buildingDisplay[buildingType];
  return building?.icon || '🏗️';
}
```

**Outcome**: Client utilities extended with missing getter functions, all using existing gameConfig loader

---

### Phase 3: Update 2 Components (1 hour)

**Components Needing Migration**:

1. `ExtractorsGridPanel.svelte` - Uses deprecated `biomes.ts`
2. `ExtractorTypeSelector.svelte` - Uses deprecated `extractors.ts`

**Task 3.1: Migrate ExtractorsGridPanel**

**File**: `client/src/lib/components/game/panels/ExtractorsGridPanel.svelte`

**Changes**:

```diff
- import { getBiomeColor } from '$lib/config/biomes';
+ import { getBiomeColor, getBiomeIcon, getBiomeName } from '$lib/utils/resource-production';

  // In template:
- <h4 class="badge {getBiomeColor(group.biome)}">{group.biome}</h4>
+ <h4 class="badge {getBiomeColor(group.biome)}">
+   {getBiomeIcon(group.biome)} {getBiomeName(group.biome)}
+ </h4>
```

**Task 3.2: Migrate ExtractorTypeSelector**

**File**: `client/src/lib/components/game/modals/ExtractorTypeSelector.svelte`

**Changes**:

```diff
- import { getExtractorConfig } from '$lib/config/extractors';
+ import { getExtractorName, getExtractorIcon } from '$lib/utils/resource-production';

  let extractorOptions = $derived(() => {
    return availableExtractors.map(structure => {
-     const config = getExtractorConfig(structure.extractorType);
      return {
        value: structure.id,
-       label: config?.name || structure.name,
-       icon: config?.icon || '🏗️',
+       label: getExtractorName(structure.extractorType),
+       icon: getExtractorIcon(structure.extractorType),
        produces: structure.extractorType
      };
    });
  });
```

**Outcome**: 2 components migrated to use server-based utilities, no more local config imports

---

### Phase 4: Delete 3 Deprecated Files (5 minutes)

**Files to Delete**:

```plaintext
❌ client/src/lib/config/biomes.ts (44 lines)
❌ client/src/lib/config/extractors.ts (65 lines)
❌ client/src/lib/config/resources.ts (53 lines)
```

**Command**:

```powershell
# Verify no remaining imports (after Phase 3 migration)
Select-String -Path "client\src\**\*.svelte" -Pattern "from '\$lib/config/(biomes|extractors|resources)'"
# Should return empty

# Delete files
Remove-Item client\src\lib\config\biomes.ts
Remove-Item client\src\lib\config\extractors.ts
Remove-Item client\src\lib\config\resources.ts

# Verify TypeScript check passes
cd client; npm run check
```

**Outcome**: 162 lines of deprecated code removed, single source of truth enforced

---

### Phase 5: Audit 7 Utility Files (1 hour)

**Files to Audit** (from codebase audit findings):

1. `client/src/lib/utils/resource-production.ts` (188 lines) - ✅ Already verified correct
2. `client/src/lib/utils/production-formulas.ts` - Check for duplication
3. `client/src/lib/utils/resource-calculations.ts` - Check for duplication
4. `client/src/lib/utils/settlement-utils.ts` - Check if uses server config
5. `client/src/lib/utils/structure-utils.ts` - Check if uses server config
6. `client/src/lib/utils/biome-utils.ts` - Check if duplicates biomes.ts
7. `client/src/lib/utils/extractor-utils.ts` - Check if duplicates extractors.ts

**Audit Checklist per File**:

- [ ] Does it import from server config? (✅ Good)
- [ ] Does it duplicate hardcoded values? (❌ Bad)
- [ ] Does it use deprecated config files? (❌ Bad)
- [ ] Are there utility functions that should use new getBiomeColor/getExtractorIcon? (🔧 Fix)

**Action**: Review each file, refactor to use server config if needed

**Outcome**: All utilities verified to use single source of truth

---

### Phase 6: Testing & Validation (1 hour)

**Test 1: API Endpoint Validation**

```powershell
# Test /api/config/game endpoint includes new fields
Invoke-WebRequest -Uri "http://localhost:3001/api/config/game" | ConvertFrom-Json

# Expected new fields in response:
# biomeDisplay: { GRASSLAND: { icon, color, name, description }, ... }
# buildingDisplay: { TENT: { icon, name, description }, ... }
# extractors: { FARM: { type, producedResource, icon, name, description }, ... }
```

**Test 2: Client Utilities**

```typescript
// In browser console
import { getBiomeColor, getBiomeIcon, getExtractorIcon } from '$lib/utils/resource-production';

getBiomeColor('GRASSLAND'); // Should return 'variant-soft-success'
getBiomeIcon('GRASSLAND'); // Should return '🌾'
getExtractorIcon('FARM'); // Should return '🚜'
```

**Test 3: Component Rendering**

- [ ] ExtractorsGridPanel shows biome badges with correct colors/icons
- [ ] ExtractorTypeSelector shows extractor options with icons
- [ ] No "undefined" or "null" in UI
- [ ] No console errors about missing config

**Test 4: TypeScript Check**

```powershell
cd client
npm run check  # Should pass with no errors
```

**Test 5: No Regressions**

```powershell
cd client
npm run test:unit  # Run all unit tests
npm run test:e2e   # Run integration tests (if applicable)
```

**Outcome**: All tests passing, no regressions, new features working

---

### Timeline Summary

| Phase | Task | Effort | Dependencies |
|-------|------|--------|--------------|
| 1 | Extend server config | 2 hours | None |
| 2 | Extend client utilities | 1 hour | Phase 1 |
| 3 | Update 2 components | 1 hour | Phase 2 |
| 4 | Delete 3 deprecated files | 5 min | Phase 3 |
| 5 | Audit 7 utility files | 1 hour | Phase 3 |
| 6 | Testing & validation | 1 hour | All above |

**Total: 6 hours 5 minutes**

**Critical Path**: Phases 1→2→3→6 (5 hours linear work)

**Parallelizable**: Phases 4 and 5 can be done anytime after Phase 3

---
