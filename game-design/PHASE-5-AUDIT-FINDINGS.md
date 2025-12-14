# Phase 5: Utility File Audit - Findings Report

> **Purpose**: Identify hardcoded config values, deprecated imports, and consolidation opportunities  
> **Status**: 🔄 IN PROGRESS  
> **Started**: December 2025  
> **Progress**: 1/7 priority files complete

---

## Audit Scope

**Total Files**: 17 utility files in `client/src/lib/utils/`

**Priority Files** (7 critical files):

1. ✅ biome-matcher.ts - COMPLETE ✅ No action needed
2. ✅ tile-colors.ts - COMPLETE ⚠️ Under review (visualization constants)
3. ✅ settlement-suggestions.ts - COMPLETE 🔴 Recommend server config
4. ✅ production-calculator.ts - COMPLETE 🔴 Critical - must migrate
5. ✅ tile-tooltips.ts - COMPLETE ✅ No action needed
6. ✅ admin-terrain.ts - COMPLETE ✅ Acceptable admin-only
7. ✅ resource-production.ts - VERIFIED ✅ Already migrated (Phase 2)

**Non-Priority Files** (10 files - quick scan):
- admin-tooltips.ts, environment.ts, formatters.ts, logger.ts, navigation.ts
- region-stats.ts, region-tile-utils.ts, tile-grid-utils.ts, type-guards.ts, world-grid-utils.ts

---

## Findings Summary

### File 1: biome-matcher.ts ✅ COMPLETE

**Lines**: 111 total  
**Imports**: `$lib/data/biomes` (BIOMES array, BiomeDefinition type)

**Functions Exported**:
1. `findBiomeForTile(precipitation, temperature)` - Matches biome by precip/temp ranges
2. `normalizeValue(value, min, max)` - Normalize to 0-100
3. `normalizeNoiseValue(value, min, max)` - Normalize noise from [-1,1]
4. `getBiomeNameForPreview(elevation, precipitation, temperature)` - Synchronous biome name

**Data Source Analysis**:

**Client Data** (`$lib/data/biomes.ts` - 129 lines):
- 12 detailed scientific biomes with precipitation/temperature ranges:
  - TUNDRA, FOREST_BOREAL, FOREST_TEMPERATE_SEASONAL, FOREST_TROPICAL_SEASONAL
  - RAINFOREST_TEMPERATE, RAINFOREST_TROPICAL, WOODLAND, SHRUBLAND
  - SAVANNA, GRASSLAND_TEMPERATE, DESERT_COLD, DESERT_SUBTROPICAL
- Purpose: World generation preview biome matching
- Access: Synchronous (required for real-time preview)
- Data: Precipitation ranges (1-450), Temperature ranges (-10 to 32)

**Server Config** (`server/src/config/game-config.ts` - BIOME_DISPLAY_CONFIG):
- 8 simplified game biomes with display data:
  - GRASSLAND, FOREST, DESERT, MOUNTAIN, TUNDRA, SWAMP, COASTAL, OCEAN
- Purpose: Game UI display (icons, colors, descriptions)
- Access: Async via API
- Data: Icon, color (Skeleton UI variant), name, description

**Analysis**:

**✅ JUSTIFIED DUPLICATION** - These serve **different purposes**:

1. **Client biomes** (12): Scientific world generation matching
   - Used in world preview before generation
   - Requires synchronous access for real-time preview
   - Maps raw noise values to biome types
   - Detailed precipitation/temperature ranges

2. **Server biomes** (8): Game UI display config
   - Used during actual gameplay
   - Async access acceptable (cached in components)
   - Simple display data (icon, color, name, description)
   - Simplified for game balance

**Recommendation**: ✅ **KEEP AS-IS** - No consolidation needed

**Rationale**:
- Different data structures (ranges vs. display)
- Different access patterns (sync vs. async)
- Different purposes (preview vs. gameplay)
- Server simplified biomes may not match 1:1 with client scientific biomes
- Example: Client has FOREST_BOREAL, FOREST_TEMPERATE_SEASONAL, FOREST_TROPICAL_SEASONAL → Server has single FOREST

