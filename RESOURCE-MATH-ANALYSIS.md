# Resource Generation Mathematical Analysis
**Date:** December 20, 2025  
**Status:** Pre-Refactor Analysis  
**Purpose:** Lock down resource production, tile quality, and game balance math

---

## Executive Summary

### Critical Issues Found
1. **🔴 CRITICAL: Tile Quality Too Low** - Quality calculation uses `modifier × 10 ± 15` which produces 25-45 quality for modifiers of 2-3 (most biomes)
2. **🔴 CRITICAL: Config Duplication** - Biome efficiencies defined in 3 places (`biome-config.ts`, `resource-production.ts`, and biome modifiers in database)
3. **🟡 WARNING: Quality Terminology Inconsistent** - "Average" vs "Moderate" used interchangeably
4. **🟡 WARNING: Production Rates May Be Too Low** - Current base rates are 4-15 units/hour, but resource-calculator uses tick-based system
5. **🟢 INFO: Flow Direction Violated** - Config should flow shared → server → client, but server has duplicate definitions

---

## 1. Tile Quality Analysis

### Current System (BROKEN)
```typescript
// resource-quality.ts (lines 42-67)
function calculateResourceQuality(biome: Biome, seed: number): ResourceQuality {
  const foodBase = Math.min(100, biome.foodModifier * 10);  // Most biomes: 2-3 × 10 = 20-30
  const foodVariance = Math.sin(seed * 1.1) * 30 - 15;      // ±15 variation
  
  foodQuality = Math.max(0, Math.min(100, foodBase + foodVariance));
  // Result: 20-30 ± 15 = 5-45 quality (TERRIBLE!)
}
```

### Problem Breakdown
**Example: Grassland Temperate (typical starter biome)**
- `foodModifier: 3` → `foodBase = 30`
- Variance: -15 to +15
- **Final Quality Range: 15-45** 😱
- **Rating: "Very Poor" to "Poor"** (Thresholds: 0-20 Very Poor, 21-40 Poor, 41-60 Average)

**Example: Tropical Rainforest (best food biome)**
- `foodModifier: 3` → `foodBase = 30`
- Variance: -15 to +15
- **Final Quality Range: 15-45** (same problem!)

### Mathematical Analysis
```
Current Formula:
  Quality = (modifier × 10) ± 15
  Quality Range = [modifier×10 - 15, modifier×10 + 15]

Biome Modifier Distribution:
  - Low:    1 (10 ± 15 = -5 to 25, clamped to 0-25)  ← TERRIBLE
  - Medium: 2 (20 ± 15 = 5 to 35)                    ← VERY POOR/POOR
  - High:   3 (30 ± 15 = 15 to 45)                   ← POOR
  - Elite:  4+ (40+ ± 15 = 25-55+)                   ← POOR/AVERAGE

Quality Rating Thresholds:
  - Very Poor: 0-20   (0.5× value)
  - Poor:      21-40  (0.75× value)
  - Average:   41-60  (1.0× value)
  - Good:      61-80  (1.5× value)
  - Excellent: 81-100 (2.0× value)

Problem: 90% of tiles fall into "Very Poor" or "Poor" range!
```

### Recommended Fix
```typescript
// NEW FORMULA (Progressive Scaling)
function calculateResourceQuality(biome: Biome, seed: number): ResourceQuality {
  // Scale modifiers to 0-100 range more generously
  const foodBase = Math.min(100, biome.foodModifier * 25);  // 1→25, 2→50, 3→75, 4→100
  const foodVariance = Math.sin(seed * 1.1) * 20 - 10;      // ±10 variation (reduced)
  
  foodQuality = Math.max(10, Math.min(100, foodBase + foodVariance));  // Floor at 10
}

// RESULT:
// Modifier 1: 25 ± 10 = 15-35  (Very Poor / Poor)     ← Harsh biomes
// Modifier 2: 50 ± 10 = 40-60  (Poor / Average)       ← Balanced biomes
// Modifier 3: 75 ± 10 = 65-85  (Good / Excellent)     ← Rich biomes
// Modifier 4: 100 ± 10 = 90-100 (Excellent)           ← Elite biomes
```

**Benefits:**
- Better distribution across quality tiers
- Starter biomes (modifier 2-3) now "Average" to "Good"
- Still preserves biome differentiation
- Reduces player frustration ("Why is everything Poor quality?")

---

## 2. Production Rate Analysis

### Current System Overview
**Two competing systems exist:**

#### System A: resource-production.ts (OLD, UNUSED?)
```typescript
BASE_PRODUCTION_RATES = {
  FOOD: { FARM: 10 },       // 10 units/hour
  WATER: { WELL: 15 },      // 15 units/hour
  WOOD: { LUMBER_MILL: 8 }, // 8 units/hour
  STONE: { QUARRY: 6 },     // 6 units/hour
  ORE: { MINE: 4 },         // 4 units/hour
}

Formula: baseRate × biomeEfficiency × structureLevel × worldTemplate
Example: 10 × 1.2 × 1.5 = 18 food/hour (Level 2 Farm in Grassland)
```

#### System B: resource-calculator.ts (ACTIVE, GDD-COMPLIANT)
```typescript
// Tick-based production (60 ticks/second)
Formula: Base × TierMultiplier × HealthModifier × Ticks × WorldTemplate

Where:
  Base = Quality × BiomeEfficiency × 0.20 (20% passive production)
  TierMultiplier = Tier 1 (L1-3): 5×, Tier 2 (L4-6): 10×, Tier 3 (L7-10): 16×

Example (Level 1 Farm, Quality 50, Grassland food efficiency 1.0):
  Base = (50/100) × 1.0 × 0.20 = 0.10 units/tick
  With Tier 1 (5×): 0.10 × 5 = 0.50 units/tick
  Per hour (3600 ticks): 0.50 × 3600 = 1,800 units/hour
```

### Problem: Massive Rate Discrepancy
```
System A (resource-production.ts):
  Level 1 Farm = 10 food/hour

System B (resource-calculator.ts):
  Level 1 Farm = 1,800 food/hour

Difference: 180× !! 🤯
```

### Resolution Decision
**KEEP System B (resource-calculator.ts)** - Reasons:
1. ✅ GDD-compliant (documented as "BLOCKER 2 implementation")
2. ✅ Tier-based system (5×/10×/16×) matches game design
3. ✅ Integrated with disaster system (health modifier)
4. ✅ Unit tested (26/26 passing)
5. ✅ Passive production (20% base) prevents death spirals

