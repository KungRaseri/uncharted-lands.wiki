# Pre-Existing Test Failures - Issue Tracker

> **Discovered**: November 29, 2025  
> **Context**: During consumption system fix verification  
> **Status**: DOCUMENTED - Awaiting Fix  
> **Impact**: 115 tests failing (85.5% pass rate)

---

## 📊 Overview

During verification of the consumption system fix, a comprehensive test suite run revealed **115 pre-existing test failures** across 12 test files. These failures are **completely unrelated** to the consumption system changes (all 43 consumption tests pass 100%).

### Full Test Suite Status

```text
Test Files:  12 failed | 31 passed | 1 skipped (44 total)
Tests:       115 failed | 869 passed | 32 skipped (1,016 total)
Pass Rate:   85.5% (869/1,016)
Duration:    9.58s
Database:    PostgreSQL 17.5 (connected successfully)
```

### Passing Test Suites (31 files, 869 tests) ✅

- auth.test.ts: 16/16
- players.test.ts: 19/19
- servers.test.ts: 22/22
- account.test.ts: 7/7
- admin.test.ts: 5/5
- api-health.test.ts: 3/3
- game-loop.test.ts: 31/31
- world-generator.test.ts: 32/32
- disaster-scheduler.test.ts: 34/34
- disaster-damage-calculator.test.ts: 45/45
- passive-repair.test.ts: 22/22
- **consumption-calculator.test.ts: 25/25** ✅
- **consumption-integration.test.ts: 18/18** ✅
- 18 more test suites

---

## 🔴 Issue #1: Drizzle ORM Integration Error

**Severity**: HIGH (blocks 77+ integration tests)
**Priority**: P1 - Should fix next
**Estimated Fix Time**: 4-8 hours

### Error Details (Issue #1)

```text
TypeError: Cannot read properties of undefined (reading 'Symbol(drizzle:Columns)')
    at PgInsertBuilder.values (node_modules/drizzle-orm/pg-core/query-builders/insert.js:36:30)
    at createTestPlot (tests/helpers/integration-test-factory.ts:245:43)
```

### Affected Test Files (77+ tests)

1. **passive-repair-integration.test.ts**: 12/12 failed
2. **damage-production-chain.test.ts**: 2/2 skipped
3. **api/plots.test.ts**: 16/18 failed
4. **api/settlements.test.ts**: 12/12 failed
5. **api/worlds.test.ts**: 19/19 failed
6. **api/structures.test.ts**: 13/13 failed
7. **database/queries.test.ts**: 1/45 failed (settlement functions)

### Root Cause Analysis (Issue #1)

**Trigger**: `createTestPlot()` helper function in `tests/helpers/integration-test-factory.ts:245`

**Problem Location**:

```typescript
// integration-test-factory.ts:245
await db.insert(plots).values(plotData);
// Error: plots schema undefined or Symbol(drizzle:Columns) not accessible
```

**Suspected Causes**:

1. **Schema Import Issue**: `plots` table schema not properly imported
2. **Drizzle Version Mismatch**: Incompatibility between test setup and Drizzle ORM version
3. **Generated Files Stale**: `drizzle-orm` generated code out of sync with schema
4. **Test Environment Config**: Database connection or schema initialization issue

### Investigation Steps (Issue #1)

1. **Check Schema Import**:

   ```typescript
   // Verify import in integration-test-factory.ts
   import { plots } from '@/db/schema';
   // Check if plots is defined and has Symbol(drizzle:Columns)
   ```

2. **Verify Drizzle Version**:

   ```bash
   cd server
   npm list drizzle-orm
   # Check for version conflicts
   ```

3. **Regenerate Schema**:

   ```bash
   cd server
   npm run db:generate
   npm run db:push
   ```

4. **Check Test Database Setup**:

   ```typescript
   // tests/setup/global-setup.ts
   // Verify schema is loaded before tests run
   ```

### Fix Checklist (Issue #1)

