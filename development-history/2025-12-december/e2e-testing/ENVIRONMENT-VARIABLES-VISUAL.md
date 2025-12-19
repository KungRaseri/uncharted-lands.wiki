# Environment Variables - Visual Reference

**Updated**: December 10, 2025 (SvelteKit Best Practices)

---

## ❌ Current State (WRONG - Violates SvelteKit Best Practices)

```
┌────────────────────────────────────────────────────────────────┐
│                    BROWSER (Playwright/User)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Client-Side JavaScript (.svelte components)              │  │
│  │                                                          │  │
│  │  import { API_URL } from '$lib/config'  ← ❌ WRONG       │  │
│  │  //  ↑ config.ts uses $env/dynamic/public               │  │
│  │  //  = ALL public env vars sent to client!              │  │
│  │  fetch(`${API_URL}/structures/create`)                   │  │
│  │                                                          │  │
│  │  Uses: PUBLIC_CLIENT_API_URL                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     │ HTTP Request
                     ↓
         ┌───────────────────────────┐
         │   Node.js Server (API)    │
         └───────────────────────────┘
                     ↑
                     │ HTTP Request
                     │
┌────────────────────┴───────────────────────────────────────────┐
│               SVELTEKIT CONTAINER/PROCESS                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Server-Side Code (+page.server.ts, hooks.server.ts)     │  │
│  │                                                          │  │
│  │  import { API_URL } from '$lib/config'  ← ❌ WRONG       │  │
│  │  //  ↑ Should use $env/static/private!                  │  │
│  │  fetch(`${API_URL}/settlements?...`)                     │  │
│  │                                                          │  │
│  │  Uses: PUBLIC_CLIENT_API_URL ← ❌ SAME NAME, DIFFERENT CONTEXT │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘

❌ PROBLEMS:
1. Using $env/dynamic/public causes larger network requests
2. Unnecessary config.ts wrapper (anti-pattern per SvelteKit)
3. Same variable for two different network contexts
4. Server-side uses PUBLIC_ prefix (should be private!)
```

---

## ✅ Correct State (SvelteKit Best Practices)

```
┌────────────────────────────────────────────────────────────────┐
│                    BROWSER (Playwright/User)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Client-Side JavaScript (.svelte components)              │  │
│  │                                                          │  │
│  │  import { PUBLIC_CLIENT_API_URL }                        │  │
│  │    from '$env/static/public'  ← ✅ CORRECT               │  │
│  │  //  ↑ Build-time injection, smaller bundles!           │  │
│  │                                                          │  │
│  │  fetch(`${PUBLIC_CLIENT_API_URL}/structures`)            │  │
│  │                                                          │  │
│  │  - Dev: localhost:3001/api                               │  │
│  │  - E2E: localhost:3001/api (host port)                   │  │
│  │  - Prod: server.onrender.com/api                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     │ HTTP Request (always to host/public URL)
                     ↓
         ┌───────────────────────────┐
         │   Node.js Server (API)    │
         └───────────────────────────┘
                     ↑
                     │ HTTP Request (internal/container network)
                     │
┌────────────────────┴───────────────────────────────────────────┐
│               SVELTEKIT CONTAINER/PROCESS                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Server-Side Code (+page.server.ts, hooks.server.ts)     │  │
│  │                                                          │  │
│  │  import { SERVER_API_URL }                               │  │
│  │    from '$env/static/private'  ← ✅ CORRECT              │  │
│  │  //  ↑ Private module, no PUBLIC_ prefix!               │  │
│  │                                                          │  │
│  │  fetch(`${SERVER_API_URL}/settlements?...`)              │  │
│  │                                                          │  │
│  │  - Dev: localhost:3001/api                               │  │
│  │  - E2E: server-test:3001/api (container name)            │  │
│  │  - Prod: server.onrender.com/api                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘

✅ BENEFITS:
1. Smaller bundles (dead code elimination)
2. Better performance (build-time injection)
3. Type safety (TypeScript checks at build time)
4. Explicit public vs private (clear data flow)
5. No unnecessary abstraction layer
```

---

## Environment Variable Mapping

### Development (Local)

```bash
Environment:
  Browser        → localhost:3001 (host machine)
  SvelteKit SSR  → localhost:3001 (same machine)
  Node.js Server → localhost:3001 (same machine)

Variables (.env):
  SERVER_API_URL=http://localhost:3001/api              ← SSR (no PUBLIC_!)
  PUBLIC_CLIENT_API_URL=http://localhost:3001/api       ← Browser
  PUBLIC_WS_URL=http://localhost:3001                   ← WebSocket

Result: ✅ Both point to same place, works perfectly
```

