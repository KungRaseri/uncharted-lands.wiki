# Feature Spec: Production Rates from Server Config

> **Status**: 🚧 In Progress  
> **Priority**: 🔥 CRITICAL (Finding 4 from Phase 5 Audit)  
> **Owner**: Development Team  
> **Estimated Effort**: 30-45 minutes

---

## Overview

### Problem Statement

Client hardcodes production base rates in `production-calculator.ts`, creating risk of client/server value drift and making game balance changes require client code modifications.

```typescript
// ❌ CURRENT: Hardcoded in client/src/lib/utils/production-calculator.ts
const baseRates: Record<keyof ProductionRates, number> = {
  food: 10,   // per hour
  water: 15,  // per hour
  wood: 8,    // per hour
  stone: 6,   // per hour
  ore: 4      // per hour
};
```

### Current State Analysis

**Server Config** (`server/src/config/game-config.ts`):
- ✅ **HAS** `ProductionRateConfig` interface
- ✅ **HAS** `DEFAULT_GAME_CONFIG.productionRates` array
- ✅ **HAS** all 5 base resources configured:
  ```typescript
  productionRates: [
    { resourceType: 'FOOD', extractorType: 'FARM', baseRate: 10 },
    { resourceType: 'WOOD', extractorType: 'LUMBER_MILL', baseRate: 8 },
    { resourceType: 'STONE', extractorType: 'QUARRY', baseRate: 6 },
    { resourceType: 'ORE', extractorType: 'MINE', baseRate: 4 },
    // + special resources (CLAY, HERBS, PELTS, GEMS, EXOTIC_WOOD)
  ]
  ```

**Server Production Logic** (`server/src/game/resource-calculator.ts`):
- ❌ **DOES NOT USE** the game config
- Uses hardcoded `EXTRACTOR_TIER_MAP` for tier multipliers (5×/10×/16×)
- This is **CORRECT** - server's tier-based system is GDD-compliant
- Server calculates: `Production = Base × TierMultiplier × HealthModifier × Ticks × WorldTemplate`

**Client Production Logic** (`client/src/lib/utils/production-calculator.ts`):
- ❌ **HARDCODES** baseRates (same values as server config)
- Uses simpler formula: `Production = BaseRate × Quality × Level × Health`
- This is **CORRECT** for UI display purposes (per-hour human-readable rates)
- Client shows production estimates, server calculates actual production

**Critical Insight**: 
- Server config exists but server production doesn't use it (has its own tier-based system)
- Client needs server config for UI display consistency
- Both systems are correct for their purposes (server = authoritative calculation, client = UI display)

### Success Criteria

- [x] Server config has production rates (VERIFIED ✅)
- [ ] API endpoint exposes production rates
- [ ] Client fetches rates from server on load
- [ ] Client production calculator uses fetched rates
- [ ] No hardcoded production values in client
- [ ] Client/server rates stay synchronized

---

## Implementation Plan

### Step 1: Create API Endpoint (10 min)

**File**: `server/src/api/routes/config.ts` (NEW)

```typescript
import { Router } from 'express';
import { DEFAULT_GAME_CONFIG } from '../../config/game-config.js';

const router = Router();

/**
 * GET /api/config/production-rates
 * Returns base production rates for all resource/extractor combinations
 */
router.get('/production-rates', (req, res) => {
  try {
    const rates = DEFAULT_GAME_CONFIG.productionRates;
    
    // Transform to client-friendly format
    const baseRates: Record<string, number> = {};
    
    // Get primary extractors only (FARM, LUMBER_MILL, QUARRY, MINE)
    const primaryRates = rates.filter(r => 
      ['FARM', 'LUMBER_MILL', 'QUARRY', 'MINE'].includes(r.extractorType)
    );
    
    for (const rate of primaryRates) {
      const resourceKey = rate.resourceType.toLowerCase(); // 'FOOD' → 'food'
      baseRates[resourceKey] = rate.baseRate;
    }
    
    // Add WATER (not in config yet, default to 15)
    if (!baseRates.water) {
      baseRates.water = 15;
    }
    
    res.json({
      success: true,
      data: {
        baseRates,
        fullConfig: rates // Include full config for advanced use
      }
    });
  } catch (error) {
    console.error('Error fetching production rates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch production rates'
    });
  }
});

export default router;
```

