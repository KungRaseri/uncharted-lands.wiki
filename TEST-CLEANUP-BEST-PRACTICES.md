# Test Cleanup Best Practices Guide

## Overview

This guide provides patterns and best practices for ensuring all tests properly clean up after themselves, preventing data accumulation in the test database.

---

## Server Tests

### Integration Tests - Using Test Factory

**✅ PREFERRED METHOD** - Use the test factory pattern for full entity chains:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  createTestSettlement,
  cleanupTestChain,
  type TestEntityChain
} from '../../helpers/integration-test-factory.js';

describe('My Integration Test', () => {
  let testChain: TestEntityChain;

  beforeEach(async () => {
    // Creates: account → profile → server → world → region → biome → tile → settlement
    testChain = await createTestSettlement({
      settlementName: 'Test Settlement',
      accountEmail: 'test@example.com',
    });
  });

  afterEach(async () => {
    // Cleans up ALL entities in reverse dependency order
    await cleanupTestChain(testChain);
  });

  it('should do something', async () => {
    // Use testChain.settlement, testChain.world, etc.
    expect(testChain.settlement.name).toBe('Test Settlement');
  });
});
```

### Integration Tests - Manual Cleanup with TestDataTracker

If you need custom entity creation:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestDataTracker } from '../../helpers/db-cleanup.js';
import { db } from '../../../src/db/index.js';
import { accounts, worlds } from '../../../src/db/schema.js';

describe('My Custom Test', () => {
  let tracker: TestDataTracker;

  beforeEach(() => {
    tracker = new TestDataTracker();
  });

  afterEach(async () => {
    // Automatically cleans up all tracked entities
    await tracker.cleanup();
  });

  it('should create account', async () => {
    const [account] = await db.insert(accounts).values({
      id: createId(),
      email: 'test@example.com',
      // ...
    }).returning();

    // Track for cleanup
    tracker.trackAccount(account.id);

    // Test logic...
  });
});
```

### Unit Tests - Mock Cleanup

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('My Unit Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should work', () => {
    const spy = vi.spyOn(console, 'log');
    // Test logic...
    expect(spy).toHaveBeenCalled();
  });
});
```

---

## Client E2E Tests

### Shared World Pattern (Most E2E Tests)

When multiple tests use the same world:

```typescript
import { test, expect } from '@playwright/test';
import { registerUser, generateUniqueEmail, cleanupTestUser } from './auth/auth.helpers.js';
import { createWorldViaAPI, deleteWorld } from './helpers/worlds.js';

let testWorldId: string;
let adminSessionToken: string;
let testUserEmail: string;
let sessionCookieValue: string;

test.describe('My E2E Test Suite', () => {
  // Create world ONCE for all tests
  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Create admin user
    const adminEmail = generateUniqueEmail('my-test-admin');
    await registerUser(page, adminEmail, 'TestPassword1234567890!');

    const cookies = await context.cookies();
    const sessionCookie = cookies.find((c) => c.name === 'session');
    adminSessionToken = sessionCookie!.value;

    // Elevate to admin
    await page.request.put(`${apiUrl}/test/elevate-admin/${encodeURIComponent(adminEmail)}`);

    // Get or create server
    const serversResponse = await page.request.get(`${apiUrl}/servers`, {
      headers: { Cookie: `session=${adminSessionToken}` }
    });
    const servers = await serversResponse.json();
    const testServerId = servers[0].id;

    // Create world
    const worldData = await createWorldViaAPI(
      page.request,
      testServerId,
      adminSessionToken,
      { name: `Test World ${Date.now()}`, size: 'TINY' },
      true
    );
    testWorldId = worldData.id;

    await page.close();
    await context.close();
  });

  // Clean up world after ALL tests
  test.afterAll(async ({ browser }) => {
    if (testWorldId) {
      try {
        const context = await browser.newContext();
        const page = await context.newPage();
        await deleteWorld(page.request, testWorldId); // ⚠️ CORRECT: Pass worldId, not session token!
        await page.close();
        await context.close();
      } catch (error) {
        console.error('[E2E] Failed to delete world:', error);
      }
    }
  });

  // Create new user for EACH test
  test.beforeEach(async ({ page, request }) => {
    testUserEmail = generateUniqueEmail('my-test');
    await registerUser(page, testUserEmail, 'TestPassword1234567890!');

    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find((c) => c.name === 'session');
    sessionCookieValue = sessionCookie!.value;

    // Create settlement in shared world
    const accountResponse = await request.get(`${apiUrl}/account/me`, {
      headers: { Cookie: `session=${sessionCookieValue}` }
    });
    const account = await accountResponse.json();

    const settlementResponse = await request.post(`${apiUrl}/settlements`, {
      headers: { Cookie: `session=${sessionCookieValue}` },
      data: {
        worldId: testWorldId,
        serverId: testServerId,
        accountId: account.id,
        username: account.profile?.username || testUserEmail,
        name: 'Test Settlement'
      }
    });

    const settlement = await settlementResponse.json();
    testSettlementId = settlement.id;
  });

  // Clean up user after EACH test
  test.afterEach(async ({ request }) => {
    if (testUserEmail) {
      try {
        await cleanupTestUser(request, testUserEmail);
      } catch (error) {
        console.warn('[E2E] Failed to cleanup user:', error);
      }
    }
  });

  test('should work', async ({ page }) => {
    // Test logic...
  });
});
```

### Individual World Pattern

When each test needs its own world:

```typescript
test.beforeEach(async ({ browser }) => {
  // Create world per test
  const worldData = await createWorldViaAPI(...);
  testWorldId = worldData.id;
});

