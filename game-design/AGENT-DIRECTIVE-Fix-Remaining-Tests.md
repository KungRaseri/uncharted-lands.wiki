# AGENT DIRECTIVE: Fix Remaining Test Failures

> **Objective**: Achieve 100% test suite health (315/315 passing)  
> **Current Status**: 299/315 passing (94.9%) - 16 failures unrelated to BLOCKER 2  
> **Estimated Time**: 1-2 hours  
> **Priority**: Medium (deferred from BLOCKER 2 scope)  
> **Date Created**: November 26, 2025

---

## Executive Summary

**Current Situation**:

- BLOCKER 2 (Production System) is complete and working ✅
- All production-related tests passing (24/24 = 100%) ✅
- 16 unrelated tests failing in two categories:
  1. **Passive Repair System**: 11 failures
  2. **Database Query Tests**: 4-5 failures

**Objective**: Fix these 16 failing tests to achieve 100% test suite health

**Why Now?**:

- BLOCKER 2 is production-ready
- Test failures existed BEFORE BLOCKER 2 (not regressions)
- Fixing now prevents technical debt accumulation
- 100% test health improves development confidence

---

## Test Failure Analysis

### Category 1: Passive Repair System (11 failures)

**Location**: `tests/integration/passive-repair-integration.test.ts`

**Suspected Root Cause**:

- Passive repair logic may not be running in test environment
- Timer-based repair (1% per hour) may not be mocked correctly
- Health updates may not be persisting to database

**Investigation Steps**:

1. Run test file in isolation: `npm test -- passive-repair-integration.test.ts`
2. Check if `processPassiveRepair()` is being called in game loop
3. Verify database updates are happening (check SQL queries)
4. Check if time mocking is working correctly
5. Validate health calculation formula matches implementation

**Potential Fixes**:

- Mock time progression correctly (advance time by 1 hour)
- Ensure game loop processes repair in test environment
- Add explicit database flush/commit in tests
- Verify structure health is being read from database (not cached)

### Category 2: Database Query Tests (4-5 failures)

**Location**: Unknown (need to identify which test file)

**Suspected Root Cause**:

- Query expectations may not match actual database schema
- Test data setup may be incomplete (missing FK relationships)
- Database transaction isolation issues

**Investigation Steps**:

1. Identify which test file contains these failures
2. Run test file in isolation
3. Check database schema matches test expectations
4. Verify test factory creates all required relationships
5. Check if queries are using correct table/column names

**Potential Fixes**:

- Update test expectations to match actual schema
- Use integration-test-factory for consistent test data setup
- Add missing FK relationships in test data
- Fix SQL query syntax if column names changed

---

## Agent Execution Plan

### Phase 1: Identify Exact Failures (15 min)

**Goal**: Get exact test names and error messages

**Commands**:

```powershell
cd C:\code\uncharted-lands\server
npm test 2>&1 | Select-String -Pattern "FAIL|Error" -Context 2,2 > test-failures.log
cat test-failures.log
```

**Output**: List of failing test names with error messages

### Phase 2: Fix Passive Repair Tests (30-45 min)

**Goal**: Get all 11 passive repair tests passing

**Approach**:

1. **Read Test File**:

   ```powershell
   cat tests/integration/passive-repair-integration.test.ts
   ```

2. **Run Test in Isolation**:

   ```powershell
   npm test -- passive-repair-integration.test.ts --reporter=verbose
   ```

3. **Identify Pattern**:
   - Are ALL 11 tests failing?
   - Or only specific scenarios (e.g., time-based, health calculation)?

4. **Common Fixes**:
   - **If time mocking issue**: Update time mock to advance by 1 hour
   - **If database issue**: Add explicit `await db.flush()` after updates
   - **If calculation issue**: Verify formula matches implementation
   - **If game loop issue**: Mock game loop or call repair function directly

5. **Validate Fix**:
   ```powershell
   npm test -- passive-repair-integration.test.ts
   # Should show 11/11 passing
   ```

### Phase 3: Fix Database Query Tests (15-30 min)

**Goal**: Get remaining 4-5 tests passing

**Approach**:

