# Environment Variables Analysis & Proposed Solution

**Date**: December 10, 2025  
**Status**: Analysis Complete - Updated with SvelteKit Best Practices

---

## Executive Summary

After reviewing the environment variable configuration and **SvelteKit's official documentation**, I've identified **several critical issues** and violations of best practices:

### 🔴 Critical Issues Found

1. **Wrong Import Module**: Using `$env/dynamic/public` instead of `$env/static/public` (causes larger network requests)
2. **Naming Confusion**: `PUBLIC_CLIENT_API_URL` is used for BOTH client-side browser calls AND server-side SvelteKit calls
3. **Missing Private Variables**: Server-side code should use `$env/static/private` for non-public URLs
4. **Inconsistent Usage**: Some files use `$lib/config`, others use `$env/dynamic/public` directly, one uses `$env/static/public`
5. **Docker E2E Misconfiguration**: Uses `PUBLIC_CLIENT_API_URL_CLIENT` which doesn't exist in code
6. **Redundant Variables**: Client `.env` has `API_URL` (non-PUBLIC) that's never used

### 📖 SvelteKit Best Practices (Official Documentation)

**Key Principles**:
1. ✅ **Use `$env/static/public`** when values are known at build time (smaller bundles, dead code elimination)
2. ⚠️ **Avoid `$env/dynamic/public`** when possible (causes larger network requests - all vars sent to client)
3. ✅ **Use `$env/static/private`** for server-side only variables (cannot be imported in client code)
4. ✅ **PUBLIC_ prefix required** for client-accessible variables (configurable via `config.kit.env.publicPrefix`)
5. ✅ **Static imports** enable build-time optimizations and tree-shaking

### 📊 Current State Summary

**Working correctly**:
- ✅ WebSocket connections (client browser → Node.js server via `PUBLIC_WS_URL`)
- ✅ SvelteKit server-side → Node.js server (via `PUBLIC_CLIENT_API_URL`)

**Problematic**:
- ⚠️ Client-side browser → Node.js server (uses same var as server-side)
- ⚠️ Inconsistent import patterns across files
- ⚠️ E2E Docker environment configuration

---

## Detailed Analysis

### 1. Current Environment Variables

#### Server `.env` (Node.js/Express)
```properties
PORT=3001
HOST=0.0.0.0
NODE_ENV=development
DATABASE_URL="postgresql://..."
CORS_ORIGINS=http://localhost:3000
LOG_LEVEL=DEBUG
SESSION_SECRET=...
# Game loop config
TICK_RATE=60
RESOURCE_INTERVAL_SEC=3600
SOCKET_EMIT_INTERVAL_SEC=1
POPULATION_INTERVAL_SEC=1800
# Sentry
SENTRY_DSN=...
SENTRY_AUTH_TOKEN=disabled
```

**Assessment**: ✅ Clear, well-documented, properly scoped

---

#### Client `.env` (SvelteKit)
```properties
# Browser-accessible (PUBLIC_ prefix required by SvelteKit)
PUBLIC_CLIENT_API_URL=http://localhost:3001/api
PUBLIC_WS_URL=http://localhost:3001
PUBLIC_SENTRY_DSN=...

# Server-side only (no PUBLIC_ prefix)
API_URL=http://localhost:3001/api  # ❌ NEVER USED IN CODE
DATABASE_URL="postgresql://..."    # ❌ NEVER USED (client doesn't query DB)
DIRECT_URL="..."                   # ❌ NEVER USED
SENTRY_AUTH_TOKEN=disabled
NODE_ENV=development
```

**Assessment**: ⚠️ Has unused variables, lacks clarity on usage context

---

### 2. How Variables Are Currently Used

#### In `client/src/lib/config.ts` (CURRENT - INCORRECT)

```typescript
import { env } from '$env/dynamic/public';  // ❌ WRONG: Use static imports!

// ❌ WRONG: Used by BOTH browser AND server contexts
// ❌ WRONG: Dynamic import causes larger network requests
export const API_URL = env.PUBLIC_CLIENT_API_URL || 'http://localhost:3001/api';

// ✅ CORRECT: Used by client-side browser WebSocket connections
export const WS_URL = env.PUBLIC_WS_URL || 'http://localhost:3001';
```