**DELETE System A (resource-production.ts)** - Reasons:
1. ❌ Conflicts with active production system
2. ❌ Hardcoded biome efficiencies (duplicates biome-config.ts)
3. ❌ No health modifier (can't integrate disasters)
4. ❌ Hourly rates don't match tick-based game loop

### Production Timeline
```
Resources: Calculated every hour at *:00 (3600 seconds = 216,000 ticks)
Population: Updated every hour at *:30 (3600 seconds offset)

Game Loop:
  - Tick Rate: 60 ticks/second
  - Resource Interval: 3600 seconds (1 hour)
  - Population Interval: 3600 seconds (1 hour)
  - Socket Emit: 5 seconds (for real-time updates)
```

---

## 3. Biome Efficiency Consolidation

### Current Duplication (CRITICAL)
```
Location 1: server/src/config/biome-config.ts
  BIOME_EFFICIENCY = {
    GRASSLAND: { food: 1, water: 1, wood: 1, stone: 1, ore: 1 },
    FOREST: { food: 0.8, water: 1, wood: 2, stone: 0.8, ore: 0.5 },
    DESERT: { food: 0.5, water: 0.3, wood: 0.3, stone: 2, ore: 1.5 },
    // ...
  }

Location 2: server/src/utils/resource-production.ts
  BIOME_EFFICIENCY = {
    'Tropical Rainforest': { FOOD: 1.5, WOOD: 2, STONE: 0.5, ORE: 0.5 },
    'Temperate Forest': { FOOD: 1.2, WOOD: 1.5, STONE: 0.8, ORE: 0.8 },
    // ...
  }

Location 3: server/src/data/biomes.ts (Database Seed)
  {
    name: 'GRASSLAND_TEMPERATE',
    foodModifier: 3,
    woodModifier: 1,
    stoneModifier: 1,
    oreModifier: 1,
    // ...
  }
```

### Problem Matrix
| Location | Names | Resource Keys | Values | Used By |
|----------|-------|---------------|--------|---------|
| biome-config.ts | UPPERCASE (GRASSLAND) | lowercase (food) | 0.3-2.0 | resource-calculator.ts ✅ |
| resource-production.ts | Mixed Case ('Grassland') | UPPERCASE (FOOD) | 0.2-2.0 | UNUSED? ❌ |
| biomes.ts | UPPERCASE (GRASSLAND_TEMPERATE) | camelCase (foodModifier) | 1-4 integers | World generation, quality calc ✅ |

### Resolution: Single Source of Truth

**Flow: Database → biome-config.ts → resource-calculator.ts**

1. **Database (biomes.ts)** - Raw modifiers (1-4 scale)
   - Purpose: World generation, tile quality calculation
   - Keep: `foodModifier`, `waterModifier`, etc.

2. **biome-config.ts** - Production efficiencies (0.3-2.0 scale)
   - Purpose: Production calculation multipliers
   - Keep: `BIOME_EFFICIENCY` object
   - Update: Add clear docs explaining relationship to biome modifiers

3. **DELETE resource-production.ts BIOME_EFFICIENCY**
   - Replace all references with imports from `biome-config.ts`

### Efficiency Calibration
```typescript
// RELATIONSHIP: Biome Modifier → Production Efficiency
// Modifier Range: 1-4 (integer, database)
// Efficiency Range: 0.3-2.0 (decimal, production)

Conversion (rough):
  Modifier 1 → Efficiency 0.3-0.6  (Hostile)
  Modifier 2 → Efficiency 0.8-1.2  (Balanced)
  Modifier 3 → Efficiency 1.3-1.8  (Rich)
  Modifier 4 → Efficiency 1.8-2.0  (Elite - very rare)

Examples:
  GRASSLAND: foodModifier=3 → food efficiency=1.0 (baseline)
  DESERT:    foodModifier=1 → food efficiency=0.5 (hostile)
  FOREST:    woodModifier=3 → wood efficiency=2.0 (rich)
```

---

## 4. Quality Display Standardization

### Current Inconsistencies
```typescript
// shared/src/types/game-config.ts
qualityThresholds: {
  veryPoor: 20,
  poor: 40,
  average: 60,  // ← "average"
  good: 80,
  excellent: 100,
}

// Server tests (resource-production.test.ts)
- 0-20:   "Very Poor"
- 21-40:  "Poor"
- 41-60:  "Average"  // ← "Average"
- 61-80:  "Good"
- 81-100: "Excellent"

// Resource calculator comment (line 241)
"Quality ranges from 0-100:
 - 0-20:  Very Poor
 - 21-40: Poor
 - 41-60: Moderate  // ← "Moderate" (WRONG!)
 - 61-80: Good
 - 81-100: Excellent"
```

### Resolution: Use "Average" Everywhere
**Rationale:**
- "Average" is more intuitive for players ("this tile is average quality")
- "Moderate" implies temporary state, not inherent quality
- Matches config file naming (`average: 60`)
- Matches test assertions (26 tests use "Average")

**Action Items:**
1. Update all code comments to use "Average"
2. Update UI displays to show "Average" (client-side)
3. Keep config key as `average` (no breaking changes)

---

## 5. Optimal Player Construction Flow

### Early Game (Hour 1-2) - Survival Phase
**Goal:** Establish resource income, avoid starvation

```
Starting Resources (Tutorial):
  - Food: 100 units
  - Water: 100 units
  - Wood: 50 units
  - Stone: 25 units
  - Ore: 10 units

Consumption Rates (estimated):
  - Population: 5 food/hour, 3 water/hour (per person)
  - Starting pop: 10 people
  - Total drain: 50 food/hour, 30 water/hour

Build Order 1 (First Hour):
  1. FARM (Slot 1) - Cost: 20 wood, 10 stone
     - Production: ~1800 food/hour (Level 1, Quality 50)
     - Breakeven: 50 food/hour (population) → surplus 1750/hour ✅
     
  2. WELL (Slot 2) - Cost: 15 wood, 15 stone
     - Production: ~1800 water/hour (Level 1, Quality 50)
     - Breakeven: 30 water/hour → surplus 1770/hour ✅

  3. LUMBER_MILL (Slot 3) - Cost: 25 wood
     - Production: ~1800 wood/hour (Level 1, Quality 50)
     - Purpose: Replace spent wood, unlock building upgrades

Result after 1 hour:
  - Food: 100 - 20 (pop drain) + 1800 (production) = 1880 ✅
  - Water: 100 - 10 (pop drain) + 1800 (production) = 1890 ✅
  - Wood: 50 - 60 (buildings) + 1800 (production) = 1790 ✅
```

### Mid Game (Hour 3-6) - Expansion Phase
```
Build Order 2 (Hours 3-6):
  4. QUARRY (Slot 4) - Stone production for upgrades
  5. HOUSE (Building) - Unlock population growth
  6. STORAGE (Building) - Increase resource cap (if implemented)
  
  7-8. Upgrade FARM to Level 2 (3× production via 10× tier multiplier at L4-6)
       - Level 2: 1.5× multiplier → ~2700 food/hour
       - Level 3: 2.25× multiplier → ~4050 food/hour
```

### Late Game (Hour 6+) - Optimization Phase
```
Build Order 3 (Hours 6+):
  9. MINE (Slot 5) - Ore production for advanced buildings
  10. Upgrade all extractors to Level 4 (Tier 2: 10× multiplier)
       - Food production jumps to ~9000/hour per farm
       - Unlock BARRACKS, MARKETPLACE, advanced buildings
```

### Tutorial Flow (Suggested)
```
Step 1: "Welcome! Your settlement needs food. Build a FARM."
  → Guide player to Slot 1, click FARM
  → Explain: "Farms produce food every hour at :00"
  
Step 2: "Don't forget water! Build a WELL."
  → Guide player to Slot 2, click WELL
  → Explain: "People consume food and water to survive"

Step 3: "You'll need wood for future buildings. Build a LUMBER_MILL."
  → Guide player to Slot 3, click LUMBER_MILL
  → Explain: "Wood is used for construction and upgrades"

Step 4: "Wait for the next hour (:00) to collect resources."
  → Show timer countdown
  → When resources arrive: "Great! You collected 1800 food!"

Step 5: "Build a HOUSE to grow your population."
  → Unlock HOUSE building
  → Explain: "More people = more workers, but also more consumption"
```

---

## 6. Recommended Refactor Plan

### Phase 1: Fix Tile Quality (CRITICAL)
**Files:**
- `server/src/utils/resource-quality.ts`

**Changes:**
```typescript
// OLD
const foodBase = Math.min(100, biome.foodModifier * 10);  // 20-30 for mod 2-3
const foodVariance = Math.sin(seed * 1.1) * 30 - 15;      // ±15

// NEW
const foodBase = Math.min(100, biome.foodModifier * 25);  // 50-75 for mod 2-3
const foodVariance = Math.sin(seed * 1.1) * 20 - 10;      // ±10
foodQuality = Math.max(10, Math.min(100, foodBase + foodVariance));  // Floor at 10
```

**Impact:** Existing worlds will have low quality tiles. Options:
1. Regenerate all worlds (recommended for development)
2. Run migration script to recalculate quality for existing tiles
3. Accept lower quality for existing worlds (not recommended)

### Phase 2: Consolidate Biome Config
**Files:**
- DELETE: `server/src/utils/resource-production.ts` (BIOME_EFFICIENCY section)
- KEEP: `server/src/config/biome-config.ts` (single source)
- UPDATE: All imports to use `biome-config.ts`

**Changes:**
1. Search codebase for `import.*BIOME_EFFICIENCY.*resource-production`
2. Replace with `import { getBiomeEfficiency } from '../config/biome-config.js'`
3. Remove duplicate BIOME_EFFICIENCY from resource-production.ts
4. Keep BASE_PRODUCTION_RATES (if still used anywhere)

### Phase 3: Standardize Quality Terminology
**Files:**
- `server/src/game/resource-calculator.ts` (comments)
- `server/src/utils/resource-production.ts` (if kept)
- `client/src/lib/utils/resource-production.ts`
- Any UI components displaying quality

**Changes:**
- Replace all instances of "Moderate" with "Average"
- Verify config uses `average: 60` (already correct)
- Update tests if needed (should already be correct)

### Phase 4: Move Config to Shared Package
**Files:**
- Move `server/src/config/biome-config.ts` → `shared/src/config/biome-config.ts`
- Update all imports in server
- Update client to import from `@uncharted-lands/shared`

**Flow:**
```
shared/src/config/biome-config.ts (source of truth)
  ↓
server imports and uses directly
  ↓
client fetches via API (game-config endpoint)
```

### Phase 5: Document and Test
**Files:**
- Create: `docs/PRODUCTION-SYSTEM.md` (player-facing)
- Update: `docs/game-design/GDD-Monolith.md` (Section 3.1 Production)
- Create: `tests/integration/resource-production-flow.test.ts`

**Test Scenarios:**
1. New settlement with quality 50 tiles produces expected amounts
2. Level 1 → Level 2 upgrade increases production correctly
3. Biome efficiency multipliers work as expected
4. Quality ratings match thresholds

---

## 7. Mathematical Verification

### Production Formula Walkthrough
```typescript
// SCENARIO: Level 1 Farm in Grassland, Quality 50
const tile = {
  foodQuality: 50,  // After fix: 50-75 range for modifier 2-3
};

const biomeEfficiency = 1.0;  // Grassland food efficiency
const tickCount = 3600;       // 1 hour = 3600 ticks

// Step 1: Base Production (20% passive)
Base = (Quality / 100) × BiomeEfficiency × 0.20
Base = (50 / 100) × 1.0 × 0.20
Base = 0.10 units/tick

// Step 2: Tier Multiplier (Level 1 = Tier 1 = 5×)
TierMultiplier = 5

// Step 3: Health Modifier (assume 100% health)
HealthModifier = 1.0

// Step 4: World Template (default)
WorldTemplate = 1.0

// Step 5: Final Production
Production = Base × TierMultiplier × HealthModifier × TickCount × WorldTemplate
Production = 0.10 × 5 × 1.0 × 3600 × 1.0
Production = 1,800 food/hour

// VERIFICATION: Can this support population?
Population = 10 people
Consumption = 10 × 5 food/hour/person = 50 food/hour
Net = 1,800 - 50 = 1,750 food/hour surplus ✅ VIABLE
```

### Upgrade Impact Analysis
```typescript
// Level 1 → Level 2 (still Tier 1: 5×)
Production_L1 = 0.10 × 5 × 3600 = 1,800/hour
Production_L2 = 0.10 × 5 × 3600 = 1,800/hour (NO CHANGE!)

// WAIT, WHAT? Level multiplier isn't applied in resource-calculator.ts!
// Only TIER multiplier (5×/10×/16×) is used, not level within tier!

// ISSUE: Upgrading L1→L2 or L1→L3 provides NO production benefit
// Only L4 (Tier 2) gives boost (10× instead of 5×)

// RECOMMENDATION: Add level multiplier within tiers
// Tier 1 (L1-3): 5× base, +1× per level
//   L1 = 5×, L2 = 6×, L3 = 7×
// Tier 2 (L4-6): 10× base, +2× per level
//   L4 = 10×, L5 = 12×, L6 = 14×
// Tier 3 (L7-10): 16× base, +3× per level
//   L7 = 16×, L8 = 19×, L9 = 22×, L10 = 25×
```

### Quality Impact Analysis
```typescript
// Same Level 1 Farm, different qualities

Quality 25 (Poor, after fix):
  Base = 0.25 × 1.0 × 0.20 = 0.05
  Production = 0.05 × 5 × 3600 = 900 food/hour

Quality 50 (Average, after fix):
  Base = 0.50 × 1.0 × 0.20 = 0.10
  Production = 0.10 × 5 × 3600 = 1,800 food/hour

Quality 75 (Good, after fix):
  Base = 0.75 × 1.0 × 0.20 = 0.15
  Production = 0.15 × 5 × 3600 = 2,700 food/hour

Quality 100 (Excellent, after fix):
  Base = 1.00 × 1.0 × 0.20 = 0.20
  Production = 0.20 × 5 × 3600 = 3,600 food/hour

IMPACT: Quality 25→100 gives 4× production increase
        (900 vs 3600 food/hour)
        
This incentivizes players to:
  1. Scout for high-quality tiles
  2. Move settlements to better locations
  3. Trade with settlements in rich biomes
```

---

## 8. Additional Findings

### Issue: Level-Within-Tier Not Rewarded
**Current:** Upgrading from Level 1 → Level 2 provides NO production boost (both use 5× tier multiplier)

**Recommendation:** Modify `getExtractorTierMultiplier()` to add level bonus within tier:
```typescript
function getExtractorTierMultiplier(level: number): number {
  if (level <= 3) {
    return 5 + (level - 1) * 1;  // L1=5×, L2=6×, L3=7×
  }
  if (level <= 6) {
    return 10 + (level - 4) * 2;  // L4=10×, L5=12×, L6=14×
  }
  return 16 + (level - 7) * 3;    // L7=16×, L8=19×, L9=22×, L10=25×
}
```

### Issue: Population Consumption Not Documented
**Current:** Population consumes food/water, but rates are unclear

**Recommendation:** Add to `game-config.ts`:
```typescript
populationConsumption: {
  foodPerPersonPerHour: 5,
  waterPerPersonPerHour: 3,
  // Future: clothing, housing, etc.
}
```

### Issue: Resource Caps Not Clear
**Current:** Storage structures exist, but capacity system unclear

**Recommendation:** Define in config:
```typescript
storageLimits: {
  baseCapacity: 10000,          // Without storage buildings
  storagePerLevel: 5000,        // Each storage building adds this
  maxCapacity: 100000,          // Hard cap
}
```

---

## 9. Testing Requirements

### Unit Tests Needed
1. `calculateResourceQuality()` with new formula
   - Test all modifier ranges (1-4)
   - Verify quality distribution (should be 15-95 range)
   - Test floor (min 10 quality)

2. `getExtractorTierMultiplier()` with level bonuses
   - Test L1-L3 (Tier 1: 5-7×)
   - Test L4-L6 (Tier 2: 10-14×)
   - Test L7-L10 (Tier 3: 16-25×)

3. Config consolidation
   - Test biome efficiency lookups
   - Verify no hardcoded values remain
   - Test uppercase/lowercase biome name mapping

### Integration Tests Needed
1. End-to-end production flow
   - Create world → create settlement → build farm → wait 1 hour → verify resources
   
2. Quality impact on production
   - Same extractor on quality 25 vs 75 tile → verify 3× difference

3. Upgrade flow
   - Level 1 → Level 2 → Level 4 → verify production increases at each step

### Manual Testing Checklist
- [ ] Create new world, verify tile qualities are 40-80 range (not 15-45)
- [ ] Build Level 1 Farm, wait 1 hour, verify ~1800 food collected
- [ ] Upgrade Farm to Level 2, verify production increase
- [ ] Check UI displays "Average" quality (not "Moderate")
- [ ] Verify biome colors/icons match expectations
- [ ] Test tutorial flow with new construction order

---

## 10. Summary & Action Plan

### Critical Path (Do These First)
1. **Fix Tile Quality** - Immediate gameplay impact
2. **Consolidate Biome Config** - Prevents future bugs
3. **Fix Level-Within-Tier Multiplier** - Makes upgrades meaningful
4. **Standardize "Average" Terminology** - Player-facing consistency

### Low Priority (Do Later)
5. Move config to shared package - Architectural cleanliness
6. Document population consumption - Future feature
7. Define storage caps - Future feature
8. Write comprehensive integration tests - Quality assurance

### Breaking Changes
- **Existing worlds:** Tile quality will be "incorrect" (too low) until regenerated
- **Player impact:** Settlements created before fix will have lower production
- **Migration:** Recommend regenerating development/test worlds

### Estimated Effort
- Phase 1 (Quality Fix): 2 hours (code + tests)
- Phase 2 (Config Consolidation): 3 hours (search/replace + verify)
- Phase 3 (Terminology): 1 hour (comments only)
- Phase 4 (Shared Package): 2 hours (move files + update imports)
- Phase 5 (Docs + Tests): 4 hours (write docs, integration tests)
- **Total:** ~12 hours

---

## Appendix A: Biome Modifier Reference

```typescript
// From server/src/data/biomes.ts
BIOME_MODIFIERS = {
  // Harsh Biomes (Modifier 1-2)
  TUNDRA:                 { food: 1, water: 1, wood: 1, stone: 1, ore: 1 },
  SHRUBLAND:              { food: 1, water: 1, wood: 2, stone: 1, ore: 1 },
  
  // Balanced Biomes (Modifier 2-3)
  FOREST_BOREAL:          { food: 2, water: 2, wood: 2, stone: 1, ore: 1 },
  GRASSLAND_TEMPERATE:    { food: 3, water: 2, wood: 1, stone: 1, ore: 1 },
  WOODLAND:               { food: 2, water: 1, wood: 2, stone: 1, ore: 1 },
  
  // Rich Biomes (Modifier 3-4)
  FOREST_TEMPERATE:       { food: 2, water: 2, wood: 2, stone: 2, ore: 2 },
  FOREST_TROPICAL:        { food: 3, water: 3, wood: 3, stone: 2, ore: 2 },
  SAVANNA:                { food: 3, water: 2, wood: 1, stone: 1, ore: 1 },
  RAINFOREST_TEMPERATE:   { food: 2, water: 3, wood: 3, stone: 2, ore: 2 },
  
  // Elite Biomes (Modifier 4+) - Very Rare
  RAINFOREST_TROPICAL:    { food: 3, water: 3, wood: 3, stone: 2, ore: 2 },
}
```

## Appendix B: Config Flow Diagram

```
┌─────────────────────────────────────────────────┐
│  shared/src/config/biome-config.ts              │
│  (Single Source of Truth)                       │
│                                                  │
│  BIOME_EFFICIENCY = {                           │
│    GRASSLAND: { food: 1.0, water: 1.0, ... }    │
│    FOREST: { food: 0.8, water: 1.0, wood: 2.0 } │
│  }                                               │
└──────────────┬──────────────────────────────────┘
               │
               ├──────────────────┬─────────────────┐
               │                  │                 │
               ▼                  ▼                 ▼
   ┌─────────────────────┐  ┌──────────────┐  ┌────────────────┐
   │  server/src/game/   │  │  server/src/ │  │  client (API)  │
   │  resource-          │  │  api/        │  │                │
   │  calculator.ts      │  │  game-config │  │  GET /config   │
   │                     │  │              │  │  ↓             │
   │  calculateProd()    │  │  Returns     │  │  Cache locally │
   │  uses efficiency    │  │  config JSON │  │  Use in UI     │
   └─────────────────────┘  └──────────────┘  └────────────────┘
```

---

## 11. Population System Analysis

### Current System (GDD-Compliant, Phase 3)

**Update Interval:** Every 30 minutes at *:30 (offset from resource production)

```typescript
// From game-loop.ts
POPULATION_INTERVAL_SEC = 1800  // 30 minutes (half-hour offset)

// Population updates at: 0:30, 1:00, 1:30, 2:00, 2:30...
// Resources update at:   0:00, 1:00, 2:00, 3:00, 4:00...
```

### Consumption Rates (GDD Section 6.4)

```typescript
// Per-person consumption (per tick, 60 ticks/sec)
FOOD_PER_PERSON_PER_TICK:  18 / 3600 = 0.005 units/tick
WATER_PER_PERSON_PER_TICK: 36 / 3600 = 0.010 units/tick

// Per-person consumption (per hour)
FOOD_PER_PERSON_PER_HOUR:  18 units
WATER_PER_PERSON_PER_HOUR: 36 units

// Per-person consumption (per day)
FOOD_PER_PERSON_PER_DAY:  432 units (18 × 24)
WATER_PER_PERSON_PER_DAY: 864 units (36 × 24)
```

**Structure Maintenance:**
```typescript
WOOD_PER_STRUCTURE_PER_TICK:  3.6 / 3600 = 0.001 units/tick
STONE_PER_STRUCTURE_PER_TICK: 1.8 / 3600 = 0.0005 units/tick
ORE_PER_STRUCTURE_PER_TICK:   0.9 / 3600 = 0.00025 units/tick

// Per hour rates
WOOD_PER_STRUCTURE_PER_HOUR:  3.6 units
STONE_PER_STRUCTURE_PER_HOUR: 1.8 units
ORE_PER_STRUCTURE_PER_HOUR:   0.9 units
```

### Mathematical Verification

**Example Settlement:**
- Population: 10 people
- Structures: 5 buildings
- Production: Level 1 Farm (Quality 50, Grassland)

```typescript
// PRODUCTION (per hour at *:00)
Farm L1 Production = 1,800 food/hour

// CONSUMPTION (per hour)
Population: 10 × 18 = 180 food/hour
Maintenance: 5 × 3.6 = 18 wood/hour

// NET RATES
Food Net:  1,800 - 180 = 1,620 food/hour surplus ✅
Water Net: 0 - 360 = -360 water/hour DEFICIT ❌
Wood Net:  0 - 18 = -18 wood/hour DEFICIT ❌

// CRITICAL: New settlement dies without Well + Lumber Mill!
```

### Population Growth Formula

```typescript
// GDD Section 3.3: Population Dynamics
BASE_GROWTH_RATE = 0.02  // 2% per hour at max happiness

// Growth rate modified by:
// 1. Happiness factor (-1.0 to 4.0)
// 2. Capacity factor (slows as approaching capacity)

growthRate = BASE_GROWTH_RATE × happinessFactor × capacityFactor

// Happiness Factor Breakdown:
//   0-30:  -1 to 0   (Negative growth - emigration)
//  30-50:   0 to 1   (Slow growth)
//  50-75:   1 to 2   (Normal growth)
//  75-100:  2 to 4   (Fast growth)

// Capacity Factor:
capacityFactor = 1 - (currentPop / capacity)
// As population approaches capacity, growth slows to zero
```

### Happiness Calculation (GDD Section 3.3 - Reweighted for PvE)

```typescript
happiness = 
  resourceSufficiency    × 30% +  // Food/water buffer size
  housingQuality         × 20% +  // Crowding, structure quality
  disasterPreparedness   × 15% +  // Shelters, warnings, defenses
  recentTrauma           × 15% +  // Disaster impact (decays over time)
  moraleBonuses          × 15% +  // Entertainment structures
  npcRelations           × 5%     // NPC settlement relationships

// Resource Sufficiency Score:
// - 0-6 hours food/water: Critical (0-30)
// - 6-24 hours: Low (30-60)
// - 24-72 hours: Good (60-90)
// - 72+ hours: Excellent (90-100)

// Housing Quality Score:
// - Crowding > 90%: -30 points
// - Crowding > 75%: -15 points
// - Crowding < 50%: +10 points (plenty of space)
// - Has Houses: +20 points
// - Has Cottages: +10 points
```

### Population Capacity Calculation

```typescript
BASE_POPULATION_CAPACITY = 10  // Starting capacity

// Each HOUSE adds capacity via modifier:
// Structure modifiers use snake_case: "population_capacity"

Example:
  HOUSE L1: +5 population capacity
  HOUSE L2: +7 population capacity
  HOUSE L3: +10 population capacity

Settlement with 3 Houses (L1):
  capacity = 10 + (3 × 5) = 25 people
```

### Immigration/Emigration Events

```typescript
// Immigration (happiness > 75)
IMMIGRATION_BASE_CHANCE = 0.1  // 10% per check
IMMIGRATION_MIN_POP = 2
IMMIGRATION_MAX_POP = 5

// Emigration (happiness < 35)
EMIGRATION_BASE_CHANCE = 0.15  // 15% per check
EMIGRATION_MIN_POP = 1
EMIGRATION_MAX_POP = 3
// Capped at 20% of current population
```

### Issue: Mismatch Between Production & Consumption Scales

**Current Problem:**
```
Production: 1,800 food/hour (from Level 1 Farm)
Consumption: 18 food/hour per person

Ratio: 100:1 (1 farm feeds 100 people!)

This seems too generous for early game balance.
```

**Recommendation:** Either:

**Option A:** Reduce Production Rates (Conservative)
```typescript
// Current: Level 1 Farm produces 1,800/hour
// New: Reduce to 180/hour (10× reduction)
// Math: 180/hour ÷ 18/hour per person = 10 people fed per farm

// Adjust tier multipliers:
// Tier 1 (L1-3): 0.5× instead of 5×
// Tier 2 (L4-6): 1.0× instead of 10×
// Tier 3 (L7-10): 1.6× instead of 16×
```

**Option B:** Increase Consumption Rates (Aggressive)
```typescript
// Current: 18 food/hour per person
// New: 180 food/hour per person (10× increase)
// Math: 1,800/hour ÷ 180/hour per person = 10 people fed per farm

// Adjust consumption constants:
FOOD_PER_PERSON_PER_HOUR = 180  // Was 18
WATER_PER_PERSON_PER_HOUR = 360 // Was 36
```

**Recommendation: Option A (Reduce Production)**
- Less disruptive to existing tests
- Consumption rates already match GDD spec
- Production rates were arbitrarily high anyway
- Maintains survival tension for early game

---

## 12. Structure Costs & Upgrade Math

### Construction Costs (Tier 1 Structures)

```typescript
// From structure-costs.ts
TENT:         { wood: 10 }                      // Instant (60 sec)
FARM:         { wood: 20, stone: 10 }           // 3 minutes
LUMBER_MILL:  { wood: 20, stone: 10 }           // 3 minutes
QUARRY:       { wood: 20, stone: 10 }           // 3 minutes
MINE:         { wood: 30, stone: 20 }           // 4 minutes
WELL:         { wood: 20, stone: 30 }           // 4 minutes
WAREHOUSE:    { wood: 40, stone: 20 }           // 5 minutes
```

**Tier 2 Structures:**
```typescript
HOUSE:        { wood: 50, stone: 20 }           // 10 minutes
WORKSHOP:     { wood: 60, stone: 60, ore: 30 }  // 15 minutes
MARKETPLACE:  { wood: 120, stone: 80 }          // 30 minutes
BARRACKS:     { wood: 80, stone: 60, ore: 20 }  // 15 minutes
WALL:         { stone: 100, ore: 30 }           // 20 minutes
```

**Tier 3 Structures:**
```typescript
TOWN_HALL:    { wood: 200, stone: 150, ore: 50 }  // 1 hour
HOSPITAL:     { wood: 500, stone: 300, ore: 100 } // 2 hours
LIBRARY:      { wood: 400, stone: 300 }           // 1 hour
RESEARCH_LAB: { wood: 500, stone: 400, ore: 200 } // 1.5 hours
```

### Upgrade Cost Formula

```typescript
// From handlers.ts (line 969-984)
upgradeCostMultiplier = 1.5 ^ currentLevel

// Example: Farm Level 1 → Level 2
baseCost = { wood: 20, stone: 10 }
multiplier = 1.5 ^ 1 = 1.5
upgradeCost = { wood: 30, stone: 15 }

// Example: Farm Level 3 → Level 4
multiplier = 1.5 ^ 3 = 3.375
upgradeCost = { wood: 67.5, stone: 33.75 } → { wood: 67, stone: 33 }
```

**Upgrade Cost Progression (FARM):**
```
Base Cost: { wood: 20, stone: 10 }

L1 → L2:  × 1.5¹  = 1.5   → { wood: 30, stone: 15 }
L2 → L3:  × 1.5²  = 2.25  → { wood: 45, stone: 22 }
L3 → L4:  × 1.5³  = 3.375 → { wood: 67, stone: 33 }
L4 → L5:  × 1.5⁴  = 5.06  → { wood: 101, stone: 50 }
L5 → L6:  × 1.5⁵  = 7.59  → { wood: 151, stone: 75 }
L6 → L7:  × 1.5⁶  = 11.39 → { wood: 227, stone: 113 }
L7 → L8:  × 1.5⁷  = 17.09 → { wood: 341, stone: 170 }
L8 → L9:  × 1.5⁸  = 25.63 → { wood: 512, stone: 256 }
L9 → L10: × 1.5⁹  = 38.44 → { wood: 768, stone: 384 }

Total to Max (L1→L10): { wood: 2,142, stone: 1,071 }
```

### Issue: Upgrade Costs Don't Account for Tier Jumps

**Current System:**
- Upgrade cost increases exponentially (1.5^level)
- But production boost only happens at tier boundaries (L4, L7)

**Example Imbalance:**
```
Farm L3 → L4 (Tier 1 → Tier 2):
  Cost:       { wood: 67, stone: 33 }
  Production: 1,800 → 3,600 food/hour (2× boost) ✅ GOOD VALUE

Farm L4 → L5 (same Tier 2):
  Cost:       { wood: 101, stone: 50 }
  Production: 3,600 → 3,600 food/hour (NO BOOST!) ❌ BAD VALUE
```

**Recommendation:**
- Add level-within-tier bonuses (as noted in Section 8)
- OR adjust upgrade cost formula to match tier system:

```typescript
// NEW: Tier-aware upgrade cost
if (nextLevel === 4 || nextLevel === 7) {
  // Tier jump - 2× cost multiplier
  upgradeCostMultiplier = 1.5 ^ currentLevel × 2;
} else {
  // Normal upgrade - standard multiplier
  upgradeCostMultiplier = 1.5 ^ currentLevel;
}
```

---

## 13. Storage & Resource Caps

### Storage Capacity Formula

```typescript
// From storage-calculator.ts
BASE_CAPACITY = 10,000  // Starting storage

// WAREHOUSE adds capacity via modifier
WAREHOUSE_CAPACITY_PER_LEVEL = 500

Example:
  3 × WAREHOUSE L1: 10,000 + (3 × 500) = 11,500 capacity
  1 × WAREHOUSE L3: 10,000 + (1 × 1,500) = 11,500 capacity
```

### Waste Calculation

```typescript
// Resources exceeding capacity are lost
function clampToCapacity(resources, capacity) {
  return {
    food: Math.min(resources.food, capacity),
    water: Math.min(resources.water, capacity),
    // ...
  };
}

// Waste is tracked for player awareness
waste = originalAmount - cappedAmount
```

### Issue: Storage Limits vs. Production Rates

**Current Setup:**
```
Production: 1,800 food/hour (Level 1 Farm)
Storage:    10,000 base capacity
Time to Fill: 10,000 ÷ 1,800 = 5.6 hours

If player doesn't check in for 6+ hours:
  → Waste = (1,800 × 6) - 10,000 = 800 food lost!
```

**With Recommended Production Nerf (180/hour):**
```
Production: 180 food/hour (Level 1 Farm)
Storage:    10,000 base capacity
Time to Fill: 10,000 ÷ 180 = 55 hours (2.3 days)

Much better for casual play!
```

### Near-Capacity Warning System

```typescript
// Already implemented in storage-calculator.ts
function isNearCapacity(amount, capacity, threshold = 0.9) {
  return amount >= capacity × threshold;
}

// Triggers UI warning at 90% capacity
```

---

## 14. Game Loop Timing Configuration

### Current Intervals

```typescript
// From game-loop.ts
TICK_RATE = 60                  // 60 ticks per second
RESOURCE_INTERVAL_SEC = 3600    // 1 hour (resources)
POPULATION_INTERVAL_SEC = 1800  // 30 minutes (population)
SOCKET_EMIT_INTERVAL_SEC = 1    // 1 second (real-time updates)

// Construction queue processing: Every 1 second (every 60 ticks)
// Disaster processing: Every 6 ticks (10Hz)
// Hourly events: Every 216,000 ticks (60 × 3600)
```

### Timeline Visualization

```
TIME       RESOURCE  POPULATION  DISASTERS   CONSTRUCTION
------     --------  ----------  ---------   ------------
00:00:00   ✓ PROD    -           CHECK       PROCESS
00:00:01   -         -           -           PROCESS
00:00:06   -         -           PROCESS     PROCESS
00:30:00   -         ✓ UPDATE    CHECK       PROCESS
01:00:00   ✓ PROD    -           CHECK       PROCESS
01:30:00   -         ✓ UPDATE    CHECK       PROCESS
02:00:00   ✓ PROD    -           CHECK       PROCESS
```

### Tick Budget Analysis

```
60 ticks/second means:
  - 16.67ms per tick
  - 3,600 ticks per minute
  - 216,000 ticks per hour

Current tick usage:
  - Every tick (60 Hz): Status checks, tick counter
  - Every 6 ticks (10 Hz): Disaster processing
  - Every 60 ticks (1 Hz): Construction queue processing
  - Every 216,000 ticks (1/hour): Resource production, disasters, repairs

Average load per tick: Very light (< 1ms)
Peak load: Resource production hour (processes ALL settlements)
```

### Performance Concerns

**World-Based Processing (December 2025 Refactor):**
```typescript
// OLD: Only active settlements (players online)
// NEW: ALL settlements in READY worlds

Impact:
  - 1 world, 100 settlements → 100× queries per production tick
  - Query time: ~5ms per settlement
  - Total: 500ms per hour (acceptable)

If 10 worlds, 1000 settlements:
  - Total: 5,000ms = 5 seconds per hour
  - Blocks game loop for 5 seconds every hour
  - ⚠️ May cause lag spikes!

Recommendation:
  - Add batch processing (50 settlements at a time)
  - Add world-level production caching
  - Consider background worker threads for production
```

---

## 15. Consolidated Configuration Strategy

### Current State (Fragmented)

**Config Locations:**
1. `shared/src/types/game-config.ts` - Type definitions only
2. `server/src/config/game-config-data.ts` - DEFAULT_GAME_CONFIG
3. `server/src/config/biome-config.ts` - BIOME_EFFICIENCY
4. `server/src/utils/resource-production.ts` - Duplicate BIOME_EFFICIENCY ❌
5. `server/src/game/consumption-calculator.ts` - CONSUMPTION_RATES
6. `server/src/data/structure-costs.ts` - STRUCTURE_COSTS
7. `server/src/data/structures.ts` - Structure master data
8. `server/src/data/biomes.ts` - Biome master data
9. Environment variables - TICK_RATE, RESOURCE_INTERVAL_SEC, etc.

### Recommended Structure

```
shared/
  src/
    config/
      game-constants.ts          ← NEW: All gameplay constants
        - TICK_RATE (default)
        - BASE_GROWTH_RATE
        - CONSUMPTION_RATES
        - IMMIGRATION_THRESHOLDS
        - etc.
      
      biome-config.ts            ← MOVE: Biome efficiency data
      structure-config.ts        ← MOVE: Structure costs & requirements
      production-config.ts       ← MOVE: Production rates & formulas
      
    types/
      game-config.ts             ← KEEP: Type definitions
      
server/
  src/
    config/
      game-config-data.ts        ← KEEP: Combines shared configs into GameConfig
      
    data/
      biomes.ts                  ← KEEP: Database seed data
      structures.ts              ← KEEP: Database seed data
      
    game/
      *.ts                       ← Import from shared/config
      
    utils/
      resource-production.ts     ← DELETE: Duplicate config removed
      
client/
  src/
    lib/
      api/
        game-config.ts           ← KEEP: Fetch from server API
```

### Migration Path

**Phase 1:** Move constants to shared
1. Create `shared/src/config/game-constants.ts`
2. Move CONSUMPTION_RATES from consumption-calculator.ts
3. Move BASE_GROWTH_RATE from population-calculator.ts
4. Move BASE_PRODUCTION_RATES from resource-production.ts (after dedup)

**Phase 2:** Consolidate biome config
1. Keep `server/src/config/biome-config.ts` as source
2. Move to `shared/src/config/biome-config.ts`
3. Delete duplicate from resource-production.ts
4. Update all imports

**Phase 3:** Move structure costs
1. Move `server/src/data/structure-costs.ts` to `shared/src/config/structure-config.ts`
2. Keep biomes.ts and structures.ts in server (database seed data only)

**Phase 4:** Update client
1. Client fetches config from `/api/game-config`
2. Server builds GameConfig from shared modules
3. No more hardcoded fallbacks on client side

---

## 16. Testing & Validation Checklist

### Unit Tests Required

- [ ] **Tile Quality Calculation**
  - Test modifier ranges 1-4 produce quality 15-95
  - Verify variance independence (different per resource)
  - Test floor value (min 10 quality)

- [ ] **Production Formula**
  - Test Base = Quality × BiomeEfficiency × 0.20
  - Test tier multipliers (5×, 10×, 16×)
  - Test level-within-tier bonuses (if added)
  - Test world template multiplier

- [ ] **Consumption Calculation**
  - Verify GDD rates (18 food, 36 water per person/hour)
  - Test structure maintenance (3.6 wood, 1.8 stone, 0.9 ore/hour)
  - Test tick-based conversion (rate / 3600)

- [ ] **Population Growth**
  - Test happiness factors (weights sum to 100%)
  - Test growth rate formula (capacity × happiness factors)
  - Test immigration/emigration thresholds

- [ ] **Upgrade Costs**
  - Test exponential formula (1.5^level)
  - Verify tier-aware adjustments (if implemented)
  - Test total cost L1→L10

- [ ] **Storage Capacity**
  - Test base + warehouse bonuses
  - Test waste calculation
  - Test near-capacity warnings

### Integration Tests Required

- [ ] **End-to-End Production Flow**
  - Create world → Generate tiles → Verify quality distribution
  - Create settlement → Build farm → Wait 1 hour → Verify resources
  - Test consumption drain (population eats food)
  - Test net rates (production - consumption)

- [ ] **Upgrade & Tier Progression**
  - Upgrade L1→L2→L3 (same tier) → Verify production increase
  - Upgrade L3→L4 (tier jump) → Verify 2× boost
  - Upgrade L6→L7 (tier jump) → Verify 1.6× boost

- [ ] **Population Dynamics**
  - Build houses → Verify capacity increase
  - Let population grow → Verify consumption increase
  - Test happiness factors → Verify growth rate changes
  - Test immigration/emigration events

- [ ] **Storage & Waste**
  - Fill storage to capacity → Verify clamping
  - Exceed capacity → Verify waste calculation
  - Build warehouse → Verify capacity increase

### Manual Testing Scenarios

- [ ] **New Player Experience**
  - Start fresh settlement
  - Follow tutorial construction order (Section 5)
  - Verify survival (don't starve)
  - Verify progression (can upgrade)

- [ ] **Quality Impact**
  - Settle on quality 25 tile (poor) → Measure production
  - Settle on quality 75 tile (good) → Compare production
  - Verify 3× difference (or expected multiplier)

- [ ] **Game Loop Timing**
  - Wait until *:00 → Verify resource production fires
  - Wait until *:30 → Verify population update fires
  - Check logs for timing accuracy

- [ ] **Offline Accumulation**
  - Logout for 2 hours
  - Login → Verify 2 hours of production accumulated
  - Check for waste if storage exceeded

---

## 17. Summary of Mathematical Issues Found

### 🔴 Critical (Breaks Gameplay)

1. **Tile Quality Too Low** (Section 1)
   - 90% of tiles are "Very Poor" or "Poor"
   - Formula: modifier × 10 ± 15 produces 5-45 range
   - Fix: modifier × 25 ± 10 → 15-95 range

2. **Biome Config Duplicated** (Section 3)
   - 3 locations define biome efficiency
   - Conflicts between uppercase/lowercase keys
   - Fix: Delete resource-production.ts duplicate, use biome-config.ts

3. **Production Scale Imbalance** (Section 11)
   - 1 farm feeds 100 people (1,800 vs 18/hour)
   - Too generous for survival gameplay
   - Fix: Reduce tier multipliers by 10× OR increase consumption by 10×

### 🟡 Important (Affects Balance)

4. **Level-Within-Tier No Reward** (Section 8)
   - L1→L2→L3 upgrades cost resources but give NO production boost
   - Only L4 and L7 tier jumps increase production
   - Fix: Add +1×/+2×/+3× per level within tier

5. **Upgrade Cost vs. Value Mismatch** (Section 12)
   - Exponential cost (1.5^level) applies to all upgrades
   - But production only boosts at tier boundaries
   - Fix: Tier-aware cost multiplier OR level bonuses

6. **Storage Fills Too Fast** (Section 13)
   - With current production (1,800/hour), storage fills in 5.6 hours
   - Player loses resources if offline > 6 hours
   - Fix: Reduce production OR increase base storage

### 🟢 Minor (Polish)

7. **Quality Terminology Inconsistent** (Section 4)
   - "Average" vs "Moderate" used interchangeably
   - Fix: Standardize on "Average"

8. **Config Flow Violation** (Section 2)
   - Should be: shared → server → client
   - Actually: server has duplicate definitions
   - Fix: Move to shared package

9. **Population Consumption Not Documented** (Section 11)
   - Rates hardcoded in consumption-calculator.ts
   - Not exposed in game-config.ts
   - Fix: Add to GameConfig interface

---

## 18. Recommended Implementation Order

### Sprint 1: Critical Fixes (8 hours)
1. **Fix Tile Quality Formula** (2 hours)
   - Update calculateResourceQuality() in resource-quality.ts
   - Regenerate test worlds
   - Verify quality distribution

2. **Delete Duplicate Biome Config** (3 hours)
   - Remove BIOME_EFFICIENCY from resource-production.ts
   - Update all imports to use biome-config.ts
   - Run full test suite

3. **Add Level-Within-Tier Bonuses** (2 hours)
   - Update getExtractorTierMultiplier() in resource-calculator.ts
   - Add tests for new multipliers
   - Verify upgrade progression

4. **Fix "Average" Terminology** (1 hour)
   - Search/replace "Moderate" → "Average" in comments
   - Update UI displays
   - Verify consistency

### Sprint 2: Balance Adjustments (6 hours)
5. **Rebalance Production Rates** (3 hours)
   - Decision: Reduce tier multipliers OR increase consumption
   - Update constants
   - Recalculate tutorial construction order
   - Run integration tests

6. **Adjust Upgrade Costs** (2 hours)
   - Implement tier-aware cost multiplier
   - Update tests
   - Verify L1→L10 progression makes sense

7. **Update Storage Calculations** (1 hour)
   - Adjust base capacity OR warehouse bonuses
   - Verify time-to-fill aligns with production rates
   - Test waste tracking

### Sprint 3: Config Consolidation (8 hours)
8. **Move Config to Shared Package** (4 hours)
   - Create shared/src/config/ structure
   - Move biome-config.ts, game-constants.ts
   - Update server imports
   - Verify client API still works

9. **Document Population System** (2 hours)
   - Add population consumption to GameConfig
   - Update GDD with actual formulas
   - Create player-facing docs

10. **Comprehensive Testing** (2 hours)
    - Run all unit tests
    - Run integration test suite
    - Manual playthrough (tutorial → mid-game)
    - Performance test (100 settlements)

### Sprint 4: Documentation & Polish (4 hours)
11. **Update GDD** (2 hours)
    - Section 3.1 (Production formulas)
    - Section 3.3 (Population dynamics)
    - Section 6.4 (Consumption rates)

12. **Create Player Guides** (2 hours)
    - "Understanding Resource Quality"
    - "Optimal Build Order for Beginners"
    - "Population Growth & Happiness"
    - "When to Upgrade Structures"

---

## Appendix C: Production Formula Reference Card

```
═══════════════════════════════════════════════════════════════
                    RESOURCE PRODUCTION FORMULA
═══════════════════════════════════════════════════════════════

Production = Base × TierMultiplier × HealthModifier × Ticks × WorldTemplate

Where:
  Base            = (Quality / 100) × BiomeEfficiency × 0.20
  TierMultiplier  = Tier 1 (L1-3): 5×, Tier 2 (L4-6): 10×, Tier 3 (L7-10): 16×
  HealthModifier  = StructureHealth / 100 (disaster damage, 0-100%)
  Ticks           = 60/sec (production), 216,000/hour
  WorldTemplate   = 0.5× (hard) to 2.0× (easy), default 1.0×

Quality Ranges:
  0-20:   Very Poor (0.5× value)    | Harsh biomes
  21-40:  Poor (0.75× value)        | Survival challenge
  41-60:  Average (1.0× value)      | Starter biomes
  61-80:  Good (1.5× value)         | Rich biomes
  81-100: Excellent (2.0× value)    | Elite biomes (rare)

Biome Efficiency Examples:
  GRASSLAND: food 1.0, water 1.0, wood 1.0, stone 1.0, ore 1.0
  FOREST:    food 0.8, water 1.0, wood 2.0, stone 0.8, ore 0.5
  DESERT:    food 0.5, water 0.3, wood 0.3, stone 2.0, ore 1.5

═══════════════════════════════════════════════════════════════
                    CONSUMPTION RATES (GDD 6.4)
═══════════════════════════════════════════════════════════════

Per Person (per hour):
  Food:  18 units
  Water: 36 units

Per Structure (per hour):
  Wood:  3.6 units
  Stone: 1.8 units
  Ore:   0.9 units

═══════════════════════════════════════════════════════════════
                    POPULATION GROWTH FORMULA
═══════════════════════════════════════════════════════════════

growthRate = 0.02 × happinessFactor × capacityFactor

Where:
  happinessFactor = -1 to 4 (based on happiness 0-100)
  capacityFactor  = 1 - (currentPop / capacity)

Happiness Weights:
  Resource Sufficiency:   30%  | Food/water buffer
  Housing Quality:        20%  | Crowding, upgrades
  Disaster Preparedness:  15%  | Shelters, warnings
  Recent Trauma:          15%  | Disaster penalties
  Morale Bonuses:         15%  | Entertainment
  NPC Relations:           5%  | Diplomacy (Phase 4)

═══════════════════════════════════════════════════════════════
```

---

**END OF EXTENDED ANALYSIS**
