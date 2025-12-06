# E2E Test Admin Access Solution

## Problem

E2E tests require admin access to create servers and worlds, but the `registerUser` helper only creates regular users (MEMBER role).

## Solution Options

### Option 1: Manual Database Setup (RECOMMENDED FOR NOW)

Run this SQL before E2E tests:

```sql
-- Create admin account
INSERT INTO "Account" (id, email, "passwordHash", "userAuthToken", role)
VALUES (
  'admin-e2e-test',
  'admin.e2e@test.com',
  '$argon2id$v=19$m=65536,t=3,p=4$...',  -- Hash of 'AdminPassword123!'
  'admin-auth-token',
  'ADMINISTRATOR'
);
```

### Option 2: Add Admin Seed in Test Environment

Modify `server/src/db/seed.ts` to create an admin account when `NODE_ENV=test`.

### Option 3: Add Test-Only Admin Creation Endpoint

Add POST `/api/test/create-admin` endpoint that only works in test environment.

### Option 4: Modify E2E Helper to Support Admin Registration

Update `auth.helpers.ts` to have a `registerAdminUser` function that:

1. Registers normal user
2. Makes database call to update role to ADMINISTRATOR

## Current Blocker

Both endpoints require admin:

- POST `/api/servers` - requires `authenticateAdmin`
- POST `/api/worlds` - requires `authenticateAdmin`

## Recommended Approach

1. Create a one-time database setup script that creates an admin account
2. Update E2E tests to use this admin account for server/world creation
3. Keep using regular user accounts for actual test scenarios

## Implementation

See `scripts/setup-e2e-admin.sql` for SQL commands.