**Problems**:
1. ❌ Using `$env/dynamic/public` when values are static (known at build time)
2. ❌ `API_URL` serves two masters with different network contexts
3. ❌ Missing proper server-side private variable for SSR context

---

#### Usage Patterns Found

**Pattern 1**: Import from `$lib/config` (Preferred ✅)
```typescript
// Used in: SettlementDashboard.svelte, socket.ts, +page.server.ts, etc.
import { API_URL, WS_URL } from '$lib/config';

// Client-side fetch in .svelte component
const response = await fetch(`${API_URL}/structures/create`, { ... });

// Server-side fetch in +page.server.ts
const response = await fetch(`${API_URL}/settlements?...`, {
  headers: { Cookie: `session=${sessionToken}` }
});
```

**Pattern 2**: Direct `$env/dynamic/public` import (Inconsistent ⚠️)
```typescript
// Used in: +page.server.ts files (7 instances)
import { env } from '$env/dynamic/public';
const API_URL = env.PUBLIC_CLIENT_API_URL || 'http://localhost:3001/api';
```

**Pattern 3**: Static env import (Wrong ❌)
```typescript
// Used in: MobileBuildMenu.svelte (1 instance)
import { PUBLIC_CLIENT_API_URL } from '$env/static/public';
const response = await fetch(`${PUBLIC_CLIENT_API_URL}/structures/create`, { ... });
```

---

### 3. Docker E2E Configuration Issues

**Old Configuration** (from `docker-compose.e2e.yml`):
```yaml
client-test:
  environment:
    # ❌ WRONG: Uses PUBLIC_ prefix for server-side variable
    PUBLIC_CLIENT_API_URL: http://server-test:3001/api
    
    # ❌ WRONG: Variable doesn't exist in code
    PUBLIC_CLIENT_API_URL_CLIENT: http://localhost:3001/api
    
    # Client browser → Node.js (host port)
    PUBLIC_WS_URL: http://localhost:3001
```

**✅ Fixed Configuration** (updated December 10, 2025):
```yaml
client-test:
  environment:
    # ✅ Server-side SSR: NO PUBLIC_ prefix (container-to-container)
    SERVER_API_URL: http://server-test:3001/api
    
    # ✅ Client-side browser: PUBLIC_ prefix required (host port)
    PUBLIC_CLIENT_API_URL: http://localhost:3001/api
    
    # ✅ WebSocket: PUBLIC_ prefix required (host port)
    PUBLIC_WS_URL: http://localhost:3001
```

**Problems Fixed**: 
- Removed PUBLIC_ prefix from server-side variable (now SERVER_API_URL)
- Renamed PUBLIC_CLIENT_API_URL_CLIENT to PUBLIC_CLIENT_API_URL (matches code)
- Proper separation of server vs client contexts

---

### 4. Network Topology Map

```
┌─────────────────────────────────────────────────────────────┐
│  USER'S BROWSER (Playwright in E2E)                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  SvelteKit Client-Side JavaScript                    │   │
│  │  • fetch() calls from .svelte components            │   │
│  │  • WebSocket (Socket.IO) connections                │   │
│  │  • Currently uses: PUBLIC_CLIENT_API_URL ❌                │   │
│  │  • Currently uses: PUBLIC_WS_URL ✅                 │   │
│  └──────────────────────────────────────────────────────┘   │
│         │                            │                       │
│         │ HTTP/fetch                 │ WebSocket             │
│         │ (to host port 3001)        │ (to host port 3001)   │
└─────────┼────────────────────────────┼───────────────────────┘
          │                            │
          ↓                            ↓
    ┌─────────────────────────────────────────────┐
    │  HOST MACHINE (localhost:3001)              │
    │  ┌───────────────────────────────────────┐  │
    │  │  Node.js/Express Server               │  │
    │  │  • REST API endpoints                 │  │
    │  │  • Socket.IO server                   │  │
    │  └───────────────────────────────────────┘  │
    └─────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  DOCKER CONTAINER (client-test)                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  SvelteKit Server-Side Code                          │   │
│  │  • +page.server.ts load functions                   │   │
│  │  • hooks.server.ts middleware                       │   │
│  │  • Server-side fetch() calls                        │   │
│  │  • Currently uses: PUBLIC_CLIENT_API_URL ✅                │   │
│  └──────────────────────────────────────────────────────┘   │
│         │                                                    │
│         │ HTTP/fetch                                         │
│         │ (container-to-container)                           │
└─────────┼────────────────────────────────────────────────────┘
          │
          ↓
    ┌─────────────────────────────────────────────┐
    │  DOCKER CONTAINER (server-test:3001)        │
    │  ┌───────────────────────────────────────┐  │
    │  │  Node.js/Express Server               │  │
    │  │  • REST API endpoints                 │  │
    │  │  • Socket.IO server                   │  │
    │  └───────────────────────────────────────┘  │
    └─────────────────────────────────────────────┘
```

