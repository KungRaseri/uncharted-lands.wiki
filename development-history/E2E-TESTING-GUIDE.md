# E2E Testing Setup Guide

This guide explains how to run end-to-end (E2E) tests for Uncharted Lands.

---

## Quick Start (Recommended: Docker Compose)

### Prerequisites

- Docker Desktop installed and running
- PowerShell (Windows) or Bash (Unix)

### Running Tests

```powershell
# 1. Load E2E functions
. .\scripts\e2e-docker.ps1

# 2. Run all tests (starts Docker, runs tests, stops Docker)
Test-E2E

# 3. Run specific test file
Test-E2E -TestFile "tests/e2e/resources.spec.ts"

# 4. Run with browser visible (debugging)
Test-E2E -Headed

# 5. Keep environment running after tests (for manual testing)
Test-E2E -KeepRunning
```

---

## Method 1: Docker Compose (Recommended)

Docker Compose provides a reliable, isolated E2E testing environment.

### Architecture

```
┌─────────────────────────────────────────────┐
│  Docker Compose E2E Environment             │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────┐  ┌─────────────┐          │
│  │  Client     │  │  Server     │          │
│  │  :3000      │  │  :3001      │          │
│  │  (Vite dev) │  │  (ts-node)  │          │
│  └──────┬──────┘  └──────┬──────┘          │
│         │                │                  │
│         └────────┬───────┘                  │
│                  │                          │
│         ┌────────▼────────┐                 │
│         │  PostgreSQL     │                 │
│         │  :5433          │                 │
│         │  (test DB)      │                 │
│         └─────────────────┘                 │
│                                             │
└─────────────────────────────────────────────┘
```

### Manual Commands

```powershell
# Start all services
docker-compose -f docker-compose.e2e.yml up -d

# View logs
docker-compose -f docker-compose.e2e.yml logs -f

# Run tests (with Docker environment running)
cd client
$env:SKIP_SERVERS = "1"
npm run test:e2e
Remove-Item Env:\SKIP_SERVERS

# Stop all services
docker-compose -f docker-compose.e2e.yml down

# Clean up volumes (reset database)
docker-compose -f docker-compose.e2e.yml down -v
```

### Troubleshooting

**Services not healthy?**

```powershell
# Check container status
docker ps

# View specific service logs
docker-compose -f docker-compose.e2e.yml logs server-test
docker-compose -f docker-compose.e2e.yml logs client-test
docker-compose -f docker-compose.e2e.yml logs postgres-test

# Restart a specific service
docker-compose -f docker-compose.e2e.yml restart server-test

# Rebuild and restart
docker-compose -f docker-compose.e2e.yml up -d --build
```

**Port conflicts?**

If ports 3000, 3001, or 5433 are already in use:

```powershell
# Stop conflicting services
docker-compose -f docker-compose.e2e.yml down

# Or change ports in docker-compose.e2e.yml
# Edit the "ports:" sections for each service
```

---

## Method 2: Direct Server Startup (Alternative)

Playwright can automatically start servers without Docker.

### How It Works

1. Playwright checks if servers are running on ports 3000/3001
2. If not running, it starts them using the scripts in `playwright.config.ts`
3. Tests run against the started servers
4. Servers are stopped when tests complete

### Running Tests

```powershell
cd client

# Run all tests (servers start automatically)
npm run test:e2e

# Run specific test
npm run test:e2e tests/e2e/resources.spec.ts

# Run with browser visible
npm run test:e2e -- --headed

# Run in debug mode
npm run test:e2e -- --debug
```

### Requirements

- PostgreSQL running locally on default port (5432)
- Environment variables configured (`.env` files in server/client)
- Dependencies installed (`npm install` in both server/ and client/)

### Limitations

- **Windows**: Requires PowerShell script execution policy
- **Database**: Must manually manage test database
- **Slower**: Cold start takes longer than Docker
- **Less Isolated**: Uses local database (potential conflicts)

---

## Method 3: Manual Server Management

For debugging or development, you can manually start servers.

### Steps

```powershell
# Terminal 1: Start PostgreSQL (if not running)
# (Or use Docker: docker run -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:17.5-alpine)

# Terminal 2: Start server
cd server
npm run dev

# Terminal 3: Start client
cd client
npm run dev

# Terminal 4: Run tests (with SKIP_SERVERS=1)
cd client
$env:SKIP_SERVERS = "1"
npm run test:e2e
Remove-Item Env:\SKIP_SERVERS
```

---

## Test Structure

### Helper Modules

Tests use helper modules for common operations:

- **`tests/e2e/auth/auth.helpers.ts`** - Authentication (register, login, cleanup)
- **`tests/e2e/helpers/settlements.ts`** - Settlement creation and management
- **`tests/e2e/helpers/game-state.ts`** - Game state verification (resources, population)
- **`tests/e2e/helpers/disasters.ts`** - Disaster triggering and validation

### Example Test

```typescript
import { test, expect } from '@playwright/test';
import { registerUser, TEST_USERS } from './auth/auth.helpers';
import { createSettlement, assertStartingResources } from './helpers/settlements';
import { waitForResourceProduction } from './helpers/game-state';

test('resource production works', async ({ page }) => {
  // Register and login
  await registerUser(page, TEST_USERS.VALID.email, TEST_USERS.VALID.password);
  
  // Create settlement
  const settlementId = await createSettlement(page, 'Test Settlement');
  
  // Verify resources increase over time
  const didProduce = await waitForResourceProduction(page, 'food', 15000);
  expect(didProduce).toBe(true);
});
```