- [ ] Verify `plots` schema import in integration-test-factory.ts
- [ ] Check Drizzle ORM package version compatibility
- [ ] Regenerate Drizzle schema files (`npm run db:generate`)
- [ ] Verify test database connection and schema initialization
- [ ] Update `createTestPlot()` helper with correct schema reference
- [ ] Re-run affected tests (should fix 77+ tests)
- [ ] Document fix in this file

### Expected Outcome (Issue #1)

- ✅ 77+ integration tests passing
- ✅ Integration test infrastructure working
- ✅ Can add new integration tests without errors

---

## 🔴 Issue #2: Production System Returns Zero

**Severity**: HIGH (blocks 33+ production tests)
**Priority**: P1 - Should fix next
**Estimated Fix Time**: 4-8 hours

### Error Details (Issue #2)

```text
AssertionError: expected +0 to be close to [expected value] +/- [tolerance]
```

### Affected Test Files (33+ tests)

1. **resource-calculator.test.ts**: 7/26 failed
2. **production-system.test.ts**: 11/17 failed
3. **production-effectiveness.test.ts**: 15/16 failed

### Failure Examples

**Test**: "should produce 1 food per tick from farm"

- Expected: `1`
- Actual: `0`

**Test**: "should scale with tick count"

- Expected: `60` (60 ticks)
- Actual: `0`

**Test**: "should apply base passive production"

- Expected: `0.2` (20% base)
- Actual: `0`

**Test**: "should handle complex production scenarios"

- Expected: `18-300` (various scenarios)
- Actual: `0` (all scenarios)

### Root Cause Analysis (Issue #2)

**Pattern**: ALL production calculations return `0` regardless of scenario

**Problem Location**: `server/src/game/resource-calculator.ts` → `calculateProduction()`

**Suspected Causes**:

1. **Implementation Bug**: Production formula returning 0 for all inputs
2. **Mock Configuration**: Test mocks not matching actual function signature
3. **Data Type Issue**: Numeric calculations resulting in 0 due to type coercion
4. **Missing Validation**: Function receiving invalid inputs that result in 0

### Investigation Steps (Issue #2)

1. **Check Production Formula**:

   ```typescript
   // server/src/game/resource-calculator.ts
   export function calculateProduction(
   	settlement: Settlement,
   	structures: SettlementStructure[],
   	tiles: Tile[],
   	tickCount: number = 1
   ): Resources {
   	// Verify formula implementation
   	// Check if any branch always returns 0
   }
   ```

2. **Verify Test Mocks**:

   ```typescript
   // Check if mock data matches expected schema
   const mockSettlement = {
   	/* ... */
   };
   const mockStructures = [
   	{
   		/* ... */
   	}
   ];
   const mockTiles = [
   	{
   		/* ... */
   	}
   ];
   ```

3. **Add Debug Logging**:

   ```typescript
   console.log('Production inputs:', { settlement, structures, tiles, tickCount });
   console.log('Production output:', result);
   ```

4. **Compare with Working Consumption**:

   ```typescript
   // Consumption calculator works correctly
   // Compare implementation patterns
   ```

### Fix Checklist (Issue #2)

- [ ] Review `calculateProduction()` implementation line-by-line
- [ ] Verify production formula matches GDD specifications
- [ ] Check test mock data structure and values
- [ ] Add unit tests for each production calculation step
- [ ] Verify resource type iteration (food, water, wood, stone, ore)
- [ ] Check extractor tier multipliers (5×/10×/16×)
- [ ] Verify health modifier integration
- [ ] Re-run production tests (should fix 33+ tests)
- [ ] Document fix in this file

### Expected Outcome (Issue #2)

- ✅ 33+ production tests passing
- ✅ Production system verified working
- ✅ Resource production calculations correct

---

## 🟡 Issue #3: API Route 404 Errors

**Severity**: MEDIUM (blocks 4+ API tests)
**Priority**: P2 - Fix after P1 issues
**Estimated Fix Time**: 2-4 hours

### Error Details (Issue #3)