**Note**: The comment "matches server-side biome matching" refers to the **logic algorithm**, not the data source. Both client and server use the same matching algorithm (filter by ranges, fallback to precip-only, fallback to first).

**Issue Severity**: 🟢 **NONE** - Acceptable architectural separation

---

## Finding 2: tile-colors.ts - Extensive Hardcoded Visualization Data

**File**: `client/src/lib/utils/tile-colors.ts` (352 lines)

**Status**: ✅ COMPLETE

**Hardcoded Values**:

1. **BIOME_COLORS** - 12 RGB color mappings:
```typescript
export const BIOME_COLORS: Record<BiomeType, string> = {
  TUNDRA: 'rgb(220, 225, 240)',
  FOREST_BOREAL: 'rgb(45, 100, 60)',
  FOREST_TEMPERATE_SEASONAL: 'rgb(60, 130, 50)',
  FOREST_TROPICAL_SEASONAL: 'rgb(34, 139, 34)',
  RAINFOREST_TEMPERATE: 'rgb(0, 100, 0)',
  RAINFOREST_TROPICAL: 'rgb(0, 80, 0)',
  WOODLAND: 'rgb(139, 119, 101)',
  SHRUBLAND: 'rgb(189, 183, 107)',
  SAVANNA: 'rgb(218, 165, 32)',
  GRASSLAND_TEMPERATE: 'rgb(120, 180, 80)',
  DESERT_COLD: 'rgb(210, 180, 140)',
  DESERT_SUBTROPICAL: 'rgb(238, 214, 175)'
};
```

2. **TERRAIN_COLORS** - 12 terrain type hex colors for topographical view
3. **ELEVATION_THRESHOLDS** - 11 elevation breakpoints
4. **Color Gradient Functions** - Temperature and precipitation gradients

**Functions**: 10 visualization functions across 5 view modes (satellite, topographical, temperature, precipitation, political)

**Assessment**: ⚠️ **UNDER REVIEW**

**Options**:
- ✅ **Keep Client-Side**: Justified for UI performance (synchronous rendering)
- ⚠️ **Move to Server**: For centralized theming/customization
- 🔄 **Hybrid**: Default client schemes + optional server overrides

**Recommendation**: ⏸️ DEFERRED - Awaiting decision after complete audit

**Issue Severity**: 🟡 **LOW** - Visualization constants, no game balance impact

---

## Finding 3: settlement-suggestions.ts - Hardcoded Game Balance Thresholds

**File**: `client/src/lib/utils/settlement-suggestions.ts` (339 lines)

**Status**: ✅ COMPLETE

**Hardcoded Game Balance Thresholds**:

```typescript
// Resource critical: 3 hours until empty
if (hoursUntilEmpty < 3) { /* critical */ }

// Storage warning: 90% capacity
if (currentAmount / capacity > 0.9) { /* warning */ }

// Low production thresholds
if (netProduction < 5 && productionRate < 20) { /* warning */ }

// Housing capacity: 80%
if (capacityPercent > 80) { /* warning */ }

// Critical happiness: 30%
if (population.happiness < 30) { /* critical */ }

// Structure health tiers
const criticalStructures = structures.filter((s) => s.health < 20);  // 20%
const damagedStructures = structures.filter((s) => s.health < 50);   // 50%
const upgradeable = structures.filter((s) => s.health > 70);         // 70%
```

**Complete Threshold List**:
- Resource critical: 3 hours until empty
- Storage warning: 90% capacity
- Low net production: < 5/hr
- Low total production: < 20/hr
- Housing capacity: > 80% occupied
- Critical happiness: < 30%
- Critical structure health: < 20%
- Damaged structure warning: < 50%
- Structure upgradeable threshold: > 70% health

**Assessment**: 🔴 **STRONG RECOMMENDATION FOR SERVER CONFIG**

**Rationale**:
- Game balance values that affect player experience
- May need tuning based on playtesting
- Should match disaster/production thresholds from server
- Server should be authority for game balance

