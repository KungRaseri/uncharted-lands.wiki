# Startup Logging Documentation

> **Created**: December 15, 2025  
> **Purpose**: Document the startup logging added to both server and client applications

---

## Overview

Both the **server** (Node.js/Express/Socket.IO) and **client** (SvelteKit SSR) now have comprehensive startup logging that provides visibility into:
- Application initialization
- Configuration settings
- System status
- Connection information
- When the application is ready to accept requests

---

## Server Startup Logging

**File**: `server/src/index.ts`

### What Gets Logged

When the server starts, you'll see a beautiful startup banner with the following information:

```
════════════════════════════════════════════════════════════════════════════════
  🎮 Uncharted Lands - Game Server
════════════════════════════════════════════════════════════════════════════════
  Environment:  development
  Node Version: v20.x.x
  Process ID:   12345
  Platform:     win32 (x64)
────────────────────────────────────────────────────────────────────────────────
  📡 Server Endpoints:
     WebSocket:    ws://0.0.0.0:3001
     REST API:     http://0.0.0.0:3001/api
     Health Check: http://0.0.0.0:3001/health
────────────────────────────────────────────────────────────────────────────────
  💾 Memory Usage:
     Heap Used:    45.23 MB
     Heap Total:   68.50 MB
     RSS:          120.75 MB
     External:     2.15 MB
────────────────────────────────────────────────────────────────────────────────
  🔌 Database:     ✓ Connected
  🌐 CORS Origins: 1 configured
     • http://localhost:5173
────────────────────────────────────────────────────────────────────────────────
  📍 Registered API Routes: 45 total

     /health:
       GET     /health

     /api:
       GET     /api/account/:id
       PUT     /api/account/:id
       DELETE  /api/account/:id
       ...
       (all routes listed by group)

════════════════════════════════════════════════════════════════════════════════
[STARTUP] ✓ All systems operational
[INFO] [GAME LOOP] Starting game loop at 60 ticks/second...
[INFO] [GAME LOOP] ✓ Game loop started successfully
════════════════════════════════════════════════════════════════════════════════
  ✓ Server is READY and listening on 0.0.0.0:3001
════════════════════════════════════════════════════════════════════════════════
```

### Key Information Displayed

1. **System Information**
   - Environment (development/production/test)
   - Node.js version
   - Process ID (for debugging/monitoring)
   - Platform and architecture

2. **Network Endpoints**
   - WebSocket URL (for real-time game connections)
   - REST API URL (for HTTP requests)
   - Health check endpoint

3. **Resource Usage**
   - Heap memory used/total
   - Resident Set Size (RSS)
   - External memory

4. **Database Status**
   - ✓ Connected or ✗ Disconnected
   - Warning if started without database

5. **CORS Configuration**
   - Number of allowed origins
   - List of each origin

6. **API Routes**
   - Total count
   - Grouped by base path (/health, /api, etc.)
   - Sorted by path and method

7. **Initialization Status**
   - Game loop startup confirmation
   - Final "Server is READY" message

---

## Client Startup Logging

**File**: `client/src/hooks.server.ts`

### What Gets Logged

When the SvelteKit SSR server initializes, you'll see:

```
════════════════════════════════════════════════════════════════════════════════
  🌐 Uncharted Lands - SvelteKit Client (SSR)
════════════════════════════════════════════════════════════════════════════════
  Environment:  development
  Node Version: v20.x.x
  Process ID:   12346
  Platform:     win32 (x64)
────────────────────────────────────────────────────────────────────────────────
  🔌 Backend Connections:
     API Server:   http://localhost:3001
     WebSocket:    ws://localhost:3001
────────────────────────────────────────────────────────────────────────────────
[STARTUP] ✓ SvelteKit SSR hooks initialized
[STARTUP] ✓ Authentication middleware ready
[STARTUP] ✓ Error handlers configured
════════════════════════════════════════════════════════════════════════════════
```

Then, when the **first HTTP request** is handled:

```
════════════════════════════════════════════════════════════════════════════════
  ✓ SvelteKit server is READY and handling requests
════════════════════════════════════════════════════════════════════════════════
```

### Key Information Displayed

1. **System Information**
   - Environment
   - Node.js version
   - Process ID
   - Platform

2. **Backend Configuration**
   - API server URL (where it connects for data)
   - WebSocket URL (for real-time features)

3. **Initialization Status**
   - Hooks initialized
   - Authentication ready
   - Error handlers configured
   - First request handled (server ready)

---

## Log File Locations

### Server Logs
- **Directory**: `server/logs/`
- **Current Log**: `YYYY-MM-DD-HH-MM-SS.latest.log`
- **Retention**: Latest 10 log files only
- **Error Logs**: `YYYY-MM-DD-HH-MM-SS.error.log` (errors only)

