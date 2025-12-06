# E2E Test Settlement Creation - ADMIN ACCESS BLOCKER

## Status: BLOCKED

### Problem Summary

After fixing the world creation parameters to use server-side generation, E2E tests now fail because:

1. Server creation requires `ADMINISTRATOR` role (`POST /api/servers` uses `authenticateAdmin`)
2. World creation requires `ADMINISTRATOR` role (`POST /api/worlds` uses `authenticateAdmin`)
3. E2E tests use `registerUser()` which creates `MEMBER` role accounts

### Error Message

```
Error: Failed to create world: 403 {"error":"Forbidden","code":"NOT_ADMIN","message":"Administrator access required"}
```

### Root Cause

E2E tests MUST use the actual API (not bypass it like integration tests), but the API endpoints for infrastructure setup (servers, worlds) require admin access for security reasons.

### Solutions Considered

**Option A: Use Integration Test Pattern** ❌ NOT SUITABLE

- Integration tests directly insert into database: `db.insert(worlds).values(...)`
- This bypasses API authentication entirely
- **Problem**: E2E tests MUST test the full stack including auth

**Option B: Create Admin Test Account** ✅ RECOMMENDED

- Pre-create admin account in database for E2E tests
- Update E2E tests to use admin credentials for server/world setup
- Switch to regular user for actual test scenarios
- **Problem**: Requires one-time database setup

**Option C: Add Test-Only Admin Creation Endpoint** ⚠️ COMPLEX

- Add `POST /api/test/admin` endpoint that only works when `NODE_ENV=test`
- **Problem**: Adds test-specific code to production codebase

**Option D: Modify API to Allow Member World Creation** ❌ SECURITY RISK

- Remove `authenticateAdmin` from world creation
- **Problem**: Opens production security hole

### Current Code State

#### Fixed ✅

- `resources.spec.ts` lines 83-164: Updated to use proper world creation parameters
- World creation now includes: `serverId`, `generate: true`, `width`, `height`, `elevationSeed`
- Removed broken legacy pattern: `size: 'SMALL'`, `seed: 'test-seed-123'`

####Blocked ❌

- Cannot run E2E tests until admin access resolved
- 33 tests failing with 403 Forbidden

### Recommended Implementation (Option B)

#### Step 1: Create Setup Script

```powershell
# Run once before E2E tests
# File: client/scripts/setup-e2e-environment.ps1

# Create admin account
INSERT INTO "Account" (id, email, passwordHash, role)
VALUES ('e2e-admin-id', 'admin.e2e@test.com', '$argon2...', 'ADMINISTRATOR');

# Create test server
INSERT INTO "Server" (id, name, hostname, port, status)
VALUES ('e2e-server-id', 'E2E Test Server', 'localhost', 3001, 'ONLINE');
```

#### Step 2: Update E2E Tests

```typescript
// resources.spec.ts - before each
// 1. Login as admin for infrastructure setup
await loginUser(page, 'admin.e2e@test.com', 'AdminPassword123!');

// 2. Get/create server and world (with admin session)
// ... server/world creation code ...

// 3. Logout admin, register regular test user
await logoutUser(page);
await registerUser(page, testUserEmail, TEST_USERS.VALID.password);

// 4. Continue with test scenarios as regular user
```

### Files Created

- ✅ `client/docs/E2E-ADMIN-ACCESS.md` - Problem analysis
- ✅ `client/scripts/setup-e2e-db.sql` - SQL setup script (needs password hash)
- ✅ `client/tests/e2e/setup-test-server.ts` - Playwright setup script (complex)

### Next Actions Required

1. **Choose solution** (recommend Option B)
2. **Generate password hash** for admin account using Argon2
3. **Run database setup** script
4. **Update E2E test helpers** to support admin login
5. **Update beforeEach** to use admin for infrastructure, regular user for tests
6. **Verify all tests pass**

### Timeline Estimate

- Option B implementation: 1-2 hours
- Includes: Hash generation, SQL execution, E2E helper updates, test validation

### Alternative: Temporary Workaround

If immediate testing needed without admin setup:

1. Manually create server in database via integration test
2. Update E2E test to skip server/world creation if exists
3. Run tests against pre-created infrastructure
4. **Note**: This doesn't test the full stack (misses API validation)

---

**Created**: December 4, 2025  
**Last Updated**: December 4, 2025  
**Status**: Awaiting decision on solution approach