### Docker E2E

```bash
Environment:
  Browser (host)             → localhost:3001 (host port mapping)
  SvelteKit SSR (container)  → server-test:3001 (Docker network)
  Node.js Server (container) → server-test:3001 (Docker network)

Variables (docker-compose.e2e.yml):
  SERVER_API_URL=http://server-test:3001/api            ← SSR uses container
  PUBLIC_CLIENT_API_URL=http://localhost:3001/api       ← Browser uses host
  PUBLIC_WS_URL=http://localhost:3001                   ← Browser uses host

Result: ✅ Each uses correct network context!
```

### Production (Vercel + Render)

```bash
Environment:
  Browser        → server.onrender.com (public internet)
  SvelteKit SSR  → server.onrender.com (public internet)
  Node.js Server → server.onrender.com (public internet)

Variables (Vercel environment):
  SERVER_API_URL=https://server.onrender.com/api        ← SSR (private)
  PUBLIC_CLIENT_API_URL=https://server.onrender.com/api ← Browser (public)
  PUBLIC_WS_URL=https://server.onrender.com             ← WebSocket (public)

Result: ✅ Both point to same place, works perfectly
```

---

## File Usage Matrix

### Server-Side Files (import from `$env/static/private`)

| File Pattern | Count | Import Statement | Variable Name |
|--------------|-------|------------------|---------------|
| `+page.server.ts` | ~20 | `import { SERVER_API_URL } from '$env/static/private'` | `SERVER_API_URL` |
| `+layout.server.ts` | ~3 | `import { SERVER_API_URL } from '$env/static/private'` | `SERVER_API_URL` |
| `+server.ts` | ~5 | `import { SERVER_API_URL } from '$env/static/private'` | `SERVER_API_URL` |
| `hooks.server.ts` | 1 | `import { SERVER_API_URL } from '$env/static/private'` | `SERVER_API_URL` |

**Total**: ~29 files  
**Key Point**: NO PUBLIC_ prefix on SERVER_API_URL! It's private, server-only.

### Client-Side Files (import from `$env/static/public`)

| File Pattern | Count | Import Statement | Variable Name |
|--------------|-------|------------------|---------------|
| `.svelte` components | ~3 | `import { PUBLIC_CLIENT_API_URL } from '$env/static/public'` | `PUBLIC_CLIENT_API_URL` |

**Examples**:
- `SettlementDashboard.svelte`
- `MobileBuildMenu.svelte`
- `DisasterHistoryPanel.svelte`

**Total**: ~3 files  
**Key Point**: PUBLIC_ prefix required for client-accessible variables!

### WebSocket Files (import from `$env/static/public`)

| File | Import Statement | Variable Name |
|------|------------------|---------------|
| `socket.ts` | `import { PUBLIC_WS_URL } from '$env/static/public'` | `PUBLIC_WS_URL` |

**Key Point**: Already correct, just needs import updated!

---

## Code Changes Preview

### ❌ Before (Wrong - Uses Dynamic Imports)

```typescript
// client/src/lib/config.ts (DELETE THIS FILE!)
import { env } from '$env/dynamic/public';  // ❌ WRONG MODULE!

// Used by BOTH browser and SSR - confusing!
export const API_URL = env.PUBLIC_CLIENT_API_URL || 'http://localhost:3001/api';
export const WS_URL = env.PUBLIC_WS_URL || 'http://localhost:3001';
```

```typescript
// +page.server.ts (Server-Side)
import { API_URL } from '$lib/config';
const response = await fetch(`${API_URL}/settlements?...`);
```

```typescript
// SettlementDashboard.svelte (Client-Side)
import { API_URL } from '$lib/config';
const response = await fetch(`${API_URL}/structures/create`);
```

### ✅ After (Correct - SvelteKit Best Practices)

**DELETE config.ts entirely! Use direct imports instead.**

```typescript
// +page.server.ts (Server-Side - Private)
import { SERVER_API_URL } from '$env/static/private';  // ← NO PUBLIC_ prefix!
const response = await fetch(`${SERVER_API_URL}/settlements?...`);
```