1. **Identify Test File**:

   ```powershell
   # Search for failing tests
   npm test 2>&1 | Select-String -Pattern "database|query" -Context 5
   ```

2. **Run Test in Isolation**:

   ```powershell
   npm test -- [identified-test-file].test.ts --reporter=verbose
   ```

3. **Common Fixes**:
   - **If schema mismatch**: Update test expectations to match actual schema
   - **If FK violation**: Use integration-test-factory for test data setup
   - **If query syntax**: Fix column names or JOIN conditions

4. **Validate Fix**:
   ```powershell
   npm test -- [identified-test-file].test.ts
   # Should show N/N passing
   ```

### Phase 4: Full Test Suite Validation (10 min)

**Goal**: Confirm 315/315 tests passing

**Commands**:

```powershell
cd C:\code\uncharted-lands\server
npm test
# Expected output: 315/315 passing ✅
```

**Success Criteria**:

- ✅ All tests passing (315/315)
- ✅ No regressions in BLOCKER 2 tests
- ✅ No new test failures introduced

---

## Expected Outcomes

### Before Fix

```
Test Suites: 94.9% passing
Tests:       299/315 passing (16 failures)
Categories:
  - Passive repair: 11 failures
  - Database queries: 4-5 failures
```

### After Fix

```
Test Suites: 100% passing ✅
Tests:       315/315 passing ✅
Categories:
  - Passive repair: 11/11 passing ✅
  - Database queries: 5/5 passing ✅
```

---

## Implementation Guidelines

### For Passive Repair Tests

**Pattern 1: Time Mocking**

```typescript
// ❌ WRONG: Time not advancing
it('should repair 1% per hour', async () => {
	const structure = await createDamagedStructure(50); // 50% health
	await processPassiveRepair();
	expect(structure.health).toBe(51); // FAILS: Time didn't advance
});

// ✅ CORRECT: Mock time advancement
it('should repair 1% per hour', async () => {
	const structure = await createDamagedStructure(50);

	// Mock time advancement (1 hour = 3600000 ms)
	vi.advanceTimersByTime(3600000);

	await processPassiveRepair();

	// Refresh from database
	const updated = await db.query.structures.findFirst({
		where: eq(structures.id, structure.id)
	});

	expect(updated.health).toBe(51); // ✅ PASSES
});
```

**Pattern 2: Database Refresh**

```typescript
// ❌ WRONG: Reading stale cached data
it('should update health in database', async () => {
	const structure = await createDamagedStructure(50);
	await updateStructureHealth(structure.id, 75);
	expect(structure.health).toBe(75); // FAILS: Old object reference
});

// ✅ CORRECT: Refresh from database
it('should update health in database', async () => {
	const structure = await createDamagedStructure(50);
	await updateStructureHealth(structure.id, 75);

	// Refresh from database
	const updated = await db.query.structures.findFirst({
		where: eq(structures.id, structure.id)
	});

	expect(updated.health).toBe(75); // ✅ PASSES
});
```

### For Database Query Tests

**Pattern 1: Schema Validation**

```typescript
// ❌ WRONG: Hardcoded column names
it('should fetch settlement with resources', async () => {
	const settlement = await db.query.settlements.findFirst({
		with: { storage: true }
	});
	expect(settlement.storage.foodAmount).toBeDefined(); // FAILS: Wrong column name
});

// ✅ CORRECT: Use actual schema
it('should fetch settlement with resources', async () => {
	const settlement = await db.query.settlements.findFirst({
		with: { storage: true }
	});
	expect(settlement.storage.food).toBeDefined(); // ✅ PASSES (correct column)
});
```

**Pattern 2: FK Relationships**

```typescript
// ❌ WRONG: Missing FK relationships
it('should create structure', async () => {
	const structure = await db.insert(structures).values({
		name: 'Test Farm',
		structureType: 'FARM'
		// Missing: settlementId, plotId (FK violations!)
	});
});

// ✅ CORRECT: Use integration-test-factory
it('should create structure', async () => {
	const { structure } = await testFactory.createTestPlotChain({
		includeExtractor: true,
		extractorType: 'FARM'
	});
	// ✅ All FK relationships created automatically
});
```

---

## Rollback Plan

**If fixes introduce regressions**:

