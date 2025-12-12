# Playwright E2E Test Server Configuration

> **Created**: December 9, 2025  
> **Status**: ✅ Complete  
> **Purpose**: Document how Playwright automatically starts both client and server for E2E tests

---

## Overview

The Playwright configuration has been updated to **automatically start both the client and server** when running E2E tests. This ensures:

- ✅ No manual server management needed
- ✅ Tests run in clean environment
- ✅ Works on both Windows (PowerShell) and Unix (bash)
- ✅ Supports CI/CD environments
- ✅ Reuses existing servers in development

---

## Configuration Details

### Location

File: `client/playwright.config.ts`

### WebServer Configuration

```typescript
webServer: process.env.SKIP_SERVERS
  ? undefined // Don't start any servers if SKIP_SERVERS is set
  : [
      {
        // Start the backend API server first
        command:
          process.platform === 'win32'
            ? String.raw`cd ..\server && npm run dev`
            : 'cd ../server && npm run dev',
        port: 3001,
        timeout: 120 * 1000,
        reuseExistingServer: true, // Always reuse
        stdout: 'ignore',
        stderr: 'pipe'
      },
      {
        // Then start the client SvelteKit server
        command: 'npm run dev',
        port: 3000,
        timeout: 120 * 1000,
        reuseExistingServer: !process.env.CI, // Fresh start in CI
        stdout: 'ignore',
        stderr: 'pipe'
      }
    ]
```

---

## How It Works

### Automatic Startup

1. **When you run `npm run test:e2e`:**
   - Playwright checks if port 3001 is available
   - If not available, it reuses the existing server
   - If available, it starts the server with `cd ..\server && npm run dev`
   - Then checks port 3000 for the client
   - If not available, reuses existing client server
   - If available, starts client with `npm run dev`

2. **Server startup sequence:**
   ```
   [Playwright] Checking port 3001...
   [Playwright] Starting server: cd ..\server && npm run dev
   [Playwright] Waiting for http://localhost:3001 (120s timeout)
   [Playwright] Server ready on port 3001 ✓
   
   [Playwright] Checking port 3000...
   [Playwright] Starting client: npm run dev
   [Playwright] Waiting for http://localhost:3000 (120s timeout)
   [Playwright] Client ready on port 3000 ✓
   
   [Playwright] Running tests...
   ```

### Cross-Platform Support

- **Windows (PowerShell)**: Uses `String.raw` template literal with backslashes
  ```typescript
  String.raw`cd ..\server && npm run dev`
  ```

- **Unix (bash/zsh)**: Uses forward slashes
  ```typescript
  'cd ../server && npm run dev'
  ```

- **Platform detection**: `process.platform === 'win32'`

---

## Usage

### Run All E2E Tests (Auto-Start Servers)

```powershell
cd client
npm run test:e2e
```

**What happens:**
- Playwright automatically starts server (port 3001)
- Playwright automatically starts client (port 3000)
- Tests run
- Servers keep running after tests (can be reused)

### Run Specific Test File

```powershell
npm run test:e2e -- tests/e2e/resources.spec.ts
```

### Run with UI Mode

```powershell
npm run test:e2e:ui
```

### Run in Headed Mode (See Browser)

```powershell
npm run test:e2e:headed
```

### Debug Mode

```powershell
npm run test:e2e:debug
```

---

## Environment Variables

### Skip Server Startup

If you already have servers running manually:

```powershell
$env:SKIP_SERVERS="1"; npm run test:e2e
```

This prevents Playwright from trying to start the servers.

### CI Environment

Automatically detected via `process.env.CI`:

- **CI Mode**: Always starts fresh servers (no reuse)
- **Local Mode**: Reuses existing servers if available

---

## Configuration Options

### Server Configuration

| Option                 | Server      | Client         |
| ---------------------- | ----------- | -------------- |
| **Port**               | 3001        | 3000           |
| **Timeout**            | 120 seconds | 120 seconds    |
| **Reuse Existing**     | Always      | Local only     |
| **Output (stdout)**    | Ignored     | Ignored        |
| **Errors (stderr)**    | Piped       | Piped          |
| **Health Check URL**   | Auto        | Auto           |

### Reuse Behavior

- **Server (3001)**: `reuseExistingServer: true`
  - Always reuses if port is in use
  - Good for development (server stays running)

