# Phase 1 Implementation Kickoff Message

I need to implement **Phase 1: Extend Server Config** from the Single Source of Truth Architecture.

**Context**: We're consolidating game configuration into a single source of truth pattern. Currently, display metadata (icons, colors, descriptions) is duplicated across 3+ client-side files. Phase 1 establishes the server-side foundation.

**Objective**: Extend `server/src/config/game-config.ts` with missing display configuration and ensure the API endpoint serves it.

---

## Phase 1 Tasks (2 hours estimated)

### Task 1.1: Add Biome Display Config

**File**: `server/src/config/game-config.ts`
**Action**: Add new export after existing config

```typescript
/**
 * Biome Display Configuration
 * Icons, colors, and descriptions for all biome types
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
    description: 'Arid wasteland with scarce water' 
  },
  MOUNTAIN: { 
    icon: '⛰️', 
    color: 'variant-soft-surface', 
    name: 'Mountain', 
    description: 'Rocky highlands rich in stone and ore' 
  },
  TUNDRA: { 
    icon: '🧊', 
    color: 'variant-soft-tertiary', 
    name: 'Tundra', 
    description: 'Frozen plains with harsh conditions' 
  },
  SWAMP: { 
    icon: '🌿', 
    color: 'variant-soft-secondary', 
    name: 'Swamp', 
    description: 'Wetlands with unique resources' 
  },
  COASTAL: { 
    icon: '🏖️', 
    color: 'variant-soft-primary', 
    name: 'Coastal', 
    description: 'Shoreline with access to fishing' 
  }
} as const;
```

---

### Task 1.2: Extend EXTRACTOR_TYPES with Icons/Descriptions

**File**: `server/src/config/game-config.ts`
**Action**: Add `icon`, `name`, and `description` fields to existing EXTRACTOR_TYPES

**Current state** (example):

```typescript
export const EXTRACTOR_TYPES = {
  FARM: { type: 'FARM', producedResource: 'FOOD' }
  // ...
}
```

**Target state**:

```typescript
export const EXTRACTOR_TYPES = {
  FARM: { 
    type: 'FARM', 
    producedResource: 'FOOD',
    icon: '🚜',
    name: 'Farm',
    description: 'Produces food from fertile soil'
  },
  LUMBER_MILL: {
    type: 'LUMBER_MILL',
    producedResource: 'WOOD',
    icon: '🪓',
    name: 'Lumber Mill',
    description: 'Harvests wood from forests'
  },
  QUARRY: {
    type: 'QUARRY',
    producedResource: 'STONE',
    icon: '⛏️',
    name: 'Quarry',
    description: 'Extracts stone from rocky terrain'
  },
  MINE: {
    type: 'MINE',
    producedResource: 'ORE',
    icon: '⚒️',
    name: 'Mine',
    description: 'Mines ore from underground deposits'
  },
  FISHING_DOCK: {
    type: 'FISHING_DOCK',
    producedResource: 'FOOD',
    icon: '🎣',
    name: 'Fishing Dock',
    description: 'Catches fish from water sources'
  }
  // Add more as needed based on current extractors
} as const;
```

---

### Task 1.3: Add Building Display Config

**File**: `server/src/config/game-config.ts`
**Action**: Add new export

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
} as const;
```

---

### Task 1.4: Update API Endpoint

**File**: `server/src/api/routes/config.ts`
**Action**: Verify GET /game endpoint includes new configs

**Expected response** (after changes):

```json
{
  "success": true,
  "data": {
    "production": { ... },
    "biomes": { ... },
    "resources": { ... },
    "extractors": { 
      "FARM": { 
        "type": "FARM", 
        "producedResource": "FOOD",
        "icon": "🚜",
        "name": "Farm",
        "description": "Produces food from fertile soil"
      }
    },
    "biomeDisplay": {
      "GRASSLAND": { "icon": "🌾", "color": "variant-soft-success", ... }
    },
    "buildingDisplay": {
      "TENT": { "icon": "⛺", "name": "Tent", ... }
    }
  }
}
```

---

## Pre-Implementation Checklist

Before starting, please:

1. Read `server/src/config/game-config.ts` (lines 1-100) to understand current structure
2. Read `server/src/api/routes/config.ts` to see how config is currently served
3. Check if there are existing icon/description fields I should preserve
4. Verify what extractor types currently exist beyond the 5 listed above

---

## Success Criteria

- [ ] BIOME_DISPLAY_CONFIG exported from game-config.ts (7 biomes)
- [ ] EXTRACTOR_TYPES has icon/name/description fields (all existing types)
- [ ] BUILDING_DISPLAY_CONFIG exported from game-config.ts (6+ buildings)
- [ ] GET /api/config/game returns new fields in response
- [ ] TypeScript compilation passes (`npm run build` in server/)
- [ ] API endpoint tested manually (curl/Postman)

---

## Questions to Address First

1. What extractor types currently exist in EXTRACTOR_TYPES? (I listed 5, but there may be more)
2. What building types exist beyond the 6 I listed?
3. Should I preserve any existing icon/description values, or replace all?
4. Does the API endpoint need cache headers updated for new fields?

Let's start by reading the current state of these files to plan the exact changes needed.

Additional context:

- Starting with Phase 1 only (lines 387-606 in the architecture doc)
- Please verify current file state before making changes
- I want to validate each task before moving to the next