1. **Identify Regression**:

   ```powershell
   npm test -- [previously-passing-test].test.ts
   ```

2. **Revert Changes**:

   ```powershell
   git diff HEAD
   git checkout -- [modified-file]
   ```

3. **Re-run Tests**:

   ```powershell
   npm test
   # Should return to 299/315 passing
   ```

4. **Document Issue**:
   - Add note to this directive about what failed
   - Create separate issue for investigation

---

## Success Metrics

### Quantitative

- ✅ 315/315 tests passing (100%)
- ✅ 0 test failures
- ✅ 0 regressions in BLOCKER 2 tests
- ✅ Test suite runtime < 5 minutes

### Qualitative

- ✅ All test categories passing (unit, integration, E2E)
- ✅ CI/CD pipeline green
- ✅ No flaky tests (run suite 3x, all pass)
- ✅ Test coverage maintained or improved

---

## Documentation Updates

**After successful fix**:

1. **Update `GDD-Implementation-Tracker.md`**:

   ```markdown
   **BLOCKER 2**: ✅ **100% COMPLETE** (Production System Refactor)

   - Test Results:
     - Unit Tests: **26/26 passing** (100%) ✅
     - Integration Tests: **315/315 passing** (100%) ✅ ← UPDATED
     - Overall Tests: **100% passing** ✅ ← UPDATED
   ```

2. **Update `AUDIT-GDD-Implementation-Status.md`**:

   ```markdown
   **Overall Status**:

   - **Integration Tests**: 315/315 passing (100%) ✅ (Nov 26, 2025) ← UPDATED
   - **Test Suite Health**: 100% ✅ ← ADDED
   ```

3. **Update `BLOCKER-2-COMPLETION-REPORT.md`**:

   ```markdown
   ### Test Suite Summary

   **Overall Integration Tests**: 315/315 passing (100%) ✅ ← UPDATED

   - ✅ Production-related tests: 24/24 passing (100%)
   - ✅ Passive repair tests: 11/11 passing (100%) ← UPDATED
   - ✅ Database query tests: 5/5 passing (100%) ← UPDATED
   ```

4. **Close BLOCKER 2**:

   ```markdown
   **BLOCKER 2 Status**: ✅ **100% COMPLETE** ← UPDATED

   **Remaining Work**: None ← UPDATED
   ```

---

## Agent Checklist

### Pre-Execution

- [ ] Read current test failure output
- [ ] Identify exact test files and names
- [ ] Understand failure patterns
- [ ] Review test implementation

### Execution

- [ ] Fix passive repair tests (11 tests)
- [ ] Fix database query tests (4-5 tests)
- [ ] Validate no regressions
- [ ] Run full test suite

### Post-Execution

- [ ] All tests passing (315/315)
- [ ] Update tracking documents
- [ ] Commit changes with descriptive message
- [ ] Close BLOCKER 2 issue
- [ ] Report completion

---

## Estimated Timeline

| Phase     | Task                       | Estimated Time  |
| --------- | -------------------------- | --------------- |
| 1         | Identify exact failures    | 15 min          |
| 2         | Fix passive repair tests   | 30-45 min       |
| 3         | Fix database query tests   | 15-30 min       |
| 4         | Full test suite validation | 10 min          |
| 5         | Documentation updates      | 10 min          |
| **TOTAL** | **Complete test fix**      | **1.5-2 hours** |

---

## Agent Execution Command

**To execute this directive**:

```powershell
# Step 1: Identify failures
cd C:\code\uncharted-lands\server
npm test 2>&1 | Tee-Object -FilePath test-failures.log
cat test-failures.log

# Step 2: Fix passive repair tests
npm test -- passive-repair-integration.test.ts --reporter=verbose

# Step 3: Fix database query tests
# (Identify file first, then run)

# Step 4: Validate full suite
npm test

# Step 5: Update documentation
# (See "Documentation Updates" section above)
```

---

**Directive Created**: November 26, 2025  
**Target Completion**: November 26, 2025 (same day)  
**Confidence Level**: HIGH (90%) - Test failures are isolated and unrelated to BLOCKER 2  
**Next Action**: Execute Phase 1 to identify exact failures
