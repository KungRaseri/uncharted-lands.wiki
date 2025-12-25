# Test Data Cleanup Audit & Fixes

## Issues Identified

### Server Tests

#### Integration Tests - Missing or Incomplete Cleanup

1. **API Tests** (`server/tests/integration/api/*.test.ts`)
   - Many API tests create database records via HTTP requests but don't clean them up
   - Missing `afterEach` hooks to delete created entities
   - Examples: `api/account.test.ts`, `api/auth.test.ts`, `api/worlds.test.ts`, etc.

2. **Event Handler Tests** (`server/tests/integration/events/*.test.ts`)
   - Mock-based tests but may create real database entries
   - Need verification that all database interactions are properly mocked

3. **Game Tests** (`server/tests/integration/game/*.test.ts`)
   - `load-test-settlements.test.ts` - Good cleanup in `afterEach`/`afterAll` ✅
   - `staggered-processing.test.ts` - Uses mocks, needs cleanup verification
   - `damage-production-chain.test.ts` - Has `afterAll` but may need per-test cleanup
   - `consumption-integration.test.ts` - Needs audit

4. **Settlement Tests** (`server/tests/integration/settlements/*.test.ts`)
   - `settlement-creation.test.ts` - Unit-style tests with no database calls (OK) ✅
   
5. **Utils Tests** (`server/tests/integration/utils/*.test.ts`)
   - `area-calculator.integration.test.ts` - Good cleanup ✅
   - `building-validator.integration.test.ts` - Needs audit
   - `area-debug.test.ts` - Needs audit

#### Unit Tests - Mock Cleanup Issues

1. **Middleware Tests** (`server/tests/unit/middleware/*.test.ts`)
   - Most use `vi.clearAllMocks()` in `afterEach` ✅
   - Need verification that all spies are properly restored

2. **Game Logic Tests** (`server/tests/unit/game/*.test.ts`)
   - Mostly pure logic tests with no side effects ✅
   - `disaster-scheduler.test.ts` - Uses timers, needs `vi.useRealTimers()` in cleanup

### Client Tests

#### E2E Tests - Leftover Data Issues

1. **Auth Tests** (`client/tests/e2e/auth/*.spec.ts`)
   - `register.spec.ts` - Has cleanup ✅
   - `login.spec.ts` - Has cleanup ✅
   - `auth-flow.spec.ts` - Has cleanup ✅

2. **Game Tests** (`client/tests/e2e/*.spec.ts`)
   - Most tests create worlds/settlements in `beforeAll`
   - Cleanup in `afterAll` BUT may fail if test crashes
   - Need more robust cleanup (try-catch, force cleanup before each suite)
   - Examples with cleanup issues:
     - `disaster.spec.ts` - Has `afterAll` but may leave data if tests fail early
     - `construction-queue.spec.ts` - Same issue
     - `building-area-system.spec.ts` - Same issue
     - `multiplayer.spec.ts` - Same issue
     - `network.spec.ts` - Same issue
     - `population.spec.ts` - Same issue
     - `resources.spec.ts` - Same issue
     - `settlement-ui.spec.ts` - Same issue
     - `structures.spec.ts` - Same issue

3. **Simple Tests** (`client/tests/e2e/index.spec.ts`, `introduction.spec.ts`)
   - No database interaction (OK) ✅

#### Unit Tests - Mock Cleanup

1. **Client Unit Tests** (`client/tests/unit/**/*.spec.ts`)
   - Need to verify all stores are reset between tests
   - Mock localStorage needs cleanup
   - Mock Socket.IO needs proper disconnection

## Cleanup Solutions

### Server Integration Tests

#### Solution 1: Use TestDataTracker Universally

All integration tests that create database records should use `TestDataTracker`:

```typescript
import { TestDataTracker } from '../../helpers/db-cleanup.js';

let tracker: TestDataTracker;

beforeEach(() => {
  tracker = new TestDataTracker();
});

afterEach(async () => {
  await tracker.cleanup();
});

// In test:
const account = await createAccount(...);
tracker.trackAccount(account.id);
```

#### Solution 2: Use Integration Test Factory

Prefer using the test factory for common entity chains:

```typescript
import { createTestSettlement, cleanupTestChain } from '../../helpers/integration-test-factory.js';

let testChain: TestEntityChain;

beforeEach(async () => {
  testChain = await createTestSettlement();
});

afterEach(async () => {
  await cleanupTestChain(testChain);
});
```

#### Solution 3: API Test Cleanup

For API tests, track created IDs from responses and clean up:

```typescript
const createdIds: string[] = [];

afterEach(async () => {
  for (const id of createdIds) {
    await db.delete(table).where(eq(table.id, id));
  }
  createdIds.length = 0;
});
```

### Client E2E Tests

#### Solution 1: Robust Cleanup with Try-Catch

```typescript
test.afterAll(async ({ browser }) => {
  try {
    if (testWorldId) {
      await deleteWorld(testWorldId, adminSessionToken);
    }
    if (testUserEmail) {
      const context = await browser.newContext();
      await cleanupTestUser(context.request, testUserEmail);
      await context.close();
    }
  } catch (error) {
    console.warn('[Cleanup] Failed:', error);
  }
});
```

#### Solution 2: Pre-Test Cleanup

Add cleanup BEFORE tests to remove any leftover data:

```typescript
test.beforeAll(async ({ browser }) => {
  // Clean up any leftover data from previous runs
  const context = await browser.newContext();
  try {
    const oldWorlds = await findWorldsByPattern('E2E Test World*');
    for (const world of oldWorlds) {
      await deleteWorld(world.id);
    }
  } catch (error) {
    // Ignore cleanup failures
  }
  await context.close();
});
```

#### Solution 3: Shared Cleanup Utility

Create a central cleanup utility that runs before test suites:

```typescript
// client/tests/e2e/setup/global-cleanup.ts
export async function cleanupLeftoverTestData() {
  // Clean up old test accounts
  // Clean up old test worlds
  // Clean up old test settlements
}
```

### Client Unit Tests

#### Solution 1: Store Reset

Create a utility to reset all Svelte stores:

```typescript
// client/tests/test-utils.ts
export function resetAllStores() {
  // Reset each store to initial state
}

// In tests:
afterEach(() => {
  resetAllStores();
});
```

## Implementation Plan

1. ✅ Create this audit document
2. ⏳ Fix server integration tests (add TestDataTracker/cleanup)
3. ⏳ Fix server unit tests (verify mock cleanup)
4. ⏳ Fix client e2e tests (add robust cleanup)
5. ⏳ Fix client unit tests (add store reset)
6. ⏳ Create enhanced cleanup utilities
7. ⏳ Verify all tests with full test run