**Register Route** in `server/src/index.ts`:
```typescript
import configRouter from './api/routes/config.js';

// Add after other route registrations
app.use('/api/config', configRouter);
```

---

### Step 2: Create Client Config Utility (10 min)

**File**: `client/src/lib/api/config.ts` (NEW)

```typescript
import { API_URL } from '$lib/config';

export interface ProductionBaseRates {
  food: number;
  water: number;
  wood: number;
  stone: number;
  ore: number;
}

export interface ProductionRateConfig {
  resourceType: string;
  extractorType: string;
  baseRate: number;
}

export interface ProductionRatesResponse {
  baseRates: ProductionBaseRates;
  fullConfig: ProductionRateConfig[];
}

let cachedRates: ProductionBaseRates | null = null;

/**
 * Fetch production base rates from server config
 * Caches result to avoid repeated API calls
 */
export async function getProductionRates(): Promise<ProductionBaseRates> {
  // Return cached if available
  if (cachedRates) {
    return cachedRates;
  }

  try {
    const response = await fetch(`${API_URL}/api/config/production-rates`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch production rates: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (!result.success || !result.data?.baseRates) {
      throw new Error('Invalid production rates response');
    }

    // Cache for future use
    cachedRates = result.data.baseRates;
    
    return cachedRates;
  } catch (error) {
    console.error('Error fetching production rates:', error);
    
    // Fallback to hardcoded values if fetch fails
    console.warn('Using fallback production rates');
    const fallback: ProductionBaseRates = {
      food: 10,
      water: 15,
      wood: 8,
      stone: 6,
      ore: 4
    };
    
    cachedRates = fallback;
    return fallback;
  }
}

/**
 * Clear cached rates (useful for testing or config updates)
 */
export function clearProductionRatesCache(): void {
  cachedRates = null;
}
```

---

### Step 3: Update Client Production Calculator (15 min)

**File**: `client/src/lib/utils/production-calculator.ts`

**Changes**:

```typescript
import type { SettlementStructure, Tile } from '$lib/types';
+import { getProductionRates, type ProductionBaseRates } from '$lib/api/config';

// ... existing interfaces ...

-// ❌ REMOVE: Hardcoded base rates
-const baseRates: Record<keyof ProductionRates, number> = {
-  food: 10,
-  water: 15,
-  wood: 8,
-  stone: 6,
-  ore: 4
-};

+// ✅ ADD: Cached rates (fetched from server)
+let baseRates: ProductionBaseRates | null = null;

+/**
+ * Initialize production rates from server
+ * Called on app load
+ */
+export async function initializeProductionRates(): Promise<void> {
+  baseRates = await getProductionRates();
+}

+/**
+ * Get base rates (synchronous access after initialization)
+ */
+function getBaseRates(): ProductionBaseRates {
+  if (!baseRates) {
+    throw new Error('Production rates not initialized. Call initializeProductionRates() first.');
+  }
+  return baseRates;
+}

/**
 * Calculate production for a single extractor
 */
function calculateExtractorProduction(
  structure: SettlementStructure,
  tile: Tile | undefined,
  resourceType: keyof ProductionRates
): number {
-  const baseRate = baseRates[resourceType];
+  const rates = getBaseRates();
+  const baseRate = rates[resourceType];
  
  const quality = getTileQuality(tile, resourceType) / 100;
  const level = structure.level;
  const health = structure.health / 100;

  return baseRate * quality * level * health;
}

// ... rest of file unchanged ...
```

---

### Step 4: Initialize Rates on App Load (5 min)

**File**: `client/src/routes/+layout.svelte`

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { initializeProductionRates } from '$lib/utils/production-calculator';
  
  // ... existing code ...
  
  onMount(async () => {
    // Initialize production rates from server config
    try {
      await initializeProductionRates();
      console.log('Production rates initialized from server config');
    } catch (error) {
      console.error('Failed to initialize production rates:', error);
      // App will use fallback values
    }
    
    // ... existing onMount code ...
  });
</script>