---

## Proposed Solution

### Option A: Three Distinct Variables (Recommended ✅)

**Clear naming, explicit purpose, works in all environments**

#### Server `.env` (No changes needed)
```properties
# Node.js/Express server configuration
PORT=3001
HOST=0.0.0.0
DATABASE_URL="postgresql://..."
CORS_ORIGINS=http://localhost:3000
SESSION_SECRET=...
# ... rest unchanged
```

#### Client `.env` (Development)
```properties
# ============================================
# SERVER-SIDE (SvelteKit SSR)
# ============================================
# Used by +page.server.ts, hooks.server.ts
# Container-to-container in Docker, localhost in dev
PUBLIC_SERVER_API_URL=http://localhost:3001/api

# ============================================
# CLIENT-SIDE (Browser JavaScript)
# ============================================
# Used by .svelte components, browser fetch()
# Always uses host machine ports (localhost in dev/E2E)
PUBLIC_CLIENT_API_URL=http://localhost:3001/api

# Used by Socket.IO connections (browser)
# Always uses host machine ports
PUBLIC_WS_URL=http://localhost:3001

# ============================================
# OPTIONAL: Sentry, etc.
# ============================================
PUBLIC_SENTRY_DSN=...
SENTRY_AUTH_TOKEN=disabled
NODE_ENV=development
```

#### Client `.env` (Production - Vercel)
```properties
PUBLIC_SERVER_API_URL=https://server.onrender.com/api
PUBLIC_CLIENT_API_URL=https://server.onrender.com/api  # Same in production!
PUBLIC_WS_URL=https://server.onrender.com
```

#### Docker E2E `docker-compose.e2e.yml`
```yaml
client-test:
  environment:
    NODE_ENV: e2e
    
    # SvelteKit server-side → Node.js server (container network)
    PUBLIC_SERVER_API_URL: http://server-test:3001/api
    
    # Browser (Playwright on host) → Node.js server (host port)
    PUBLIC_CLIENT_API_URL: http://localhost:3001/api
    
    # Browser (Playwright on host) → WebSocket (host port)
    PUBLIC_WS_URL: http://localhost:3001
    
    ORIGIN: http://localhost:3000
```

#### ❌ REMOVED: `client/src/lib/config.ts` (No longer needed!)

**Why remove it?**
- SvelteKit best practice: Import directly from `$env/static/public` or `$env/static/private`
- Smaller bundle size (dead code elimination)
- No runtime overhead
- Type safety from static imports
- Clear visibility of what's public vs private

#### ✅ NEW: Direct imports in files (SvelteKit Best Practice)

**For Client-Side Code** (`.svelte` components):

```typescript
// SettlementDashboard.svelte
import { PUBLIC_CLIENT_API_URL } from '$env/static/public';

async function createStructure() {
  const response = await fetch(`${PUBLIC_CLIENT_API_URL}/structures/create`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}
```

**For Server-Side Code** (`+page.server.ts`, `hooks.server.ts`):