**Proposed Server Config Section**:
```typescript
export const SUGGESTION_THRESHOLDS = {
  RESOURCE_CRITICAL_HOURS: 3,
  STORAGE_WARNING_PERCENT: 0.9,
  LOW_NET_PRODUCTION: 5,
  LOW_TOTAL_PRODUCTION: 20,
  HOUSING_CAPACITY_PERCENT: 0.8,
  CRITICAL_HAPPINESS: 30,
  CRITICAL_STRUCTURE_HEALTH: 20,
  DAMAGED_STRUCTURE_HEALTH: 50,
  UPGRADEABLE_STRUCTURE_HEALTH: 70
} as const;
```

**Issue Severity**: 🟠 **MEDIUM-HIGH** - Game balance values should be server-controlled

---

## Finding 4: production-calculator.ts - Hardcoded Production Rates

**File**: `client/src/lib/utils/production-calculator.ts` (158 lines)

**Status**: 🚧 **IN PROGRESS** (Implementation started Dec 8, 2025)

**Feature Spec**: `client/docs/features/production-rates-from-config.md`

**Hardcoded Production Base Rates**:

```typescript
// Function: calculateExtractorProduction(structure, tile, resourceType)
// Formula: Production = BaseRate × Quality × Level × Health

const baseRates: Record<keyof ProductionRates, number> = {
  food: 10,   // ⚠️ HARDCODED: 10 per hour
  water: 15,  // ⚠️ HARDCODED: 15 per hour
  wood: 8,    // ⚠️ HARDCODED: 8 per hour
  stone: 6,   // ⚠️ HARDCODED: 6 per hour
  ore: 4      // ⚠️ HARDCODED: 4 per hour
};
```

**Other Hardcoded Values**:
- Quality normalization: `/100` to convert to 0-1 scale
- Health normalization: `/100` to convert to 0-1 scale
- Resource type mappings in helper functions

**Assessment**: 🔴 **CRITICAL - MUST MOVE TO SERVER CONFIG**

**Rationale**:
- **Core Game Balance**: Production rates are fundamental to game economy
- **Server Authority**: Server already calculates production in game loop
- **Consistency Risk**: Client and server MUST use identical values
- **Desync Potential**: Hardcoded client values can drift from server
- **GDD Compliance**: These values are specified in Game Design Document

**Current State**:
- ❌ Client hardcodes baseRates in production-calculator.ts
- ❓ Server production values need verification (likely in resource-calculator.ts)
- ⚠️ Potential for client/server mismatch

**Proposed Server Config Section**:
```typescript
export const RESOURCE_PRODUCTION_RATES = {
  BASE_RATES_PER_HOUR: {
    food: 10,
    water: 15,
    wood: 8,
    stone: 6,
    ore: 4
  },
  // Production formula modifiers
  QUALITY_MULTIPLIER_ENABLED: true,
  LEVEL_MULTIPLIER_ENABLED: true,
  HEALTH_MULTIPLIER_ENABLED: true
} as const;
```

**Migration Steps**:
1. ✅ Add RESOURCE_PRODUCTION_RATES to server config (if not exists)
2. ⏳ Create async utility: `getProductionBaseRate(resourceType)`
3. ⏳ Update production-calculator.ts to use async utility
4. ⏳ Verify server resource-calculator.ts uses same config
5. ⏳ Add integration test for client/server consistency

**Issue Severity**: 🔴 **CRITICAL** - Client/server production rate mismatch risk

---

## Finding 5: tile-tooltips.ts - Clean, No Hardcoded Config

**File**: `client/src/lib/utils/tile-tooltips.ts` (95 lines)

**Status**: ✅ COMPLETE

**Purpose**: Generate formatted tooltips for tile information in admin and player modes

**Functions**:
- `getAdminTileTooltip(tile)` - Admin view with raw values
- `getPlayerTileTooltip(tile, currentPlayerProfileId)` - Player view with user-friendly formatting
- `getTileTooltip(tile, mode, currentPlayerProfileId)` - Unified interface

**Hardcoded Values**: None found ✅

**Assessment**: ✅ **NO ACTION NEEDED**

**Notes**:
- Pure formatting utility - no game balance or config data
- Uses data passed in parameters (no hardcoded constants)
- Well-architected with clean separation of admin vs. player views

**Issue Severity**: 🟢 **NONE** - Clean implementation

---

## Finding 6: admin-terrain.ts - Hardcoded Admin-Only Visualization

**File**: `client/src/lib/utils/admin-terrain.ts` (55 lines)