```text
Expected: 200 OK or 403 Forbidden
Actual:   404 Not Found
```

### Affected Test Files (4+ tests)

1. **geography.test.ts**: 4/28 failed
   - Routes returning 404 instead of 200/403
   - Error codes undefined

### Root Cause Analysis (Issue #3)

**Problem**: API routes not registered or path mismatches

**Suspected Causes**:

1. **Route Registration**: Routes not registered in Express app
2. **Path Mismatch**: Test using wrong endpoint paths
3. **Middleware Issue**: Routes blocked by middleware before reaching handler
4. **Router Mounting**: API router not mounted at correct base path

### Investigation Steps (Issue #3)

1. **Check Route Registration**:

   ```typescript
   // server/src/index.ts
   // Verify all routes are registered
   app.use('/api/geography', geographyRouter);
   ```

2. **Verify Route Paths**:

   ```typescript
   // Compare test paths with actual route definitions
   // Test: GET /api/geography/regions
   // Route: router.get('/regions', ...)
   ```

3. **Check Middleware Chain**:

   ```typescript
   // Verify auth middleware not blocking valid requests
   // Check route order (specific before generic)
   ```

### Fix Checklist (Issue #3)

- [ ] Verify route registration in server/src/index.ts
- [ ] Check route path definitions match test expectations
- [ ] Review middleware chain for blocking issues
- [ ] Update tests to use correct endpoint paths (if needed)
- [ ] Re-run geography tests (should fix 4+ tests)
- [ ] Document fix in this file

### Expected Outcome (Issue #3)

- ✅ 4+ API tests passing
- ✅ Geography routes working correctly
- ✅ API endpoints properly configured

---

## 🟡 Issue #4: World Creator Mock Mismatches

**Severity**: LOW (blocks 6 tests)
**Priority**: P3 - Fix when time permits
**Estimated Fix Time**: 2-4 hours

### Error Details (Issue #4)

```text
Mock function called 0 times (expected 1+)
Expected result object, got undefined
Plot counts undefined instead of expected values
```

### Affected Test Files (6 tests)

1. **world-creator.test.ts**: 6/28 failed
   - Mock functions not being called
   - Result object shape mismatches
   - Undefined values instead of expected numbers

### Root Cause Analysis (Issue #4)

**Problem**: Test mocks don't match actual implementation

**Suspected Causes**:

1. **Implementation Changed**: Code refactored but tests not updated
2. **Mock Strategy Wrong**: Using wrong mocking approach (jest vs vitest)
3. **Async Issues**: Mock expectations not awaiting promises
4. **Function Signature Changed**: Parameters or return types modified

### Investigation Steps (Issue #4)

1. **Review Implementation**:

   ```typescript
   // server/src/game/world-creator.ts
   // Check actual function signatures and return types
   ```

2. **Check Mock Setup**:

   ```typescript
   // tests/unit/game/world-creator.test.ts
   // Verify mock configuration matches implementation
   ```

3. **Compare Passing vs Failing**:

   ```typescript
   // 22/28 tests pass - what's different?
   // Use working tests as reference
   ```

### Fix Checklist (Issue #4)

- [ ] Review world-creator.ts implementation
- [ ] Update mock setup to match current implementation
- [ ] Fix function call expectations
- [ ] Update result object assertions
- [ ] Verify async handling in tests
- [ ] Re-run world-creator tests (should fix 6 tests)
- [ ] Document fix in this file

### Expected Outcome (Issue #4)

- ✅ 6+ world creator tests passing
- ✅ Test mocks aligned with implementation
- ✅ World creation verified working

---

## 📈 Fix Priority & Timeline

### Phase 1: High Priority (8-16 hours)

**Goal**: Restore integration test infrastructure and production system

1. **Issue #1**: Fix Drizzle ORM integration (4-8 hours)
   - Impact: Unlocks 77+ tests
   - Dependencies: None
   - Blocks: Integration test development

2. **Issue #2**: Fix production system (4-8 hours)
   - Impact: Unlocks 33+ tests
   - Dependencies: None
   - Blocks: Production feature verification