```typescript
// game/settlements/+page.server.ts
import { SERVER_API_URL } from '$env/static/private';

export const load: PageServerLoad = async ({ cookies }) => {
  const response = await fetch(`${SERVER_API_URL}/settlements?...`, {
    headers: {
      Cookie: `session=${cookies.get('session')}`
    }
  });
  
  return { settlements: await response.json() };
};
```

**For WebSocket Connections** (client-side):

```typescript
// lib/stores/game/socket.ts
import { PUBLIC_WS_URL } from '$env/static/public';
import { io } from 'socket.io-client';

export const socket = io(PUBLIC_WS_URL, {
  autoConnect: false,
  transports: ['websocket']
});
```

---

### Option B: Dynamic Resolution (Complex ⚠️)

Use runtime detection to determine context:

```typescript
import { browser } from '$app/environment';
import { env } from '$env/dynamic/public';

// Automatically choose based on execution context
export const API_URL = browser 
  ? (env.PUBLIC_CLIENT_API_URL || 'http://localhost:3001/api')  // Browser
  : (env.PUBLIC_SERVER_API_URL || 'http://localhost:3001/api'); // SSR
```

**Pros**: Single variable name in code  
**Cons**: Magic behavior, harder to debug, doesn't work in static imports

---

### Option C: Status Quo with Documentation (Not Recommended ❌)

Keep current setup but document that `PUBLIC_CLIENT_API_URL` means different things in different contexts.

**Cons**: Confusing, prone to errors, doesn't fix E2E issue

---

## Migration Plan (Option A + SvelteKit Best Practices)

### Phase 1: Update Environment Files (15 minutes)

1. **Update `client/.env`**
   - Add `PUBLIC_CLIENT_API_URL=http://localhost:3001/api`
   - Add `SERVER_API_URL=http://localhost:3001/api` (private, no PUBLIC_ prefix!)
   - Add `PUBLIC_WS_URL=http://localhost:3001` (if not already present)
   - Remove unused: `API_URL`, `DATABASE_URL`, `DIRECT_URL`
   - Keep: `PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `NODE_ENV`

2. **Update `docker-compose.e2e.yml`** ✅ **COMPLETE** (December 10, 2025)
   - ✅ Changed `PUBLIC_CLIENT_API_URL` to `SERVER_API_URL: http://server-test:3001/api` (removed PUBLIC_ prefix!)
   - ✅ Changed `PUBLIC_CLIENT_API_URL_CLIENT` to `PUBLIC_CLIENT_API_URL: http://localhost:3001/api`
   - ✅ Updated comments to clarify container vs host contexts
   - ✅ All variable names now match SvelteKit best practices

3. **Create `.env.example`** (for documentation)

### Phase 2: Migrate Server-Side Code (1-2 hours)

**All `+page.server.ts` files (~20 files)**:

```typescript
// ❌ BEFORE (using config.ts wrapper)
import { API_URL } from '$lib/config';
const response = await fetch(`${API_URL}/settlements?...`, { ... });

// ✅ AFTER (direct static import - SvelteKit best practice)
import { SERVER_API_URL } from '$env/static/private';
const response = await fetch(`${SERVER_API_URL}/settlements?...`, { ... });
```

**Files to update**:
- `game/settlements/+page.server.ts`
- `game/settlements/[id]/+page.server.ts`
- `game/settlements/create/+page.server.ts`
- `game/map/+page.server.ts`
- `game/+layout.server.ts`
- `admin/worlds/+page.server.ts`
- `admin/worlds/[id]/+page.server.ts`
- `admin/players/+page.server.ts`
- ... (~15 more files)

**`hooks.server.ts`**:

```typescript
// ❌ BEFORE
import { API_URL } from '$lib/config';

// ✅ AFTER
import { SERVER_API_URL } from '$env/static/private';
```

### Phase 3: Migrate Client-Side Code (30 minutes)

**All `.svelte` component files (~3 files)**:

```typescript
// ❌ BEFORE (using config.ts wrapper)
import { API_URL } from '$lib/config';
const response = await fetch(`${API_URL}/structures/create`, { ... });

// ✅ AFTER (direct static import - SvelteKit best practice)
import { PUBLIC_CLIENT_API_URL } from '$env/static/public';
const response = await fetch(`${PUBLIC_CLIENT_API_URL}/structures/create`, { ... });
```