**Status**: ✅ COMPLETE

**Purpose**: Elevation-based color mapping and terrain descriptions for admin views

**Hardcoded Values**:

```typescript
// getAdminElevationColor(elevation, tileType)
// Ocean colors
if (elevation < -10) return '#001a33'; // Deep ocean
if (elevation < -5) return '#003d66';  // Ocean
return '#006699';                       // Shallow water

// Land colors
if (elevation < 5) return '#c2b280';   // Beach/coastal
if (elevation < 15) return '#228b22';  // Lowland/grassland
if (elevation < 25) return '#4a7c59';  // Hills/forest
if (elevation < 35) return '#8b7355';  // Mountains
return '#ffffff';                       // Snow peaks

// getAdminTerrainDescription(elevation, tileType)
// Terrain labels at same thresholds
```

**Elevation Thresholds**:
- Ocean: -10, -5
- Land: 5, 15, 25, 35

**Assessment**: ✅ **ACCEPTABLE ADMIN-ONLY VISUALIZATION**

**Rationale**:
- **Admin-specific**: Only used in admin terrain editor/debug views
- **Different from player views**: Uses actual elevation values (not normalized)
- **Development tool**: Not part of player-facing game balance
- **Low change frequency**: Admin visualization unlikely to need frequent tuning

**Comparison with tile-colors.ts**:
- tile-colors.ts: Player-facing, 11 thresholds, normalized 0-1 range
- admin-terrain.ts: Admin-only, 6 thresholds, actual elevation values
- **Different purposes**: Separate is justified

**Recommendation**: ⏸️ Keep client-side for admin tool performance

**Issue Severity**: 🟢 **LOW** - Admin-only visualization, no game impact

---

## Finding 7: resource-production.ts - Phase 2 Utilities Verified

**File**: `client/src/lib/utils/resource-production.ts` (already audited in Phase 2)

**Status**: ✅ VERIFIED

**Phase 2 Functions** (all async):
1. `getBiomeColor(biomeId)` - Fetches from server BIOME_DISPLAY_CONFIG
2. `getBiomeIcon(biomeId)` - Fetches from server BIOME_DISPLAY_CONFIG
3. `getBiomeName(biomeId)` - Fetches from server BIOME_DISPLAY_CONFIG
4. `getExtractorIcon(extractorType)` - Fetches from server EXTRACTOR_TYPES
5. `getBuildingIcon(buildingType)` - Fetches from server BUILDING_DISPLAY_CONFIG

**Verification Checks**:
- ✅ All functions async with server config fetching
- ✅ Proper error handling with fallbacks
- ✅ Caching implemented for performance
- ✅ TypeScript types aligned with server schema
- ✅ No hardcoded fallback values (uses server defaults)

**Note**: Created in Phase 2 specifically to eliminate client-side hardcoding

**Assessment**: ✅ **COMPLETE - NO ISSUES**

**Issue Severity**: 🟢 **NONE** - Already migrated to Single Source of Truth

---

## Next Steps

1. ✅ Audit tile-colors.ts
2. ✅ Audit settlement-suggestions.ts
3. ✅ Audit production-calculator.ts
4. ✅ Audit tile-tooltips.ts
5. ✅ Audit admin-terrain.ts
6. ✅ Verify resource-production.ts
7. ⏳ Quick scan 10 non-priority files
8. ⏳ Compile final recommendations report

**Phase 5 Progress**: 7/7 priority files complete (100%)

---

## Summary of Findings

### Critical Issues (Immediate Action Required)

**🔴 Finding 4: production-calculator.ts - Hardcoded Production Rates**

- **Severity**: CRITICAL
- **Impact**: Client/server production rate mismatch risk
- **Issue**: Client hardcodes baseRates (food:10, water:15, wood:8, stone:6, ore:4)
- **Root Cause**: Production rates duplicated across client/server
- **Recommendation**: **MUST migrate to server config immediately**

**Action Items**:
1. Verify server production rates in `server/src/game/resource-calculator.ts`
2. Add RESOURCE_PRODUCTION_RATES to server config if not exists
3. Create async utility `getProductionBaseRate(resourceType)`
4. Update client production-calculator.ts to use server config
5. Add integration test for client/server rate consistency