---

## Configuration

### Environment Variables

**Docker Compose** (set in `docker-compose.e2e.yml`):

```yaml
services:
  server-test:
    environment:
      NODE_ENV: test
      DATABASE_URL: postgresql://uncharted_user:uncharted_password@postgres-test:5432/uncharted_test
      # ... other vars
```

**Direct Startup** (set in `.env` files):

Server (`server/.env`):
```
DATABASE_URL=postgresql://localhost:5432/uncharted_dev
SESSION_SECRET=your-secret-here
```

Client (`client/.env`):
```
PUBLIC_CLIENT_API_URL=http://localhost:3001
PUBLIC_WS_URL=ws://localhost:3001
```

### Playwright Configuration

Edit `client/playwright.config.ts` to customize:

- **Browsers**: Uncomment chromium/webkit in `projects[]`
- **Timeouts**: Adjust `timeout` and `expect.timeout`
- **Parallelization**: Change `fullyParallel` or `workers`
- **Server ports**: Modify `webServer[].port`

---

## CI/CD Integration

### GitHub Actions

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Start E2E environment
        run: docker-compose -f docker-compose.e2e.yml up -d
      
      - name: Wait for services
        run: sleep 30
      
      - name: Run E2E tests
        run: |
          cd client
          export SKIP_SERVERS=1
          npm run test:e2e
      
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: client/playwright-report/
      
      - name: Stop E2E environment
        if: always()
        run: docker-compose -f docker-compose.e2e.yml down
```

---

## Best Practices

### 1. Use Docker for Consistency

✅ **DO**: Use Docker Compose for all E2E tests
❌ **DON'T**: Rely on local server setup (too variable)

### 2. Clean Up After Tests

```typescript
test.afterEach(async ({ request }) => {
  // Delete test data
  await cleanupTestUser(request, testUserEmail);
  await deleteSettlement(request, settlementId);
});
```

### 3. Use Unique Test Data

```typescript
// Generate unique email for each test run
const testEmail = generateUniqueEmail('test-prefix');
```

### 4. Wait for Real Conditions

```typescript
// ❌ BAD: Arbitrary wait
await page.waitForTimeout(5000);

// ✅ GOOD: Wait for specific condition
await page.waitForSelector('[data-testid="settlement-loaded"]');
```

### 5. Use Data Attributes

```svelte
<!-- ✅ GOOD: Stable test selector -->
<div data-testid="resource-panel">

<!-- ❌ BAD: CSS class can change -->
<div class="bg-gray-100 p-4">
```

---

## Debugging Tests

### Visual Debugging

```powershell
# Run with browser visible
npm run test:e2e -- --headed

# Run in debug mode (pauses on failure)
npm run test:e2e -- --debug

# Run specific test with UI
npm run test:e2e tests/e2e/resources.spec.ts -- --headed
```

### Viewing Test Reports

```powershell
# After tests run, open HTML report
npm run test:e2e:report
```

### Inspecting Docker Services

```powershell
# Shell into server container
docker exec -it uncharted-server-test sh

# Shell into client container
docker exec -it uncharted-client-test sh

# Check database
docker exec -it uncharted-postgres-test psql -U uncharted_user -d uncharted_test
```

---

## Common Issues

### Issue: "Address already in use"

**Solution**: Stop conflicting services or use Docker

```powershell
# Check what's using port 3001
netstat -ano | findstr :3001

# Kill process (replace PID)
taskkill /PID <pid> /F

# Or use Docker (isolated)
Test-E2E
```

### Issue: "Database connection failed"

**Solution**: Check PostgreSQL is running

```powershell
# Docker Compose (recommended)
docker-compose -f docker-compose.e2e.yml up -d postgres-test

# Or check local PostgreSQL
Get-Service -Name postgresql-x64-17
```

### Issue: "Tests timeout"

**Solution**: Increase timeouts in `playwright.config.ts`

```typescript
timeout: 60 * 1000, // Increase to 60 seconds
```

### Issue: "Flaky tests"

**Solution**: Use proper wait conditions

```typescript
// ✅ Wait for network to be idle
await page.waitForLoadState('networkidle');

// ✅ Wait for specific element
await page.waitForSelector('[data-testid="loaded"]');

// ✅ Wait for Socket.IO connection
await waitForSocketEvent(page, 'connected');
```

---

## Performance Tips

### 1. Use API for Setup

```typescript
// ❌ SLOW: Create settlement via UI (30+ seconds)
await page.goto('/worlds');
await page.click('[data-tile-available]');
// ...

// ✅ FAST: Create via API (1-2 seconds)
const settlement = await createSettlementViaAPI(request, worldId, { name: 'Test' });
```

### 2. Reuse Test Data

```typescript
// ✅ Create once, use multiple times
test.beforeAll(async ({ request }) => {
  testWorld = await createWorld(request);
});

test.afterAll(async ({ request }) => {
  await deleteWorld(request, testWorld.id);
});
```

### 3. Run Tests in Parallel

```typescript
// playwright.config.ts
fullyParallel: true,
workers: process.env.CI ? 1 : undefined, // Use all cores locally
```

---

## Next Steps

- **Add more tests**: Use helpers to create game-specific tests
- **Improve helpers**: Add missing utility functions as needed
- **CI integration**: Set up GitHub Actions for automated testing
- **Visual regression**: Add screenshot comparison tests

---

**Last Updated**: December 9, 2025  
**Maintainer**: Development Team