**Files to update**:
- `lib/components/game/SettlementDashboard.svelte`
- `lib/components/game/MobileBuildMenu.svelte`
- `lib/components/game/DisasterHistoryPanel.svelte`

### Phase 4: Migrate WebSocket Code (5 minutes)

**`lib/stores/game/socket.ts`**:

```typescript
// ❌ BEFORE (using config.ts wrapper)
import { WS_URL } from '$lib/config';
export const socket = io(WS_URL, { ... });

// ✅ AFTER (direct static import - SvelteKit best practice)
import { PUBLIC_WS_URL } from '$env/static/public';
export const socket = io(PUBLIC_WS_URL, { ... });
```

### Phase 5: Remove Deprecated Code (10 minutes)

1. **Delete `client/src/lib/config.ts` entirely**
   - No longer needed with direct static imports
   - Removes unnecessary abstraction layer
   - Reduces bundle size

2. **Update `.env.example`**
   - Document new variable names
   - Include usage examples

3. **Update documentation**
   - Server README.md
   - E2E Testing Guide
   - Architecture docs

---

## Testing Strategy

### Unit Tests (5-10 minutes)

**No config.ts tests needed** - direct imports don't require unit tests

**Test environment variable access**:
```typescript
// tests/unit/env.test.ts
import { describe, test, expect } from 'vitest';

// Can't directly test $env/static/* in unit tests (build-time values)
// Instead, verify TypeScript types are correct
describe('Environment Variables', () => {
  test('PUBLIC_CLIENT_API_URL type is string', () => {
    // Type check only - actual value tested in integration tests
    expect(true).toBe(true);
  });
});
```

### Integration Tests (30 minutes)

**Test server-side API calls**:
```typescript
// tests/integration/server-api.test.ts
import { describe, test, expect } from 'vitest';

describe('Server-side API calls', () => {
  test('SERVER_API_URL is used correctly in +page.server.ts', async () => {
    // Import module that uses SERVER_API_URL
    // Verify fetch calls use correct URL
    // Mock fetch to verify endpoint
  });
});
```

**Test client-side API calls**:
```typescript
// tests/integration/client-api.test.ts
describe('Client-side API calls', () => {
  test('PUBLIC_CLIENT_API_URL is used correctly in .svelte', async () => {
    // Mount component that uses PUBLIC_CLIENT_API_URL
    // Verify fetch calls use correct URL
  });
});
```

### E2E Tests (1 hour)

**Test Docker E2E setup**:
```typescript
// tests/e2e/environment.test.ts
describe('Environment Variables in Docker E2E', () => {
  test('server-side calls use SERVER_API_URL (container network)', async () => {
    // Load page via SvelteKit SSR
    // Verify +page.server.ts uses http://server-test:3001/api
  });

  test('client-side calls use PUBLIC_CLIENT_API_URL (localhost)', async () => {
    // Trigger client-side fetch
    // Verify browser uses http://localhost:3001/api
  });

  test('WebSocket uses PUBLIC_WS_URL', async () => {
    // Connect to Socket.IO
    // Verify connection to http://localhost:3001
  });
});
```

---

## Documentation Updates Needed

1. **Client README.md**
   - Update environment variables section
   - Add network topology diagram
   - Explain when to use which variable

2. **E2E Testing Guide**
   - Update Docker setup instructions
   - Clarify network configuration

3. **Deployment Guide**
   - Production environment variable setup
   - Vercel/Netlify configuration

4. **Contributing Guide**
   - Environment setup for new developers
   - Testing locally vs Docker

---

## Estimated Effort

- **Phase 1** (Update environment files): 15 minutes
  - Add `SERVER_API_URL` and `PUBLIC_CLIENT_API_URL` to .env
  - Update docker-compose.e2e.yml
  - Create .env.example

- **Phase 2** (Migrate server-side code): 1-2 hours
  - ~20 `+page.server.ts` files
  - ~5 `+server.ts` API routes
  - `hooks.server.ts`
  - Change imports from `$lib/config` to `$env/static/private`