test.afterEach(async ({ browser }) => {
  // Delete world per test
  if (testWorldId) {
    await deleteWorld(page.request, testWorldId);
  }
});
```

---

## Client Unit Tests

### Component Tests

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import '@testing-library/jest-dom/vitest';
import MyComponent from '$lib/components/MyComponent.svelte';

describe('MyComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock DOM APIs if needed
    (HTMLElement.prototype as any).animate = vi.fn(() => ({
      finished: Promise.resolve(),
      cancel: vi.fn(),
    }));
  });

  it('should render', () => {
    const { getByText } = render(MyComponent, { props: { title: 'Test' } });
    expect(getByText('Test')).toBeInTheDocument();
  });
});
```

### Store Tests

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { myStore } from '$lib/stores/my-store.svelte';

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    clear: () => { store = {}; }
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

describe('myStore', () => {
  beforeEach(() => {
    localStorageMock.clear();
    myStore.reset(); // If store has reset method
  });

  it('should store data', () => {
    myStore.setValue('test');
    expect(myStore.getValue()).toBe('test');
  });
});
```

---

## Common Pitfalls

### ❌ WRONG: Incorrect deleteWorld call

```typescript
test.afterAll(async ({ browser }) => {
  await deleteWorld(page.request, adminSessionToken); // WRONG! Pass worldId, not token
});
```

### ✅ CORRECT: Pass worldId

```typescript
test.afterAll(async ({ browser }) => {
  await deleteWorld(page.request, testWorldId); // Correct!
});
```

---

### ❌ WRONG: No cleanup at all

```typescript
describe('My Test', () => {
  let testChain: TestEntityChain;

  beforeEach(async () => {
    testChain = await createTestSettlement();
  });

  // ❌ Missing afterEach - data will accumulate!

  it('should work', () => {
    // ...
  });
});
```

### ✅ CORRECT: Always cleanup

```typescript
describe('My Test', () => {
  let testChain: TestEntityChain;

  beforeEach(async () => {
    testChain = await createTestSettlement();
  });

  afterEach(async () => {
    await cleanupTestChain(testChain); // ✅ Cleanup added
  });

  it('should work', () => {
    // ...
  });
});
```

---

### ❌ WRONG: Cleanup without error handling

```typescript
test.afterAll(async ({ browser }) => {
  await deleteWorld(page.request, testWorldId); // May throw and break other cleanups
});
```

### ✅ CORRECT: Wrap in try-catch

```typescript
test.afterAll(async ({ browser }) => {
  try {
    await deleteWorld(page.request, testWorldId);
  } catch (error) {
    console.warn('[Cleanup] Failed:', error); // Don't break other tests
  }
});
```

---

## Checklist for New Tests

Before committing a new test file:

- [ ] All integration tests use `beforeEach` + `afterEach`
- [ ] All e2e tests with worlds use `afterAll` to delete world
- [ ] All e2e tests with users use `afterEach` to cleanup users
- [ ] All cleanup is wrapped in try-catch
- [ ] Test factories are used when creating multiple entities
- [ ] Manual entity creation is tracked with `TestDataTracker`
- [ ] Tests pass when run multiple times consecutively
- [ ] Database has no leftover test data after tests complete

---

## Verification

### Check Database After Tests

```powershell
# Server
cd server
npm run test
npm run db:studio
# Check for test accounts/worlds

# Client
cd client
npm run test:e2e
# Then check database via server/npm run db:studio
```

### Run Tests Multiple Times

```powershell
# Should work without manual cleanup
npm run test
npm run test
npm run test
```

If tests fail on second run, cleanup is insufficient!

---

## References

- **Test Factory**: `server/tests/helpers/integration-test-factory.ts`
- **Test Tracker**: `server/tests/helpers/db-cleanup.ts`
- **E2E Helpers**: `client/tests/e2e/helpers/worlds.ts`, `client/tests/e2e/auth/auth.helpers.ts`
- **Audit Report**: `docs/TEST-CLEANUP-AUDIT.md`
- **Fix Summary**: `docs/TEST-CLEANUP-FIXES-SUMMARY.md`