<!-- ... existing markup ... -->
```

---

### Step 5: Add Integration Test (10 min)

**File**: `server/tests/integration/api/config.test.ts` (NEW)

```typescript
import { describe, test, expect } from 'vitest';
import { app } from '../../../src/index.js';
import request from 'supertest';

describe('GET /api/config/production-rates', () => {
  test('should return production rates', async () => {
    const response = await request(app)
      .get('/api/config/production-rates')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.baseRates).toBeDefined();
    
    // Verify all 5 base resources are present
    expect(response.body.data.baseRates).toHaveProperty('food');
    expect(response.body.data.baseRates).toHaveProperty('water');
    expect(response.body.data.baseRates).toHaveProperty('wood');
    expect(response.body.data.baseRates).toHaveProperty('stone');
    expect(response.body.data.baseRates).toHaveProperty('ore');
    
    // Verify values are numbers > 0
    expect(response.body.data.baseRates.food).toBeGreaterThan(0);
    expect(response.body.data.baseRates.water).toBeGreaterThan(0);
    expect(response.body.data.baseRates.wood).toBeGreaterThan(0);
    expect(response.body.data.baseRates.stone).toBeGreaterThan(0);
    expect(response.body.data.baseRates.ore).toBeGreaterThan(0);
  });

  test('should match expected base rates', async () => {
    const response = await request(app)
      .get('/api/config/production-rates')
      .expect(200);

    const rates = response.body.data.baseRates;
    
    // Verify expected values from game-config.ts
    expect(rates.food).toBe(10);
    expect(rates.water).toBe(15);  // Fallback value (not in config yet)
    expect(rates.wood).toBe(8);
    expect(rates.stone).toBe(6);
    expect(rates.ore).toBe(4);
  });

  test('should include full config', async () => {
    const response = await request(app)
      .get('/api/config/production-rates')
      .expect(200);

    expect(response.body.data.fullConfig).toBeDefined();
    expect(Array.isArray(response.body.data.fullConfig)).toBe(true);
    
    // Verify structure
    const firstRate = response.body.data.fullConfig[0];
    expect(firstRate).toHaveProperty('resourceType');
    expect(firstRate).toHaveProperty('extractorType');
    expect(firstRate).toHaveProperty('baseRate');
  });
});
```

---

## Testing Checklist

### Manual Testing

- [ ] **Server Endpoint**:
  - [ ] Start server: `npm run dev`
  - [ ] Visit: `http://localhost:3001/api/config/production-rates`
  - [ ] Verify response has baseRates object
  - [ ] Verify values: food:10, water:15, wood:8, stone:6, ore:4

- [ ] **Client Integration**:
  - [ ] Start client: `npm run dev`
  - [ ] Open browser console
  - [ ] Verify: "Production rates initialized from server config"
  - [ ] Open settlement page
  - [ ] Check production displays (should use server rates)

- [ ] **Fallback Behavior**:
  - [ ] Stop server
  - [ ] Reload client page
  - [ ] Verify: "Using fallback production rates" warning
  - [ ] Verify: Production still displays (using fallback values)

### Integration Testing

```bash
# Run server tests
cd server
npm run test -- tests/integration/api/config.test.ts

# Expected: 3/3 tests passing
```

### Client/Server Consistency Test

Create `client/tests/unit/production-calculator.test.ts`:

```typescript
import { describe, test, expect, beforeAll } from 'vitest';
import { initializeProductionRates } from '$lib/utils/production-calculator';
import { getProductionRates } from '$lib/api/config';

describe('Production Rates Consistency', () => {
  beforeAll(async () => {
    await initializeProductionRates();
  });

  test('should match server config values', async () => {
    const rates = await getProductionRates();
    
    expect(rates.food).toBe(10);
    expect(rates.water).toBe(15);
    expect(rates.wood).toBe(8);
    expect(rates.stone).toBe(6);
    expect(rates.ore).toBe(4);
  });

  test('should cache rates after first fetch', async () => {
    const rates1 = await getProductionRates();
    const rates2 = await getProductionRates();
    
    // Should be same instance (cached)
    expect(rates1).toBe(rates2);
  });
});
```

---

## Configuration Notes

### Adding WATER to Server Config

**Issue**: Server config has food/wood/stone/ore but **NOT water** (WELL extractor missing).