### Phase 2: Medium Priority (2-4 hours)

**Goal**: Fix API routing issues

1. **Issue #3**: Fix geography API routes (2-4 hours)
   - Impact: Unlocks 4+ tests
   - Dependencies: None
   - Blocks: Geography feature verification

### Phase 3: Low Priority (2-4 hours)

**Goal**: Clean up mock mismatches

1. **Issue #4**: Fix world-creator mocks (2-4 hours)
   - Impact: Unlocks 6 tests
   - Dependencies: None
   - Blocks: World creation test coverage

### Total Estimated Time: 12-24 hours

---

## 🎯 Success Criteria

### Definition of Done

- ✅ All 4 issues resolved
- ✅ 100% test pass rate achieved (1,016/1,016)
- ✅ Zero skipped tests (unless intentional)
- ✅ All fixes documented in this file
- ✅ No regressions in currently passing tests
- ✅ CI/CD pipeline passing

### Verification Steps

1. Run full test suite: `npm test`
2. Verify: `Test Files: 44 passed`
3. Verify: `Tests: 1,016 passed`
4. Verify: No error output
5. Run linting: `npm run lint` (0 errors)
6. Commit and push fixes

---

## 📝 Fix Log

### Issue #1: Drizzle ORM Integration

**Status**: ❌ Not Started
**Assigned To**: TBD
**Started**: TBD
**Completed**: TBD

**Fix Steps**:

- [ ] Step 1: Investigate schema import
- [ ] Step 2: Verify Drizzle version
- [ ] Step 3: Regenerate schema
- [ ] Step 4: Update helper function
- [ ] Step 5: Test and verify

**Notes**: (Add notes during fix)

---

### Issue #2: Production System

**Status**: ❌ Not Started
**Assigned To**: TBD
**Started**: TBD
**Completed**: TBD

**Fix Steps**:

- [ ] Step 1: Review calculateProduction implementation
- [ ] Step 2: Add debug logging
- [ ] Step 3: Identify why returning 0
- [ ] Step 4: Implement fix
- [ ] Step 5: Test and verify

**Notes**: (Add notes during fix)

---

### Issue #3: API Routes

**Status**: ❌ Not Started
**Assigned To**: TBD
**Started**: TBD
**Completed**: TBD

**Fix Steps**:

- [ ] Step 1: Verify route registration
- [ ] Step 2: Check path definitions
- [ ] Step 3: Fix routing config
- [ ] Step 4: Test and verify

**Notes**: (Add notes during fix)

---

### Issue #4: World Creator Mocks

**Status**: ❌ Not Started
**Assigned To**: TBD
**Started**: TBD
**Completed**: TBD

**Fix Steps**:

- [ ] Step 1: Review implementation changes
- [ ] Step 2: Update mock setup
- [ ] Step 3: Fix assertions
- [ ] Step 4: Test and verify

**Notes**: (Add notes during fix)

---

## 🔗 Related Documents

- **Consumption System Fix**: `CONSUMPTION-SYSTEM-FIX-COMPLETE.md`
- **Test Results**: Run `npm test` in `/server` directory
- **Database Schema**: `server/src/db/schema.ts`
- **Integration Test Factory**: `server/tests/helpers/integration-test-factory.ts`
- **Production Calculator**: `server/src/game/resource-calculator.ts`

---

## 📞 Contact

**Questions or Need Help?**

- Review error logs in `server/test-failures.log`
- Check test output: `npm test 2>&1 | tee test-output.log`
- Create GitHub issue for each category
- Tag with `test-failure`, `pre-existing`, `priority-[P1|P2|P3]`

---

**Created**: November 29, 2025
**Last Updated**: November 29, 2025
**Status**: Active - Awaiting Fix
**Overall Progress**: 0/4 issues resolved

---

## End of Document

This document tracks all pre-existing test failures discovered during consumption system implementation, with detailed investigation steps and fix checklists for each issue.
