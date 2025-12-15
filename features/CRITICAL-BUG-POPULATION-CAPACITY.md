# CRITICAL BUG: Population Capacity Calculation Broken

**Date**: December 14, 2025  
**Priority**: 🔥 BLOCKER  
**Status**: ❌ Broken in Production

---

## Problem Summary

Population capacity is always showing 10 (base) instead of 10 + structure modifiers. The E2E test failure revealed this critical bug:

- **Expected**: capacity = 12 (10 base + 2 from TENT at settlement creation)
- **Actual**: capacity = 10 (only base, TENT modifier ignored)

After building House:
- **Expected**: capacity = 27 (10 base + 2 from TENT + 15 from House)
- **Actual**: capacity = 10 (still only base)

UI incorrectly shows "10/100" instead of actual calculated capacity.

---

## Root Cause Analysis

### Issue #1: Modifier Name Mismatch

**Settlement Creation** (`server/src/api/routes/settlements.ts` line 438):
```typescript
await db.insert(structureModifiers).values({
  id: tentModifierId,
  settlementStructureId: tentId,
  name: 'Housing Capacity',  // ❌ WRONG NAME
  description: 'Provides shelter for 5 people',
  value: 5,
});
```

**Population Calculator** (`server/src/game/consumption-calculator.ts` line 90):
```typescript
export function calculatePopulationCapacity(structures: Structure[]): number {
  let capacity = CONSUMPTION_RATES.BASE_POPULATION_CAPACITY;

  for (const structure of structures) {
    for (const modifier of structure.modifiers) {
      if (modifier.name === 'Population Capacity') {  // ❌ LOOKING FOR WRONG NAME
        capacity += modifier.value;
      }
    }
  }

  return Math.max(0, Math.floor(capacity));
}
```

**Result**: Names don't match → modifier ignored → capacity stays at 10.

### Issue #2: TENT Modifier Value Wrong

**GDD Specification**:
- TENT structure: +2 population capacity (from GDD-Monolith.md)

**Current Implementation**:
```typescript
value: 5,  // ❌ WRONG VALUE - should be 2
```

### Issue #3: UI Shows Wrong Hardcoded Value

UI shows "10/100" where 100 is clearly a hardcoded placeholder, not the actual calculated capacity.

---

## Impact

### Affected Systems

1. ✅ **E2E Tests**: Test #5 "should increase capacity when building houses" failing
2. ✅ **Production Gameplay**: All settlements stuck at capacity 10
3. ✅ **Population Growth**: Cannot grow beyond 10 people
4. ✅ **Building System**: Houses provide no benefit
5. ✅ **Game Balance**: Completely broken

### User Experience

- Players build Houses but see no capacity increase
- Population capped at 10 forever
- "10/100" displayed in UI is misleading
- No way to progress in game

---

## Solution

### Fix #1: Standardize Modifier Name

**Option A**: Change settlement creation to use "Population Capacity"
```typescript
// In server/src/api/routes/settlements.ts line 438
await db.insert(structureModifiers).values({
  id: tentModifierId,
  settlementStructureId: tentId,
  name: 'Population Capacity',  // ✅ Match calculator
  description: 'Provides shelter for 2 people',  // Update desc
  value: 2,  // ✅ Correct GDD value
});
```

**Option B**: Change calculator to accept both names
```typescript
// In server/src/game/consumption-calculator.ts
if (
  modifier.name === 'Population Capacity' || 
  modifier.name === 'Housing Capacity' ||
  modifier.name === 'population_capacity'  // Also handle snake_case
) {
  capacity += modifier.value;
}
```

**Recommendation**: Use **Option A** (fix at source) + add database migration to fix existing settlements.

### Fix #2: Correct TENT Value

Change TENT modifier value from 5 → 2 to match GDD spec.

### Fix #3: Fix UI Display

Find where "10/100" is hardcoded in PopulationPanel.svelte and replace with actual capacity from store.

### Fix #4: Database Migration

```sql
-- Fix existing structure modifiers
UPDATE structure_modifiers
SET 
  name = 'Population Capacity',
  value = 2,
  description = 'Provides shelter for 2 people'
WHERE name = 'Housing Capacity';
```

---

## Verification Steps

1. **Check Database**:
   ```sql
   SELECT sm.id, sm.name, sm.value, ss.structureId, s.name as structureName
   FROM structure_modifiers sm
   JOIN settlement_structures ss ON sm.settlementStructureId = ss.id
   JOIN structures s ON ss.structureId = s.id
   WHERE sm.name LIKE '%Capacity%';
   ```

2. **Test Settlement Creation**:
   - Create new settlement
   - Verify capacity = 12 (10 base + 2 from TENT)
   - Check modifier name in database

3. **Test House Building**:
   - Build House structure
   - Verify capacity increases by 15
   - Final capacity should be 27 (12 + 15)

4. **Run E2E Test**:
   ```bash
   npm run test:e2e -- resources.spec.ts --grep "should increase capacity"
   ```

---

## Files to Modify

### Server Side

1. **`server/src/api/routes/settlements.ts` (lines 434-444)**:
   - Change modifier name to "Population Capacity"
   - Change value from 5 → 2
   - Update description

2. **`server/src/game/consumption-calculator.ts` (lines 85-100)**:
   - Add fallback to accept "Housing Capacity" for backward compatibility
   - Add support for snake_case "population_capacity"

3. **Database Migration**: Create migration to fix existing data

### Client Side

4. **Find UI hardcoded "100"**: Search for where "/100" is displayed
   - Likely in PopulationPanel.svelte or SettlementDashboard
   - Replace with actual capacity value

### Testing

5. **`client/tests/e2e/resources.spec.ts`**:
   - Update test expectations (12 → 27 after House)
   - Remove extra wait calls (should work after first wait)

---

## Timeline

- **Discovery**: December 14, 2025 (E2E test investigation)
- **Severity**: CRITICAL - Blocks all population growth
- **Estimated Fix Time**: 30 minutes
- **Priority**: Must fix before any other E2E test work

---

## Related Issues

- BLOCKER 1: Settlement starting config (✅ RESOLVED November 2025)
- BLOCKER 2: Production system refactor (✅ RESOLVED November 26, 2025)
- **NEW BLOCKER 3**: Population capacity calculation (❌ THIS ISSUE)

---

## Next Steps

1. ✅ Document issue (this file)
2. ⏳ Fix settlement creation code (modifier name + value)
3. ⏳ Add database migration
4. ⏳ Fix calculator to accept multiple names
5. ⏳ Find and fix UI hardcoded value
6. ⏳ Run E2E test to verify
7. ⏳ Update GDD Implementation Tracker

---

**Fix Required Before**: Continuing any E2E test work  
**Assigned To**: TBD  
**Estimated Completion**: December 14, 2025