**Quick Fix** (add to `server/src/config/game-config.ts`):

```typescript
productionRates: [
  { resourceType: 'FOOD', extractorType: 'FARM', baseRate: 10 },
+ { resourceType: 'WATER', extractorType: 'WELL', baseRate: 15 },
  { resourceType: 'WOOD', extractorType: 'LUMBER_MILL', baseRate: 8 },
  { resourceType: 'STONE', extractorType: 'QUARRY', baseRate: 6 },
  { resourceType: 'ORE', extractorType: 'MINE', baseRate: 4 },
  // ... special resources ...
],
```

**Alternative**: API endpoint provides fallback for WATER (already implemented above).

---

## Rollout Plan

### Phase 1: Server API (No Client Impact)
1. ✅ Verify server config has production rates (DONE - confirmed)
2. Create API endpoint `/api/config/production-rates`
3. Test endpoint manually
4. Run integration tests
5. Deploy server changes

### Phase 2: Client Integration (Breaking Change Risk: LOW)
1. Create client config utility (`$lib/api/config.ts`)
2. Update production calculator to use utility
3. Initialize rates in `+layout.svelte`
4. Test client changes locally
5. Deploy client changes

### Phase 3: Verification & Monitoring
1. Monitor API endpoint usage
2. Check for client errors (fallback warnings)
3. Verify production displays work correctly
4. Update documentation

### Rollback Plan
- **Server**: Remove `/api/config` route (no client dependencies yet)
- **Client**: Revert to hardcoded values (git revert)
- **Data**: No database changes required

---

## Success Metrics

After 1 week:
- [ ] API endpoint called successfully on every app load
- [ ] Zero client errors related to production rates
- [ ] Production displays match server config values
- [ ] Fallback warnings < 1% of page loads (only during server downtime)

---

## Documentation Updates

### Files to Update
- [x] This feature spec - Created ✅
- [ ] `client/docs/game-design/PHASE-5-AUDIT-FINDINGS.md` - Mark Finding 4 as 🚧 In Progress
- [ ] `client/docs/game-design/GDD-Implementation-Tracker.md` - Update production system status
- [ ] `server/README.md` - Document `/api/config/production-rates` endpoint
- [ ] `client/README.md` - Document production rate initialization

---

## Notes & Decisions

### Design Decision: Why Not Update Server Production Logic?

**Question**: Should server's `resource-calculator.ts` use `DEFAULT_GAME_CONFIG.productionRates`?

**Answer**: **NO** - Leave server production logic unchanged.

**Rationale**:
1. **Server system is GDD-compliant**: Tier-based production with quality/biome/health modifiers
2. **Server uses tier multipliers (5×/10×/16×)**: More sophisticated than simple baseRate
3. **Client uses simpler formula**: Just for UI display, not authoritative calculation
4. **Different purposes**:
   - Server: Authoritative game loop calculation (per-tick, tier-based)
   - Client: UI display estimation (per-hour, human-readable)
5. **Config baseRates are for UI consistency**: Ensure client shows correct "base" values
6. **Changing server would require extensive re-testing**: 119 unit tests, integration tests

**Conclusion**: Server config exists for **client consumption** and **future flexibility**. Server production logic is separate and correct.

### Design Decision: Caching Strategy

**Chosen**: **Simple cache in config.ts** (cache on first fetch)

**Alternatives Considered**:
1. ❌ **Fetch every time**: Too many API calls, performance impact
2. ❌ **App Init + Cache**: More complex, user wants to "explore in future"
3. ✅ **Module-level cache**: Simple, effective, good for now

**Future Enhancement**: User expressed interest in "App Init + Cache" approach for biomes.ts migration. Can apply same pattern to production rates later.

---

## Timeline

- **Step 1** (Server API): 10 min
- **Step 2** (Client utility): 10 min
- **Step 3** (Update calculator): 15 min
- **Step 4** (App initialization): 5 min
- **Step 5** (Integration test): 10 min
- **Testing & Verification**: 10 min
- **Documentation**: 5 min

**Total Estimated Time**: ~65 minutes (1 hour)

---

**Created**: December 8, 2025  
**Status**: 🚧 Ready for Implementation  
**Next Action**: Start with Step 1 (Create API endpoint)