```typescript
// SettlementDashboard.svelte (Client-Side - Public)
import { PUBLIC_CLIENT_API_URL } from '$env/static/public';  // ← PUBLIC_ prefix required!
const response = await fetch(`${PUBLIC_CLIENT_API_URL}/structures/create`);
```

```typescript
// socket.ts (WebSocket - Public)
import { PUBLIC_WS_URL } from '$env/static/public';  // ← PUBLIC_ prefix required!
export const socket = io(PUBLIC_WS_URL, { withCredentials: true });
```

**Key Benefits**:
- ✅ **No config.ts wrapper** - direct imports only
- ✅ **Build-time injection** - smaller bundles, better performance
- ✅ **Type safety** - import errors caught at compile time
- ✅ **Security** - SERVER_API_URL never exposed to browser
- ✅ **Official pattern** - follows SvelteKit documentation

---

## Environment File Examples

### `.env` (Development)

```bash
# ❌ REMOVE THESE (not used):
# API_URL=...
# DATABASE_URL=...
# DIRECT_URL=...

# ✅ Server-side SvelteKit SSR → Node.js (NO PUBLIC_ prefix!)
SERVER_API_URL=http://localhost:3001/api

# ✅ Browser → Node.js (PUBLIC_ prefix required)
PUBLIC_CLIENT_API_URL=http://localhost:3001/api

# ✅ Browser WebSocket → Node.js (PUBLIC_ prefix required)
PUBLIC_WS_URL=http://localhost:3001
```

### `docker-compose.e2e.yml` (E2E Testing)

```yaml
client-test:
  environment:
    # ✅ Server-side SSR: container-to-container (NO PUBLIC_ prefix!)
    SERVER_API_URL: http://server-test:3001/api
    
    # ✅ Browser: host machine port (PUBLIC_ prefix required)
    PUBLIC_CLIENT_API_URL: http://localhost:3001/api
    
    # ✅ WebSocket: host machine port (PUBLIC_ prefix required)
    PUBLIC_WS_URL: http://localhost:3001
```

### `.env` (Production - Vercel)

```bash
# ✅ Server-side SSR: private, not exposed to browser (NO PUBLIC_ prefix!)
SERVER_API_URL=https://server.onrender.com/api

# ✅ Browser: public, embedded in JS bundle (PUBLIC_ prefix required)
PUBLIC_CLIENT_API_URL=https://server.onrender.com/api

# ✅ WebSocket: public, embedded in JS bundle (PUBLIC_ prefix required)
PUBLIC_WS_URL=https://server.onrender.com
```

---

## Quick Decision Guide

**Which import should I use in my file?**

```
┌──────────────────────────────────────────────────────────────────┐
│ Is this a SERVER-SIDE file?                                      │
│ (Check: +page.server.ts, +layout.server.ts, +server.ts,         │
│  hooks.server.ts)                                                │
├──────────────────────────────────────────────────────────────────┤
│ ✅ YES → Import from $env/static/private                        │
│                                                                  │
│   import { SERVER_API_URL } from '$env/static/private';         │
│                                ↑                                 │
│                           NO PUBLIC_ prefix!                     │
│                                                                  │
│   Examples:                                                      │
│   - +page.server.ts load functions                              │
│   - +server.ts API routes                                       │
│   - hooks.server.ts middleware                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ Is this a CLIENT-SIDE file?                                      │
│ (Check: .svelte components, socket.ts)                           │
├──────────────────────────────────────────────────────────────────┤
│ ✅ YES → Import from $env/static/public                         │
│                                                                  │
│   For REST API:                                                  │
│   import { PUBLIC_CLIENT_API_URL } from '$env/static/public';   │
│                  ↑                                               │
│             PUBLIC_ prefix required!                             │
│                                                                  │
│   For WebSocket:                                                 │
│   import { PUBLIC_WS_URL } from '$env/static/public';           │
│                  ↑                                               │
│             PUBLIC_ prefix required!                             │
│                                                                  │
│   Examples:                                                      │
│   - .svelte components (SettlementDashboard.svelte)             │
│   - socket.ts store                                              │
└──────────────────────────────────────────────────────────────────┘

❌ **NEVER** import from `$lib/config` - delete that file!
❌ **NEVER** use `$env/dynamic/public` - violates SvelteKit best practices!
└─────────────────────────────────────────────────────────┘
```

---

**Questions?** See:
- `ENVIRONMENT-VARIABLES-SUMMARY.md` for executive summary
- `ENVIRONMENT-VARIABLES-ANALYSIS.md` for complete technical analysis