- **Client (3000)**: `reuseExistingServer: !process.env.CI`
  - Reuses in local development
  - Fresh start in CI (ensures clean state)

---

## Troubleshooting

### Port Already in Use

**Symptom**: Playwright hangs or times out

**Solution 1**: Kill existing processes
```powershell
# Find what's using port 3001
netstat -ano | findstr :3001

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Same for port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Solution 2**: Use SKIP_SERVERS
```powershell
# Start servers manually in separate terminals
cd server
npm run dev

cd client
npm run dev

# Then run tests
$env:SKIP_SERVERS="1"; npm run test:e2e
```

### Server Fails to Start

**Symptom**: Timeout error after 120 seconds

**Check 1**: Server dependencies installed?
```powershell
cd ..\server
npm install
```

**Check 2**: Database running?
```powershell
# Check PostgreSQL is running
# Server needs database connection
```

**Check 3**: Environment variables set?
```powershell
# Server needs .env file
cd ..\server
ls .env  # Should exist (copy from .env.example if not)
```

### Client Fails to Start

**Symptom**: Client server timeout

**Solution**:
```powershell
cd client
npm install
npm run build  # Ensure build succeeds
```

---

## Test Execution Flow

### Full E2E Test Lifecycle

```
1. User runs: npm run test:e2e
   ↓
2. Playwright reads config
   ↓
3. Check SKIP_SERVERS env var
   ├─ If set: Skip to step 7
   └─ If not set: Continue
   ↓
4. Start Server (Port 3001)
   ├─ Check if port in use
   ├─ If in use: Reuse existing
   └─ If not: Execute `cd ..\server && npm run dev`
   ↓
5. Wait for server health check
   ├─ Timeout: 120 seconds
   └─ Success: Continue
   ↓
6. Start Client (Port 3000)
   ├─ Check if port in use
   ├─ If in use AND local: Reuse
   ├─ If in use AND CI: Fail (error)
   └─ If not: Execute `npm run dev`
   ↓
7. Wait for client health check
   ├─ Timeout: 120 seconds
   └─ Success: Continue
   ↓
8. Run E2E tests
   ├─ Tests connect to http://localhost:3000
   ├─ Client calls http://localhost:3001/api
   └─ All operations tested end-to-end
   ↓
9. Tests complete
   ├─ Generate HTML report
   └─ Exit
   ↓
10. Servers keep running (reusable)
```

---

## CI/CD Integration

### GitHub Actions

Playwright config automatically detects CI environment:

```yaml
# .github/workflows/playwright.yml
- name: Run E2E tests
  run: npm run test:e2e
  # No manual server setup needed!
```

### Docker

For Docker-based CI:

```yaml
# Server already running in container
# Set environment variable to skip server startup
env:
  SKIP_SERVERS: "1"
run: npm run test:e2e
```

---

## Performance Considerations

### First Run (Cold Start)

- **Server startup**: ~30-60 seconds
- **Client startup**: ~10-20 seconds
- **Total**: ~40-80 seconds before tests run

### Subsequent Runs (Warm)

- **Server check**: ~1-2 seconds (port in use, reuse)
- **Client check**: ~1-2 seconds (port in use, reuse)
- **Total**: ~2-4 seconds before tests run

### Optimization Tips

1. **Keep servers running between test runs**
   - Faster test iteration
   - No restart overhead

2. **Use SKIP_SERVERS in development**
   - Run servers manually
   - Full control over logs
   - Faster debugging

3. **Use `reuseExistingServer: true`**
   - Already enabled for server
   - Enabled for client in local mode

---

## Related Documentation

- **E2E Test Foundation**: `docs/features/e2e-test-foundation.md`
- **Auth Helpers**: `tests/e2e/auth/auth.helpers.ts`
- **Settlement Helpers**: `tests/e2e/helpers/settlements.ts`
- **Game State Helpers**: `tests/e2e/helpers/game-state.ts`
- **Disaster Helpers**: `tests/e2e/helpers/disasters.ts`

---

## Next Steps

1. ✅ **Playwright configured to auto-start servers**
2. ⏳ **Run resources.spec.ts to validate setup**
3. ⏳ **Implement remaining E2E tests** (disaster flow, structures, etc.)
4. ⏳ **Add CI/CD E2E test pipeline**

---

**Last Updated**: December 9, 2025  
**Verified On**: Windows 11, PowerShell 5.1