---

### High Priority Issues (Strong Recommendation)

**🟠 Finding 3: settlement-suggestions.ts - Hardcoded Game Balance Thresholds**

- **Severity**: MEDIUM-HIGH
- **Impact**: Game balance values affect player experience
- **Issue**: 9 hardcoded thresholds for warnings/suggestions
- **Root Cause**: Game balance not centralized
- **Recommendation**: **Strongly recommend server config migration**

**Thresholds to Migrate**:
- Resource critical: 3 hours
- Storage warning: 90%
- Low net production: <5/hr
- Low total production: <20/hr
- Housing capacity: >80%
- Critical happiness: <30%
- Critical structure health: <20%
- Damaged structure: <50%
- Upgradeable: >70% health

**Proposed Server Config**:
```typescript
export const SUGGESTION_THRESHOLDS = { /* all thresholds */ };
```

---

### Under Review (Awaiting Decision)

**⚠️ Finding 2: tile-colors.ts - Extensive Hardcoded Visualization Data**

- **Severity**: LOW
- **Impact**: Visualization only, no game balance effect
- **Issue**: 12 biome colors, 12 terrain colors, 11 elevation thresholds
- **Options**:
  1. ✅ Keep client-side (justified for performance)
  2. ⚠️ Move to server (centralized theming)
  3. 🔄 Hybrid (client defaults + server overrides)

**Recommendation**: Deferred - awaiting architectural decision on theming strategy

---

### No Action Required (Acceptable As-Is)

**✅ Finding 1: biome-matcher.ts - Justified Duplication**

- Different purpose: World generation preview (client) vs. display data (server)
- Different data: Scientific ranges (12 biomes) vs. display metadata (8 biomes)
- Synchronous requirement for preview performance
- **Status**: No changes needed

**✅ Finding 5: tile-tooltips.ts - Clean Implementation**

- Pure formatting utility
- No hardcoded config values
- **Status**: No changes needed

**✅ Finding 6: admin-terrain.ts - Acceptable Admin-Only Visualization**

- Admin development tool only
- Different elevation scale than player views
- Low change frequency
- **Status**: Keep client-side for admin tool performance

**✅ Finding 7: resource-production.ts - Already Migrated**

- Phase 2 implementation complete
- All functions async with server config fetching
- **Status**: Already follows Single Source of Truth

---

## Priority Recommendations

### Immediate (This Sprint)

1. **🔴 CRITICAL: Migrate production-calculator.ts rates**
   - Estimated effort: 2-3 hours
   - Files affected: 3 (server config, client util, tests)
   - Risk if not done: Client/server desync in production calculations

### Short-Term (Next Sprint)

2. **🟠 HIGH: Migrate settlement-suggestions.ts thresholds**
   - Estimated effort: 3-4 hours
   - Files affected: 4 (server config, client util, async wrapper, tests)
   - Benefit: Centralized game balance tuning

### Long-Term (Future Consideration)

3. **⚠️ MEDIUM: Decide on tile-colors.ts strategy**
   - Estimated effort: Variable (depends on decision)
   - Options analysis needed before implementation
   - Consider theming requirements for different world templates

---

## Phase 5 Completion Checklist

- [x] Audit 7 priority files (100%)
- [x] Document all findings with severity ratings
- [x] Provide specific recommendations
- [x] Identify critical vs. non-critical issues
- [ ] Quick scan 10 non-priority files (optional)
- [ ] Present findings to team for decision
- [ ] Plan implementation of critical migrations

**Phase 5 Status**: ✅ **PRIORITY AUDIT COMPLETE**

**Next Steps**: 
1. Review findings with team
2. Approve recommended migrations
3. Create feature specs for Finding 3 & 4 implementations
4. Proceed to Phase 6: Testing & Validation

---

**Last Updated**: December 8, 2025  
**Audited Files**: 7/7 priority files (100%)  
**Critical Issues**: 1 (production rates)  
**High Priority Issues**: 1 (suggestion thresholds)  
**Total Recommendations**: 2 immediate + 1 long-term
8. ⏳ Compile final recommendations

---

**Last Updated**: December 2025  
**Auditor**: AI Assistant