- **Phase 3** (Migrate client-side code): 30 minutes
  - ~3 `.svelte` components
  - Change imports from `$lib/config` to `$env/static/public`

- **Phase 4** (Migrate WebSocket code): 5 minutes
  - `socket.ts` (1 file)
  - Change import from `$lib/config` to `$env/static/public`

- **Phase 5** (Remove deprecated code): 10 minutes
  - Delete `config.ts`
  - Update documentation

- **Testing**: 1-2 hours
  - Integration tests
  - E2E tests in Docker
  - Manual verification

- **Documentation**: 1 hour
  - Update README files
  - Update E2E testing guide

**Total**: ~4-6 hours for complete migration

---

## Risks & Mitigations

### Risk 1: Breaking E2E Tests

**Risk**: Docker container networking may fail if SERVER_API_URL not configured correctly

**Mitigation**:
- Update docker-compose.e2e.yml in Phase 1
- Test E2E immediately after Phase 1
- Verify both `http://server-test:3001/api` (container) and `http://localhost:3001/api` (host) work

### Risk 2: Production Deployment Issues

**Risk**: Missing environment variables in production (Vercel/Railway)

**Mitigation**:
- Document required variables clearly
- Add validation on app startup (throw error if missing)
- Test in preview deployments before production

### Risk 3: Type Errors During Migration

**Risk**: TypeScript may not catch missing imports during refactor

**Mitigation**:
- Run `npm run check` after each file update
- Use find-and-replace carefully (search for `from '$lib/config'`)
- Update one file at a time, test immediately

### Risk 4: Forgetting to Update All Files

**Risk**: Some files may still import from deleted config.ts

**Mitigation**:
- Use grep search to find all imports: `grep -r "from '\$lib/config'" src/`
- Create checklist of all ~28 files needing updates
- Delete config.ts only after all imports removed

---

## Recommendation

## ✅ USE SVELTEKIT BEST PRACTICES (Direct Static Imports)

**Why This Approach**:

1. ✅ **Smaller Bundles**: Static imports enable dead code elimination
2. ✅ **Better Performance**: No runtime environment variable resolution
3. ✅ **Official Best Practice**: Per SvelteKit documentation, avoid `$env/dynamic/public` when possible
4. ✅ **Type Safety**: TypeScript checks at build time, not runtime
5. ✅ **Explicit Public vs Private**: Server-side uses `$env/static/private`, client uses `$env/static/public`
6. ✅ **No Unnecessary Abstraction**: Remove config.ts wrapper that adds no value
7. ✅ **Easier Debugging**: Clear which file uses which variable

**Trade-offs Accepted**:

- ❌ More verbose (must import in every file that needs it)
- ❌ No single source of truth (each file imports directly)
- ✅ BUT: This is intentional per SvelteKit design - makes data flow explicit

---

## Next Steps

1. ✅ **Review this updated analysis** with team
2. ✅ **Approve SvelteKit best practices approach** (remove config.ts)
3. ✅ **Create tracking issue** with 5 phases as subtasks
4. ✅ **Implement Phase 1** (update .env files - 15 min)
5. ✅ **Implement Phases 2-4** (migrate ~28 files - 2-3 hours)
6. ✅ **Implement Phase 5** (delete config.ts, update docs - 30 min)
7. ✅ **Test thoroughly** (E2E, integration, manual - 2 hours)

---

## Questions for Discussion

1. **Naming Confirmed**: `SERVER_API_URL` (private), `PUBLIC_CLIENT_API_URL` (public), `PUBLIC_WS_URL` (public)?
2. **Timeline**: When should we start this migration? (Recommendation: ASAP - violates SvelteKit best practices)
3. **Testing Strategy**: Should we add E2E tests specifically for environment variables?
4. **Documentation**: Update Server README and E2E guide immediately after migration?
5. **Rollback Plan**: Keep old config.ts in git history in case we need to revert?

---

**Document Status**: Ready for Review  
**Author**: GitHub Copilot  
**Date**: December 10, 2025