### Client Logs
- **Directory**: `client/logs/`
- **Current Log**: `YYYY-MM-DD-HH-MM-SS.latest.log`
- **Retention**: Latest 10 log files only
- **Error Logs**: `YYYY-MM-DD-HH-MM-SS.error.log` (errors only)

---

## Startup Sequence

### Typical Startup Order

1. **Client SvelteKit SSR** starts first (usually on port 5173)
   - Logs initialization banner
   - Waits for first request
   - Logs "ready" message when first request received

2. **Server** starts (usually on port 3001)
   - Logs comprehensive startup banner
   - Connects to database
   - Starts game loop
   - Logs "Server is READY" message

3. **First Browser Request**
   - Triggers client "ready" message
   - Both servers now actively serving requests

---

## Troubleshooting

### Server Won't Start

Check the startup logs for:
```
[STARTUP] ⚠️  Server started WITHOUT database connection
```
This means the database isn't available. The server will still run but database operations will fail.

### Client Can't Connect to Backend

Check the client startup logs for the configured URLs:
```
  🔌 Backend Connections:
     API Server:   http://localhost:3001
     WebSocket:    ws://localhost:3001
```

If these don't match where your server is running, update the environment variables:
- `PUBLIC_CLIENT_API_URL`
- `PUBLIC_WS_URL`

### No "Ready" Message

If you don't see:
```
  ✓ Server is READY and listening on 0.0.0.0:3001
```

Then the server failed to start. Check earlier in the logs for error messages.

---

## Environment Variables

### Server
- `PORT` - Server port (default: 3001)
- `HOST` - Bind address (default: 0.0.0.0)
- `NODE_ENV` - Environment (development/production/test)
- `CORS_ORIGINS` - Comma-separated allowed origins

### Client
- `PUBLIC_CLIENT_API_URL` - Backend API URL (default: http://localhost:3001)
- `PUBLIC_WS_URL` - Backend WebSocket URL (default: ws://localhost:3001)
- `NODE_ENV` - Environment (development/production/test)

---

## Monitoring

### Health Checks

**Server Health Check**:
```bash
curl http://localhost:3001/health
```

Returns JSON with:
- Status (healthy/degraded)
- Uptime
- Active connections
- Database status
- Game loop status

**Client Health Check**:
SvelteKit doesn't have a built-in health endpoint, but you can check if it's responding:
```bash
curl http://localhost:5173
```

---

## Production Considerations

### Log Rotation

Both servers now automatically:
- Create timestamped log files
- Keep only the latest 10 log files
- Rename `.latest.log` to `.log` on shutdown
- Separate error logs for quick filtering

### Sentry Integration

Both servers are configured with Sentry for error tracking:
- Errors are sent to Sentry (if configured)
- Errors are also written to local log files
- Startup logs are NOT sent to Sentry (info level)

### Performance Monitoring

Memory usage is logged at startup. Monitor this over time to detect memory leaks:
```
  💾 Memory Usage:
     Heap Used:    45.23 MB
     Heap Total:   68.50 MB
     RSS:          120.75 MB
```

If these values grow significantly during normal operation, investigate memory leaks.

---

## Development Workflow

### Starting Both Servers

1. **Terminal 1** (Server):
   ```bash
   cd server
   npm run dev
   ```
   Wait for: `✓ Server is READY and listening on 0.0.0.0:3001`

2. **Terminal 2** (Client):
   ```bash
   cd client
   npm run dev
   ```
   Wait for initialization logs, then open browser

3. **Browser**:
   Navigate to `http://localhost:5173`
   This triggers the client "ready" message

### Verifying Startup

Look for these key messages:

**Server**:
- ✅ `[STARTUP] ✓ All systems operational`
- ✅ `[GAME LOOP] ✓ Game loop started successfully`
- ✅ `✓ Server is READY and listening on 0.0.0.0:3001`

**Client**:
- ✅ `[STARTUP] ✓ SvelteKit SSR hooks initialized`
- ✅ `[STARTUP] ✓ Authentication middleware ready`
- ✅ `✓ SvelteKit server is READY and handling requests`

---

## Future Enhancements

Potential improvements to startup logging:

1. **Startup Time Tracking**
   - Measure time from process start to "ready"
   - Log initialization phase durations

2. **Dependency Checks**
   - Verify external services (Redis, etc.)
   - Log version compatibility

3. **Configuration Validation**
   - Check required environment variables
   - Warn about missing optional configs

4. **Startup Tests**
   - Auto-run smoke tests on startup
   - Log test results

---

**Maintained By**: Development Team  
**Last Updated**: December 15, 2025
